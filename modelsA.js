import {inkPoint} from './hands.js'
// Six workbench assemblies. All geometry is in local space, with Y up.
// Drive the parts directly from the same travel and seat states as the repair.
const {cos,sin,PI,max,min,abs,sqrt,atan2}=Math,TAU=PI*2,Q=PI/2
const limit=x=>max(0,min(1,x)),ease=x=>limit(x)**2*(3-2*limit(x))
const ring=(count,fn)=>{for(let i=0;i<count;i++)fn(i*TAU/count,i)}
const samples=(count,fn)=>Array.from({length:count+1},(_,i)=>fn(i/count))
const pro=(v,lo=0,hi=1)=>ease((v-lo)/(hi-lo))
function controls(s){
 const st=s.state||{},a=st.parts||{},p=limit(s.p||0),k=s.key||'',active=s.moving||p>0
 const test=key=>k===key, wrong=s.moving?!!s.wrong:!!s.fault
 const stroke=key=>test(key)?p:0
 const progress=key=>test(key)&&active?p:a[key]?1:0
 const lift=test('open')?p:test('close')?1-p:s.open?1:0
 const clean=test('clean')&&active?p:+!!s.clean
 const seat=test('fixed')&&active?(wrong?p*.29:p):+!!s.fixed
 const aligned=test('aligned')&&active?(wrong?p*.21:p):+!!s.aligned
 return {st,a,p,k,active,test,stroke,progress,lift,clean,seat,aligned,wrong}
}

// A pneumatic filler on a pair of slotted rests. In the service view the
// sleeve is withdrawn to the back rest to expose the sac and the rear seal.
function fountain(R,s){
 const {box,cyl,ball,torus,rod,path,group,label,screw}=R
 const {st,a,p,k,active,test,stroke,progress,lift,clean,seat,aligned}=controls(s)
 const resin='#064456', metal='gold', ink=s.color||'#203959', gold='brass'
 const writing=s.kind==='write'||(!k&&st.done)
 const bottled=['draw','style','dip','fill','retract'].includes(k)
 const reach=progress('extend')*(1-progress('retract'))
 const extension=progress('draw')*(test('fill')&&s.latched?0:1-progress('fill'))
 const squeeze=test('probe')?p*.63:test('verify')?p*.76:test('fill')&&!s.latched?sin(PI*p)*.89:0
 const loaded=test('fill')?(s.latched?1:pro(p,.7,1)):a.fill?1:.04
 const travel=st.done&&!active?1:p
 const trace=t=>[-1.55+3.27*t,.1,1.11+.96*(inkPoint(st.trace,t)-.5)]
 const tray=.56
 // Cream pad, brass page clips and laid ruling
 box(0,.045,1.05,4.35,.083,1.63,'paper',.025)
 for(let j=0;j<4;j++)box(0,.089,.54+j*.355,4.24,.004,.009,'#b3ae99',0)
 for(let i of [-1,1])box(2.02*i,.097,.38,.126,.025,.36,'brass')
 if(writing){
  const n=test('dry')?travel*.52:travel
  for(let i=0;i<72;i++){
   let t=i/72;if(t>=n)break
   if(test('dry')&&t>.21&&sin(i*7.9)>(.44-t)*4)continue
   rod(trace(t),trace(min(t+1/72,n)),(.023+.006*cos(38*t))*(test('dry')?max(.12,1-t*1.72):1),ink)
  }
 }
 // Ink bottle, shoulder, amber glass lip, meniscus and a standing cap
 const bx=-2.02,bz=-1.07
 group(bx,0,bz,0,.34*sin(PI*stroke("style")),0,()=>{
  box(0,.48,0,1.21,.92,1.18,'#472515',.18)
  box(0,.46,.589,.84,.48,.02,'#d1b77d',.025)
  label('INK',0,.495,.604,.56,.22,'#2a2119')
  box(0,.322,.603,.48,.02,.01,ink,0)
  cyl(0,.944,0,.559,.22,'#573423','y',.358)
  cyl(0,1.104,0,.348,.186,'#30251e')
  for(let i=0;i<4;i++)torus(0,1.063+.046*i,0,.354,.029,'bronze')
  cyl(0,1.192,0,.333,.022,ink)
  torus(0,1.193,0,.331,.013,'glass')
  cyl(1.08,.142,0,.405,.27,'black')
  for(let j=0;j<2;j++)torus(1.08,.13*j+.07,0,.396,.018,'brass')
  ring(32,ang=>cyl(1.08+cos(ang)*.4,.131,sin(ang)*.4,.012,.205,'iron'))
 })
 for(let x of [-1.17,1.17]){
  box(x,.156,-.097,.42,.26,.91,'darkwood',.06)
  rod([x,.314,-.4],[x,.314,.2],.079,'bronze')
  for(let z of [-.408,.214])ball(x,.365,z,.104,.152,.092,gold)
 }
 // Detached pocket cap with a spring clip and a rolled ring
 group(1.515,.38,-1.554,0,-.125,0,()=>{
  cyl(0,0,0,.347,2.31,resin,'x',.292)
  ball(1.148,0,0,.273,.291,.291,resin)
  cyl(-1.155,0,0,.334,.034,'black','x')
  for(let x of [-1.05,-.966,.97])cyl(x,0,0,x<0?.357:.308,x===-1.05?.115:.043,metal,'x')
  path([[1.09,.18,.21],[.93,.323,.228],[-.59,.343,.248],[-.645,.294,.226]],.047,metal)
  ball(-.625,.278,.228,.092,.074,.074,metal)
 })
 let angle=writing?-.341:bottled?-.25:-Q
 let [x,y,z]=writing?trace(travel):bottled?[bx+.095,1.986-.626*progress('dip')+.59*progress('retract'),bz]:[-2.379,tray+.08,-.093]
 const axisPoint=h=>[x-h*sin(angle),y+h*cos(angle),z]
 const vf=writing?0:bottled?.13:lift?3.535:test('extend')?4.32:1.862
 R.focus(...axisPoint(vf),writing?1.41:bottled?1.32:1.45)
 group(x,y,z,0,0,angle,()=>{
  // Split two-tone nib, tines and breather
  cyl(0,.39,-.04,.022,.763,'chrome','y',.192)
  cyl(0,.32,.005,.017,.612,metal,'y',.141)
  for(let sign of [-1,1]){
   rod([.013*sign,.02,.018],[.143*sign,.595,.066],.019,metal)
   rod([.143*sign,.595,.066],[.139*sign,.776,.087],.016,'chrome')
  }
  rod([0,.021,.017],[0,.475,.128],.009,'iron')
  cyl(0,.467,.135,.039,.023,'iron','z')
  ball(0,.015,0,.036,.038,.032,'chrome')
  for(let j=0;j<10;j++)box(0,.405+j*.037,-.126,.17+j*.007,.016,.154,'black',.006)
  // Slender snorkel and the feed slit indexed against the nib
  group(0,.224,-.136,0,(1-aligned)*PI,0,()=>{
   cyl(0,.112-.385*reach,0,.041,.625,'chrome')
   cyl(0,-.201-.385*reach,0,.025,.014,ink)
   box(0,-.15-.384*reach,.039,.014,.117,.01,'black',0)
  })
  cyl(0,1.18,0,.189,.93,'black','y',.259)
  cyl(0,1.571,0,.246,.34,resin,'y',.266)
  for(let h of [.736,.786,1.679,1.752])cyl(0,h,0,h<1?.208:.273,.036,metal)
  for(let i=0;i<7;i++)torus(0,1.249+i*.023,0,.235+i*.001,.009,'iron')
  // Reservoir and slotted metal protector
  const bottom=1.78,height=1.54
  cyl(0,bottom+height*.5,0,.149-.09*squeeze,height,'rubber')
  cyl(0,bottom+.5*height*loaded,.054,.094-.053*squeeze,height*loaded,ink)
  ring(10,(r,i)=>{
   if(i===0||i===9)return
   group(.176*sin(r),bottom+height*.5,.176*cos(r),0,r,0,()=>box(0,0,0,.081,height,.046,'steel',.016))
  })
  for(let h of [1.806,2.206,2.884,3.273])cyl(0,h,0,.213,.049,'chrome')
  if((test('probe')||test('verify'))&&p>.02){
   for(let sign of [-1,1])box(sign*(.23-.091*squeeze),2.54,.045,.132,.38,.242,'brass',.056)
  }
  cyl(0,3.543,0,.157,.46,'chrome')
  for(let h of [3.35,3.561,3.719])cyl(0,h,0,.21,.046,gold)
  const seatY=3.473-.176*(1-seat)
  torus(.08*(1-seat),seatY,.044*(1-seat),.19,.047,'rubber')
  for(let i=Math.round(clean*15);i<15;i++){
   const theta=i*.45
   ball(.211*sin(theta),3.436+.033*sin(7*i),.211*cos(theta),.029,.044,.025,'#341f10')
  }
  if(!s.fixed&&test('verify')&&p>.03)ring(5,(_,j)=>ball(.175+j*.061,3.43+j*.025,p*.36,.026,.037,.026,'glass'))
  cyl(0,3.955+.47*extension,0,.18,.641+.94*extension,'chrome')
  const cap=4.342+.943*extension
  group(0,cap,0,0,reach*TAU,0,()=>{
   cyl(0,0,0,.266,.327,resin,'y',.238)
   ball(0,.159,0,.238,.185,.238,resin)
   torus(0,-.15,0,.255,.018,gold)
   ring(20,r=>cyl(.246*sin(r),.075,.246*cos(r),.009,.142,'bronze'))
   ball(0,.216,.209,.036,.034,.03,'cream')
  })
  // Move the outer sleeve clear of the rod along a short arcing path.
  group(-.34*lift,0,-.74*lift,0,0,0,()=>{
   cyl(0,2.96,0,.279,2.409,resin,'y',.26)
   for(let h of [1.811,1.905,4.125])cyl(0,h,0,h>4?.273:.291,h===1.811?.078:.029,metal)
   cyl(0,1.755,0,.222,.011,'black')
  })
 })
}

