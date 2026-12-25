// Interactive inspection plates. Parts share the machine's stroke and drive.
let c,D,p,q,a,tint,ok,clean,fit,stroke
const {sin,cos,min,max,abs,floor,round,PI}=Math,tau=PI*2,clamp=(x,l=0,h=1)=>min(h,max(l,x)),frac=x=>x-floor(x),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const inks={
 steel:'#272b2b #787773 #d3cfc3 #fffbe9 #aba99e #6a6d6b #393b39 #b2ae9e #53504a',
 gold:'#382718 #916036 #dcb165 #ffe5a2 #c59756 #915f2f #54371e #be8e46 #6a4226',
 black:'#080d10 #2c3536 #515957 #2f3636 #242b2b #181f20 #090d0d #293030 #111314',
 wood:'#281008 #64331d #a96239 #804124 #602911 #51210f #361509 #65301a #36170f',
 rubber:'#0f1010 #292c28 #353834 #292b28 #242521 #1b1b19 #0b0d0b',
 copper:'#341d17 #945c3a #f7b888 #ffc89c #d07d49 #79402a #5a2814 #a15630 #46220d',
 glass:'#1b3839 #b3dcd0 #a0b7aa #466561 #193131 #517b75 #0b292e',
 red:'#3e1110 #8c3328 #d66853 #be4132 #882921 #4e1c15 #321911 #743a24',
 paper:'#baaa8b #f5e8ca #fff1d3 #e2ceab #d6c4a0'
}
function grad(x,y,X,Y,k){
 const colors=(inks[k]||k).split(' '),g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 return g
}
function coat(fill,line,w=1){
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
}
function rect(x,y,w,h,r=0,f='#151616',l,t){
 c.beginPath()
 if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
 coat(f,l,t)
}
function block(x,y,w,h,r=2,k='steel',v=false,edge='#0c0f0fcc'){
 rect(x,y,w,h,r,grad(x,y,x+(v?w:0),y+(!v?h:0),k),edge,1.1)
}
function ell(x,y,rx,ry,f,l,w){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);coat(f,l,w)
}
function circle(x,y,r,f,l,w){ell(x,y,r,r,f,l,w)}
function seg(x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);coat(null,col,w)}
function path(s,f,l,w=1){
 const line=new Path2D(s)
 if(f){c.fillStyle=f;c.fill(line)}
 if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(line)}
}
function local(x,y,r=0){c.save();c.translate(x,y);if(r)c.rotate(r)}
function end(){c.restore()}
function text(v,x,y,size,col='#fcf5da',font='monospace',weight='bold'){
 c.fillStyle=col;c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y)
}
function disc(x,y,r,k='steel'){
 circle(x,y+2,r+1,'#070b0adc')
 circle(x,y,r,grad(x-r*.76,y-r*.64,x+r*.76,y+r*.64,k),'#171411')
 circle(x,y,r*.88,'#08080740','#f9e4c64a')
 circle(x,y,r*.78,grad(x-r,y-r,x+r,y+r,k),'#2f2717b8')
}
function screw(x,y,r=8,angle=(x+y)*.32,k='steel'){
 local(x,y,angle);disc(0,0,r,k)
 rect(-r*.86,-r*.15,r*1.72,r*.31,.5,'#161210','#e1d7bd83',.8)
 end()
}
function ring(x,y,r,w,k='steel'){
 circle(x,y,r,null,'#000000a0',w+3)
 circle(x,y,r,null,grad(x-r,y-r,x+r,y+r,k),w)
 circle(x,y,r-w*.5,null,'#f8e7bc60',.8)
}
function coil(x,y,w,h,n=6,wire=4){
 for(let i=0;i<n;i++){
  const yy=y+i*h/n, d=h/n
  seg(x-w*.43,yy,x+w*.43,yy+d,'#39372c',wire)
  seg(x-w*.46,yy+d,x+w*.46,yy,grad(x-w/2,y,x+w/2,y,'steel'),wire)
  seg(x-w*.44,yy+d-1,x+w*.44,yy-1,'#fffce0a0',.9)
 }
}
function gear(x,y,r,n,rot,k='gold',spokes=5){
 local(x,y,rot)
 const g=grad(-r,-r,r,r,k),t=tau/n
 c.beginPath()
 for(let i=0;i<n;i++)for(const [angle,scale] of [[-.47,.87],[-.28,.87],[-.16,1],[.16,1],[.28,.87],[.47,.87]]){
  const b=(i+angle)*t;c.lineTo(r*scale*cos(b),r*scale*sin(b))
 }
 c.closePath();coat(g,'#1f1b16',1.3)
 circle(0,0,r*.78,'#00000018','#fef5ce79')
 for(let i=0;i<spokes;i++){
  const h=r*.46
  local(0,0,i*tau/spokes)
  ell(h,0,r*.205,r*.174,'#10191af2','#eed8b08f',1.4);end()
 }
 disc(0,0,r*.25,k);screw(0,0,r*.16,0);end()
}
function arm(x,y,X,Y,w=12,k='steel'){
 const h=Math.hypot(X-x,Y-y)
 local(x,y,Math.atan2(Y-y,X-x));block(-w/2,-w/2,h+w,w,w/2,k);end()
}
function drop(x,y,w,h){
 ell(x,y,w,h,grad(x,y-h,x,y+h,'#241606c9 #4d280ec2 #7d491b96 #291805ba'),'#0b070780')
 ell(x-w*.21,y-h*.4,w*.36,h*.14,'#ffffdf92')
}
function dirt(x,y,r=25){
 if(clean)return
 for(let i=0;i<30;i++){
  const t=(i*773)%997/997,u=x+r*t*cos(i*37),v=y+r*t*sin(i*37)*.54
  if(D.kind==='brush'&&u<x-r+2*r*stroke)continue
  ell(u,v,1+t*2,1.2+t*.9,i%6?'#402514c0':'#c89a587d')
 }
}
function tray(x,y,w,h,r=20,k='black'){
 rect(x-3,y+7,w+8,h+4,r,'#040907aa')
 block(x,y,w,h,r,k)
 rect(x+6,y+6,w-12,h-12,r*.76,grad(x,y,x+w*.18,y+h,'#171918 #0f1312 #161a1a #080c0c'),'#eee6c57e',1.1)
}
// Keep one active set of support layers. Drop the old assembly when changing jobs.
let cache=new Map(), active=0, overlay
function surface(w,h){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h)
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas
}
function layer(key,x,y,w,h,render,version=''){
 let tile=cache.get(key)
 if(!tile||tile.version!==version){
  const cv=surface(Math.ceil(w*1.5),Math.ceil(h*1.5))
  if(!cv){render();return}
  const ctx=c
  try{
   c=cv.getContext('2d')
   if(!c){c=ctx;render();return}
   c.scale(1.5,1.5);c.translate(-x,-y)
   c.lineJoin=c.lineCap='round'
   render()
  }finally{c=ctx}
  tile={version,cv};cache.set(key,tile)
 }
 c.drawImage(tile.cv,x,y,w,h)
}
function texture(){
 if(!overlay){
  const w=900,h=600,cv=surface(w,h)
  if(!cv)return
  const g=cv.getContext('2d')
  if(!g)return
  const z=g.createImageData(w,h)
  let seed=975
  for(let i=0;i<z.data.length;i+=4){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   z.data[i]=z.data[i+1]=z.data[i+2]=(seed>>>28)>8?255:0
   z.data[i+3]=(seed>>>16)%19
  }
  g.putImageData(z,0,0)
  for(let i=0;i<910;i++){
   g.fillStyle=i%2?'#fffcd409':'#04090813'
   g.fillRect(i*171%w,i*47%h,i*97%75+10,1)
  }
  const v=g.createRadialGradient(408,285,192,450,300,560)
  v.addColorStop(0,'#11120b00');v.addColorStop(1,'#02090975')
  g.fillStyle=v;g.fillRect(0,0,w,h)
  overlay=cv
 }
 c.drawImage(overlay,0,0,600,400)
}
function stamp(){
 const press=(D.kind==="press"||D.kind==="turn"?p:0)*41, nums=String(D.value??'0000').match(/[0-9]{4}/g)?.pop()||'0000'
 rect(-1,324,610,85,0,grad(0,324,0,417,'#4f4331 #cfb894 #f6e8c9'))
 ell(299,347,274,26,'#1a130daf')
 local(0,press)
 block(268,-35,64,176,5,'steel',true)
 block(202,-77,196,97,33,'wood')
 block(230,15,140,21,7,'wood')
 block(245,35,110,11,4,'steel')
 end()
 coil(300,45+press,94,68-press,6,6)
 block(244,106,112,21,4,'steel')
 for(const x of [45,500]){
  block(x,110,55,220,11,'steel',true)
  block(x-9,302,73,47,7,'steel');screw(x+27,309,13)
 }
 block(43,106,513,36,11)
 tray(81,123,438,187,17)
 block(22,198,556,26,5)
 for(const x of [22,545]){
  block(x,176,33,66,9,'black',true)
  for(let i=0;i<12;i++)seg(x+3,181+i*5,x+30,181+i*5,'#aeaca688',1.4)
 }
 local(0,press*.87)
 for(let i=0;i<4;i++){
  const x=110+i*96, n=Number(nums[i]),moving=!D.fault&&(i===3||i===2&&nums.endsWith("9")||i===1&&D.fixed&&nums.endsWith("99")||i===0&&D.fixed&&nums.endsWith("999"))
  block(x,122,80,166,8,'rubber')
  c.save();rect(x+3,125,74,159,6,null);c.clip()
  for(let j=-1;j<2;j++){
   const off=j+(moving?.16:.035)*p, y=204+72*off
   rect(x+3,y-35,74,70,5,grad(x,y-35,x,y+35,'#55554b #363935 #272925 #101412'),'#171812',2.6)
   const s=(n-j+10)%10
   text(s,x+42,y+5,65,'#13130f','serif')
   text(s,x+40,y+2,65,'#ede7d4','serif')
  }
  rect(x,122,80,165,5,grad(x,122,x,287,'#050705ed #17180b62 #fefbf318 #eeeccf09 #0a07038d #030502fa'))
  end()
  block(x+80,125,6,159,1,'steel')
  block(x+87,129,10,153,2,'gold')
  c.save();rect(x+86,128,12,154,0,null);c.clip()
  for(let j=-3;j<5;j++){
   let y=202+(j+(moving?.18:.025)*p)*33
   block(x+86,y,14,23,2,'gold');seg(x+86,y+2,x+98,y+2,'#ffe6b388',1.5)
  }end()
 }
 end()
 for(const x of [64,536]){
  disc(x,207,25);screw(x,207,17)
  screw(x,124,9)
 }
 block(86,294,428,29,7,'steel')
 for(let i=0;i<3;i++){
  let x=298+i*96,y=304
  const missed=i===0&&!D.fixed,seat=missed&&D.stage===5&&!D.fault?p:0
  local(x,y,(missed?-.35+.3*seat:-.05)+press*.0034)
  const length=missed?-51-14*seat:-65
  path('M -12 0 L -9 '+length+' l 8 -11 9 1 0 12 -4 3 9 55 Q 5 18 -12 0',grad(-12,0,12,0,'gold'),'#150e09',1.4)
  screw(0,0,10,.3+i);end()
  if(i===0)dirt(x-8,264,17)
 }
 for(const x of [121,480])screw(x,308,10,.5)
 block(96,326,407,16,4,'black')
 if(D.stage>=7&&D.stage<=9){
  block(418,31,150,47,9,'black')
  text('1',443,55,24);text('2',537,55,24)
  block(457,45,63,20,6,'steel')
  screw(469+39*(D.fault?1:D.kind==='dial'?1-p:0),55,15,1,'gold')
 }
}
function pen(){
 const fill=D.stage>=12, returning=D.stage===13
 const tube=D.stage===1?p:returning?1-p:D.stage>1&&D.stage<=12?1:0
 const compression=D.kind==='press'&&!D.fault?smooth(p):0
 const reservoir=fill?(D.stage===12?.12+.95*smooth((p-.65)/.35):.99):.23
 const penInk=tint||'#264562'

 const writing=D.kind==='write',bottled=D.stage===12||D.stage===11&&p>.56
 if(writing){
  rect(-2,-2,610,410,0,grad(0,0,300,400,'#a3957a #eddec4 #fff0d5'))
  for(let j=0;j<6;j++)seg(0,90+52*j,600,90+52*j,'#7a92a355',1.3)
  const trace=p, cycles=18
  for(let i=1;i<=trace*cycles*24;i++){
   if(!ok&&i>60&&(i>148||floor(i/11)%3))continue
   const line=t=>[36+520*t+5*sin(t*tau*cycles),292+24*cos(t*tau*cycles)]
   seg(...line((i-1)/(cycles*24)),...line(i/(cycles*24)),penInk,2.2+1.2*cos(i*tau/24))
  }
  local(36+520*trace+5*sin(trace*tau*cycles),292+24*cos(trace*tau*cycles),-.65)
  c.translate(268,8)
 }else if(bottled){
  block(-52,263,165,195,21,'glass',true);block(-10,235,71,39,6,'glass',true)
  ell(25,237,35,9,'#0a191e','#a9c6bb')
  local(298,192,-.22)
 }else local(298,208,-.22)
 ell(0,63,354,47,'#0e120f90')
 block(-108,-70,423,137,53,'black')
 block(-90,-69,17,135,1,'gold',true)
 block(-67,-66,323,132,22,'steel')
 tray(-62,-56,302,111,18,'gold')
 block(-186,-49,85,96,13,'black')
 block(-149,-56,47,111,9,'black')
 block(-171,-50,13,97,2,'gold')
 const off=58*(D.stage===9?p:D.stage===12?1-p:D.stage>9&&D.stage<12?1:0)
 block(210+off,-50,139,101,9,'steel')
 block(251+off,-71,124,140,49,'black')
 block(253+off,-68,10,136,2,'gold',true)
 // Sac changes as air pressure rises.
 const r=30-17*compression
 block(-62,-37,38,74,5,'steel')
 block(-27,-r,213+compression*6,r*2,r,'rubber')
 c.save();rect(-21,-r+4,201,2*r-8,r-4,'#7f6340');c.clip()
 rect(-24,-r,210,r*2,0,grad(0,-r,0,r,'#0e110ebb #b3a374dd #866339 #35220f'))
 local(-20,r-reservoir*2*r,.22)
 rect(-15,0,245,100,0,penInk)
 seg(-11,0,209,0,'#fff7d29c',1.5);end()
 ell(23,-r*.56,33,1.9,'#fff7d25a');end()
 for(const x of [-53,-38,D.fixed?199:213-(D.stage===5?p*14:0)])block(x,-39,8,78,2,'rubber')
 path('M-180 -41 Q-217 -39 -234 -23 L-268 -8 Q-217 -9 -176 24 Z',grad(-178,-40,-222,18,'gold'),'#341c0e',1)
 path('M-257 -8 Q-220 -25 -193 -28 Q-206 -11 -257 -8',null,'#52351d',1.2)
 circle(-213,-16,4,'#251b0f')
 seg(-214,-16,-267,-8,'#170c07',1.5)
 path('M -177 1 L -255 -1 Q -227 30 -177 34 Z','#1a1d1b','#0b0c0a')
 for(let i=0;i<15;i++)seg(-235+i*3,3,-235+i*3,11+i*1.4,'#626059',1.4)
 const nose=-247-tube*44
 block(nose,1,-nose-56,9,2,'steel')
 if(D.stage===7||fit&&tube){
  const ry=fit?3:8-5*p
  seg(nose+5,ry,nose+35,ry,'#172227',2)
 }
 block(-109,-64,11,128,3,'gold')
 dirt(201,0,17)
 if(!D.fixed){
  for(let i=0;i<3;i++)circle(174+frac(q+i*.33)*24,30-46*frac(q+i*.33),3+i,null,'#fff4d9ac',1)
 }
 if(tube>.7&&fill){ell(nose,8,4,5,penInk,'#c4bda76b');circle(nose-1.4,6,1,'#fff')}
 end()
 if(bottled){
  rect(-48,269,156,150,17,penInk)
  rect(-6,248,64,38,6,penInk)
  ell(27,249,33,6,penInk,'#eceee454',2.4)
  rect(76,278,14,96,6,'#fffcee3f')
 }
 if(ok&&!writing&&D.stage>=14){
  local(282,341,-.04);rect(-325,-28,680,124,0,'#e6d8bb')
  for(let i=0;i<28*(ok?1:max(.08,p));i++){
   if(!D.fixed&&i>2&&i%4)continue
   const x=-214+i*16
   path('M'+x+' 23 q16 -29 11 -29 t-4 24 q4 8 9 5',null,penInk,2)
  }end()
 }
}
function yarn(s,col,width=6){
 path(s,null,'#070a09ac',width+3)
 path(s,null,col,width)
 path(s,null,'#fff3d855',width*.37)
 c.save();c.setLineDash([1,2.35]);path(s,null,'#1116144d',width+.5);end()
}
function sock(){
 const wool=tint||'#ab5339',cream='#d6c09c', dx=47
 ell(300,100,380,84,'#101315','#938573',10)
 ell(300,115,356,72,'#181d1b','#292f2e',12)
 let carrier=-118+836*frac(q*.48+.38)
 for(let col=-7;col<=7;col++){
  const x=300+col*dx,y=167-col*col*1.65
  const missed=col===0&&(!D.fixed||D.fault),delta=x-carrier
  const travel=Math.exp(-((delta/96)**2))
  const top=y+21-115*travel
  block(x-24,y,48,290,4,'steel',true)
  rect(x-13,y+1,26,280,5,'#100f0b')
  // Needle rides in one stationary slot. The latch swings at its rivet.
  local(x,top)
  block(-6,2,12,235,3,'steel',true)
  path('M0 8 C-2 -22 25 -30 19 0',null,'#100f0c',10)
  path('M0 8 C-2 -22 25 -30 19 0',null,grad(0,-20,16,4,'steel'),7)
  let angle=(missed?.46:smooth((delta+50)/106)*2.48)+.45
  arm(0,38,42*sin(angle),38-42*cos(angle),6)
  screw(0,38,4,1.2,'gold');end()
  block(x-23,y+101,45,17,4,'black')
  if(col===0)dirt(x,y+78,17)
 }
 function knit(lo,hi){for(let i=-6;i<=6;i++){
  const x=300+i*dx,y=168-i*i*1.65
  const missed=i===0&&(!fit||D.fault)
  const lift=Math.exp(-(((x-carrier)/96)**2))
  for(let j=hi;j>=lo;j--){
   let v=y+83+j*26
   if(j===0&&!missed)v-=lift*68
   if(j<2&&missed){yarn('M'+(x-28)+' '+v+' q27 13 56 0',cream,6);continue}
   const w=D.fault&&i===1&&j===0?45:15
   yarn('M'+(x-21)+' '+(v+28)+' C'+(x-w)+' '+(v+5)+' '+(x-10)+' '+(v+2)+' '+x+' '+v+' q13 5 20 28',j===3||j===4?wool:cream,10)
  }
 }
 }
 layer('knit',0,178,600,222,()=>knit(1,6),[wool,fit,D.fault].join())
 knit(0,0)
 if(D.kind==='thread'&&D.stage<=9){
  const y=304-147*p
  yarn('M274 283 Q300 '+(y-45)+' 326 283',cream,7)
  arm(300,y-8,495,y-180,8)
  path('M300 '+(y-8)+' q-23 16 -17 -5',null,'#cfccc4',5)
 }
 let h=68+(carrier-300)**2*.0005
 yarn('M -60 172 Q '+(carrier*.35)+' 209 '+carrier+' '+h+' Q '+(carrier+60)+' 48 '+(carrier+115)+' -6',wool,6)
 local(carrier,h)
 block(-14,-190,29,194,12,'gold',true);disc(0,0,13);circle(0,0,6,wool)
 end()
}
const jobs=[null,stamp,button,shutter,pen,sock,apple,label,stapler,calculator,sharpener,
 reel,hub,music,flip,eyelet,driver,candy,meter,shaver,timer]
