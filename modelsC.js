// Machines 14–20. Distances are local to each machine. All group rotations
// pivot on the mechanism (a hinge, shaft centre, slot or support).
const pi=Math.PI, tau=2*pi, {cos,sin}=Math, sat=v=>Math.max(0,Math.min(1,v))
const ease=(v,a=0,b=1)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
const pair=[-1,1]
export function modelsC(R,s){
 const {box,cyl,ball,torus,rod,path,group,label,gear,screw}=R
 const state=s.state||{},a=state.parts||{},k=s.key,p=s.p||0
 // Keep contact latched on the spring return. A normal turn remains
 // reversible all the way to the end of its travel.
 const locked=s.latched&&['press','snap'].includes(s.kind)?1:p
 const at=(name)=>k===name?p:0, progress=name=>k===name?locked:a[name]?1:0
 const repairing=k==='fixed',indexing=k==='aligned'
 const fit=s.fixed?1:repairing&&!s.wrong?locked:0
 const set=s.aligned?1:indexing&&!s.wrong?locked:0
 const access=k==='open'?locked:k==='close'?1-locked:+!!s.open
 const clean=progress('clean')
 const zRot=(x,y,z,angle,f)=>group(x,y,z,0,0,angle,f)
 const xRot=(x,y,z,angle,f)=>group(x,y,z,angle,0,0,f)
 const yRot=(x,y,z,angle,f)=>group(x,y,z,0,angle,0,f)
 const ring=(x,y,z,r,t,m='brass',axis='z')=>torus(x,y,z,r,t,m,axis)
 const disk=(x,y,z,r,d,m,axis='z')=>cyl(x,y,z,r,d,m,axis)
 const pin=(x,y,z,r=.063,m='brass')=>{
  disk(x,y,z,r*1.18,.041,'iron')
  disk(x,y,z+.024,r,.052,m)
  ball(x,y,z+.051,r*.84,r*.84,r*.29,m)
 }
 const keycap=(x,y,z,r,depth,metal='chrome',n=16)=>{
  disk(x,y,z,r,depth,metal)
  for(let i=0;i<n;i++)zRot(x,y,z,i*tau/n,()=>box(0,r,0,.115*r,.105*r,.84*depth,metal,.008))
  ring(x,y,z+depth/2,r*.85,r*.04,'bronze')
 }
 const dust=(x,y,z,spread,n=12,mat='bronze')=>{
  for(let i=0;i<n;i++)if(clean<(i+1)/n){
   const r=.021+.01*sin(i*5.1)
   ball(x+spread*((i+.5)/n-.5)+.12*clean,y+.017*cos(i*4),z+.031*sin(i*2),r,r*.75,r*.85,mat)
  }
 }
 const arc=(x,y,z,r,t,from,end,m,n=16)=>{
  const points=[]
  for(let i=0;i<=n;i++){
   const q=from+(end-from)*i/n
   points.push([x+r*cos(q),y+r*sin(q),z])
  }
  path(points,t,m)
 }
 const stamp=(x,y,z,text,size,width,ink='#332a22')=>label(text,x,y,z,width,size,ink)
 const linen='#e2d9c5'
 const coin=(x,y,z,r,number,rotation=0,m='brass')=>zRot(x,y,z,rotation,()=>{
  disk(0,0,0,r,.065,m)
  ring(0,0,.034,.87*r,.009,m)
  stamp(0,.002,.038,number,.91*r,1.27*r,'#523a22')
 })
 const hinge=(x,y,z,axis='y')=>{
  for(let i=-1;i<=1;i++)cyl(x+(axis==='x'?i*.126:0),y+(axis==='y'?i*.126:0),z,.063,.119,i===0?'brass':'bronze',axis)
 }
 const coil=(x,y,z,r,h,turns,t,metal='steel')=>{
  const count=turns*10
  path(Array.from({length:count+1},(_,i)=>[x+r*cos(i*tau*.1),y+h*i/count,z+r*sin(i*tau*.1)]),t,metal)
 }
 switch(s.id){
 case 14:{
  // Two independent stacks. A dropping card carries the outgoing upper
  // digit on the front and the incoming lower digit on the reverse.
  const motor=progress('trial')+progress('check')+progress('preset')+progress('minute')+progress('hour')+progress('finish')
  const fault=1-fit,lag=1-set
  const edge=sin(pi*at('edge'))*.15
  const body='#b3511d',ink='#201f20',bright='#fff5db'
  const slide=access
  for(const side of pair)for(const end of pair)cyl(1.74*side,.082,end*.76,.235,.164,'rubber')
  box(0,1.81,-.18,5.74,3.38,2.54,body,.44)
  // Inset ventilated rear shell and the motor's cooling slots.
  box(0,1.81,-1.394,5.19,2.924,.153,'bronze',.071)
  box(0,1.81,-1.464,5.122,2.842,.134,body,.06)
  for(let j=-7;j<=7;j++)box(j*.187,2.48,-1.535,.071,.615,.019,'iron',.009)
  for(let j=-6;j<=6;j++)box(j*.196,3.503,-.686,.069,.021,.527,'bronze',.009)
  for(const t of pair){
   disk(t*2.18,.862,-1.542,.151,.041,'black')
   disk(t*2.18,.862,-1.58,.097,.082,'steel')
   box(t*1.749,.132,0,.712,.091,1.902,'rubber',.041)
  }
  // Rolled enamel lip and stepped opening.
  box(0,1.81,.995,5.27,2.94,.315,'bronze',.21)
  box(0,1.81,1.134,5.13,2.81,.137,'iron',.17)
  box(0,1.81,1.213,4.91,2.63,.054,'black',.15)
  for(const h of [-1,1]){
   box(0,1.81+1.255*h,1.267,4.52,.082,.092,'steel',.028)
   for(const t of pair){
    box(t*2.353,1.81+1.096*h,1.263,.186,.24,.13,'bronze',.032)
    screw(t*2.353,1.81+1.1*h,1.335,.065,'z',t*h*.48)
   }
  }
  for(const t of pair){
   cyl(t*2.856,1.81,0,.337,.25,'iron','x')
   ring(t*2.98,1.81,0,.272,.042,'steel','x')
   group(t*3.051,1.81,0,motor*tau,pi/2,0,()=>keycap(0,0,0,.25,.182,'rubber'))
   disk(t*2.36,1.81,1.3,.153,.134,'brass')
   screw(t*2.36,1.81,1.385,.092,'z',-motor*tau/3)
   for(let i=0;i<5;i++)box(t*2.321,.94+i*.118,1.325,.123,.049,.022,'steel',.012)
  }
  cyl(0,1.81,1.315,.063,4.80,'steel','x')
  let mins=['58','59'],hrs=['12','1'],minQ=0,hourQ=0
  const caught=.344+.046*sin(at('probe')*tau)+.021*sin(at('edge')*pi)
  if(!a.preset&&k!=='preset'&&k!=='finish'){
   if(k==='trial') minQ=ease(locked,.18,.65)*caught
   else if(!s.fixed) minQ=caught+(1-caught)*ease(fit,.26,.9)
   else minQ=1
   if(a.check||k==='check')hourQ=(a.check?1:ease(p,.3,.82))*lag
   if(k==='reference')hourQ=1-.12*sin(pi*p)
  }else if(k==='preset') minQ=1-ease(p,.18,.94)
  else if(k==='minute')minQ=ease(locked,.27,.84)
  else if(k==='hour'){
   mins=['59','00'];minQ=ease(locked,.17,.61);hourQ=ease(locked,.48,.93)
  }else if(k==='finish'||state.done){
   mins=['00','01'];hourQ=1;minQ=k==='finish'?ease(locked,.27,.84):1
   if(!s.fixed&&k==='finish'){hourQ=0;minQ*=caught;mins=['58','59']}
  }
  for(const side of pair){
   const x=side*1.107,hour=side<0,angle=(hour?hourQ:minQ),numbers=hour?hrs:mins
   const flap=(id,up,depth)=>{
    const y=up?.56:-.56
    box(0,y,depth,2.00,1.093,.024,ink,.012)
    label(numbers[id],0,y,depth+.016,numbers[id].length===1?.925:1.81,1.017,bright,up?0:.5,up?.5:1)
   }
   group(x,1.81,1.411,0,0,0,()=>{
    for(const h of pair)for(let z=1;z<=4;z++){
     box(0,h*(.576+z*.013),-z*.041,2.038,1.108,.02,z%2?'rubber':'iron',.01)
    }
    flap(1,true,-.018);flap(0,false,-.018)
    xRot(0,0,.023,pi*angle,()=>{
     flap(0,true,0)
     xRot(0,0,-.026,pi,()=>flap(1,false,0))
    })
    for(const h of pair){
     cyl(h*.914,0,.026,.046,.117,'iron','x')
     ring(h*.938,0,.026,.045,.009,'steel','x')
     box(h*.992,0,.032,.107,.108,.085,'bronze',.014)
     disk(h*.992,0,.084,.031,.02,'chrome')
    }
   })
  }
  for(const x of [.178,1.983]){
   const h=x>1?.108*fault+.068*edge+.074*sin(at('fixed')*pi):0
   path([[x,3.078,1.296],[x,3.026,1.408],[x,2.912-h,1.487],[x-.094,2.891-h,1.489]],.034,'brass')
  }
  zRot(.022,3.056,1.458,.08+.41*(lag-1)+.15*sin(at('check')*pi),()=>{
   box(-.127,0,0,.51,.079,.055,'brass',.016)
   pin(.011,.014,.043,.043)
  })
  dust(1.88,2.969,1.49,.4)
  // The slanted bezel leaves a little more than a card length in front
  // of each hinge. The face can lift without passing through a flap.
  for(const side of pair){
   box(side*2.43,3.221,1.538,.179,.21,1.107,body,.068)
   box(side*2.431,1.82,1.507,.138,2.794,.729,body,.052)
   // Stepped cheeks follow the window rake with a retaining strip.
   xRot(side*2.431,3.221,2.099,-.424,()=>{
    box(0,-1.459,-.14,.162,2.922,.184,body,.04)
    box(0,-1.459,-.053,.128,2.866,.019,'rubber',.008)
   })
   for(let j=0;j<4;j++)box(side*2.431,.731+j*.56,2.169-j*.125,.138,.61,1.11-j*.25,body,.045)
   hinge(side*2.32,3.221,2.099,'x')
  }
  box(0,3.221,1.533,4.932,.177,1.094,body,.064)
  box(0,.454,1.981,4.953,.217,1.974,body,.076)
  box(0,.579,2.022,4.67,.049,1.786,'iron',.016)
  box(0,.453,2.981,4.612,.042,.034,'bronze',.015)
  xRot(0,3.221,2.099,-.424-slide*1.439,()=>{
   for(const side of pair){
    box(2.436*side,-1.406,0,.105,2.767,.088,'chrome')
    box(0,-1.401+1.339*side,0,4.911,.108,.086,'chrome')
   }
   box(0,-1.401,-.039,4.78,2.58,.026,'glass',.01)
  })
  if(k==='clean'||k==='edge')R.focus(1.74,2.86,1.49,1.2)
  else R.focus(repairing?1.32:.19,2.021,1.49,repairing?1.375:2.41)
  break
 }
 case 15:{
  const push=at('press')+at('scrap')+at('set'),angle=.37-.726*push
  const x=-1.622,slide=1-set
  const fed=progress('feed'),tagIn=progress('tag'),setRing=state.hole||k==='set'&&s.latched
  const stroke=1.021*push
  // Foot, carriage and the sliding upper die.
  for(const side of pair)for(const z of pair)cyl(side*1.54-.28,.069,z*.625,.196,.138,'rubber')
  box(-.227,.226,0,4.42,.309,1.797,'black',.136)
  box(-.227,.422,0,4.206,.172,1.613,'iron',.076)
  box(.584,.686,0,2.232,.38,1.218,'black',.117)
  const pillar=.722
  box(pillar,1.57,0,.729,2.194,.84,'iron',.159)
  box(pillar,1.55,.422,.456,1.876,.137,'black',.067)
  box(-.322,2.544,0,2.585,.581,.894,'iron',.154)
  box(-.403,2.543,.479,1.475,.281,.058,'black',.027)
  stamp(-.396,2.547,.518,'Nº 15',.142,.56,'#dac187')
  // Machined relief around the foot and the slider lock.
  for(const t of pair){
   box(-.227,.334,t*.876,4.214,.038,.048,'steel',.018)
   box(-.227+.921*t,.516,.624,1.214,.036,.106,'iron',.016)
   ring(-2.031,.506,t*.549,.104,.012,'bronze','y')
   box(.583,.862,t*.496,1.924,.086,.105,'iron',.033)
  }
  for(const sign of pair){
   rod([pillar,1.28,.34*sign],[1.429,.633,.34*sign],.145,'iron')
   screw(1.664,.499,sign*.519,.086,'y',sign)
   screw(-2.031,.51,sign*.549,.09,'y',sign)
   pin(sign*.537-.409,2.547,.53,.065)
  }
  cyl(x,.565,0,.607,.148,'black')
  cyl(x,.687,0,.446,.139,'steel')
  cyl(x,.788,0,.245,.102,'chrome')
  cyl(x,.839,0,.099,.018,'iron')
  ring(x,.828,0,.198,.015,'steel','y')
  cyl(x,2.539,0,.395,.992,'black')
  for(const h of [2.056,2.98])cyl(x,h,0,.41,.079,'bronze')
  cyl(x,2.756-stroke,0,.169,1.66,'chrome')
  // The trial and production stroke share one ram. The top of the
  // return coil rests against the guide, the bottom follows the die.
  coil(x,2.013-stroke,0,.217,.092+stroke,5,.013)
  cyl(x,1.985-stroke,0,.25,.168,'steel')
  cyl(x,1.906-stroke,0,.194,.091,'chrome')
  for(let i=0;i<4;i++)ring(x,1.938-stroke+.03*i,0,.253,.008,'bronze','y')
  // A pivoted rocker pushes the stem down as the long handle closes.
  const jointX=-.221,jointY=3.145
  const leverPoint=[jointX-1.4*cos(-angle),jointY+1.4*sin(angle),0]
  rod([x,3.53-stroke,0],leverPoint,.099,'steel')
  zRot(jointX,jointY,0,-angle,()=>{
   box(-.701,0,0,1.52,.237,.272,'iron',.062)
   pin(-1.397,0,.147,.093)
  })
  const phi=.55-.653*push
  zRot(jointX,jointY,.233,phi,()=>{
   rod([0,0,0],[2.693,0,0],.109,'iron')
   box(.789,0,0,1.392,.268,.251,'black',.084)
   cyl(2.205,0,0,.163,.183,'brass','x')
   ball(2.772,0,0,.617,.198,.203,'darkwood')
   ring(2.429,0,0,.167,.015,'bronze','x')
  })
  for(const z of [-.28,.421])box(jointX,2.97,z,.438,.696,.129,'iron',.062)
  disk(jointX,jointY,.527,.154,.094,'steel');screw(jointX,jointY,.578,.088,'z',-.51*push)
  // Hopper and two sloping guide rails. Flanges span the slot.
  const theta=.316,feedX=x-.141*slide,feedY=1.271,feedZ=.61
  group(.69,2.364,feedZ,0,0,.068*progress('tilt')+.115*sin(at('tilt')*pi),()=>{
   cyl(0,-.178,0,.217,.723,'brass')
   cyl(0,.21,0,.326,.516,'bronze','y',.734)
   cyl(0,.649,0,.734,.411,'brass')
   ring(0,.85,0,.726,.038,'brass','y')
   ring(0,.521,0,.732,.021,'gold','y')
   ring(0,.468,0,.725,.026,'bronze','y')
   ring(0,-.489,0,.211,.023,'gold','y')
   for(const t of pair){
    disk(.37*t,.245,.409,.102,.117,'bronze')
    screw(.37*t,.245,.484,.064)
   }
   cyl(0,.854,0,.675,.013,'bronze')
   for(let i=0;i<25;i++){
    const r=.561*Math.sqrt(i/25),angle=i*2.399
    ring(r*cos(angle),.878+.043*sin(i*4)+.033*sin(at('tilt')*pi*2),r*sin(angle),.095,.03,'brass','y')
   }
  })
  const eyelet=(x,y,z,flip=0,flat=false)=>zRot(x,y,z,flip,()=>{
   ring(0,0,0,.122,.023,'gold','y')
   cyl(0,-.046,0,.099,flat?.025:.099,'brass')
   cyl(0,.004,0,.067,.009,'iron')
   ring(0,.011,0,.073,.014,'brass','y')
  })
  const retract=.577*ease(push,.162,.437)
  zRot(feedX+.03+retract,feedY,feedZ,theta,()=>{
   for(const z of pair){
    box(1.231,-.079,.138*z,2.512,.153,.085,'brass',.021)
    box(1.231,z<0?.045:-.057,.191*z,2.509,z<0?.218:.044,.033,'bronze',.016)
   }
   for(let i=1;i<6;i++)eyelet(1.018+i*.301-.289*fed,.031,0)
   if(!setRing&&fed<1)eyelet(1.009*(1-fed),.032+.258*sin(at('fixed')*pi)+.183*sin(at("probe")*pi),-feedZ*fed,pi*(1-fit))
   for(const x of [.451,1.983])hinge(x,.128,-.201,'x')
   xRot(1.289,.128,-.201,-1.233*access,()=>{
    box(0,.026,.205,2.142,.064,.39,'steel',.028)
    for(let i=-1;i<=1;i++)box(.84*i,.061,.205,.342,.01,.065,'iron',.004)
    for(const i of pair)screw(.657*i,.063,.205,.045,'y',i*.616)
   })
   for(let i=0;i<6;i++)if((i+1)/6>clean)cyl(.23+i*.134+.259*clean,.014,.067*cos(i*6),.049,.021,'paper')
  })
  if(fed>=1&&!setRing){
   const y=1.303-.372*ease(push,.526,.913)
   eyelet(feedX,y,0)
  }
  for(const side of pair)rod([feedX+.053+retract,1.304,feedZ+.124*side],[feedX+.132*side+retract,1.281,0],.039,'bronze')
  // A spent scrap rests on the bed until the album tag comes forward.
  const tagY=.866,top=tagY+.021
  {
   group(x-.154*slide-1.45*tagIn,tagY-.812*ease(tagIn,.72,1),.197+.277*tagIn,0,.154,0,()=>{
    box(-.077,0,.214,.773,.032,1.281,'paper',.013)
    if(a.press||s.latched)cyl(0,.018,-.184,.095,.009,'black')
    if(a.scrap||k==='scrap'&&s.latched){
     ring(.014+.039*slide,.039,-.184,.118,.026,'brass','y')
     ring(.014,.038,-.184,.112,.016,'bronze','y')
    }
   })
  }
  {
   const start=1-tagIn
   group(x+start*.544,tagY-.835*(1-ease(tagIn,0,.377)),1.451*(1-ease(tagIn,.21,1)),0,-.182,0,()=>{
    box(0,0,.715,.991,.031,2.074,'paper',.014)
    xRot(0,.023,1.02,-pi/2,()=>stamp(0,0,0,'20',.339,.482,'#926a49'))
    if(!setRing)cyl(0,.019,0,.046,.009,'bronze')
    else eyelet(0,.041,0,0,true)
   })
  }
  // The crimped ring is already in the tag before the cord enters.
  const cord=state.cord?1:at('finish')
  for(let j=0;j<5;j++){
   const r=.182-.033*cord
   ring(.236+j*.041,.026+r+.23*sin(at('style')*pi),1.392,r,.02,s.color||'brass','x')
  }
  if(cord>0){
   const color=s.color||'#bb901f'
   const pts=[[-1.373,-.786],[-1.226,-.551],[-1.092,-.111],[-.841,.246],[-.564,.391],[-.243,.364],[0,.091],[.025,-.083],[-.484,-.108],[-.845,-.316],[-1.097,-.637],[-1.142,-.811]]
   const seq=pts.map(([dx,dy],i)=>[x+dx,top+dy,.055*sin(i*.681)])
   const t=cord*(seq.length-1), j=Math.floor(t)
   if(j<seq.length-1){
    seq[j+1]=seq[j+1].map((u,i)=>seq[j][i]+(u-seq[j][i])*(t-j))
    seq.length=j+2
   }
   path(seq,.038,color)
  }
  if(k==='clean')R.focus(-1.171,1.461,.529,1.24)
  else R.focus(k==='probe'||repairing?-.803:x,repairing||k==='probe'?1.592:1.185,.244,1.345)
  break
 }
 case 16:{
  // Brass screw in hardwood, with the steel bit following it axially.
  const top=.6
  const reverse=k==='back'||(a.draw&&!a.again&&k!=='finish')
  const push=at('push')+at('drive')+at('back')+at('finish')
  let out=1
  if(k==='drive'||k==='finish')out=1-locked
  else if(k==='back')out=locked
  else if(a.drive&&!a.back||state.done)out=0
  const seating=at('seat'),separate=a.seat||k==='push'||k==='finish'?0:.217*(k==='return'?ease(p):1-ease(seating))
  const headY=top+.64*out, bitY=headY+separate
  const sign=reverse?1:-1
  const turns=s.fixed?4:1.12
  let rotation=sign*tau*turns*locked
  if(k==='push'||k==='return')rotation=-tau*4*Math.min(.25,k==='return'?1:locked)
  else if(!push&&k!=='drive'&&k!=='back'&&k!=='finish')rotation=0
  const zip=k==='push'?locked:k==='return'?1-locked:k==='drive'||k==='back'||k==='finish'?p:sin(pi*at('verify'))*.46
  const slide=1.155*zip
  box(0,.311,0,3.551,.578,2.351,'wood',.082)
  box(0,.088,0,3.397,.156,2.247,'darkwood',.058)
  for(const q of pair){
   box(0,.287,.977*q,3.564,.308,.048,'darkwood',.016)
   box(q*1.593,.603,0,.014,.008,2.08,'bronze',.003)
   for(const z of pair)screw(q*1.371,.604,z*.863,.066,'y',q*z*.677)
  }
  cyl(0,.591,0,.188,.022,'bronze')
  cyl(0,.598,0,.148,.011,'black')
  for(const q of pair){
   box(0,.278,q*1.179,3.377,.029,.018,'darkwood',.008)
   for(const z of pair){
    ring(q*1.371,.606,z*.863,.078,.009,'bronze','y')
    cyl(q*1.371,.017,z*.863,.112,.034,'rubber')
   }
  }
  // A sliding yoke on the peg supports the chuck while the slot is
  // being aligned. The bit is free to travel up and down in the jig.
  cyl(-.838,.643,-.438,.279,.093,'bronze')
  for(const sign of pair)screw(-.838+.184*sign,.694,-.438,.046,'y',sign*.84)
  cyl(-.838,1.629,-.438,.073,1.962,'steel')
  cyl(-.838,2.627,-.438,.092,.091,'bronze')
  cyl(-.838,bitY+.914,-.438,.127,.285,'iron')
  rod([-.838,bitY+.914,-.438],[-.196,bitY+.914,-.102],.058,'iron')
  ring(0,bitY+.914,0,.237,.047,'bronze','y')
  for(const i of pair){
   ring(-.838,bitY+.914+i*.096,-.438,.124,.012,'brass','y')
   box(i*.057,bitY+.914,.272,.061,.124,.142,'bronze',.021)
  }
  cyl(0,bitY+.914,.314,.025,.224,'chrome','x')
  screw(.114,bitY+.914,.314,.041,'x',.517)
  screw(-.838,bitY+.914,-.312,.067,'z',.525)
  // Threaded tip and countersunk slotted head.
  yRot(0,headY,0,rotation,()=>{
   const length=Math.max(.005,headY-top-.116)
   cyl(0,-.083,0,.093,.153,'brass','y',.19)
   if(out>.17){
    cyl(0,-.115-.5*length,0,.08,length,'bronze','y',.082)
    const wire=[]
    for(let i=0;i<=36;i++){
     const t=i/36,q=t*tau*4*length/.64
     wire.push([.09*cos(q),-.109-length*t,.09*sin(q)])
    }
    path(wire,.019,'brass')
   }
   cyl(0,-.026,0,.187,.056,'brass')
   box(0,.004,0,.343,.012,.048,'bronze',.004)
  })
  // Two opposed helical races move through the guide. The socket and bit
  // share the shaft angle until the forward pawl slips.
  const moves=['drive','back','push','return','finish'].includes(k)
  const theta=moves?rotation:sin(pi*at('verify'))*tau*.75+sin(pi*at('probe'))*.233
  yRot(0,bitY,0,theta,()=>{
   box(0,.149,0,.316,.303,.047,'chrome',.008)
   box(0,.347,0,.236,.184,.117,'steel',.018)
   cyl(0,.499,0,.118,.271,'iron')
   cyl(0,.65,0,.143,.186,'chrome','y',.204)
   cyl(0,.903,0,.195,.352,'steel')
   for(const h of [.743,.824,1.033,1.082])ring(0,h,0,.193,.017,'chrome','y')
   cyl(0,2.249,0,.157,2.358,'iron')
   for(let rib=0;rib<2;rib++){
    const visible=2.14-slide
    const wire=[]
    for(let i=0;i<=78;i++){
     const dy=i*visible/78,q=rib*pi+dy*2.28*tau
     wire.push([.152*cos(q),1.104+dy,.152*sin(q)])
    }
    path(wire,.036,'chrome')
   }
  })
  if(clean<1)for(let i=0;i<11;i++){
   if(clean<(i+1)/11)ball(.115*sin(i*5),bitY+1.25+.153*i+.114*clean,.157,.029,.042,.022,'bronze')
  }
  // A captive spring takes up the difference in shaft travel.
  const base=bitY+3.211-slide
  const change=k==='reverse'?p:k==='draw'?p:k==='again'?1-p:k==='aligned'?(1-set):reverse||(!s.aligned&&a.reverse)?1:0
  const selector=change*.206-.103+.106*sin(at('probe')*tau)
  const accessY=access*.773
  group(0,base,0,0,0,0,()=>{
   cyl(0,.057,0,.257,.149,'bronze')
   cyl(0,.162,0,.307,.141,'brass')
   cyl(0,.551,0,.226,.763,'iron')
   cyl(0,.964,0,.319,.148,'brass')
   for(let i=0;i<3;i++)ring(0,.115+.043*i,0,.311,.014,'gold','y')
   {
    for(const side of pair){
     const y=.521+side*.146
     gear(0,y,0,.326,.119,16,'brass',theta*side,'y')
     const lift=side<0?1-fit:Math.max(0,.5-change)
     box(side*.174,y-.054,.192,.097,.269,.082,'iron',.035)
     zRot(side*.168,y-.035,.223,side*(.638*lift+.192+.46*sin(at('verify')*tau)),()=>{
      box(-side*.099,.063,0,.271,.095,.067,'steel',.024)
      pin(0,.064,.028,.048,'chrome')
      path([[side*.045,.117,.008],[-side*.066,.164,.008],[-side*.219,.139,.008]],.014,'brass')
     })
    }
   }
   group(0,accessY,0,0,0,0,()=>{
    cyl(0,.554,0,.365,.792,'brass')
    for(const y of [.238,.875]){
     cyl(0,y,0,.386,.157,'bronze')
     for(let i=0;i<27;i++){
      yRot(0,y,0,tau*i/27,()=>{
       zRot(0,0,.388,.325,()=>box(0,0,0,.032,.135,.02,'brass',.008))
      })
     }
     for(const u of pair)ring(0,y+.083*u,0,.38,.013,'brass','y')
    }
    box(0,.554,.357,.181,.448,.03,'iron',.015)
    const switchY=.554+selector
    box(0,switchY,.397,.153,.176,.076,'steel',.031)
    for(let i=-2;i<=2;i++)box(0,switchY+.029*i,.438,.134,.014,.012,'chrome',.004)
    for(let i=-1;i<=1;i++)box(.154,.554+i*.109,.334,.058,.01,.018,'iron',.004)
   })
   // The lifted sleeve runs over a narrow inner barrel, never the wood.
   cyl(0,1.337,0,.287,.871,'steel')
   for(const h of [1.08,1.14,1.527,1.594])ring(0,h,0,.286,.012,'iron','y')
   cyl(0,1.797,0,.39,.143,'bronze')
   ring(0,1.797,0,.389,.014,'brass','y')
   const profile=[[1.851,.38],[1.921,.415],[1.997,.387],[2.123,.366],[2.283,.399],[2.464,.469],[2.681,.516],[2.791,.511],[2.913,.434],[2.997,.26],[3.037,.012]]
   for(let i=1;i<profile.length;i++){
    const [lo,r0]=profile[i-1],[hi,r1]=profile[i]
    cyl(0,(lo+hi)*.5,0,r0,hi-lo,'darkwood','y',r1)
   }
   ring(0,1.866,0,.388,.027,'copper','y')
   ring(0,2.126,0,.364,.015,'wood','y')
   ring(0,2.689,0,.514,.012,'wood','y')
  })
  if(['drive','back','seat','finish'].includes(k))R.focus(0,1.141,0,1.58)
  else if(k==='clean'||k==='push'||k==='return')R.focus(0,bitY+1.913-.42*slide,.23,1.739)
  else R.focus(0,base+.559,.212,.996)
  break
 }
 case 17:{
  const hue=s.color||'#b72816'
  const colors=['#c33120','#ed8122','#cfb527','#244a86','#277551','#872042','#e0ccb1']
  const drive=at('empty')+at('drop')+at('finish')
  const dispense=k==='finish'&&s.good&&s.fixed&&(state.token||state.done)?p:0
  const full=!!state.cup?.length
  const colorOfBall=state.choice==='Gold'?'#ebbe2c':hue
  const vend=full?1:s.latched&&dispense>0?1:dispense
  const lip=1-fit,coverOpen=1.65*access
  const y=4.01,r=1.441
  // Cast base with a front recess, flared ribs and spun bezels.
  cyl(0,.101,0,1.347,.202,'rubber')
  cyl(0,.25,0,1.397,.156,'red','y',1.318)
  cyl(0,1.493,-.27,1.252,2.373,'red','y',1.068)
  ring(0,.298,0,1.318,.049,'bronze','y')
  ring(0,.207,0,1.377,.024,'chrome','y')
  ring(0,.368,-.27,1.239,.024,'red','y')
  for(const q of [-1.396,-1.024,1.024,1.396,2.11,-2.11,pi]){
   yRot(0,0,-.27,q,()=>{
    rod([0,.337,1.23],[0,2.574,1.048],.046,'red')
    disk(0,2.355,1.073,.081,.096,'red')
    screw(0,2.355,1.125,.047,'z',q)
   })
  }
  for(const sign of pair){
   rod([sign*.782,.311,.924],[sign*.648,2.55,.743],.043,'red')
   box(sign*.717,1.46,.754,.113,2.101,.279,'red',.038)
  }
  cyl(0,2.616,0,1.12,.166,'chrome')
  ring(0,2.523,0,1.094,.043,'bronze','y')
  cyl(0,2.737,0,1.028,.185,'red','y',.901)
  ring(0,2.825,0,.92,.033,'brass','y')
  ring(0,2.72,0,1.017,.019,'chrome','y')
  cyl(0,4.012,0,.055,2.588,'iron')
  cyl(0,2.858,0,.168,.126,'brass')
  // The glass globe is a separate shell around offset layers of sweets.
  for(let row=0;row<5;row++){
   const h=3.031+row*.326,delta=h-y
   const rr=Math.sqrt(Math.max(.001,(r-.189)**2-delta*delta))
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const u=.378*(i+((row+j+4)%2)*.5),v=.332*j
    if(Math.hypot(u,v)>rr)continue
    const seed=33*row+13*j+29*i+300
    if(Math.hypot(u,v)<.231||row<3&&v<-.245&&Math.abs(u)<.85)continue
    if(row===4&&(sin(seed*3.86)<-.16||Math.hypot(u-.305,v-.259)<.353))continue
    const ripple=sin(pi*drive)*.026*sin(seed+drive*9)
    const radius=.178+.009*cos(seed*4.1)
    ball(u+ripple*.51,h+ripple+.019*sin(seed*.33),v+.012*sin(seed),radius,radius,radius,colors[Math.floor(3.499+3.471*sin(seed*5.23))])
   }
  }
  // Present a sample beneath the raised cap. It settles on the top
  // layer while a ball of the selected colour enters the lower pocket.
  const load=ease(progress('style'),.447,.783)
  const approach=ease(progress('style'),0,.409)
  const slide=ease(progress('style'),.322,.574)
  ring(1.681,.027,.259,.154,.023,'bronze','y')
  ball(.305+1.376*(1-slide),.184+5.466*approach-1.28*load,.259,.182,.182,.182,colorOfBall)
  ball(0,y,0,r,r,r,'glass')
  const cap=ease(at('style'),0,.22)-ease(at('style'),.725,1)
  group(-.276*cap,.787*cap,0,0,0,.083*cap,()=>{
  ring(0,y+1.219,0,.762,.057,'chrome','y')
  cyl(0,y+1.279,0,.81,.109,'red','y',.778)
  cyl(0,y+1.412,0,.779,.182,'red','y',.617)
  cyl(0,y+1.504,0,.61,.056,'red','y',.432)
  cyl(0,y+1.573,0,.144,.106,'bronze')
  cyl(0,y+1.656,0,.123,.082,'chrome')
  box(0,y+1.695,0,.158,.012,.036,'iron',.005)
  ring(0,y+1.397,0,.715,.027,'red','y')
  })
  // The perforated wheel drives a single pocket to the mouth at the front.
  box(0,1.473,.956,1.395,2.109,.17,'black',.083)
  // Rear bearing, coin dog and sloped shield over the ball throat.
  disk(.206,1.913,1.107,.342,.098,'iron')
  gear(.206,1.913,1.2,.318,.12,18,'brass',-tau*drive,'z')
  disk(.206,1.913,1.279,.162,.145,'bronze')
  screw(.206,1.913,1.357,.074,'z',-tau*drive)
  for(const t of pair){
   rod([-.372+t*.151,2.466,1.22],[-.283+t*.151,1.594,1.341],.042,'chrome')
   box(t*.69,1.774,1.354,.129,1.556,.788,'red',.056)
   box(t*.655,1.754,1.684,.064,1.492,.128,'bronze',.021)
  }
  box(0,2.514,1.223,1.42,.147,1.048,'red',.07)
  box(0,2.511,1.762,1.39,.067,.045,'chrome',.021)
  box(0,1.136,1.257,1.184,.107,.567,'iron',.041)
  const index=(1-set)*pi/8
  const q=index+pi/4*(drive-1+(a.empty?1:0)+(a.drop?1:0)+(a.finish?1:0))+.38*sin(pi*at('probe'))
  group(0,1.287,1.08,.227,q,0,()=>{
   cyl(0,0,0,.586,.143,'steel')
   ring(0,.073,0,.555,.022,'chrome','y')
   for(let i=0;i<8;i++){
    const ang=i*pi/4,u=.387*sin(ang),v=.387*cos(ang)
    cyl(u,.072,v,.127,.018,'iron')
    ring(u,.081,v,.126,.009,'bronze','y')
   }
   cyl(0,.136,0,.107,.159,'brass');screw(0,.221,0,.067,'y',.681)
   box(-.378,.083,.378,.045,.023,.083,'cream',.006)
  })
  box(0,1.023,1.609,.071,.116,.052,'brass',.013)
  for(const t of pair){
   hinge(-.678,1.771+t*.419,1.782)
   box(t*.628,1.661,1.161,.092,1.564,.295,'steel')
  }
  // Coin plate hinged to the left. On an undersize token only the clutch handle turns.
  yRot(-.68,1.771,1.779,-coverOpen,()=>{
   box(.68,0,0,1.321,1.541,.169,'steel',.114)
   box(.68,0,.092,1.164,1.401,.066,'chrome',.08)
   box(.68,.48,.141,.653,.146,.039,'bronze',.019)
   box(.68,.48,.166,.522,.059,.017,'black',.008)
   for(const sign of pair)box(.68+sign*.39,.478,.153,.065,.103,.039,'chrome',.011)
   stamp(.68,-.608,.139,'5 ¢',.133,.273,'#302b22')
   ring(.68,-.1,.121,.467,.021,'bronze')
   disk(.68,-.1,-.152,.342,.151,'bronze')
   gear(.68,-.1,-.249,.337,.081,20,'steel',-tau*drive,'z')
   screw(.68,-.1,-.31,.142,'z',.427-tau*drive)
   for(const sign of pair){
    screw(.681+sign*.479,.562,.138,.055,'z',sign*.62)
    screw(.681+sign*.479,-.553,.138,.055,'z',sign*1.41)
   }
   disk(.68,-.1,.151,.423,.119,'iron')
   ring(.68,-.1,.212,.392,.03,'chrome')
   zRot(.68,-.1,.226,-tau*(drive+ease(at('small'),.6,1)),()=>{
    disk(0,0,.093,.292,.196,'steel')
    disk(0,0,.209,.223,.093,'bronze')
    box(0,0,.305,.919,.159,.187,'chrome',.073)
    screw(0,0,.409,.064)
   })
  })
  // An undersize token falls past the carrier through its relief hole.
  for(const [name,x] of [['small',-.74],['token',-.264],['load',.312]]){
   const small=name==='small'
   const well=small?.174:.254
   disk(x,.009,2.572,well,.016,'green','y')
   ring(x,.016,2.572,well,.014,'bronze','y')
   if(a[name])continue
   const t=progress(name),f=small?ease(t,0,.63):t
   const lift=ease(f,0,.634),into=ease(f,.635,1)
   const z=2.572-.253*lift-.834*into
   xRot(x*(1-lift),.043+2.209*lift-(small?1.32*ease(t,.62,.82):0),z,-pi/2,()=>{
    coin(0,0,0,small?.155:.241,small?'1':'5',0,small?'bronze':'brass')
   })
  }
  // Black slot, polished mouth and the captured card.
  box(0,.66,1.429,1.053,.755,.628,'steel',.121)
  box(0,.674,1.742,.882,.617,.071,'iron',.082)
  for(const sign of pair)box(sign*.49,.662,1.873,.093,.646,.477,'chrome',.047)
  box(0,.337,1.879,1.036,.121,.583,'chrome',.053)
  for(let i=-3;i<=3;i++)box(i*.106,.407,1.961,.034,.022,.34,'steel',.01)
  box(0,.399,2.126,.926,.074,.064,'chrome',.021)
  xRot(0,.967,1.792,-.311*(1-lip)-.242*sin(locked*pi)*+repairing,()=>{
   box(0,-.048,0,.756,.135,.083,'bronze')
   const t=fit
   if(t<1)box(0,-.179-.13*t,.057+.312*t,.482,.226,.027,'paper',.009)
  })
  dust(0,.405,1.931,.674,14,'cream')
  if(s.good&&(a.style||k==='style'&&p>.833||state.done)){
   const drop=ease(vend,.638,.882)
   const bounce=.098*sin(ease(vend,.882,1)*pi)
   const xx=.382*sin((1-ease(vend,.01,.63))*-.783)
   const yy=1.547-.934*drop+bounce
   const zz=1.217+.257*cos((1-ease(vend,.01,.63))*.785)+drop*.454
   ball(xx,yy,zz,.196,.196,.196,colorOfBall)
  }
  if(k==='clean')R.focus(0,.405,1.945,1.19)
  else if(repairing||k==='finish')R.focus(0,.934,1.695,1.25)
  else R.focus(0,1.604,1.57,1.476)
  break
 }
 case 18:{
  // The pointer moves along an engraved arc. A sprung follower drops
  // into the timing cam gap at zero, independently of dial adjustment.
  const wind=at('wind')+at('start')
  const expire=at('expire')+at('finish')
  const stroke=wind?ease(wind,.05,.79):0
  const turnAngle=wind?pi*.91*(stroke-ease(wind,.79,1)):0
  const lift=at('probe')
  let time=(state.remaining||0)/60
  if(k==='wind'||k==='start')time=ease(wind,.905,1)
  if(k==='expire'||k==='finish')time=1-expire
  if(state.done&&!s.moving)time=0
  const offset=(a.expire?1:k==='expire'?ease(expire,.786,1):k==='finish'&&!s.good?1:0)*(1-set)/30
  const yaw=1.311-2.622*(time+offset)
  const up=s.fixed?1:0
  let flag=up*(a.verify||k==='verify'&&s.latched?1:0)
  if(k==='verify')flag=ease(locked,.253,.814)
  if(k==='probe')flag=.12*sin(pi*lift)
  if(k==='start')flag=1-ease(wind,.08,.246)
  else if(k==='finish')flag=s.good?ease(expire,.948,1):0
  else if(a.start)flag=state.flag?1:0
  const bodyHeight=4.501
  const dialY=4.112
  // Bolted bench foot and stanchion.
  cyl(0,.119,0,1.232,.238,'iron','y',1.197)
  cyl(0,.279,0,1.233,.142,'steel','y',1.091)
  cyl(0,.418,0,.742,.169,'steel','y',.521)
  cyl(0,.776,0,.434,.723,'steel')
  for(let i=0;i<5;i++){
   const q=tau*i/5
   screw(.941*cos(q),.356,.941*sin(q),.097,'y',q*.877)
  }
  for(const h of [.533,.978,1.035])ring(0,h,0,.43,.032,'chrome','y')
  // A die-cast case with a rounded head, roll and vertical seams.
  box(0,2.65,0,2.793,3.297,1.761,'steel',.493)
  disk(0,bodyHeight-.322,-.028,1.405,1.598,'steel')
  disk(0,bodyHeight-.322,-.794,1.336,.158,'iron')
  disk(0,bodyHeight-.322,-.856,1.267,.145,'steel')
  box(0,2.69,-.893,2.497,2.863,.12,'iron',.053)
  box(0,2.69,-.941,2.281,2.639,.107,'steel',.048)
  for(const t of pair){
   disk(t*.815,4.71,-.927,.149,.063,'steel')
   for(const h of [1.612,3.737])disk(t*.937,h,-.993,.094,.069,'bronze')
  }
  disk(0,dialY+.109,.747,1.357,.241,'steel')
  ring(0,dialY+.103,.849,1.302,.067,'chrome')
  box(0,2.698,.848,2.386,2.879,.207,'steel',.095)
  for(const side of pair){
   box(1.216*side,2.799,.689,.119,2.596,.139,'chrome',.057)
   box(1.335*side,2.788,.324,.069,2.612,.079,'iron',.029)
  }
  // Only the top half of the circular scale appears above the sash.
  disk(0,dialY,.952,1.232,.109,'bronze')
  disk(0,dialY,1.016,1.173,.043,'cream')
  arc(0,dialY,1.046,.853,.01,.221,pi-.221,'iron',32)
  arc(0,dialY,1.052,1.135,.015,.111,pi-.111,'bronze',36)
  for(let i=0;i<=30;i++){
   const q=1.311-2.622*i/30
   const major=!(i%5)
   zRot(0,dialY,1.054,q,()=>{
    box(0,.854-(major?.064:.037),0,major?.021:.011,major?.142:.084,.015,'iron',.004)
    if(major)stamp(0,1.003,.004,String(i*2),.177,i?.252:.127)
   })
  }
  stamp(0,dialY+.626,1.065,'MINUTES',.113,.521)
  // Witness stroke at zero is independent of the needle and its offset.
  zRot(0,dialY,1.064,1.311,()=>box(0,.783,0,.036,.252,.018,'red',.006))
  const flip=flag*1.37
  const flagX=.151
  zRot(flagX,dialY+.021,1.086,-1.215+flip,()=>{
   box(.399,0,0,.786,.093,.041,'brass',.017)
   ball(.599,.181,.011,.372,.228,.032,'red')
   box(.602,.127,.018,.761,.292,.065,'red',.03)
   stamp(.601,.182,.057,'EXPIRED',.122,.628,linen)
  })
  {
   const shim=.161*access*(1-fit)
   ring(flagX,dialY+.043,1.172+shim,.126,.021,'brass')
   disk(flagX,dialY+.043,1.143,.079,.176+.231*access,'iron')
   dust(flagX,dialY+.163,1.176,.288,9)
   zRot(-.219,dialY-.221,1.152,-.39*sin(pi*lift)-.42*flag,()=>{
    box(.131,0,0,.343,.106,.051,'brass',.016)
    pin(0,0,.032,.039)
   })
  }
  pin(flagX,dialY+.043,1.158,.087)
  zRot(0,dialY,1.164,yaw,()=>{
   box(0,.334,0,.048,.793,.045,'iron',.012)
   rod([0,.683,0],[0,.918,0],.015,'iron')
   box(0,-.093,0,.114,.193,.069,'bronze',.026)
  })
  pin(0,dialY,1.202,.104,'bronze')
  // A pin at the left shoulder lets the complete glazed bezel swing
  // clear of the working dial without losing the crystal.
  box(-1.23,dialY+.203,1.042,.144,.425,.634,'steel',.065)
  hinge(-1.246,dialY+.203,1.372)
  yRot(-1.246,dialY+.203,1.372,-1.753*access,()=>{
   disk(1.246,-.203,-.012,1.145,.025,'glass')
   ring(1.246,-.203,0,1.192,.064,'chrome')
   ring(1.246,-.203,-.047,1.15,.019,'rubber')
   box(2.421,-.041,.024,.121,.217,.113,'bronze',.047)
   screw(2.421,-.041,.092,.043)
  })
  // The open case exposes three stages of reduction, the ratchet and
  // the lug connecting the release arm to the flag.
  {
   box(0,2.823,1.076,2.242,2.436,.164,'black',.079)
   box(0,2.878,1.166,1.917,2.188,.079,'bronze',.039)
   for(const side of pair){
    box(.92*side,2.884,1.256,.089,2.205,.073,'steel')
    for(const h of [1.83,3.883])screw(.92*side,h,1.301,.056)
   }
   const shaft=-2.61*(wind?stroke:time)-.43*sin(pi*lift)
   for(const [i,[x,y,r,n]] of [[-.239,3.43,.506,32],[.511,3.234,.289,18],[.312,2.593,.397,24],[-.343,2.215,.381,24]].entries()){
    gear(x,y,1.308,r,.123,n,i%2?'steel':'brass',shaft*(i%2?-1:1)*32/n,'z')
    disk(x,y,1.394,r*.293,.071,'bronze')
    ring(x,y,1.373,r*.732,.012,i%2?'chrome':'gold')
    zRot(x,y,1.371,-shaft*(i%2?-1:1)*32/n,()=>{
     for(let j=0;j<5;j++){
      const q=tau*j/5
      disk(r*.516*sin(q),r*.516*cos(q),0,r*.127,.012,'iron')
     }
    })
    screw(x,y,1.434,.075,'z',shaft)
   }
   // A short gap in the rim releases the flag follower at zero.
   zRot(-.239,3.43,1.469,shaft,()=>{
    arc(0,0,0,.424,.041,1.41,1.41+tau-.43,'steel',35)
    for(let j=0;j<3;j++){
     const q=j*tau/3
     rod([0,0,0],[.424*cos(q),.424*sin(q),0],.029,'steel')
    }
   })
   const release=.11*(1-ease(Math.abs(shaft),0,.18))
   rod([-.613,3.864,1.545],[-.08,3.917-release,1.545],.036,'brass')
   pin(-.613,3.864,1.562,.056)
   disk(-.08,3.917-release,1.485,.051,.179,'chrome')
   rod([-.08,3.917-release,1.479],[-.08,3.917-release,1.186],.029,'steel')
   for(const t of pair){
    box(t*1.102,2.661,1.237,.187,2.739,.643,'iron',.064)
    box(t*1.168,2.7,1.309,.069,2.48,.579,'steel',.031)
   }
   box(0,1.441,1.271,2.285,.179,.712,'steel',.066)
   box(0,4.015,1.323,2.268,.096,.661,'iron',.031)
  }
  // Knob and numbered test coin stay attached to the service door.
  yRot(1.157,2.714,1.768,1.453*access,()=>{
   box(-1.157,0,0,2.343,2.735,.293,'steel',.139)
   box(-1.157,.059,.122,2.118,2.477,.097,'steel',.045)
   box(-1.157,1.294,.139,2.289,.087,.149,'chrome',.032)
   for(const sign of pair){
    hinge(0,sign*.745,-.059)
    screw(-2.128,sign*.968,.187,.052,'z',sign*.821)
   }
   box(-1.679,.621,.219,.426,1.063,.133,'chrome',.064)
   box(-1.679,.622,.292,.136,.849,.047,'bronze',.021)
   box(-1.679,.622,.32,.073,.742,.019,'black',.009)
   box(-1.168,-.256,.185,1.797,.271,.058,'bronze',.027)
   box(-1.168,-.256,.216,1.736,.216,.018,'black',.008)
   stamp(-1.168,-.253,.235,'25¢  •  ONE HOUR',.116,1.263,linen)
   for(const t of pair)pin(-1.168+t*.779,-.256,.229,.024,'chrome')
   disk(-1.152,-1.129,.193,.142,.091,'bronze')
   disk(-1.152,-1.129,.245,.106,.042,'steel')
   box(-1.152,-1.131,.271,.039,.141,.018,'iron',.008)
   zRot(-.826,.404,.19,-turnAngle,()=>{
    disk(0,0,0,.471,.175,'bronze')
    ring(0,0,.097,.437,.035,'chrome')
    keycap(0,0,.299,.342,.407,'steel',17)
    disk(0,0,.512,.243,.026,'chrome')
    box(0,.173,.529,.022,.081,.027,'iron',.01)
    stamp(0,-.013,.53,'25',.197,.271)
   })
   ball(-1.157,-.786,.181,.571,.246,.066,'bronze')
   ball(-1.157,-.786,.212,.514,.192,.051,'steel')
   stamp(-1.157,-.786,.269,'METER',.163,.716,'#32271d')
  })
  for(const [name,x] of [['coin',-.651],['load',.101]]){
   disk(x,.009,2.197,.323,.016,'green','y')
   ring(x,.018,2.197,.319,.018,'bronze','y')
   if(a[name])continue
   const f=progress(name),lift=ease(f,0,.53),into=ease(f,.531,1)
   group(x*(1-lift)-.522*lift,.043+3.292*lift-.16*into,2.197+.342*lift-.838*into,-pi*.5*(1-lift),-pi*.5*lift,0,()=>{
    coin(0,0,0,.295,'25',-into*1.741,'chrome')
   })
  }
  if(k==='clean')R.focus(.061,4.262,1.198,.992)
  else R.focus(0,k==='coin'||k==='load'?3.13:4.241,1.227,1.651)
  break
 }
 case 19:{
  // Rotary head after Thorens DE1718076U, figs. 1 and 2. A transverse
  // pin turns a lug beneath a three-arm carrier on a centring post.
  const wind=at('wind')+at('rewind')
  const test=at('run')+at('probe')+at('verify')+at('finish')
  const cycles=k==='verify'?2:8
  const turns=8*(+!!a.run + +!!a.probe + +!!a.finish)+2*(+!!a.verify)+cycles*test
  const cam=tau*turns
  const idle=k==='probe'
  const smooth=s.fixed||k==='verify'
  // Two lost turns in the middle of an eight-turn drive cycle. The
  // carrier waits through a quarter cycle while the cross-pin runs free.
  const missed=smooth?0:Math.max(0,Math.min(2,(test-.375)*8))
  const spin=idle?0:cam-missed*tau
  const slip=smooth?0:ease(test,.321,.375)-ease(test,.625,.668)
  const removed=access*(1-fit)
  const offSeat=+!!(state.error&&!s.fixed||repairing&&s.wrong)
  const badPlacement=repairing&&s.wrong?ease(locked,0,.9):0
  const descent=offSeat?Math.max(state.error?1-(repairing?ease(locked,0,.37):0):0,badPlacement):0
  const clearance=.265*descent
  const headLift=.886*ease(removed,.15,1)-clearance+.164*slip
  const guardLift=access*(1-set)
  const center=.32
  const color='#e3cc98'
  // Bakelite shell with a metal band and side-mounted winding key.
  box(0,1.287,0,3.143,2.549,1.874,color,.462)
  // Moulded lower saddle, split line and inset service panel.
  box(0,.144,0,2.826,.255,1.536,'bronze',.124)
  box(0,.119,0,2.811,.229,1.524,color,.111)
  box(0,1.271,-.928,2.521,1.913,.081,'bronze',.04)
  box(0,1.271,-.964,2.477,1.868,.063,color,.029)
  for(const t of pair){
   for(const h of [.537,2.02])disk(t*1.031,h,-1,.08,.035,'steel')
   for(let i=-2;i<=2;i++)box(t*(1.54-.007*Math.abs(i)),1.182,i*.166,.103,1.237,.064,color,.031)
   for(let i=0;i<=2;i++)box(t*.981,.686+i*.076,.929,.532-i*.132,.044,.069,'bronze',.021)
   box(1.481*t,2.287,0,.067,.317,1.475,'iron',.032)
  }
  for(let i=-5;i<=5;i++)box(.153*i,1.827,-.998,.06,.341,.018,'iron',.008)
  box(0,2.438,0,3.136,.394,1.855,'bronze',.136)
  box(0,2.518,0,3.144,.294,1.865,'steel',.124)
  for(const h of [2.387,2.437,2.487])box(0,h,.943,2.877,.024,.021,'chrome',.009)
  for(const sign of pair){
   screw(sign*1.208,2.531,.933,.057,'z',.131+sign*.53)
   box(sign*1.569,1.406,.009,.022,1.811,.024,'bronze',.008)
  }
  box(0,1.417,.948,1.542,.449,.077,'bronze',.035)
  box(0,1.417,.989,1.442,.344,.019,'darkwood',.009)
  stamp(0,1.427,1.007,'SPRING DRIVE',.177,1.19,linen)
  for(const sign of pair)pin(.65*sign,1.421,1.013,.032)
  disk(1.553,1.48,0,.361,.131,'iron','x')
  ring(1.611,1.48,0,.297,.032,'chrome','x')
  xRot(1.668,1.48,0,-wind*tau*2,()=>{
   cyl(.174,0,0,.197,.571,'steel','x')
   ring(.374,0,0,.19,.019,'bronze','x')
   box(.53,0,0,.255,1.197,.181,'chrome',.089)
   for(const sign of pair){
    group(.535,.583*sign,0,0,.701,0,()=>{
     disk(0,0,0,.257,.121,'chrome')
     for(const face of pair){
      disk(0,0,face*.062,.128,.012,'iron')
      ring(0,0,face*.063,.126,.014,'steel')
     }
    })
   }
  })
  box(.641,2.02,.958,.631,.133,.067,'iron',.032)
  const stop=progress('lock')-progress('rewind')
  box(.447+.387*stop,2.015,1.014,.218,.211,.122,'steel',.029)
  stamp(.182,2.028,.951,'RUN',.088,.249,'#4b3721')
  stamp(1.14,2.028,.946,'0',.105,.078,'#4b3721')
  for(let i=-2;i<=2;i++)box(.447+.387*stop+i*.033,2.012,1.082,.014,.157,.014,'chrome',.004)
  // Shaft, stepped gears and a stationary collar carrying the bayonet lugs.
  box(0,2.661,0,2.789,.056,1.558,'iron',.024)
  box(0,2.69,0,2.641,.032,1.397,'black',.015)
  for(const [x,r,h,n,m,q] of [[.32,.394,.155,24,'brass',cam],[-.414,.36,.151,22,'steel',-cam*12/11],[-.986,.232,.134,14,'bronze',cam*12/7]]){
   gear(x,2.792,0,r,h,n,m,q,'y')
   yRot(x,2.792+h*.5,0,q,()=>{
    ring(0,0,0,.695*r,.009,'bronze','y')
    cyl(0,.007,0,.312*r,.038,'bronze')
    screw(0,.026,0,r*.215,'y',.61)
    for(let i=0;i<5;i++)cyl(.53*r*sin(tau*i/5),0,.53*r*cos(tau*i/5),r*.091,.009,'iron')
   })
  }
  for(const sign of pair){
   box(1.255*sign,2.772,0,.143,.206,1.171,'steel',.034)
   for(const z of [-.56,.56])screw(1.252*sign,2.89,z,.055,'y',.61)
   box(-.416,2.775,.669*sign,1.741,.164,.107,'bronze',.042)
   cyl(center,2.813,.661*sign,.125,.235,'steel')
   box(center,2.944,.66*sign,.255,.078,.119,'brass',.018)
  }
  disk(-.903,2.906,0,.311,.038,'glass','y')
  ring(center,2.922,0,.639,.044,'steel','y')
  yRot(center,0,0,cam,()=>{
   cyl(0,2.951,0,.125,.237,'steel')
   cyl(0,3.152,0,.061,.252,'chrome')
   cyl(0,3.027,0,.039,.683,'brass','x')
   for(const side of pair)disk(side*.337,3.027,0,.043,.022,'chrome','x')
  })
  // The bench yoke keeps the removable cartridge and its slotted
  // guard coaxial. In the open view the front of the sleeve is cut away.
  for(const side of pair){
   const x=center+.711*side
   cyl(x,2.812,-.43,.069,.221,'bronze')
   rod([x,2.903,-.43],[x,3.232+headLift,-.43],.038,'chrome')
   rod([x,3.232+headLift,-.43],[center+.584*side,3.232+headLift,-.316],.03,'steel')
  }
  const collarTurn=-.431*ease(access,0,.182)
  group(center,headLift,0,0,0,0,()=>{
   yRot(0,0,0,collarTurn,()=>{
    for(const h of [2.989,3.209,3.272])ring(0,h,0,.704,.034,h===3.209?'bronze':'chrome','y')
    for(let i=0;i<48;i++){
     const q=i*tau/48
     const reveal=ease(access,.04,.25)*ease(cos(q+collarTurn),-.52,.45)
     yRot(0,0,0,q,()=>{
      box(0,3.104+.108*reveal,.702,.091,.222*(1-reveal)+.009,.051,i%2?'steel':'chrome',.006)
      if(i%12===0)box(0,3.252,.744,.069,.065,.025,'brass',.008)
     })
    }
   })
   // Three radial arms. An isolated witness dot makes one complete turn
   // distinguishable from the passing of a single blade.
   yRot(0,0,0,spin,()=>{
    cyl(0,3.19,0,.164,.109,'bronze')
    box(-.251,3.104,.081,.112,.228,.084,'steel',.012)
    box(-.198,3.191,.081,.171,.073,.091,'steel',.016)
    ring(0,3.239,0,.115,.017,'brass','y')
    for(let j=0;j<3;j++)yRot(0,0,0,j*tau/3,()=>{
     box(0,3.203,.361,.148,.083,.53,'bronze',.029)
     box(0,3.267,.538,.153,.083,.247,'steel',.017)
     box(.053,3.332,.56,.043,.053,.224,'chrome',.008)
     screw(0,3.253,.301,.047,'y',.55)
     if(!j)cyl(0,3.317,.49,.035,.014,'brass')
    })
   })
   // Guard slots are real gaps. The retaining tabs travel with the plate
   // and the final short twist engages the bayonet under both lugs.
   const plateLift=.417*guardLift
   for(const sign of pair){
    const x=sign*.733
    cyl(x,3.307+plateLift*.5,0,.036,.166+plateLift,'chrome')
    cyl(x,3.293,0,.064,.075,'bronze')
   }
   group(0,3.39+plateLift,0,0,collarTurn,.078*guardLift,()=>{
    cyl(0,0,0,.498,.059,'steel')
    for(const r of [.232,.334,.443])ring(0,.03,0,r,.009,r===.334?'iron':'chrome','y')
    disk(0,.033,0,.151,.019,'chrome','y')
    for(let j=0;j<48;j++)yRot(0,0,0,j*tau/48,()=>{
     box(0,0,.59,.058,.052,.257,'chrome',.011)
     if(j%24===12){
      box(0,-.045,.743,.124,.16,.079,'brass',.011)
      box(0,-.113,.719,.121,.045,.112,'steel',.008)
     }
    })
    if(clean<1)for(let i=0;i<15;i++)if(clean<(i+1)/15){
      const x=(i-7)*.069, edge=Math.sqrt(.592*.592-x*x)
      rod([x,.025,edge],[x+.041,.058+.035*sin(i*4),edge+.105+.078*clean],.012,'fabric')
    }
   })
  })
  // A bowed backing carries the synthetic fibres along the arc of the
  // guard. After shearing, the free ends settle onto the lined tray.
  {
   const feed=progress('swatch')
   const cut=state.trimmed&&k!=='finish'?1:at('finish')*+s.good
   const raise=ease(feed,0,.633),insert=ease(feed,.643,1)
   const base=.127+3.297*raise,front=2.085-2.085*insert
   // The rack cradles the swatch between tests. The two runners
   // at the top of the fixture locate its backing against the guard.
   box(center,.039,2.803,1.873,.078,1.088,'darkwood',.038)
   box(center,.077,2.804,1.774,.016,1.012,'green',.008)
   for(const sign of pair){
    const x=center+sign*.844
    rod([x,2.689,.658],[x,3.342,.827],.049,'bronze')
    rod([x,3.342,.819],[x,3.342,1.153],.043,'steel')
    ring(x,2.73,.663,.071,.018,'bronze','y')
   }
   group(center,base,front,0,0,0,()=>{
    box(0,0,1.009,1.824,.104,.344,'green',.043)
    for(const sign of pair){
     box(sign*.851,.021,1.008,.086,.127,.341,'bronze',.021)
     screw(sign*.851,.096,1.009,.031,'y',.832)
    }
    for(let i=0;i<25;i++){
     const x=(i-12)*.049,y=.008+.009*sin(i*2.33)
     const edge=Math.sqrt(.62*.62-x*x)
     const crossing=i/30
     const trim=ease(cut,crossing,crossing+.035)
     const z=edge-.068+.213*trim
     const lean=.009*sin(i*5)
     rod([x,.017,.906],[x+lean,y,z],.017,'fabric')
     if(cut>crossing){
      const fall=ease(cut,crossing,crossing+.16),out=ease(fall,0,.43),h=3.397*ease(fall,.42,1)
      const drift=.171*sin(i*41)*fall,w=edge-.068+out*(1.323-edge+.165*cos(i*3.33))
      rod([x+lean+drift,y-h,w],[x+drift,y-h+.021,w+.201],.014,'fabric')
     }
    }
   })
  }
  if(k==='clean')R.focus(center,3.4+headLift+.417*guardLift,.5,1.012)
  else if(k==='wind'||k==='rewind')R.focus(1.654,1.442,.297,1.59)
  else if(k==='probe'||k==='fixed')R.focus(center,3.307,0,1.291)
  else R.focus(center,3.311+headLift,.187,1.307)
  break
 }
 case 20:{
  const right=1.328,left=-1.324,Y=2.215,front=1.411
  const push=at('proof')+at('arrival1')+at('arrival2')+at('transfer')
  const arrived=ease(progress('arrival1'),.681,1)+ease(progress('arrival2'),.681,1)
  const slot=(state.slot||0)+ease(k==='arrival1'||k==='arrival2'?locked:0,.52,.962)
  const chamberPhase=pi*.25*slot+(1-set)*pi*.125*(.63+.37*sin(pi*at('chamber')))+sin(at('chamber')*pi)*pi*.25
  const ribbon=progress('ink'),dark=ribbon>.892
  const fresh=progress('ring1'),second=progress('ring2')
  const minutes=4+progress('listen')+fresh+12*second
  const ticks=progress('listen')*60+progress('proof')+progress('probe')+fresh*7+second*11
  // Dovetailed box, rounded lid and brass corner straps.
  for(const sign of pair)for(const end of pair)cyl(2.281*sign,.092,1.064*end,.191,.18,'bronze')
  box(0,2.054,-.22,5.724,3.836,2.364,'wood',.155)
  box(0,3.994,-.149,5.785,.219,2.61,'darkwood',.083)
  box(0,.267,-.124,5.772,.246,2.721,'darkwood',.084)
  box(-1.381,2.049,1.183,2.918,3.563,.416,'wood',.087)
  // A curved leather carrying strap pivots in a pair of brass lugs.
  for(const side of pair){
   const mount=1.292*side
   box(mount,4.119,-.826,.852,.071,.543,'bronze',.033)
   for(const t of pair){
    screw(mount+.327*t,4.157,-.826,.057,'y',.827*t)
    box(mount,4.212,-.826+.219*t,.156,.217,.073,'brass',.036)
   }
   disk(mount,4.268,-.826,.065,.542,'steel')
   ring(mount,4.268,-.826,.109,.051,'leather')
   box(2.768*side,2.043,1.535,.151,3.591,.461,'darkwood',.059)
   for(const edge of [.486,3.656]){
    box(2.834*side,edge,-.188,.094,.321,2.132,'bronze',.037)
    for(const z of pair)screw(2.894*side,edge,-.188+.775*z,.067,'x',side*edge)
   }
   box(2.748*side,1.983,-1.39,.158,3.613,.101,'darkwood',.044)
   hinge(side*1.608,3.855,-1.418,'x')
  }
  for(let j=0;j<15;j++){
   const q=(j+.5)/15
   zRot((q-.5)*2.584,4.267+.465*sin(pi*q),-.826,Math.atan(.565*cos(pi*q)),()=>{
    box(0,0,0,.207,.139,.405,'leather',.041)
    for(const t of pair)box(0,.067,.148*t,.129,.014,.013,'wood',.006)
   })
  }
  box(left,3.707,1.396,1.372,.236,.053,'bronze',.026)
  box(left,3.707,1.425,1.297,.194,.016,'brass',.008)
  stamp(left,3.706,1.439,'Nº  0020',.124,.811,'#432416')
  for(const side of pair)pin(left+.564*side,3.706,1.433,.031,'steel')
  for(const side of pair){
   box(side*2.761,2.053,1.207,.162,3.72,.391,'darkwood',.032)
   for(const edge of [.443,3.711]){
    box(2.604*side,edge,1.435,.392,.338,.079,'bronze',.033)
    screw(2.624*side,edge,1.478,.068,'z',edge*side)
   }
   box(side*2.621,4.121,0,.381,.057,2.089,'bronze',.021)
   for(const z of pair)screw(side*2.621,4.151,.838*z,.052,'y',z*.419)
  }
  // Porcelain dial and dark blued hands. A separate winding and escapement
  // train keeps the clock running while the printer compartment is open.
  disk(left,Y,front,1.265,.119,'bronze')
  ring(left,Y,front+.082,1.219,.078,'brass')
  ring(left,Y,front+.198,1.214,.061,'bronze')
  ring(left,Y,front+.271,1.189,.034,'brass')
  ring(left,Y,front+.26,1.143,.013,'gold')
  disk(left,Y,front+.087,1.183,.046,'cream')
  ring(left,Y,front+.114,1.131,.012,'bronze')
  for(let i=0;i<60;i++){
   const q=-i*pi/30,major=!(i%5)
   zRot(left,Y,front+.121,q,()=>{
    box(0,major?1.047:1.082,0,major?.021:.011,major?.124:.054,.014,'iron',.005)
   })
   if(major){
    const n=String(i?i/5:12)
    stamp(left-.897*sin(q),Y+.897*cos(q),front+.132,n,.179,.138*n.length,'#26231d')
   }
  }
  ring(left,Y,front+.128,.731,.007,'bronze')
  stamp(left,Y+.453,front+.145,'REGULATOR',.101,.688,'#5e513f')
  const hand=(q,length,width,z,mat)=>{
   zRot(left,Y,front+z,q,()=>{
    rod([0,-.153,0],[0,length,0],width*.27,mat)
    ball(0,.377*length,0,width,.362*length,width*.42,mat)
    ring(0,.758*length,0,width*.767,width*.213,mat)
   })
  }
  hand(-tau*(2+minutes/60)/12,.645,.063,.167,'#192535')
  hand(-tau*minutes/60,.978,.043,.199,'#192535')
  pin(left,Y,front+.221,.063,'brass')
  const secY=Y-.428
  disk(left,secY,front+.143,.26,.024,'paper')
  ring(left,secY,front+.157,.244,.013,'bronze')
  for(let i=0;i<12;i++)zRot(left,secY,front+.166,tau*i/12,()=>{
   box(0,.211,0,.013,.04,.011,'bronze',.004)
  })
  zRot(left,secY,front+.192,-tau*ticks/60,()=>box(0,.069,0,.016,.267,.018,'iron',.006))
  pin(left,secY,front+.2,.024)
  disk(left,Y,front+.274,1.165,.026,'glass')
  for(const x of [left-.586,left+.586]){
   disk(x,.617,1.416,.149,.079,'brass')
   disk(x,.617,1.462,.096,.027,'iron')
   box(x,.617,1.498,.098,.098,.077,'bronze',.007)
  }
  // Printer hold-down key and strike lever. A return spring lifts them
  // clear of the time wheels between impressions.
  cyl(right,4.15,-.088,.242,.112,'brass')
  cyl(right,4.41-.252*push,-.088,.086,.58,'chrome')
  cyl(right,4.714-.252*push,-.088,.206,.126,'bronze')
  ball(right,4.793-.252*push,-.088,.307,.128,.303,'darkwood')
  coil(right,4.222,-.088,.143,.406-.249*push,4,.015)
  ring(right,4.211,-.088,.195,.016,'bronze','y')
  ring(right,4.738-.252*push,-.088,.201,.017,'brass','y')
  // Face of the ring receiver. The cutaway exposes eight individually
  // indexed chambers, a catch and a stop pin.
  const drumY=2.818
  box(right,2.064,.987,2.476,3.56,.104,'iron',.042)
  box(right,drumY,1.048,2.283,1.85,.096,'bronze',.043)
  for(const sign of pair)for(const side of pair){
   screw(right+1.016*sign,drumY+.771*side,1.102,.054,'z',side*1.23)
   if(side===1)box(right+1.193*sign,2.066,1.331,.091,3.497,.619,'iron',.042)
  }
  box(right,3.822,1.294,2.43,.096,.68,'iron',.036)
  box(right,.368,1.299,2.435,.122,.682,'bronze',.055)
  ring(right,drumY,1.282,.765,.011,'brass')
  ring(right,drumY,1.284,.324,.011,'bronze')
  gear(right,drumY,1.122,.845,.147,40,'brass',-chamberPhase,'z')
  disk(right,drumY,1.224,.786,.113,'steel')
  disk(right,drumY,1.294,.247,.092,'bronze')
  screw(right,drumY,1.355,.118,'z',-chamberPhase)
  for(let i=0;i<8;i++){
   const q=tau*i/8-chamberPhase
   const x=right-.548*sin(q),y=drumY+.548*cos(q)
   disk(x,y,1.285,.183,.042,'iron')
   ring(x,y,1.309,.183,.012,'bronze')
   stamp(right-.338*sin(q),drumY+.338*cos(q),1.315,String(i+1),.096,.075,'#302312')
   const n=i===0?1:i===1?2:0
   if(n&&(n===1?progress('arrival1'):progress('arrival2'))>.386){
    disk(x,y,1.321,.147,.102,n===1?'red':'blue')
    ring(x,y,1.371,.129,.017,'brass')
    disk(x,y,1.372,.108,.012,'iron')
   }
  }
  zRot(right+.907,drumY+.288,1.283,-.493+.185*sin(8*chamberPhase),()=>{
   box(-.138,-.016,0,.306,.071,.061,'brass',.031)
   pin(0,0,.049,.051)
  })
  // Paper passes between the platen and the ribbon. Both rollers and the
  // margin sample respond to the threading decision.
  const roll=tau*(ribbon*.912+progress('probe')*.174+progress('proof2')*.279+arrived*.527)
  const bypass=repairing?(s.fault?1:0)+(s.wrong?(s.fault?0:1):(s.fault?-1:0))*ease(p):0
  const off=(1-fit)*.216
  const padY=1.342
  for(const sign of pair){
   const x=right+sign*.746
   zRot(x,padY,1.234,sign*roll,()=>{
    disk(0,0,0,.283,.201,'bronze')
    disk(0,0,.107,.245,.031,'black')
    ring(0,0,.139,.232,.032,'steel')
    for(let i=0;i<3;i++)zRot(0,0,.153,i*tau/3,()=>box(0,.131,0,.052,.19,.034,'brass',.016))
    pin(0,0,.154,.077)
   })
  }
  box(right,padY,1.173,.916,.436,.166,'steel',.046)
  for(let i=0;i<4;i++){
   const x=right+(i-1.5)*.199
   disk(x,padY,1.228,.205,.181,'brass','x')
   box(x,padY,1.432,.184,.219,.058,'iron',.022)
   stamp(x,padY,1.464,String([1,4,minutes>=10?1:0,Math.round(minutes)%10][i]),.142,.091,linen)
  }
  box(right,padY,1.501,1.52,.253,.025,dark?'black':'leather',.011)
  box(right,padY,1.671-.087*push,.91,.347,.093,'bronze',.041)
  for(const t of pair){
   box(right+t*.517,padY,1.629-.071*push,.218,.132,.108,'iron',.042)
   pin(right+t*.531,padY,1.685-.071*push,.042,'steel')
   rod([right+t*.941,1.817,1.409],[right+t*.531,padY,1.654-.071*push],.037,'brass')
   pin(right+t*.941,1.817,1.42,.058,'bronze')
  }
  if(clean<1)dust(right,padY-.166,1.732,.781,15,'black')
  const px=right-off
  const zpaper=1.564+.197*bypass
  box(px,1.167,zpaper,.884,1.179,.025,'paper',.011)
  for(const sign of pair)cyl(right,.914+.918*(sign+1)/2,1.577,.091,1.117,'chrome','x')
  if(a.transfer||k==='transfer'&&s.latched)stamp(px,1.069,zpaper+.021,'14  05',.094,.47,'#45332d')
  else if(a.proof||k==='proof'&&s.latched)stamp(px+.155,1.069,zpaper+.021,'14  0',.094,.464,'#b39577')
  // Cutaway door. Eight-way ring mouth at the top and a paper slit below.
  yRot(2.62,2.041,1.855,1.544*access,()=>{
   box(-1.286,0,0,2.543,3.541,.191,'wood',.068)
   box(-1.301,0,.092,2.307,3.317,.032,'darkwood',.014)
   box(-1.301,0,.117,2.219,3.223,.036,'wood',.018)
   for(const sign of pair){
    hinge(.012,sign*1.133,.102)
    screw(-2.342,1.487*sign,.136,.059,'z',.844*sign)
   }
   const x=-1.292,y=1.184
   disk(x,y,.146,.523,.126,'bronze')
   ring(x,y,.219,.453,.079,'brass')
   disk(x,y,.24,.377,.092,'iron')
   if(state.ring||k==='ring1'||k==='ring2'||k==='arrival1'||k==='arrival2'){
    const t=k==='ring1'||k==='ring2'?locked:state.ring?1:0
    if((!s.latched||!k.startsWith('arrival'))&&t>.161){
     const yy=y+.439*(1-t),zz=.33+.362*(1-t)-.346*(at('arrival1')+at('arrival2'))
     const second=k==='ring2'||k==='arrival2'
     cyl(x,yy,zz,.232,.302,second?'blue':'red')
     ring(x,yy+.148,zz,.217,.02,second?'blue':'red','y')
     cyl(x,yy+.152,zz,.174,.017,'iron')
     stamp(x,yy,zz+.236,second?'2607':'2413',.122,.369,linen)
    }
   }
   box(x,y-.404,.349,.608,.112,.205,'brass',.041)
   for(const sign of pair){
    box(x+sign*.364,y-.163,.333,.092,.421,.219,'bronze')
    screw(x+sign*.366,y-.126,.453,.042)
   }
   box(x,-.909,.167,1.349,.409,.159,'bronze',.062)
   box(x,-.953,.249,1.211,.215,.067,'iron',.032)
   cyl(x,-.817,.314,.078,1.208,'chrome','x')
   for(const sign of pair)pin(x+.604*sign,-.913,.298,.043)
   const draw=at('pull')*.298+progress('finish')*.48
   const printed=ease(progress('proof'),.63,1)
   const inked=a.transfer||a.proof2||k==='transfer'&&s.latched
   const length=.253+.31*printed+.237*arrived+.167*progress('proof2')+.22*draw
   xRot(x-off*.527,-.958,.289,-.65-.41*progress('finish'),()=>{
    box(0,-length/2,0,.946,length,.023,'paper',.011)
    if(printed>.614&&arrived<.371)stamp(inked?0:.143,-.378,.019,inked?'14 : 05':'14  0',.137,.601,inked?'#342f29':'#b9a990')
    if(arrived>.371)stamp(0,-.24-.24*arrived,.019,'14 : 06',.154,.662,'#312a21')
    if(arrived>1.371)stamp(0,-.239,.019,'14 : 18',.154,.662,'#312a21')
   })
  })
  if(k==='listen')R.focus(left,Y,front,1.628)
  else if(k==='ring1'||k==='ring2'||k==='chamber'||indexing)R.focus(right,2.963,1.691,1.277)
  else if(k==='clean')R.focus(right,1.157,1.741,1.194)
  else R.focus(right,1.27,1.77,1.493)
  break
 }
 }
}