// Forty-eight separate needles follow a single cam as the carrier rotates.
function knitter(R,s){
 const {box,cyl,ball,torus,rod,path,group,label,gear,screw}=R
 const {st,a,p,k,active,stroke,progress,lift,clean,seat,aligned}=controls(s)
 const cast='iron', trim='bronze', thread='#c2865f', stripe=s.color||'#b9573b'
 const turn=['fault','probe','row','finish'].includes(k)?p:0, crank=turn*TAU
 const row=progress('row')+progress('finish')
 const needle=3.74+lift*.841
 const loop=progress('ladder'), repair=aligned
 const crossed=st.crossed||s.wrong&&k==='aligned'
 const stripeHeight=3.665-.122*row
 R.focus(0,needle-.252,1.476,1.32)
 // Three splayed cast feet with flanges, gussets and fastening slots
 ring(3,(angle,i)=>group(0,0,0,0,angle+PI/3,0,()=>{
  box(0,.142,1.968,.69,.264,.78,cast,.109)
  rod([0,.215,1.907],[0,1.606,1.392],.229,cast)
  path([[0,.388,1.854],[0,.534,1.527],[0,.602,1.138],[0,.623,0]],.137,cast)
  rod([0,.277,2.094],[0,1.581,1.555],.056,trim)
  screw(0,.287,2.144,.094,'y',.719*i)
 }))
 cyl(0,.622,0,.432,.35,trim)
 cyl(0,.912,0,.308,.914,'steel')
 gear(0,1.142,0,1.379,.242,56,'brass',crank,'y')
 for(let [y,r,h,m] of [[1.365,1.56,.178,'iron'],[1.565,1.815,.197,cast],[2.23,1.687,1.28,cast],[2.882,1.742,.153,cast],[3.056,1.471,.326,'bronze']])cyl(0,y,0,r,h,m)
 for(let [y,r] of [[1.526,1.8],[1.69,1.736],[2.797,1.693],[2.933,1.713],[3.19,1.44]])torus(0,y,0,r,.038,trim)
 // Separate brass nameplate and fixing points
 box(0,2.208,1.675,1.59,.557,.116,trim,.06)
 box(0,2.208,1.738,1.515,.482,.02,'black',.01)
 label('NO.  48',0,2.22,1.755,1.021,.303,'#e6bd75')
 for(let i of [-1,1])screw(.635*i,2.21,1.775,.056,'z',i)
 for(let i of [-1,1]){
  box(1.706*i,2.247,0,.384,.955,.663,cast,.091)
  cyl(1.896*i,2.303,0,.253,.204,trim,'x')
  screw(1.709*i,2.284,.352,.116)
 }
 // Crank, free-turning ferrule and turned walnut grip
 cyl(2.06,2.306,0,.136,.593,'steel','x')
 group(2.286,2.306,0,-crank*2,0,0,()=>{
  box(0,-.498,0,.134,1.116,.214,'brass')
  cyl(0,0,0,.18,.174,trim,'x')
  screw(.094,0,0,.117,'x')
  cyl(.12,-.996,0,.134,.41,'chrome','x')
  cyl(.53,-.996,0,.119,.556,'wood','x',.192)
  ball(.824,-.996,0,.172,.203,.203,'wood')
  torus(.288,-.996,0,.118,.025,trim,'x')
 })
 // Hold-down weight and a real knitted tube rather than a flat disc
 const tension=progress('weight')
 cyl(0,2.94,0,1.11,1.27,thread)
 cyl(0,3.537,0,.956,.123,'#442818')
 for(let j=0;j<5;j++)torus(0,3.608+.018*j,0,.812+.032*j,.028,thread)
 torus(0,3.611,0,.794,.026,'#392419')
 torus(0,3.56,0,1.017,.074,thread)
 if(tension){
  cyl(0,3.583+.72*(1-tension),0,.494,.261,'bronze')
  torus(0,3.743+.72*(1-tension),0,.208,.036,'steel','z')
 }
 const yarn=[]
 for(let i=0;i<48;i++){
  const theta=i*TAU/48
  const cam=cos(theta-crank-PI*.28)
  const rising=max(0,(cam-.53)/.47)
  const y=i===0?needle+.312*rising*seat:3.744+.312*rising
  const hurt=i===0
  const col=row>0&&i<row*48?stripe:thread
  group(0,0,0,0,theta,0,()=>{
   // Hardened shank, hinge pin, hook and its separate hinged tongue
   box(0,y-.515,1.356,.076,1.011,.084,'chrome',.014)
   box(0,y-.443,1.415,.083,.083,.112,'bronze',.016)
   torus(0,y-.028,1.418,.071,.027,'chrome','x')
   const swing=hurt?seat*(1-.79*sin(stroke('verify')*PI)):(1-rising)
   const a=.18+2.47*swing
   rod([0,y-.294,1.397],[0,y-.294+.241*cos(a),1.397+.213*sin(a)],.025,'steel')
   if(hurt){
    screw(0,y-.296,1.429,.041,'z',.62+a)
    for(let j=Math.ceil(clean*7);j<7;j++)
     ball(.038*sin(j*9),y-.164-.022*j,1.452,.034,.03,.03,'fabric')
   }
   // Stockinette V at each needle, with one long ladder at the bad slot
   if(!hurt||s.aligned)path([[-.069,3.692,1.162],[0,3.336,1.284],[.069,3.692,1.162]],.034,col)
   if(row>.005&&i<48*row)path([[-.066,stripeHeight+.052,1.182],[0,stripeHeight-.168,1.29],[.066,stripeHeight+.052,1.182]],.032,stripe)
  })
  const h=hurt?3.39+.254*loop+.114*repair:y-.123
  yarn.push([1.276*sin(theta),h,1.276*cos(theta)])
 }
 yarn.push(yarn[0])
 // Adjacent yarn segments remain connected while the cam travels
 for(let j=0;j<48;j++)rod(yarn[j],yarn[j+1],.034,j<row*48?stripe:thread)
 const shift=crossed?.189:0
 if(!s.aligned){
  const y=3.144+loop*.514+.442*lift*loop
  path([[-.119,3.553,1.282],[shift-.067,y,1.572],[shift+.045,y-.054,1.578],[.121,3.57,1.289]],.044,thread)
  if(lift>.01||loop>0){
   path([[1.408,4.049,1.812],[shift,y+.008,1.559],[shift-.065,y+.051,1.46],[shift-.047,y+.111,1.481]],.024,'chrome')
   rod([1.348,4.01,1.8],[1.832,4.182,1.889],.065,'wood')
  }
 }
 if(progress('mark')>0)path([[-.117,3.79,1.487],[-.149,3.522,1.534],[-.257,3.487,1.689],[-.224,3.473-.51*progress('mark'),1.765]],.038,'#e5bb4e')
 // Moving drive collar carries the guide, with wool drawing through its eye.
 const angle=crank+PI*.28
 group(0,0,0,0,angle,0,()=>{
  box(0,2.923,1.706,.385,.266,.282,cast)
  rod([0,2.994,1.793],[0,4.145,1.734],.064,'steel')
  rod([0,4.145,1.734],[0,4.255,1.399],.064,'steel')
  torus(0,4.252,1.342,.108,.034,'brass','z')
  screw(0,2.914,1.854,.066)
 })
 const eye=[1.339*sin(angle),4.262,1.339*cos(angle)]
 const rest=[-1.169,4.691,-1.239]
 rod([-1.145,2.233,-1.109],[-2.337,2.233,-1.325],.101,'bronze')
 cyl(-2.234,2.37,-1.327,.488,.093,'steel')
 cyl(-2.234,3.027,-1.327,.421,1.231,progress('feed')?stripe:thread,'y',.317)
 cyl(-2.234,3.041,-1.327,.102,1.514,'wood')
 for(let j=0;j<16;j++)torus(-2.234,2.454+j*.076,-1.327,.417-j*.0063+.017*sin(stroke("style")*PI),.014,progress('feed')||j<16*stroke("style")?stripe:thread)
 rod([-1.169,2.594,-1.239],rest,.052,'bronze')
 torus(...rest,.104,.038,'brass','z')
 const feed=progress('feed'),cord=feed>0?stripe:thread
 path([[-2.034,3.605,-1.077],rest,[-.54+eye[0]*.5,4.524-.18*cos(angle),-.62+eye[2]*.5],eye,yarn[Math.round(angle/TAU*48)%48]],.027,cord)
 if(feed>0&&feed<1)path([eye,[eye[0]-.43,4.53,eye[2]+.17],[-.9*(1-feed),3.79+1-feed,1.31]],.037,stripe)
}