function tool(){
 if(!(p>0&&p<1))return
 const [x,y]=[null,[295,250],[159,95],[451,149],[494,164],[300,218],[442,345],
  [101,243],[335,65],[180,199],[199,162],[392,230],[322,99],[448,137],[427,89],
  [222,184],[D.kind==='fit'?107:295,206],[354,276],[461,320],[298,93],[282,270]][D.id]||[300,210]
 if(D.kind==='fit'&&D.open&&(!D.fixed||D.id===3&&D.stage===11)){
  local(x-12*(1-p),y-40*(1-p),x>390?-.62:.64)
  for(let dir of [-1,1]){
   local(dir*(15-10*p),-2,-dir*(.069-.028*p))
   path('M-2 0 L -7 -107 L-11 -323 L10 -323 L7 -115 L2 0Z',grad(-7,0,7,0,'steel'),'#262723')
   for(let j=0;j<10;j++)seg(-6,-132-j*6,6,-132-j*6,'#191d1c9c',2)
   end()
  }
  end()
 }else if(D.kind==='brush'){
  local(x-82+p*164,y,.42)
  for(let i=0;i<40;i++){
   const u=i*1.6-32
   seg(u,-85,u-12+9*sin(i),6*cos(i*6.4),i%3?'#c79961':'#926339',2.4)
  }
  block(-35,-138,70,60,5,'steel',true)
  block(-23,-481,46,345,13,'wood',true);end()
 }else if(D.kind==='oil'){
  local(x,y,0.55);block(-3,-128,6,118,3,'steel',true);block(-19,-325,38,210,10,'glass',true);drop(0,-8,3+p*4,9);end()
 }else if(D.kind==='cloth'){
  local(x-91+p*182,y,-.2)
  rect(-55,-32,163,96,29,grad(0,-32,0,64,'#5a6b68 #96a59c #55776e #334939'),'#0c2117')
  for(let i=0;i<23;i++)seg(-46,-18+i*3,94,-26+i*3,'#ccc5aa4c')
  end()
 }
}
export function draw(ctx,data){
 c=ctx;D=data;stroke=clamp(D.p||0)
 if(active!==D.id){cache.clear();active=D.id}
 // Cleaning contact doesn't turn the crank or actuate the press.
 const cleaning=/^(brush|cloth|oil)$/.test(D.kind)
 p=cleaning?0:stroke
 q=cleaning?0:D.phase||0
 a=q*tau
 tint=/^#(?:[a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(D.color)?D.color:null
 ok=D.good;clean=D.clean||ok;fit=D.aligned||ok
 c.save()
 c.beginPath();c.rect(0,0,600,400);c.clip()
 c.lineJoin=c.lineCap='round'
 rect(0,0,600,400,0,grad(40,0,520,480,'#3f5149 #243a33 #172a24 #101c19'))
 jobs[D.id]?.()
 p=stroke;tool()
 texture()
 c.restore()
}
function button(){
 const slide=D.fault&&D.fixed?154:118, travel=D.stage===0||D.stage===11?p:frac(q+.18), drift=D.fixed?0:19
 const around=(t,r=24)=>{
  let z=frac(t)*4,b=PI*(z-floor(z))+PI*.5
  if(z<1)return [slide-z*slide*2,r]
  if(z<2)return [-slide+r*cos(b),r*sin(b)]
  if(z<3)return [-slide+(z-2)*slide*2,-r]
  return [slide-r*cos(b),-r*sin(b)+drift*sin(b-PI*.5)**2]
 }
 let [x,y]=around(travel)
 const X=300+x,Y=105+y
 if(D.kind!=='turn'){x=0;y=0}
 tray(29,9,542,193,49)
 block(75,39,450,131,65,'steel')
 rect(107,56,386,98,49,grad(0,52,0,154,'#121617 #3b4544 #0d1010'),'#161912',4)
 rect(300-slide-46,59,slide*2+92,92,46,null,grad(60,0,493,0,'gold'),15)
 for(let i=0;i<82;i++){
  const h=i/82,u=around(h,43),v=around(h,49)
  seg(300+u[0],105+u[1],300+v[0],105+v[1],'#18140f',2.2)
 }
 arm(483,41,X,Y,17)
 gear(X,Y,19,12,-a*12)
 for(let i of [54,546])screw(i,107,13)
 screw(483,41,12);dirt(159,95,21)
 rect(0,210,600,190,0,grad(0,210,0,423,'#675b46 #d2bc98 #e6d1ac #a78d69'))
 layer('weave',0,210,600,190,()=>{
 for(let i=0;i<600;i+=3)seg(i,210,i,400,'#57402543')
 for(let i=0;i<190;i+=4)seg(0,210+i,600,210+i,'#f5e6c647')
 })
 local(300-x,315-y)
 block(-212,-79,32,159,8);block(180,-79,32,159,8)
 rect(-151,-33,302,66,33,null,'#fffcefbe',3)
 for(let i=0;i<100*(D.stage===11||D.stage===0?travel:1);i++){
  let b=around(i/100,16),d=around(i/100+.003,33)
  seg(...b,...d,tint||'#233e45',3.9);seg(...b,...d,'#f7eed655',1.2)
 }end()
 if(D.stage===12||D.stage===13){
  seg(300-x-119,315-y,300-x-119+238*(D.stage===12?p:1),315-y,'#413523',5)
 }
 if(D.stage===2||D.stage===13){
  local(300,313);c.scale(1,1-p*.84)
  disc(0,0,127,'paper');ring(0,0,111,8,'paper')
  for(let n of [0,1,2,3])circle(23*(n%2?1:-1),23*(n>1?1:-1),10,'#352813')
  end();return
 }
 const height=277+38*cos(a*62)
 block(295,176,10,height-176,4,'steel',true)
 block(282,173,36,68,6,'steel',true)
 ell(300,height-8,2.4,5.1,'#0e201f')
 seg(300,height-6,300,314,tint||'#1c4449',2)
}
function shutter(){
 const aperture=/^(press|snap)$/.test(D.kind)?smooth((p-.46)/.54):
   /^(test|slide)$/.test(D.kind)?sin(p*PI)**2:0
 const yaw=D.fixed?0:.14
 block(86,-30,428,470,48,'black',true)
 circle(299,-98,155,grad(172,-90,366,31,'glass'));ring(299,-98,133,27)
 const x=298,y=214
 disc(x,y,179,'black');ring(x,y,172,8)
 for(let i=0;i<84;i++){
  local(x,y,i*tau/84);seg(0,-162,0,i%7?-154:-149,'#f1e0c588',1.6);end()
 }
 ring(x,y,138,24,'black')
 circle(x,y,122,'#ffefb2')
 c.save();c.clip()
 for(let i=0;i<5;i++){
  local(x,y,i*tau/5);c.translate(0,-107);c.rotate(-aperture*.96-(i===2?yaw:0))
  path('M-19 -37 Q-98 78 -7 115 Q74 141 137 66 Q79 -50 -19 -37',grad(0,0,62,119,'#343939 #22282a #0d1214 #303336'),'#74786e')
  screw(0,0,6);end()
 }
 end()
 if(!D.fixed&&aperture<.5)path('M253 196 Q298 170 338 192 Q293 182 253 196','#fff4cb')
 arm(454,139,471,239+aperture*44,17,'gold');screw(454,139,13)
 coil(475,243+aperture*40,22,77-aperture*40,7,3)
 screw(475,325,11);dirt(451,149)
 for(let x of [112,488])screw(x,365,10)
 if(D.stage>=9&&D.stage<=12||D.fault&&D.fixed){
  tray(26,55,185,142,15)
  rect(40,71,157,111,3,'#d3d8ba')
  for(let i=0;i<7;i++){
   let m=59+19*i,k=fit?0:12*(1-p)+3
   seg(m,92,m,126,'#20232b',3);seg(m+k,126,m+k,161,'#20232b',3)
  }
 }
}
function apple(){
 const timber=D.stage>=2&&D.stage<9, progress=D.stage===13?p:D.stage===0?.67+.33*p:frac(q*.43), off=timber||D.fixed?0:6*cos(a)
 block(-10,165,620,27,8)
 for(let i=0;i<33;i++)seg(i*5,168,i*5+6,190,'#110f0b',2.5)
 block(32,37,59,308,18,'black',true);disc(60,178,39);screw(60,178,25,a,'gold')
 const sx=295
 local(sx,160+off)
 const fruit='M-114 22 C-134 -51 -86 -129 -17 -119 C32 -129 116 -85 115 -2 C121 101 37 135 -17 119 C-91 109 -134 76 -114 22'
 path(fruit,grad(-54,-123,42,122,timber?'wood':tint==='#2f774f'?'#37481b #e5e876 #96a934 #5c6c21 #293116':'#6a2112 #f58d52 #a7391e #6a1911 #431409'),'#27180a',2)
 c.save();c.clip(new Path2D(fruit))
 for(let i=0;i<130;i++){
  let n=i*17.7
  circle(111*cos(n),105*sin(i*73+a),1.4,'#f7cd8d63')
 }
 if(!timber){
  for(let i=0;i<17*progress;i++){
   if((D.fault||!D.fixed)&&i===7)continue
   let xx=-118+i*14
   path('M'+xx+' -125 q33 122 0 251',null,grad(0,-125,0,132,'#b69c58 #fff0aa #efce7e #9a703c'),15)
  }
 }
 end();ell(-32,-81,33,10,'#fffad731');end()
 const xx=197+201*progress,yy=160+Math.sqrt(max(0,123**2-(xx-sx)**2))+off+(D.fixed?0:20)
 local(443,361)
 block(-374,-15,481,36,8,'black')
 end()
 arm(443,351,xx,yy+17,29,'steel')
 block(xx-14,yy-4,26,31,5,'steel',true)
 screw(xx,yy+13,7);disc(443,351,32,'black');screw(443,351,18,a/5,'gold');dirt(442,345)
 coil(495,231,28,107,9)
 if(!timber){
  path('M'+xx+' '+yy+' q34 20 -13 48 q-64 20 -28 48 q35 21 -38 51',null,grad(0,245,0,410,'red'),13)
  path('M'+xx+' '+yy+' q34 20 -13 48 q-64 20 -28 48 q35 21 -38 51',null,'#ffba6f70',3)
 }
}
function label(){
 const squeeze=D.kind==='press'?(D.stage===2?p*.5:p):0
 block(75,-45,457,468,77,'black')
 const x=277,y=103,r=157
 disc(x,y,r,'black');ring(x,y,146,8)
 local(x,y,a)
 for(let i=0;i<37;i++){
  local(0,0,tau*i/37);seg(-10,105,-10,140,'#080c0b',1.4)
  text('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'[i],0,124,22)
  seg(0,148,0,155,'#c8b697',3);end()
 }
 end()
 disc(x,y,87);disc(x,y,81,'black');ring(x,y,63,6);screw(x,y,27,a)
 block(212,255,137,64,10,'steel')
 for(let i of [99,455]){
  disc(i,220,35,'rubber');screw(i,220,16,D.fixed?a:0)
 }
 local(108,288,D.fault&&D.fixed?.12:0)
 const shift=D.fixed?frac(q)*31:0
 rect(-113,-33,616,66,0,tint||'#215167','#030b0d',3)
 seg(-110,-30,493,-30,'#ffffff8a')
 const marks=String(D.value||'KK').slice(-9)
  .slice(0,D.stage===13?max(1,Math.ceil(p*String(D.value).length)):9)
 for(let i=0;i<marks.length;i++){
  const xx=177-(marks.length-i-1)*(D.fixed?34:17)-shift
  text(marks[i],xx+2,3,38,'#041016');text(marks[i],xx,0,38)
 }
 end()
 arm(287,323-22*squeeze,478,359-56*squeeze,32,'steel')
 screw(287,323-22*squeeze,13);screw(478,359-56*squeeze,11)
 block(247,325-23*squeeze,61,96,10,'gold',true)
 path('M260 219 L294 219 L277 241 Z','#d74d37','#5b100c')
 dirt(101,243)
 if(D.kind==='cut')block(468,87+p*135,24,112,3,'steel',true)
}
function stapler(){
 const d=smooth((p-.2)/.52), press=smooth((p-.65)/.35)
 tray(9,23,582,240,56)
 const vx=133,vy=144
 disc(vx,vy,110,'steel')
 for(let i=0;i<18;i++)ring(vx,vy,92-i*3.3,3,'steel')
 local(vx,vy,D.fixed?a*.35:0)
 for(let i=0;i<3;i++){local(0,0,i*tau/3);arm(0,0,0,-101,11);end()}end()
 disc(vx,vy,36);screw(vx,vy,23,a,'gold')
 for(let xx of [257,368]){
  block(xx,41,28,96,5,'steel',true);screw(xx+14,111,9)
 }
 rect(23,333,580,48,4,'#dcd1b5')
 for(let j=0;j<3;j++)seg(30,335+j*6,599,335+j*6,'#907652')
 block(397,352,220,63,9,'black')
 block(420,348,153,19,6,'steel')
 const w=D.fault?428:455, has=D.fixed||D.stage===6&&p>.85
 const wire='M132 51 L'+(has?w:324)+' 51'
 path(wire,null,'#14140f',7);path(wire,null,'#fff7e7',3)
 block(294+21*p,45,47,46,4,'gold')
 screw(314+21*p,74,10);dirt(335,65)
 block(413,2,166,94+press*195,19,'black')
 block(442,61,108,41+d*40+press*182,5,'steel',true)
 if(has){
  local(496,109+d*45+press*173)
  let rad=PI*d/2
  const s='M'+(-43-34*cos(rad))+' '+34*sin(rad)+' L-43 0 L43 0 L'+(43+34*cos(rad))+' '+(D.fault?13:34)*sin(rad)
  path(s,null,'#131713',9);path(s,null,'#f4eedf',5);end()
 }
 for(let xx of [427,565])screw(xx,80,10)
 if(D.stage===13&&ok){
  local(314,228,-.08)
  rect(-303,-125,640,324,9,grad(-120,-140,154,120,'paper'))
  for(let dir of [-1,1]){
   circle(dir*84,-2,7,'#201910');arm(dir*84,-2,dir*14,-4,9)
  }end()
 }
}
function calculator(){
 tray(30,19,540,359,30)
 let digits=(String(D.fault&&D.fixed?'1009':D.stage===9?'0999':D.value||'0000').match(/[0-9]+/g)?.pop()||'0999').slice(-4).padStart(4,'0')
 for(let i=0;i<4;i++){
  let x=155+i*96,n=+digits[i],step=smooth((p-(3-i)*.16)/.26)
  block(x-43,46,79,118,8,'paper')
  c.save();rect(x-41,49,74,111,5,null);c.clip()
  for(let k=-1;k<=1;k++){
   const lead=(D.fixed||i>0)&&p>0&&D.kind==='turn'?(D.stage===1?(i===3?9*step:0):step):0
   text((n+k+floor(lead)+10)%10,x-4,105+(k-frac(lead))*82,67,'#2e2720','serif')
  }
  rect(x-41,49,74,111,5,grad(0,49,0,160,'#1f180cd1 #eddfb828 #f7f5cb10 #120e029c'));end()
  block(x+35,45,13,124,3,'gold')
  const endX=x+32+((D.fixed||i!==0)?step*14:-17+(D.stage===8?p*15:0))
  arm(x+23,220,endX,151,13)
  screw(x+23,220,10)
  if(!i)dirt(x+24,199)
 }
 block(21,275,584,38,6,'steel')
 local(D.fault&&D.fixed?-89:D.stage===10?-89*(1-p):0,0)
 for(let i=0;i<4;i++){
  const x=155+i*96
  block(x-33,241,66,107,8,'gold')
  for(let j=0;j<6;j++){
   const b=j*PI/3+a, z=cos(b)
   if(z<0)continue
   block(x-27,288+sin(b)*42,54,10*z+1,1,'steel')
  }
  path('M'+(x-9)+' 364 l9 -11 9 11Z','#db6843')
 }
 end()
 for(let x of [65,534]){
  screw(x,72,16);screw(x,334,16)
 }
}
function sharpener(){
 if(D.stage===12&&D.kind==='write'){
  rect(0,0,600,400,0,grad(0,0,600,400,'paper'))
  const leaf='M122 319 Q124 66 461 54 Q493 265 122 319'
  path(leaf,null,'#6f685b',2)
  c.save();c.clip(new Path2D(leaf))
  for(let j=0;j<176*p;j++){
   const x=124+j*2
   seg(x-48,347,x+63,45,j%2?'#49453e74':'#5e554836',1.7)
  }
  seg(88,345,461,54,'#4c463d',2.6)
  for(let j=1;j<12*p;j++){
   const x=112+j*29,y=328-j*22
   for(let dir of [-1,1])seg(x,y,x+42+dir*56,y-25+dir*48,'#766a5d',1.8)
  }
  end()
  seg(88,345,124,317,'#4c463d',2.6)
  local(120+p*341,319-p*265-42*sin(p*tau*8),-.84)
  path('M0 0 L91 -21 L91 21Z',grad(0,-21,0,21,'#977249 #e1bf99 #ad8458'))
  path('M0 0 L25 -6 L25 6Z','#151a19')
  block(90,-21,465,42,4,'#854d1c #eda635 #ffce6e #713920')
  end();return
 }
 let tick=D.fixed?floor(q*6)*tau/8:0
 block(0,83,588,241,81,'black')
 block(-25,173,362,54,2,'#744111 #ffce76 #efb342 #a75a25')
 let turn=D.fixed&&!D.fault?tick:0
 if(cos(turn)>-.09)seg(-3,200+21*sin(turn),288,200+21*sin(turn),'#222623',4)
 const len=D.fixed?88:42
 path('M296 173 L'+(296+len)+' 196 l0 8 L296 227 Z',grad(0,173,0,227,'#885025 #f2d4a2 #ac7144'),'#30200f')
 path('M'+(284+len)+' 192 l24 8 -24 8Z','#202020')
 block(92,122,128,155,24,'steel')
 block(152,117,42,165,5,'gold')
 for(let i=0;i<8;i++){
  const b=tick+tau*i/8
  if(cos(b)<-.14)continue
  block(185,190+sin(b)*87,73,16,5,'steel')
 }
 local(427,201,a)
 for(let j=0;j<6;j++){
  local(0,0,tau*j/6)
  path('M -25 -26 L-25 -149 L-6 -184 L14 -171 L6 -146 L26 -22Z',grad(-25,0,26,0,'steel'),'#111c1a',1.7)
  seg(-19,-143,-19,-41,'#fffbe7bd',3);end()
 }end()
 disc(427,201,47);screw(427,201,25,a)
 dirt(199,162)
 for(let i=0;i<(ok?17:9);i++){
  const z=frac(i*.124+q*.61),x=276+i*6.1
  local(x,243+132*z,z*9)
  path('M -18 -8 Q-16 10 1 5 Q18 -4 9 -16 Q-4 -22 -5 -9',null,grad(0,-21,0,7,'#d1984d #edd9b9 #9c5f25'),5)
  end()
 }
}
function reel(){
 const h=(D.fixed?cos(a*.51):.91)*41
 const x=192,y=176+h
 block(171,-4,46,391,7,'steel',true)
 tray(354,76,245,239,76)
 const pt=[466+41*sin(a*.51),204+41*cos(a*.51)]
 gear(466,204,100,32,-a*.51,'gold')
 block(391,191+h,144,25,11,'steel')
 rect(406,198+h,117,11,5,'#101415')
 arm(402,204+h,200,204+h,16)
 screw(...pt,11);screw(394,204+h,10)
 dirt(392,210+h)
 block(77,333,249,83,33,'black')
 disc(191,339,46);screw(191,339,21,a)
 let angle=a*2.2,bail=sin(angle)
 function line(){
  const bx=192+147*cos(angle),by=127+44*bail
  path('M192 354 Q '+(bx+29)+' 363 '+bx+' '+by,null,'#1a1711',17)
  path('M192 354 Q '+(bx+29)+' 363 '+bx+' '+by,null,grad(bx,0,bx+84,0,'steel'),12)
  disc(bx,by,15,'gold');screw(bx,by,8)
  const loose=D.fixed&&D.fault?95:2
  path('M -10 9 Q '+(bx+loose)+' '+loose+' '+bx+' '+by+' Q '+(bx+loose)+' '+(by+loose)+' 185 '+by,null,'#f1ead5',2)
 }
 if(bail<0)line()
 block(99,y-73,186,151,4,'black',true)
 for(let i=0;i<66;i++){
  let w=80+(!D.fixed?24*(1-i/65):0)
  seg(x-w,y-70+i*2.17,x+w,y-67+i*2.17,grad(x-w,0,x+w,0,'#363e33 #abaf87 #e4e4c9 #808c73 #35392e'),2.1)
 }
 for(let j of [-1,1])block(74,y-12+80*j,235,24,6,'gold')
 block(113,y-127,158,33,11,'black',true)
 if(bail>=0)line()
}
function hub(){
 const x=245,y=200, gearNumber=String(D.value||'')
 let ratio=gearNumber.includes('270')||gearNumber.includes('¾')?.75:gearNumber.includes('480')||gearNumber.includes('⅓')?4/3:1
 if(D.stage>=12)ratio=[.75,1,4/3][D.stage-12]||1
 const coast=[0,3,4,5,7,11].includes(D.stage)
 const shell=D.fault?.1:D.stage>=12?tau*p*ratio:a*ratio
 block(188,175,441,50,5,'steel')
 block(479,126,121,146,13,'black')
 block(493,167,124,60,8,'steel')
 block(490+17*(ratio-1),181,93,32,3,'gold')
 for(let i=0;i<7;i++)ring(495+i*19,196,9,3)
 disc(x,y,189,'steel');circle(x,y,168,'#191e1e');ring(x,y,155,24,'gold')
 local(x,y,shell)
 for(let i=0;i<28;i++){
  local(0,0,i*tau/28);path('M-16 -148 L10 -148 L-14 -133 Z','#a18556','#f6d69c');end()
 }
 seg(0,-189,0,-160,'#932f19',7);end()
 gear(x,y,61,18,0,'steel')
 local(x,y,coast?0:a*.625)
 for(let j=0;j<3;j++){
  local(0,0,tau*j/3);gear(87,0,33,10,coast?0:-a*1.125);arm(0,0,87,0,13);screw(87,0,11);end()
 }
 disc(0,0,31);screw(0,0,19,1);end()
 for(let i=0;i<2;i++){
  local(x,y,PI*i+.43)
  let lifted=i===0&&!D.fixed
  const yy=lifted?-106:-135-10*frac(q*28)+18*(D.kind==='press'?p:0)
  arm(-36,-100,31,yy,20,'steel')
  coil(-3,yy+14,16,max(7,-84-yy),4,2)
  screw(-36,-100,13);if(!i)dirt(17,-115,14);end()
 }
 seg(x,4,x,14,'#f2ead4',4)
}
function music(){
 const phase=D.fixed&&!D.fault?q:q-.077*sin(q*tau*2)
 if(!D.open)block(-20,-63,650,523,4,'wood')
 tray(25,17,551,371,25,'gold')
 block(38,118,541,39,5)
 block(96,44,317,171,9,'gold')
 for(let i=0;i<18;i++){
  const x=111+16.7*i, t=frac(phase*2+i*.31)
  for(let j=0;j<3;j++){
   const b=(t+j/3)*tau
   if(cos(b)<0)continue
   const y=129+86*sin(b)
   seg(x+2,y,x+3,y+11*sin(b),'#462d19',4);seg(x,y,x,y+10*sin(b),'#f2d383',3)
   circle(x,y+10*sin(b),2,'#fff9da')
  }
  const len=141-i*.91,sprung=(cos((t*3-.61)*tau)>0?sin(t*18*PI)*Math.exp(-8*frac(t*3-.61)):0)*6
  local(x,334,sprung*.005)
  block(-6,-len,12,len+9,1,'steel',true)
  seg(-5,-len,-5,-len+4,'#fff2d8',2)
  block(-5,-61,10,48,2,'black',true);end()
 }
 block(88,323,331,43,6)
 for(let x of [117,256,392])screw(x,344,14)
 block(440,40,20,296,6,'gold',true)
 gear(494,275,62,23,phase*tau*3,'steel');gear(493,183,36,12,-phase*tau*5.75)
 local(499,93,phase*tau*23)
 block(-49,-9,98,18,5,'steel')
 for(let j of [-1,1])block(-16+31*j,-24,32,48,5,'black')
 screw(0,0,10);end()
 arm(550,141,461,fit?149:111+(D.stage===8?p*38:0),11);screw(550,141,10)
 if(!D.fixed){
  const h=D.stage===6?p*43:0
  path('M385 101 Q398 123 422 '+(114-h)+' Q441 122 433 148',null,'#b27848',3)
 }
 dirt(448,137)
}
function flip(){
 const raw=String(D.value||'12:58').match(/(\d{1,2}):(\d{2})/),h=raw?+raw[1]:12,m=raw?+raw[2]:58
 block(-20,18,640,361,65,'wood')
 tray(23,45,554,308,38,'black')
 block(0,189,600,22,4)
 for(let i=0;i<2;i++){
  let x=174+i*251,num=i?(D.fault&&D.fixed?59:m):D.fault&&D.fixed?1:h
  const step=i||m===59?(D.fixed?D.kind==='turn'?p:0:min(.38,D.stage>0?.38:p)):0
  const next=i?(num+1)%60:(num%12+1), s=cos(PI*step)
  function card(v){
   block(-117,-119,234,238,9,'black')
   rect(-112,-114,224,228,7,grad(0,-113,0,114,'#161c1c #29302e #101414'))
   text(String(v).padStart(2,i?'0':' '),0,8,178,'#eee7cf','sans-serif','500')
  }
  local(x,200)
  c.save();rect(-119,-121,238,120,0,null);c.clip();card(step?next:num);end()
  c.save();rect(-119,0,238,120,0,null);c.clip();card(num);end()
  if(abs(s)>.012){
   c.save();c.scale(1,abs(s));rect(-119,s>0?-120:0,238,120,0,null);c.clip()
   card(s>0?num:next)
   rect(-117,-119,234,238,9,'rgba(0,0,0,'+(.65-.65*abs(s))+')');end()
  }
  rect(-116,-3,232,6,1,'#000')
  for(let x of [-116,107])block(x,-13,10,26,2)
  block(-15,-143,30,34,5,'gold',true);screw(0,-133,6)
  if(i)dirt(3,-111,15);end()
 }
 for(let x of [27,573])screw(x,200,12)
}
function eyelet(){
 const d=D.kind==='press'?smooth((p-.33)*1.5):0,x=D.fixed&&!fit?278:300
 block(397,-33,124,413,23,'black',true)
 block(72,338,499,89,31,'black');block(232,308,137,30,6)
 rect(83,293,451,29,4,grad(0,293,0,322,'#ebdbb3 #ceb58a #e7d3b5'),'#7c6948')
 block(263,-139+160*d,75,276,13,'steel',true)
 block(246,73+160*d,108,50,9,'black',true)
 block(286,103+160*d,28,48,8,'steel',true)
 coil(300,-80,123,145+160*d,10,5)
 // Feed track moves one eyelet at a time and stops clear of the descending tool.
 local(65,23,.81)
 block(-193,-41,454,82,13,'steel')
 rect(-190,-27,463,54,8,'#141711')
 for(let j=0;j<8;j++){
  const u=240-j*46+(D.fixed?clamp(p*3)*44:0)
  if(j===0&&!D.fixed)disc(u,0,23,'gold')
  else ring(u,0,17,10,'gold')
 }
 if(!D.fixed)ring(239,0,11,3,'steel')
 dirt(224,0,15);end()
 if(D.fixed&&D.stage<13){
  const feed=D.stage>6&&D.kind!=='press'?1:clamp(p*3)
  const xx=238+(x-238)*feed,yy=210+75*feed
  block(xx-17,yy-18+12*d,34,21-11*d,3,'gold',true)
  block(xx-27,yy,54,12,4,'gold')
 }
 screw(459,86,24);screw(459,227,24)
 if(D.kind==='thread'){
  local(147,312,-.14);rect(-105,-69,195,145,18,'#edcf97','#312410',2)
  circle(29,-9,17,'#10211d');ring(29,-9,22,14,'gold')
  yarn('M 30 -8 Q 22 -77 -36 -51 Q -105 -31 -132 '+(-27-89*p),tint||'#ad7334',10);end()
 }
}
function driver(){
 const reverse=D.stage===13||D.stage===2
 const v=D.fixed&&!D.fault?(reverse?-a:a):min(.16,p)*tau
 const shift=(D.kind==='press'?p:D.stage===1?1-p:0)*88
 const depth=D.stage===12?1:D.fixed&&D.kind==='press'?(reverse?1-p:p):min(.13,p)
 local(188+58*depth,205,-.12)
 block(-411,-49,321+shift,98,31,'red')
 block(-158+shift,-58,113,116,13,'steel')
 block(-46+shift,-32,226-shift,64,5,'steel')
 c.save();rect(-46+shift,-32,225-shift,64,4,null);c.clip()
 for(let i=-2;i<6;i++){
  for(let side of [-1,1]){
   const x=-86+i*72+frac(v/tau)*72
   local(x,0);c.scale(1,side)
   path('M0 -41 C46 -21 24 31 82 39',null,'#25241e',8)
   path('M0 -41 C46 -21 24 31 82 39',null,'#a99469',2)
   end()
  }
 }
 end()
 block(-64+shift,-50,32,100,4,'gold')
 block(-138+shift,-65,77,21,5,'black')
 block(-129+shift+(D.fault?13:0),-84,30,26,7,'steel')
 block(148,-44,48,88,7,'black')
 block(185,-13,53,26,4)
 block(297-58*depth,-270,180,599,10,'wood',true)
 block(227,-37,19,74,6,'gold')
 block(244,-12,75,24,6,'gold')
 for(let i=0;i<10;i++)seg(249+i*7,-11,254+i*7,11,'#47230c',2)
 if(D.open){
  block(-128,-50,77,99,5,'black')
  for(let z of [-1,1]){
   arm(-119,z*31,-62,z*(z===1&&!D.fixed?29:14),11,'gold')
   screw(-119,z*31,7)
  }
 }
 dirt(79,12);end()
 // End-on view of the same turning screw.
 circle(500,83,63,'#291608');circle(500,83,60,grad(438,23,555,139,'wood'))
 screw(500,83,40,v,'gold')
}
function marble(x,y,r,color){
 let g=c.createRadialGradient(x-r*.38,y-r*.51,r*.02,x,y,r)
 g.addColorStop(0,'#fffbe8');g.addColorStop(.17,color);g.addColorStop(.74,color);g.addColorStop(1,'#281c18')
 circle(x,y+3,r+1,'#080d0c88');circle(x,y,r,g,'#211c19');ell(x-r*.39,y-r*.46,r*.23,r*.11,'#ffffff82')
}
function candy(){
 const colors=['#d46942','#d7b34c','#759d73','#b9423a','#cf785a','#9c756d']
 block(24,-103,550,546,46,'red',true)
 rect(50,-105,500,256,57,grad(0,0,520,5,'glass'))
 for(let j=0;j<3;j++)for(let i=0;i<10;i++){
  marble(77+i*49+(j%2)*23+sin(a+i)*1.6,15+46*j+1.4*sin(i*18+a),26,colors[(i*17+j*3)%6])
 }
 rect(71,-36,19,133,8,'#fffced42')
 tray(30,127,539,250,37)
 const drop=ok&&D.stage>=12,s=D.kind==='turn'||D.kind==='test'?smooth(p/.8):0
 const sweet=tint||colors[1]
 block(329,247,104,143,16,'black')
 rect(345,253,71,124,10,'#0d1212')
 disc(382,222,113,'steel')
 local(382,222,(drop?PI/2:.81)*s-.58*(D.fault?1:0))
 for(let i=0;i<4;i++){
  local(0,0,PI*i/2)
  circle(67,0,32,'#171817','#ebe1b7',2)
  if(i===0&&(!drop||p<.8))marble(67,0,27,sweet);end()
 }
 end()
 if(drop&&p>=.8)marble(382,289+69*smooth((p-.8)*5)-11*max(0,sin((p-.91)*35)),27,sweet)
 if(!D.fixed){
  local(386,320,.22);rect(-34,-17,68,34,2,'#ac8556')
  seg(-30,-10,28,-10,'#332e24',2);end()
 }
 screw(382,222,21,a)
 disc(151,253,91);ring(151,253,75,12,'black')
 local(151,253,D.stage===0?0:a)
 block(-72,-16,144,32,12,'steel')
 block(-31,-66,62,10,4,'rubber')
 screw(0,0,11);end()
 if([0,1,11].includes(D.stage)){
  const small=D.stage===0,y=65+120*(small?sin(PI*p):p)
  disc(151,y,small?24:34,'gold')
  text(small?'S':'1',151,y,22,'#432f1a')
 }
 dirt(354,276)
}
function meter(){
 const t=D.kind==='wind'?1-p:D.kind==='turn'||D.kind==='snap'?p:1
 const flag=D.fixed&&t>.92?smooth((t-.92)*12.5):0
 disc(300,279,279,'steel')
 circle(300,276,241,'#dcd3b8','#181710',7)
 for(let j=0;j<=60;j++){
  local(300,276,-1.14+j*2.28/60)
  seg(0,-230,0,j%5?-217:-207,'#291b14',j%5?2:4)
  if(j%10===0)text(j,0,-181,27,'#26231b')
  end()
 }
 local(300,276,1.14-(D.fixed&&!fit?2.24:2.28)*t)
 path('M-13 22 L-3 -208 L4 -208 L14 22 Q0 41 -13 22Z',grad(-14,0,14,0,'red'),'#48251a')
 end()
 disc(300,276,28);screw(300,276,16)
 tray(50,300,500,175,29)
 gear(159,348,67,30,a*.35);gear(259,348,40,18,-a*.584,'steel')
 arm(283,327,481,319-22*p,14);screw(306,324,11)
 coil(455,310,24,66,6,3);screw(475,340,14)
 c.save();rect(83,48,427,296,21,null);c.clip()
 local(471,332,-1.49+flag*1.49)
 block(-287,-133,264,82,12,'red')
 text('EXPIRED',-157,-88,48,'#f5deab','sans-serif')
 arm(-33,-85,0,0,14,'gold');end();end()
 if(D.kind==='slide'&&!D.open){
  block(519,38,65,46,10,'steel')
  block(528,54,46,10,3,'rubber')
  disc(551,80+222*p,22,'steel');text(1,551,80+222*p,20,'#302418')
 }
 dirt(461,320)
}
function shaver(){
 const shift=D.fixed?sin(a*9)*11:D.fault?0:5*max(0,sin(a*9))
 block(44,202,512,242,56,'black',true)
 tray(58,186,484,257,52,'gold')
 gear(169,304,86,31,a,'steel');gear(302,301,56,20,-a*1.55)
 gear(390,301,38,14,a*2.21,'steel')
 const x=302+13*sin(-a*1.55), y=301+13*cos(-a*1.55)
 arm(x,y,303+shift+(D.fault&&!D.fixed?32:0),113,22,'steel')
 local(0,D.open&&!D.fixed?-22:0)
 screw(x,y,10)
 block(27,65,546,144,42,'black')
 block(51,92,498,90,15,'steel')
 local(300+shift,125)
 block(-231,12,462,32,4,'steel')
 for(let i=0;i<24;i++)block(-230+i*19, -46,13,78,4,'steel',true)
 end()
 if(!D.open||D.fixed&&D.fault){
  local(50,65,D.fault?-.052:0);c.translate(-50,-65)
  block(50,65,500,107,22,'steel')
  for(let i=0;i<42;i++)rect(65+i*11.4,74,5,68,3,'#1a1a18');end()
 }else{
  for(let i=0;i<25;i++)block(59+i*19,62,9,32,4,'gold',true)
 }
 if(D.stage>=10||!clean)for(let i=0;i<68;i++){
  const px=60+i*6.9, z=frac(i*.21)
  if(D.fixed&&i<68*p)seg(px,178+130*frac(q+i*.06),px+9*z,183+130*frac(q+i*.06),'#dfd0b5',1.5)
  else seg(px,72,px+18*z-9,47-z*24,'#eadaa6',2)
 }
 screw(78,171,12);screw(522,171,12);dirt(298,93);end()
}
function timer(){
 // Finished strips remain visible while being pulled free and tucked away.
 const finale=ok&&D.stage===0, stage=finale?16:D.stage
 const reading=String(stage>=14?'14:18':stage>=12?'14:06':D.value||'14:06').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/)
 const hh=reading?+reading[1]:14,mm=reading?+reading[2]:32,ss=reading?+reading[3]||0:8
 layer('case',0,0,600,400,()=>{
 block(-50,-41,698,464,68,'wood')
 tray(14,16,572,368,29,'gold')
 const x=158,y=149
 disc(x,y,124,'gold')
 circle(x,y,108,grad(67,25,150,269,'paper'),'#312611',4)
 for(let j=0;j<60;j++){
  local(x,y,tau*j/60)
  seg(0,-104,0,j%5?-100:-96,'#28241c',1.6)
  end()
  if(j%5===0)text(j/5||12,x+83*sin(tau*j/60),y-83*cos(tau*j/60),21,'#191f1a','serif')
 }
 })
 const x=158,y=149
 for(let [ang,len,w] of [[(hh+mm/60)/12,52,6],[mm/60,73,4],[(ss+p)/60,84,2]]){
  local(x,y,ang*tau);seg(0,11,0,-len,w<3?'#a3301e':'#191b1b',w);end()
 }
 screw(x,y,7,0,'gold')
 const tx=438,ty=157,dropping=stage===12||stage===14, striking=stage===13||stage===15
 const rot=!fit&&stage>=9?.38:(stage>=16?2:stage>=14?1:0)*tau/8+(striking?smooth((p-.6)/.4)*tau/8:0)
 disc(tx,ty,123,'steel');ring(tx,ty,110,8,'gold')
 local(tx,ty,rot)
 for(let j=0;j<8;j++){
  local(0,0,j*tau/8)
  circle(0,-74,24,'#0b1211','#decd9e',2)
  text(j+1,0,-37,16)
  if(j===0&&(stage>12||stage===12&&p>.31)||j===7&&(stage>14||stage===14&&p>.31))ring(0,-74,14,8,'gold')
  end()
 }
 end()
 screw(tx,ty,23,rot,'gold')
 if(dropping&&p<.31&&p>0)ring(tx,269*p,14,8,'gold')
 path('M424 31 L452 31 L438 49Z','#b54124')
 local(293,319-(finale?p*127:0),D.fault&&!D.fixed?.095:0)
 rect(-298,-38,637,78,2,grad(0,-41,0,40,'#9e9471 #f1e6c7 #ebdfbe #baad8c'))
 for(let i=-20;i<21;i++)for(let z of [-1,1])circle(i*16,30*z,1.8,'#4d4231')
 const imprint=[hh,mm].map(v=>String(v).padStart(2,'0')).join(':')
 if(stage<=11&&!D.fault)text(imprint,-132,D.fixed?1:-12,39,D.fixed?'#34342b':'#5b4c3756')
 if(stage>=14||stage===13&&p>.51)text('14:06',-137,0,44,'#38342c')
 if(stage>=16||stage===15&&p>.51)text('14:18',138,0,44,'#38342c')
 end()
 const press=D.kind==='press'?smooth((p-.47)/.53):0
 block(265,235+41*press,52,132,5,'steel',true)
 block(250,270+41*press,82,17,4,'rubber')
 screw(290,255+41*press,13);dirt(282,270)
}