// Independent viewing and taking optics, both on the same focusing panel.
// A five-leaf shutter opens by rotating eccentric blades about their own pins.
function camera(R,s){
 const {box,cyl,torus,rod,ball,path,group,label,screw}=R
 const {st,a,p,k,active,test,progress,stroke,lift,seat,aligned,clean}=controls(s)
 const shell='leather', edge='chrome', metal='iron'
 const hood=progress('hood'),target=progress('target'),lock=progress('focus')
 const check=['light','trace','verify','slow','finish'].includes(k)
 const release=s.kind==='press'||s.kind==='snap'?s.latched?1:p:p
 const aperture=check?pro(release,.04,.31)*(1-pro(release,.58,.925)):0
 const err=(1-seat)*max(0,1-aperture)
 const relief=1.043+.232*target-.061*lock+.082*stroke("style")
 const yTop=3.31,yLow=1.284
 if(hood>.15||test('hood'))R.focus(0,4.51,.25,1.58)
 else R.focus(test('clean')?.644:0,test('clean')?yLow+.46:yLow,relief+.496,1.31)
 // Die-cast body, leatherette insets, bottom rails and waist-level finder
 for(let sign of [-1,1])box(.911*sign,.096,0,.293,.18,1.78,'rubber',.055)
 box(0,2.27,-.202,2.936,4.296,2.235,metal,.121)
 box(0,2.28,-1.343,2.894,4.14,.144,shell,.07)
 for(let sign of [-1,1]){
  box(1.462*sign,2.235,-.195,.053,3.811,1.913,shell,.023)
  for(let z of [-1.21,.81])box(1.468*sign,2.23,z,.032,3.871,.045,'steel',.015)
  for(let y of [.284,4.191])box(1.478*sign,y,-.176,.065,.064,2.089,'steel',.019)
  box(1.493*sign,3.974,-.577,.131,.271,.668,'steel',.056)
  cyl(1.576*sign,3.974,-.577,.094,.049,'iron','x')
  torus(1.642*sign,3.89,-.577,.116,.029,'bronze','x')
 }
 box(0,2.26,.872,2.871,4.177,.277,edge,.124)
 box(0,2.26,.991,2.79,4.111,.202,'black',.086)
 box(0,2.261,relief,2.768,4.07,.13,'steel',.063)
 box(0,2.261,relief+.066,2.697,4.015,.094,shell,.045)
 for(let h of [.44,4.019])for(let x of [-1.176,1.176])screw(x,h,relief+.128,.056,'z',x+2*h)
 // Focus dial with raised depth scale. The two lenses advance together.
 const focusAngle=target*4.58-lock*.89+stroke('style')*.53
 group(1.52,2.75,.033,-focusAngle,0,0,()=>{
  cyl(.032,0,0,.468,.131,metal,'x')
  cyl(.169,0,0,.436,.251,'steel','x')
  ring(38,r=>cyl(.17,.432*sin(r),.432*cos(r),.013,.221,edge,'x'))
  cyl(.31,0,0,.385,.033,edge,'x')
  cyl(.33,0,0,.338,.029,'black','x')
  torus(.354,0,0,.193,.013,'bronze','x')
  screw(.351,0,0,.096,'x')
  ring(18,(r,i)=>group(.356,0,0,r,0,0,()=>box(0,.268,0,.01,i%3?.053:.101,.012,'cream',.003)))
 })
 cyl(1.526,1.207,-.345,.226,.167,'steel','x')
 screw(1.633,1.207,-.345,.133,'x')
 // The dent remains under the right corner of the finder trim
 box(0,4.418,-.068,2.67,.141,2.252,metal,.052)
 box(0,4.486,-.078,2.543,.072,2.169,'steel',.018)
 ball(.875,4.465,1.049,.14,.041,.024,'black')
 rod([.739,4.491,1.05],[.918,4.461,1.05],.019,edge)
 const badScreen=hood*(1-aligned)
 group(0,4.535+.081*badScreen,-.065,-.079*badScreen,0,.04*badScreen,()=>{
  box(0,0,0,2.14,.04,1.91,'glass')
  if(hood>.12){
   box(0,.026,0,2.038,.014,1.798,'#91a98a',.005)
   for(let i=-18;i<=18;i++){
    const width=.012+(1-lock)*.037
    box(i*.049,.036,0,width,.008,.36+(i%5===0?.31:0),lock>.4?'black':'#6b7866',.001)
   }
   for(let j of [-1,1])box(0,.036,.539*j,1.863,.008,.021,'cream',0)
  }
 })
 // Folding panels tuck inside one another
 for(let sign of [-1,1]){
  cyl(1.194*sign,4.558,-.059,.066,2.087,edge,'z')
  group(1.194*sign,4.566,-.063,0,0,sign*Q*(1-hood),()=>{
   box(0,.564,0,.052,1.126,1.947,metal,.024)
   box(.026*sign,.563,0,.021,.963,1.741,shell,.009)
  })
 }
 group(0,4.655,-1.062,Q*(1-hood),0,0,()=>{
  box(0,.645,0,2.403,1.29,.067,metal)
  box(0,.659,.035,2.202,1.107,.03,shell)
 })
 group(0,4.721,.975,-Q*(1-hood),0,0,()=>{
  box(0,.856,0,2.429,1.712,.099,metal)
  box(0,.859,.05,2.255,1.563,.037,'steel')
  box(0,.859,.069,2.192,1.506,.021,shell)
  cyl(0,1.601,.098,.116,.063,'steel','z')
 })
 // Viewing lens and retaining cells
 group(0,yTop,relief,0,0,0,()=>{
  cyl(0,0,.236,.929,.301,metal,'z')
  cyl(0,0,.379,.857,.133,edge,'z')
  cyl(0,0,.45,.815,.08,'black','z')
  torus(0,0,.474,.823,.02,'steel','z')
  torus(0,0,.483,.62,.034,'bronze','z')
  cyl(0,0,.493,.592,.03,'#122026','z')
  ball(0,0,.512,.518,.518,.165,'glass')
  torus(0,0,.532,.536,.016,edge,'z')
  label('VIEW',0,.694,.497,.419,.119,'#e4d4b5')
  label('1 : 2.8',0,-.692,.497,.49,.102,'#e4d4b5')
 })
 group(0,yLow,relief,0,0,0,()=>{
  cyl(0,0,.211,1.029,.203,'iron','z')
  cyl(0,0,.309,.96,.038,'bronze','z')
  cyl(0,0,.334,.882,.034,'black','z')
  cyl(0,0,.356,.427,.017,k==='finish'?'#bdced8':'#fff2b9','z')
  ring(5,(r,i)=>group(0,0,0,0,0,r,()=>{
   const late=i===0?max(err*(1-.541*stroke('probe')),aperture):aperture
   group(0,.487,.378+i*.014,0,0,late*2.521,()=>{
    cyl(0,-.222,0,.302,.011,i%2?'#414548':'iron','z')
    torus(0,-.222,.007,.294,.004,'steel','z')
    if(i===0)cyl(.126,.068,.072,.044,.107,'brass','z')
   })
   screw(0,.49,.459,.039,'z',.09*r)
   screw(0,.907,.366,.048,'z',.8-r)
  }))
  // Slot in the return fork surrounds the eccentric pin at both ends of travel
  const angle=2.521*max(aperture,err*(1-.541*stroke('probe')))
  const pin=[.126*cos(angle)-.068*sin(angle),.487+.126*sin(angle)+.068*cos(angle)]
  for(let j of [-1,1]){
   const x=pin[0]+j*.058+.112*(1-seat)
   path([[.708,.503,.486],[x+.21,.742,.486],[x,.698,.486],[x,pin[1]-.058,.486]],.023,'brass')
  }
  screw(.708,.5,.511,.079,'z',angle)
  for(let j=Math.ceil(clean*10);j<10;j++)
   ball(.702+.135*cos(j*9),.51+.116*sin(j*9),.49,.034,.019,.018,'#745232')
  // The front ring comes off as a single unit
  group(-1.925*lift,-.423*lift,.554+.859*sin(lift*Q),1.396*lift,0,.38*lift,()=>{
   torus(0,0,0,.787,.181,'black','z')
   torus(0,0,.09,.934,.057,edge,'z')
   torus(0,0,.122,.636,.058,'steel','z')
   torus(0,0,.131,.538,.065,'black','z')
   torus(0,0,.158,.495,.023,'chrome','z')
   ring(54,(r,i)=>group(0,0,0,0,0,r,()=>{
    box(0,.984,.068,.023,.036,.13,'steel',.009)
    if(i%3===0)box(0,.874,.163,.012,.05,.018,'cream',0)
   }))
   label('TAKING',0,.762,.196,.497,.114)
   label('75 mm',0,-.753,.197,.521,.111)
  })
 })
 cyl(-1.102,.934,relief+.224,.153,.248,'steel','z')
 cyl(-1.102,.934,relief+.415-.109*(s.kind==='press'?p:0),.114,.214,'chrome','z')
 // A small bordered square emerges into the daylight once the exposure ends.
 if(st.done||test('finish')&&p>.43){
  const q=st.done&&!active?1:pro(p,.43,1)
  group(1.64+.445*q,.066,-.146+1.723*q,-Q,-.237,0,()=>{
   box(0,0,0,1.713,1.81,.028,'paper')
   box(0,.067,.019,1.493,1.459,.012,'#725c3a')
   for(let j of [-1,1]){
    const x=j*.307,y=j*.12
    if(st.choice==='Tools'){
     rod([x-.141,y-.421,.036],[x+.151,y+.382,.036],.026,'steel')
     rod([x-.177,y-.458,.036],[x-.042,y-.171,.036],.063,'wood')
    }else if(st.choice==='Spools'){
     box(x,y,.043,.394,.565,.018,j<0?'red':'green')
     for(let b of [-1,1])box(x,y+.29*b,.044,.499,.055,.02,'cream')
    }else{
     ball(x,y,.038,.263,.331,.017,'#b8b267')
     ball(x+.07,y+.205,.039,.179,.285,.016,'#b8b267')
     rod([x+.071,y+.427,.048],[x+.116,y+.562,.048],.014,'darkwood')
    }
   }
  })
 }
}

// Rounded slot and index pin. The clamp and the pattern plate travel as a pair.
function buttonholer(R,s){
 const {box,cyl,torus,rod,ball,path,group,label,gear,screw}=R
 const {st,a,p,k,active,test,progress,stroke,lift,clean,seat,aligned,wrong}=controls(s)
 const blk='black', metal='chrome',cotton='#b59a74'
 const working=['sample','probe','follow','sew'].includes(k),sewing=test('sample')||test('sew')
 const t=working?p:0
 const extra=wrong&&k==='aligned'?.286:0
 const drift=(1-seat)*.273
 // Two straight runs and two half-circles. Fault at the right-hand end only.
 function slot(u,off=0,r=.192,len=.529+extra){
  const a=2*len,b=PI*r,dist=(u%1+1)%1*(2*a+2*b),rad=r+off
  if(dist<a)return [-len+dist,-rad]
  if(dist<a+b){let q=(dist-a)/r;return [len+rad*sin(q),-rad*cos(q)]}
  if(dist<2*a+b)return [len-(dist-a-b),rad]
  let q=(dist-2*a-b)/r;return [-len-rad*sin(q),rad*cos(q)]
 }
 const follow=u=>{
  const [dx,dz]=slot(u)
  return [dx+drift*pro(dx,.22,.745),dz+drift*pro(dx,.38,.749)]
 }
 const [tx,tz]=follow(t)
 const needleX=2.178,cut=progress('slit'),button=progress('finish')
 const plateX=-.796-tx,plateZ=-.02-tz
 // With the pattern exposed the focus follows the guide pin and the lip.
 if(lift>.1||test('open'))R.focus(-.648,1.612,.208,1.812)
 else R.focus(needleX+(a.sew?.82:0),.489,.788,1.83)
 // Dark enamel housing, bevelled threshold and nickel plate
 box(-.801,.184,-.071,4.264,.284,2.012,blk,.115)
 box(-.801,.346,-.071,4.193,.121,2.011,metal,.055)
 box(-.801,.782,-.071,4.105,.864,1.955,blk,.145)
 box(-.801,1.199,-.083,4.039,.116,1.979,'bronze',.04)
 box(-.801,1.269,-.068,3.93,.132,1.872,'iron',.05)
 for(let x of [-2.522,.723]){
  screw(x,.895,.92,.094,'z',x)
  for(let z of [-.795,.677])screw(x,1.353,z,.071,'y',z)
 }
 // Advance bell crank and feed links under the cover
 group(-2.363,1.362,.089,0,.123*sin(t*TAU),0,()=>{
  cyl(0,.072,0,.237,.141,metal)
  box(.266,.126,0,.654,.103,.189,'brass')
  screw(0,.176,0,.107,'y')
 })
 for(let z of [-.724,.712])rod([-2.263,1.377,z],[1.142,1.377,z],.047,metal)
 group(plateX,1.414+.39*sin(PI*stroke("aligned")),plateZ,-.109*(1-seat),0,-.13*(1-seat),()=>{
  box(0,0,0,2.131+2*extra,.087,1.038,'steel',.038)
  box(0,.053,0,1.763+2*extra,.034,.643,'iron',.016)
  const loop=samples(54,u=>{const [x,z]=slot(u,.143);return [x,.115,z]})
  path(loop,.077,'steel')
  for(let i=0;i<38;i++){
   const [x,z]=slot(i/38,.114),[x2,z2]=slot(i/38+.01,.114)
   group(x,.14,z,0,-atan2(z2-z,x2-x),0,()=>box(0,0,0,.036,.112,.134,'chrome',.011))
  }
  for(let j=Math.ceil(13*clean);j<13;j++){
   const [x,z]=slot(.37+.089*sin(j*15),.056+.079*cos(j*9))
   ball(x,.197,z,.052,.035,.043,cotton)
  }
  for(let x of [-.972-extra,.972+extra])screw(x,.092,0,.066,'y',.2+x)
  group(-.45,.048,.358,-Q,0,0,()=>label(extra?'21':'16',0,0,.006,.214,.11,'#151614'))
 })
 gear(-.796,1.593,-.02,.144,.173,13,'brass',-t*TAU*4,'y')
 cyl(-.796,1.834,-.02,.082,.404,'steel')
 // Retaining leaf sits over the far lip when the template is seated.
 path([[.919,1.381,.558],[.895,1.661,.553],[.741,1.713,.511],[.27,1.532+.269*(1-seat),.33]],.043,'brass')
 screw(.919,1.406,.558,.093,'y')
 group(-.805,1.214,-.99,-1.882*lift,0,0,()=>{
  box(0,.531,.904,4.043,1.05,1.968,blk,.198)
  box(0,.651,.955,3.929,.985,1.785,blk,.197)
  box(0,.104,.91,4.058,.071,1.984,'steel',.032)
  for(let x of [-1.591,1.591])screw(x,.512,1.893,.082,'z',.394+x)
  label('S T I T C H',0,.637,1.909,1.562,.249,'#e1bc75')
  label('16   •   21',0,.358,1.91,.873,.131,'#d3ae64')
  cyl(0,1.164,.962,.249,.144,metal)
  group(0,1.295,.962,0,-t*TAU*4,0,()=>{
   cyl(0,0,0,.328,.171,'cream')
   ring(28,r=>cyl(.325*sin(r),0,.325*cos(r),.014,.136,'brass'))
   box(0,.089,.203,.027,.01,.186,'#69452a',.004)
   screw(0,.103,0,.087,'y',0)
  })
 })
 // Main handwheel, exposed slotted link, needle bar and needle eye
 cyl(-2.918,.842,0,.158,.575,metal,'x')
 group(-3.109,.842,0,t*TAU*12,0,0,()=>{
  cyl(0,0,0,.479,.185,'steel','x')
  torus(0,0,0,.478,.065,'iron','x')
  cyl(-.099,.244,0,.079,.208,'black','x')
 })
 const raise=a.sew||!working?1:.5+.5*cos(t*TAU*18)
 const dx=sewing?.047*sin(t*TAU*9):0
 const eye=needleX+dx
 const up=.246+.514*raise
 path([[1.014,.714,-.537],[1.485,.814,-.537],[1.487,2.056,-.378],[needleX,2.11,-.361],[needleX,2.11,.788]],.097,'steel')
 group(0,0,.788,0,0,0,()=>{
 cyl(needleX,1.76,0,.157,.725,'iron')
 cyl(eye,up+.852,0,.074,1.054,metal)
 box(eye,up+.37,0,.255,.176,.228,'steel')
 screw(eye,up+.368,.145,.066)
 cyl(eye,up+.145,0,.025,.356,metal)
 ball(eye,up-.034,0,.013,.028,.015,metal)
 path([[1.217,2.1,-.361],[2.041,2.051,.21],[eye,up+.342,.17],[eye,up+.045,.024],[eye,.235,0]],.009,'#71332c')
 })
 // Cotton on a moving clamp, stitching track, trial button and slit
 const inspecting=a.sample&&!a.cloth
 const sample=sewing?t:inspecting||a.sew?1:0
 const clothX=needleX-tx+.589*(a.sew?1:0),clothZ=-tz+.788+.424*stroke('cloth')*(1-stroke('cloth'))
 const clothY=.166+1.087*pro(cut,.73,1)
 group(clothX,clothY,clothZ,0,0,0,()=>{
  box(0,-.076-1.087*pro(cut,.73,1),0,2.309,.126,1.73,'iron',.057)
  box(0,.019,0,2.649,.066,2.325,cotton,.023)
  for(let i=0;i<24;i++)rod([-1.31+i*.112,.046,1.138],[-1.325+i*.112,.046,1.176+.043*sin(i*61)],.011,cotton)
  for(let z of [-.588,.588]){
   box(0,.116,z,2.147,.116,.189,metal,.046)
   for(let x of [-.971,.978])screw(x,.185,z,.043,'y',x)
   box(-1.117,.162,z,.39,.127,.218,'steel')
  }
  path(samples(46,u=>{const [x,z]=slot(u,0,.192,.529);return [x,.061,z]}),.017,'cream')
  const seamFault=test('sample')||inspecting
  for(let i=0;i<64&&i/64<sample;i++){
   let stitch=(j,val)=>{
    const [x,z]=slot(j/64,val,.192,.529)
    const miss=seamFault?.265*pro(x,.255,.706):0
    return [x+miss,.091,z+miss]
   }
   rod(stitch(i,i%2?.066:-.066),stitch(i+1,i%2?-.066:.066),.027,'#743a2d')
  }
  if(test('trace')){
   const [x,z]=slot(p)
   rod([x,.121,z],[x+.464,.683,z+.62],.026,'brass')
  }
  if(cut>.002){
   box(-.62+.62*cut,.057,0,1.24*cut,.034,.063,'black',.011)
   if(cut<1){
    group(-.618+1.236*cut,.123,0,0,0,-.595,()=>{
     box(0,.144,0,.218,.278,.043,metal)
     cyl(0,.517,0,.113,.529,'wood')
    })
   }
  }
  if(test('button')||a.button&&!a.open&&!lift||test('finish')||a.finish){
   const q=progress('button')
   const threading=test('finish')||a.finish
   group(0,threading?-.438+1.119*pro(button,0,.72)-.527*pro(button,.77,1):.238+.613*(1-q),threading?0:.5,threading?Q*(1-pro(button,.72,1)):0,0,0,()=>{
    cyl(0,0,0,.612,.122,'cream')
    torus(0,.063,0,.522,.042,'paper')
    for(let x of [-.099,.099])for(let z of [-.099,.099])cyl(x,.067,z,.052,.018,'darkwood')
   })
  }
 })
 for(let z of [-.589,.589]){
  rod([-.686,.425,z],[clothX-1.119,clothY+.205,z+clothZ],.063,'chrome')
 }
}

// Bench-clamped parer. The lead screw advances the follower, and an articulated
// arm stays against the shoulder on a spring. The cutting edge is under its shoe.
function peeler(R,s){
 const {box,cyl,torus,rod,ball,path,group,label,gear,screw}=R
 const {st,a,p,k,test,active,progress,stroke,lift,clean,seat,aligned,wrong}=controls(s)
 const enamel='green',trim='bronze',nickel='steel',cream='#f1d89c'
 const apple=st.choice==='Green'?'#70942c':'#aa2b25'
 const early=!a.centre&&!test('centre'),wooden=progress('wood')>0&&early
 const bad=wrong&&test('aligned')?s.choice??st.settings?.aligned:undefined
 const shallow=bad===0, deep=bad===2
 const cut=test('finish')&&active?p:a.finish?1:test('turn')?p:a.turn&&!a.lift?1:wrong&&test('aligned')?.284:0
 const advance=test("rock")?p:cut+.035*stroke("feed")+.018*sin(stroke("style")*PI)
 const angle=advance*8*TAU
 const y=3.189,x=-1.127
 const offset=1.177*(test('lift')?p:wooden?1-progress('wood'):test('centre')?1-p:0)
 const r0=t=>sqrt(max(.001,1-t*t))*(wooden?.893:.967+.068*t+.093*t*t)
 const u=-.935+advance*1.867
 const carriage=x+u
 const contact=r0(u)
 const gap=.283*(1-seat)*pro(u,.249,.81)+.141*(1-seat)*stroke('probe')
 const depth=deep?.16:shallow?-.102:test('aligned')?.065*aligned:0
 if(lift>.01||test('open')||test('fixed'))R.focus(carriage,1.652,1.077,1.237)
 else R.focus(x,3.135,.126,1.595)
 // Display block and C clamp
 box(.23,.639,-.442,4.781,.474,2.247,'wood',.081)
 box(-1.225,.741,1.564,3.772,.266,2.116,'wood',.072)
 for(let x of [-2.481,.093])box(x,.321,1.56,.514,.637,.772,'darkwood')
 for(let xp of [-1.629,1.916])box(xp,.223,-.78,.517,.444,.912,'darkwood')
 box(1.253,.952,.134,1.217,.162,1.852,enamel,.078)
 box(1.265,.627,.995,.579,.947,.257,enamel,.096)
 box(1.263,.152,.489,.556,.25,1.223,enamel,.095)
 cyl(1.26,.237,.123,.101,.466,'steel')
 cyl(1.26,.392,.123,.214,.078,'iron')
 cyl(1.262,.071,.115,.053,.867,'bronze','x')
 for(let j of [-1,1])ball(1.265+.426*j,.071,.115,.068,.06,.06,'brass')
 cyl(1.265,1.058,0,.491,.122,trim)
 cyl(1.265,1.999,0,.364,1.874,enamel,'y',.226)
 for(let z of [-.248,.248])path([[1.272,1.013,z],[1.261,1.3,z],[1.276,2.878,z*.736],[1.27,3.014,z*.715]],.064,trim)
 // Curved casting to support the lower screw
 path([[1.27,2.36,0],[1.037,2.021,0],[.806,1.82,0],[.552,1.751,0],[-1.851,1.573,0],[-2.227,1.577,0],[-2.452,1.754,0]],.18,enamel)
 path([[-2.363,1.64,.12],[-2.034,1.524,.143],[.568,1.712,.143],[.833,1.791,.136],[1.093,2.012,.125]],.035,'brass')
 box(-.266,1.685,.169,1.54,.343,.048,'bronze')
 label('No.  8',-.266,1.696,.195,.833,.26,'#f2d6a4')
 for(let sign of [-1,1])screw(-.266+.627*sign,1.693,.212,.038)
 // Fork drive, turned bushings, crown gear and walnut crank
 cyl(1.286,y,0,.353,1.065,enamel,'x')
 cyl(.766,y,0,.262,1.762,nickel,'x')
 for(let xx of [.076,.72,1.838,2.18])cyl(xx,y,0,.303,.123,trim,'x')
 gear(1.99,y,0,.512,.171,28,'bronze',angle,'x')
 gear(1.99,y-.815,0,.341,.163,18,'brass',-angle*28/18,'x')
 cyl(1.751,y-.815,0,.126,.739,'steel','x')
 group(2.293,y,0,angle,0,0,()=>{
  box(0,-.579,0,.126,1.206,.219,'bronze',.054)
  cyl(0,0,0,.179,.217,'steel','x')
  screw(.131,0,0,.108,'x')
  cyl(.134,-1.125,0,.111,.387,trim,'x')
  cyl(.507,-1.125,0,.121,.536,'wood','x',.225)
  ball(.781,-1.125,0,.229,.226,.226,'wood')
  torus(.345,-1.125,0,.119,.028,'brass','x')
 })
 for(let j=0;j<3;j++){
  const q=angle+j*TAU/3
  const z=.211*cos(q),dy=.211*sin(q)
  rod([-.002,y,0],[-.227,y+dy,z],.052,'steel')
  rod([-.227,y+dy,z],[-.652,y+dy,z],.035,'chrome')
 }
 // The timber gauge and fruit share the fork centre, with only the unseated
 // fruit eccentric. Narrow axial bands reveal a changing paring boundary.
 const wobble=.088*(1-progress('centre'))*(wooden?0:1)
 if(!a.lift||test('lift')||a.wood||test('wood')||test('centre')){
  group(x-offset*.583,y+offset*.731+wobble*cos(angle),wobble*sin(angle),angle,0,0,()=>{
   const N=52
   for(let i=0;i<N;i++){
    const t=i/N*2-1,next=t+2/N
    const bare=!wooden&&cut>0&&t<u+.067*cut&&!(early&&t>.297&&t<.596)&&!(shallow&&t<-.624)
    const amount=bare?deep?.179:.042:0
    const m=wooden?'wood':bare?cream:apple
    cyl(t+1/N,0,0,max(.016,r0(t)-amount),2/N+.002,m,'x',max(.016,r0(next)-amount))
   }
   if(wooden){
    for(let t of [-.474,0,.474])torus(t,0,0,r0(t),.013,'darkwood','x')
    cyl(-.996,0,0,.046,.046,'black','x')
   }else{
    path([[-.923,0,0],[-1.051,.043,0],[-1.194,.085,.036]],.046,'darkwood')
    for(let j=0;j<59;j++){
     let v=sin(j*18.272)*.877
     if(v<=u&&cut>0)continue
     const r=r0(v)+.002,phi=TAU*7.193*j
     ball(v,r*sin(phi),r*cos(phi),.016,.016,.017,'#d49751')
    }
   }
  })
 }
 // Lead screw, captive slider, return spring and shielded edge
 const z=.783
 cyl(-1.216,1.698,z,.097,2.711,'steel','x')
 path(samples(119,f=>[-2.523+2.611*f,1.698+.102*sin(21*TAU*f-angle),z+.102*cos(21*TAU*f-angle)]),.021,'bronze')
 for(let xx of [-2.48,.066])box(xx,1.651,.401,.244,.375,.912,enamel,.068)
 box(carriage,1.697,z,.437,.356,.414,'iron',.082)
 cyl(carriage,1.697,z+.24,.254,.223,trim,'z')
 torus(carriage,1.697,z+.363,.154,.039,'steel','z')
 const endZ=contact+gap-depth+.109
 // The roller reaches inward at the shoulders as the cap is recovered.
 const armAngle=(1-seat)*.225*sin(PI*advance)
 const X=carriage+.101*sin(armAngle)
 path([[carriage,1.725,z+.211],[X,1.994,z+.329],[X,2.615,endZ+.163],[X,y-.106,endZ]],.105,nickel)
 rod([X,2.597,endZ+.157],[X,y-.077,endZ],.065,trim)
 cyl(X,y-.065,endZ,.083,.294,'chrome','x')
 box(X,y+.026,endZ,.252,.179,.112,wooden||early?'bronze':'steel')
 if(wooden||early)box(X,y,endZ+.109,.292,.303,.126,'rubber')
 path(samples(27,f=>[carriage+.151*sin(TAU*4*f),1.695+.151*cos(TAU*4*f),z+.304+.104*f]),.026,'brass')
 path([[carriage,1.845,z+.394],[carriage+.222*(1-seat),1.996,z+.411],[carriage+.281*(1-seat)+.082*stroke('probe'),2.135,z+.324]],.033,'brass')
 for(let j=Math.round(clean*12);j<12;j++)ball(carriage+.186*sin(j*14),1.709+.171*cos(j*14),z+.397,.039,.041,.03,'#55331c')
 cyl(carriage,1.697,z+.47+.667*lift,.226,.109,'bronze','z')
 screw(carriage,1.697,z+.551+.667*lift,.135,'z',lift*TAU*1.5)
 // A connected spiral peels away, then comes to rest on the block.
 if(cut>.002&&!wooden){
  const turns=cut*5
  const ribbon=samples(max(6,Math.ceil(86*cut)),f=>{
   const slip=turns*f
   const r=min(1,slip)
   const fall=pro(slip,.02,1.27)
   return [X-.562*sin(slip*TAU)*r-.148*f,y-.031-2.131*fall+.209*sin(6.29*slip)*r, endZ+.18+(.489-.501*cos(slip*TAU))*r]
  })
  path(ribbon,deep?.119:.064,apple)
  if(deep)path(ribbon.map(([x,y,z])=>[x+.081,y,z]),.052,cream)
 }
}

// Indexed embossing wheel with a spring trigger and separate guillotine.
function embosser(R,s){
 const {box,cyl,torus,rod,ball,path,group,label,gear,screw}=R
 const {st,a,p,k,test,active,progress,stroke,lift,clean,seat,aligned,wrong}=controls(s)
 const handle='#1b3148', metal='steel', tape='#17457d', shell='#b8b4a7'
 const marking=test('emboss')
 const name=String(st.choice||'TOOLS').toUpperCase().slice(0,9),n=name.length
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .-/', N=alphabet.length
 const pressTravel=s.latched?1:p
 const driver=marking?(st.done&&!active?1:pressTravel)*n:test('first')?pressTravel*2:test('check')?pressTravel*2:0
 const index=Math.max(0,Math.min(n-1,Math.floor(driver)))
 const wheelIdx=i=>Math.max(0,alphabet.indexOf(name[i]))
 const a0=marking?wheelIdx(index)+(wheelIdx(min(index+1,n-1))-wheelIdx(index))*pro(driver-index,.65,1):
    a.emboss?wheelIdx(n-1):10*progress('wheel')
 const turn=-(a0+stroke("style")*wheelIdx(0))*TAU/N
 const press=driver?sin(driver*PI)**2:stroke('space')*.52
 const roller=TAU*(.125*driver*seat+.123*stroke('testfeed')*seat+.194*stroke('clean'))
 const pawl=(1-seat)*.174-stroke('testfeed')*.198+press*.153
 const cut=stroke('finish')+stroke('trim')
 const misroute=test('aligned')&&wrong||a.thread&&!s.aligned
 const route=progress('thread')
 const bodyY=2.459
 if(test('clean')||test('fixed')||test('testfeed'))R.focus(.54,2.583,1.073,1.289)
 else if(lift>.001)R.focus(1.257,2.583,1.015,1.592)
 else if(['emboss','finish','first','check','trim'].includes(k))R.focus(-2.374,2.306,.942,1.483)
 else R.focus(-.458,3.254,.162,1.678)
 // Moulded grip, guard, two halves with a fine parting line
 group(.595,2.298,0,0,0,.28,()=>{
  box(0,-.976,0,1.035,2.468,.983,handle,.232)
  box(0,-.992,0,1.046,2.472,.062,'iron',.03)
  box(-.002,-1.19,.481,.764,1.483,.066,'blue',.033)
  for(let j=0;j<17;j++)box(0,-1.832+.08*j,.516,.632,.029,.019,handle,.008)
  for(let j of [-1.977,-.356])screw(0,j,.507,.068,'z',j)
 })
 // Pivoted squeeze handle closes towards the fixed grip
 group(-.643,2.131,.012,0,0,-.317+press*.704,()=>{
  box(0,-.668,0,.291,1.5,.724,shell,.142)
  box(0,-1.239,0,.366,.411,.74,shell,.147)
  box(.113,-.654,.181,.078,.799,.368,metal,.033)
  for(let j=0;j<8;j++)box(-.146,-.484-j*.093,0,.018,.033,.597,'bronze',.007)
 })
 box(.031,bodyY-.23,0,3.763,.518,1.461,handle,.224)
 box(.105,bodyY+.071,0,3.883,.216,1.482,metal,.097)
 box(1.57,2.341,.931,1.313,.199,.337,handle,.077)
 cyl(2.179,2.232,.982,.092,.32,'steel','z')
 box(-1.406,bodyY+.244,.037,1.135,.583,1.441,shell,.193)
 cyl(-.668,2.231,.717,.166,.15,'steel','z')
 screw(-.668,2.231,.793,.11)
 // Raised dial on an inclined bed. Each character is physically indexed.
 group(-.471,2.973,.021,-1.086,0,0,()=>{
  cyl(0,0,-.181,1.185,.486,shell,'z')
  torus(0,0,.042,1.153,.052,'chrome','z')
  group(0,0,0,0,0,turn,()=>{
   cyl(0,0,.173,1.074,.268,'black','z')
   torus(0,0,.302,1.027,.026,'iron','z')
   torus(0,0,.311,.699,.013,'steel','z')
   ring(N,(r,i)=>group(0,0,0,0,0,r,()=>{
    box(0,1.078,.204,.071,.033,.211,'iron',.011)
    label(alphabet[i],0,.876,.317,.113,.167,'#f5ecd8')
    box(0,.64,.315,.017,.046,.006,'cream',0)
   }))
   cyl(0,0,.371,.407,.142,metal,'z')
   cyl(0,0,.463,.319,.14,'chrome','z')
   cyl(0,0,.53,.264,.033,'steel','z')
   screw(0,0,.55,.098,'z',.132)
   ring(30,r=>cyl(.38*sin(r),.38*cos(r),.418,.017,.129,'steel','z'))
  })
  path([[-.095,1.221,.364],[0,1.085,.364],[.095,1.221,.364]],.03,'red')
  box(0,1.221,.237,.215,.176,.368,shell,.071)
 rod([0,1.221,.146],[0,1.066,-.131],.058,metal)
 })
 // Cartridge, return pawl and rubber feed wheel behind the removable lid
 group(1.411,2.908,.203,0,0,-roller*.534,()=>{
  cyl(0,0,0,.726,.951,'iron','z')
  cyl(0,0,.515,.627,.063,'cream','z')
  cyl(0,0,.584,.538,.089,tape,'z')
  for(let j=0;j<5;j++)torus(0,0,.627,.314+.047*j,.008,'black','z')
  cyl(0,0,.656,.271,.069,'steel','z')
  cyl(0,0,.698,.127,.018,'rubber','z')
  ring(4,r=>screw(.193*sin(r),.193*cos(r),.701,.035))
 })
 cyl(.504,2.626,.711,.228,.286,'rubber','z')
 gear(.504,2.626,.897,.24,.086,14,'brass',roller,'z')
 screw(.504,2.626,.965,.084,'z',roller)
 ring(15,(r,j)=>{
  if(j>=Math.ceil(clean*15))ball(.504+.206*sin(r+roller),2.626+.206*cos(r+roller),.862,.044,.053,.031,'#ae9774')
 })
 group(.074,2.264,.939,0,0,pawl,()=>{
  path([[0,0,0],[.066,.26,0],[.159,.462,0],[.252,.464,0]],.039,'steel')
  screw(0,0,.024,.076)
  rod([.089,.284,0],[.475,.039,.014],.023,'brass')
 })
 // The tape is drawn along the lower guide, with a short unsupported segment
 // across the lip if it has been routed outside the slot.
 const end=lift>.01?.61-route*2.585:-1.984
 const drift=misroute?.282*(1-aligned):0
 path([[1.412,2.372,.737],[1.254,2.331,.791],[.631,2.353,.817]],.046,tape)
 if(end<.62){
  const span=.648-end
  group(.648,2.356,.818,0,0,-atan2(drift,span),()=>box(-span*.5,0,0,span,.049,.222,tape,.021))
 }
 for(let x of [-.494,.807])box(x,2.388,.836,.109,.114,.303,'chrome',.032)
 group(2.178,2.231,.958,0,0,-1.886*lift,()=>{
  box(-.915,.637,.084,1.831,1.358,.179,shell,.086)
  cyl(-.745,.706,.16,.517,.079,'steel','z')
  cyl(-.745,.706,.211,.464,.049,handle,'z')
  label('9 mm',-.745,.721,.243,.577,.174)
  for(let x of [-1.576,-.151])screw(x,.17,.194,.062)
 })
 // Separate cutter and embossed label. Trigger release moves the strip one pitch.
 box(-1.824,2.54,.751,.367,.492,.429,metal,.079)
 box(-1.886,2.568-cut*.201,.974,.131,.394,.079,'chrome',.021)
 box(-1.889,2.819-cut*.201,.955,.221,.187,.293,'black',.062)
 const fresh=!!a.trim, trimOn=progress('trim'), done=progress('finish')
 const count=marking?Math.floor(driver+.45):a.emboss?n:fresh?0:(test('first')||test('check'))?Math.floor(driver+.47):a.first?2:0
 const text=fresh?name.slice(0,count):'KK'.slice(0,count), pitch=fresh||a.check||test('check')?.218:.063
 const length=.41+pitch*count+.177*stroke('space')*seat
 if(length>0){
  const drop=fresh?done:trimOn
  group(-1.91,2.357-2.182*drop,.981+.184*drop,-.479-.871*drop,0,.029+drift,()=>{
   box(-length/2,0,0,length,.375,.059,tape,.026)
   for(let j=0;j<text.length;j++)label(text[j],-length+.229+pitch*j,0,.035,.169,.254,'#f8faf4')
  })
 }
}

export function modelsA(R,s){
 switch(s.id){
  case 2:return buttonholer(R,s)
  case 3:return camera(R,s)
  case 4:return fountain(R,s)
  case 5:return knitter(R,s)
  case 6:return peeler(R,s)
  case 7:return embosser(R,s)
 }
}
