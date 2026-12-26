import {drumAngle,contactAt,pinLanes} from './hands.js?v=14'
// Live mechanisms, jobs 08–13. All motion derives from operation travel.
// The hinge, cam and tooth coordinates are in the same space as the case.
export function modelsB(R,s) {
 const {box,cyl,ball,torus,rod,path,group,label,gear,screw}=R
 const {PI,sin,cos,abs,max,min,floor}=Math,T=PI*2
 const X='x',Y='y',Z='z',pair=[-1,1], p=s.p||0,k=s.key||'',d=s.state||{}, a=d.parts||{}
 const clamp=t=>max(0,min(1,t)), ease=t=>(t=clamp(t),t*t*(3-2*t))
 const f=(lo,hi)=>ease((p-lo)/(hi-lo)),at=(...names)=>names.includes(k)
 const selected=(key,right)=>k===key&&s.moving&&s.choice!=null?s.choice===right:null
 const action=(key,flag,right=0)=>k===key&&s.moving&&s.choice!=null?
   (selected(key,right)?ease(p):(flag?1-p:0)):(flag?1:0)
 const open=at('open')?ease(p):at('close')?1-ease(p):+!!s.open
 const dirt=s.clean?0:at('clean')?1-p:1
 const turn=max(0,p-.045)/.955
 const aroundX=(x,y,z,r,fn)=>group(x,y,z,r,0,0,fn)
 const aroundZ=(x,y,z,r,fn)=>group(x,y,z,0,0,r,fn)
 const every=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i*T/n)}
 const dust=(x,y,z,w,h,count=14)=>{if(dirt>.02) every(count,(i,t)=>{
  const r=.012+(i%5)*.004
  ball(x+w*sin(t*3.7),y+h*cos(t*1.9),z+.02*cos(t),r*dirt,r*.78*dirt,r*.52*dirt,i%4?'#97653d':'#443020')
 })}
 const axleX=(x,y,z,r,depth,mat,tooth=false)=>{
  cyl(x,y,z,r,depth,mat,X)
  if(tooth)for(const i of pair)torus(x+i*depth*.45,y,z,r,.015,'brass',X)
 }
 // Empty space on both sides of a slot is intentional. A pin travels in it.
 const slot=(x,y,z,h,w,gap,depth)=>{
   for(const r of pair){
    box(x+r*(w+gap)/4,y,z,(w-gap)/2,h,depth,'steel',.023)
    box(x,y+r*h/2,z,w,.094,depth,'steel',.025)
   }
 }
 // A loose cover continues along the same path back to its seat.
 // Keep it in the scene for orbit views without letting it steer the lens.
 const loose=fn=>{const measure=R.measure;R.measure=false;fn();R.measure=measure}
 const range=(x,l=0,h=1)=>ease((x-l)/(h-l))
 const sweep=(l,h)=>range(open,l,h)
 const focus=(x,y,z,r)=>R.focus?.(x,y,z,r)
 switch(s.id){
 case 8: {
  // Spool brake, feed clutch, two wire guides and a vertical former.
  const actuating=at('press','form','fasten'),down=actuating?p:0
  const returned=actuating&&s.latched?1-down:0
  const fold=s.latched?1:ease((down-.27)/.41)
  const grip=at('clutch')?p:at('grip')?s.latched?0:1-p:+!!(a.clutch&&!a.grip)
  const threaded=action('fixed',s.fixed,1),far=action('aligned',s.aligned,1)
  const wrongThread=at('fixed')?(s.fault?1-threaded:selected('fixed',1)===false?ease(p):0):0
  // The fixed clutch resists rollback as the slide retreats. The moving
  // grip pulls a fresh staple length ONLY during a completed return.
  const paid=Number(!!a.form)+Number(!!a.fasten)+(at('form','fasten')?returned:0)
  const advance=(a.spool?.41:at('spool')?p*.41:0)+threaded*.33+paid*.18*threaded
  const centre=1.48, spoolX=-.99,spoolY=1.70
  box(0,.128,0,5.02,.256,1.97,'rubber',.115)
  box(0,.275,0,5.18,.25,2.03,'black',.105)
  box(-.04,.422,0,4.96,.09,1.85,'iron',.04)
  box(-1.1,.615,-.12,2.53,.38,1.18,'black',.13)
  // Twin cast cheeks run from the foot to the upright, leaving the throat clear.
  for(const q of pair){
   box(-1.064,.718,q*.593-.123,2.034,.154,.121,'iron',.056)
   cyl(-1.067,.885,q*.459-.123,.274,.29,'black',Z)
   screw(-1.072,.884,q*.612-.123,.096,Z,-.32)
   box(0,.365,q*1.005,4.966,.022,.022,'bronze',.009)
  }
  box(centre,.50,.43,1.38,.109,.87,'steel',.04)
  for(const r of pair){
   screw(centre+r*.55,.568,.43,.069,Y,r*.64)
   box(centre+r*.19,.558,.56,.24,.016,.086,'iron',.009)
  }
  // The paper corner rests on the anvil. Turn the stack at the last check.
  const pages=a.stack||at('stack','fasten','finish')||d.pages
  const scrap=!a.open||at('open')
  if((pages||scrap)&&R.measure){
   R.max[0]=max(3.395,R.max[0]);R.max[2]=max(at('finish')||d.done?3.54:2.008,R.max[2])
  }
  for(const stack of [false,true]){
   const pull=stack?(at('stack')?1-ease(p):pages?0:1):(at('open')?range(p,0,.72):scrap?0:1)
   const flip=stack?(at('finish')?p:d.done?1:0):0
   const sheets=stack?3:1
   const turnOver=range(flip,.26,.88),slideOut=range(flip,0,.36)
   loose(()=>group(2.04+(stack?.39:3.501)*pull,.596+1.04*sin(PI*turnOver)-.508*range(flip,.79,1)-.58*range(pull,.37,1),1.05+6.7*pull+1.51*slideOut,PI*turnOver,0,-.021*sin(PI*flip),()=>{
    for(let i=0;i<sheets;i++)box(.012*i,.026*i,.009*i,2.63,.022,1.9,'paper',.009)
    let height=(sheets-1)*.026+.017
    // Fine ruling on the rehearsal copy, well clear of the wire.
    const face=(x,z,l,t,mat)=>box(x,height+.003,z,l,.003,t,mat,.0008)
    face(.539,-.411,.824,.017,'#a29276')
    for(let j=0;j<3;j++)face(.376,-.31+.061*j,1.155-.141*j,.012,'#baac91')
    for(let j=0;j<4;j++)face(-.175,.181+.108*j,1.853+.095*(j%2),.011,'#b4ac9b')
    const pierced=stack?a.fasten||at('fasten')&&(down>.96||s.latched):a.press||at('press')&&(down>.96||s.latched)
    if(pierced)for(const q of pair)cyl(-.56+q*.26,height,-.49,.036,.009,'black')
    if(stack&&pierced){
     rod([-.82,height+.02,-.49],[-.3,height+.02,-.49],.026,'chrome')
     for(const r of pair)path([[-.56+r*.26,height,-.49],[-.56+r*.26,-.025,-.49],[-.56+r*.041,-.028,-.49]],.025,'chrome')
    }
   }))
  }
  cyl(spoolX,spoolY,-.29,1.06,.55,'black',Z)
  box(-.18,2.09,-.33,2.8,1.23,.41,'black',.18)
  cyl(spoolX,spoolY,.008,.958,.125,'bronze',Z)
  aroundZ(spoolX,spoolY,.29,-T*advance,()=>{
   cyl(0,0,0,.82,.42,'steel',Z)
   for(let i=0;i<23;i++)torus(0,0,.226,.789-i*.025,.014,i%3?'steel':'chrome',Z)
   torus(0,0,.222,.847,.041,'bronze',Z)
   every(3,(i,t)=>aroundZ(0,0,.259,t,()=>box(.459,0,0,.745,.08,.046,'bronze',.018)))
   cyl(0,0,.275,.257,.16,'brass',Z)
   torus(0,0,.357,.208,.021,'bronze',Z)
   screw(0,0,.37,.131,Z,.33)
  })
  // The leaf brake bears on the bottom flange, below the outgoing tangent.
  path([[-.167,1.687,.54],[-.142,1.40,.54],[-.321,1.088,.54],[-.602,.932,.54]],.042,'steel')
  box(-.147,1.657,.27,.188,.254,.624,'iron',.041)
  screw(-.147,1.682,.59,.079,Z,-.785)
  // The brass grip separates before the wire can enter the second guide.
  for(const x of [.073,.746]){
   box(x,2.405,.244,.17,.583,.35,'steel',.027)
   screw(x,2.27,.44,.067,Z,-1.22)
   axleX(x,2.49,.546,.11,.12,'bronze',true)
   for(const r of pair)axleX(x+r*.068,2.49,.546,.069,.015,'iron')
   box(x,2.489,.437,.11,.179,.078,'brass')
  }
  let jaw=.478-.148*down
  box(jaw,2.38,.51,.338,.143,.24,'brass',.024)
  aroundZ(.276,2.59,.55,.47*grip,()=>{
   box(.181,.029,0,.474,.13,.216,'steel',.029)
   box(.376,.072,.01,.242,.139,.254,'iron',.035)
   screw(0,.008,.122,.073,Z)
  })
  const xEnd=.32+.931*threaded+.61*wrongThread
  let kink=(a.straight?0:at('straight')?1-p:1)*.135
  path([[spoolX,2.49,.546],[.068,2.49,.546],[xEnd-.12,2.49+kink,.546],[xEnd,2.49-.254*wrongThread,.546+.148*wrongThread]],.028,'chrome')
  dust(.34,2.21,.49,.292,.117)
  // Cast cover rotates aside on the rear hinge and remains attached.
  cyl(-1.983,1.712,.703,.081,1.372,'bronze')
  for(let i of pair){
   cyl(-1.983,1.712+.476*i,.703,.106,.28,'black')
   box(-1.882,1.712+.476*i,.426,.196,.271,.56,'iron',.027)
  }
  loose(()=>group(-1.983,1.71,.714,0,-open*1.93,0,()=>{
   cyl(.946,0,0,.985,.125,'black',Z)
   box(1.53,.224,0,1.65,1.52,.128,'black',.063)
   box(.071,0,0,.189,.543,.144,'black',.035)
   torus(.946,0,.072,.932,.017,'bronze',Z)
   torus(.946,0,.074,.864,.009,'brass',Z)
   cyl(.946,0,.068,.823,.032,'black',Z)
   label('No.  8',.969,.121,.09,1.054,.314,'#d1ae66')
   label('WIRE  FEED',.958,-.158,.09,.859,.117,'#c0a057')
   for(const i of pair)screw(.976+.742*i,-.013,.082,.071,Z,i*.62)
  }))
  // Polished piston traverses twin bushings. Only a full feed makes equal legs.
  box(centre,2.064,-.049,1.237,1.666,1.17,'black',.159)
  box(centre,1.684,.57,1.173,1.022,.162,'bronze',.064)
  box(centre,1.82,.668,.784,.651,.06,'iron',.022)
  for(const r of pair){
   box(centre+r*.514,1.834,.656,.137,1.356,.197,'steel',.035)
   screw(centre+r*.514,2.15,.771,.056,Z,.71*r)
   cyl(centre+r*.382,2.659,.047,.12,.715,'chrome')
  }
  let descent=.45*down
  cyl(centre,2.89,0,.38,.24,'bronze')
  for(let q of pair){
   cyl(centre+q*.382,2.913,.047,.149,.081,'bronze')
   screw(centre+q*.382,3.023,.047,.103,Y,q*.56)
  }
  cyl(centre,3.026,0,.347,.115,'brass')
  torus(centre,3.081,0,.301,.022,'iron')
  cyl(centre,3.146-descent,0,.276,.994,'chrome')
  cyl(centre,3.58-descent,0,.684,.16,'iron')
  torus(centre,3.644-descent,0,.656,.041,'brass')
  ball(centre,3.72-descent,0,.889,.328,.835,'black')
  // Machined dovetail and the scale on the former, including the two witness lines.
  for(let r of pair){
   box(centre+.404*r,1.375,.726,.061,.478,.086,'iron',.016)
   screw(centre+r*.514,1.278,.771,.052,Z,-r*.415)
  }
  box(centre,1.95,.706,.731,.157,.033,'brass',.012)
  for(let i=-3;i<=3;i++)box(centre+i*.092,1.928,.726,.013,i%3?.067:.107,.013,'iron',.003)
  box(centre-.27+.54*far,1.821,.746,.056,.091,.029,'copper',.011)
  box(centre,1.435-descent,.56,.787,.6,.347,'steel',.043)
  box(centre,1.349-descent,.748,.591,.39,.05,'chrome',.017)
  // The last short staple can pierce the scrap without clinching. It falls
  // away as the handle rises. The formed test piece rests beside it.
  function staple(angle,len,travel,fall,trial){
   const rad=angle*PI/2,leg=.19
   const y=1.117-.433*travel
   const shift=trial?-1.166:0
   group(centre+(shift+.384)*fall,(1-fall)*y+.046*fall+.21*sin(PI*fall),.56+.728*fall,-PI/2*fall,.35*fall,0,()=>{
    path([[-.26-leg*cos(rad),-leg*sin(rad),0],[-.26,0,0],[.26,0,0],[.26+len*cos(rad),-len*sin(rad),0]],.028,'chrome')
   })
  }
  if(a.press||at('press'))staple(a.press?1:fold,.103,a.press||s.latched?1:range(down,.63,.96),a.press?1:range(returned,0,.62),true)
  if(a.form||at('form')&&s.latched)staple(1,.19,1,a.form?1:range(returned,0,.62),false)
  if(a.fixed&&(!at('grip')||grip<1)){
   const feed=at('grip')?1-grip:at('form','fasten')&&s.latched?returned:1
   if(feed>0){
    if(feed>=1&&(!s.latched||!actuating))staple(fold,.19*(.24+.76*far),range(down,.63,.96),0,false)
    else rod([centre-.45,1.117,.56],[centre-.45+.90*feed,1.117,.56],.028,'chrome')
   }
  }
  if(at('fixed','straight','clutch','grip','clean'))focus(.28,2.4,.48,1.14)
  else if(at('spool','open'))focus(-.97,1.74,.441,1.34)
  else if(at('finish')||d.done)focus(centre,.456,2.14,1.99)
  else focus(centre,1.03,.58,1.36)
  break
 }
 case 9:{
  // Each window sits over a faceted ten-position drum. The unit drum
  // signals its left neighbour with a peg on the carry rotor.
  const enamel='#203f38',dark='#132c29',pitch=.486,n=8,x0=-pitch*3.5
  const keyPress=at('small','nines','load'),clearAt=at('reset','clear')?p:0
  // The setting register and accumulator have separate clearing levers.
  // Each addition uses two forward turns, one per operand.
  const keyTravel=s.latched?1:p,small=at('small')
  const transfer=keyPress?range(keyTravel,small?.22:.4,.715):0
  const inputReset=keyPress?range(keyTravel,.72,.83):range(clearAt,.32,.53)
  const crank=keyPress?transfer:at('sum','fault','verify','finish')?turn:0
  const lever=action('fixed',s.fixed), right=action('aligned',s.aligned,1)
  const misplaced=at('aligned')?(s.fault?1-right:!s.moving?0:s.wrong?ease(p):.19*sin(PI*p)):0
  const readout=(at('verify','fault','finish')?'0999':(s.value||'0000')).padStart(n,'0').slice(-n)
  const loadStep=at('nines','load')?min(3,floor(keyTravel*7.5+.5)):0
  const entered=keyPress?(keyTravel>=.9?(small?'0002':'0001'):inputReset>.5?'0000':
     small?(keyTravel<.12?'0000':'0007'):['0000','0009','0099','0999'][loadStep]):
   at('sum')||at('reset')&&p<.47?'0002':
   a.nines&&(!a.clear&&!(at('clear')&&p>.47)||a.load)?'0001':'0000'
  box(0,.209,.187,5.153,.321,4.281,'rubber',.123)
  box(0,.491,.187,5.263,.471,4.397,enamel,.156)
  box(0,1.403,-1.113,4.858,1.997,1.585,dark,.126)
  for(const v of pair){
   let x=v*2.3
   box(x,1.622,-.871,.395,2.429,2.015,enamel,.159)
   group(x,1.586,.478,-.846,0,0,()=>box(0,0,0,.388,2.865,1.087,enamel,.159))
   cyl(x,2.673,-.935,.979,.394,enamel,X)
   cyl(v*2.498,2.673,-.935,.826,.041,dark,X)
   torus(v*2.522,2.673,-.935,.721,.028,'bronze',X)
   cyl(v*2.541,2.673,-.935,.338,.073,'steel',X)
   screw(v*2.601,2.673,-.935,.173,X,.46)
   for(let z of [-1.57,1.547])cyl(x,.095,z,.192,.181,'rubber')
  }
  // Trim at the joint between the die casting and the textured foot.
  box(0,.467,2.386,4.92,.053,.025,'iron',.012)
  box(0,.515,2.386,4.92,.016,.025,'steel',.006)
  for(let r of pair){
    for(let i=0;i<4;i++)box(2.503*r,1.346+i*.143,-1.367,.024,.063,.669,dark,.011)
    box(r*2.102,2.919,.17,.128,.824,.147,enamel,.044)
    screw(r*2.099,3.186,.247,.059,Z,r*1.179)
  }
  box(0,2.87,-.984,4.41,1.325,1.547,enamel,.151)
  box(0,3.354,-1.067,4.85,.449,1.268,enamel,.186)
  // Fixed top register. The bottom row rolls independently during carries.
  group(0,3.176,-.19,-.291,0,0,()=>{
   box(0,0,0,4.087,.443,.109,'bronze',.041)
   box(0,0,.063,3.976,.352,.065,'black',.025)
   for(let j=0;j<n;j++){
    let x=x0+j*pitch
    label(('0000'+entered)[j],x,0,.102,.202,.238,'#e7d8b1')
    if(j<n-1)box(x+pitch/2,0,.108,.021,.342,.02,'steel',.007)
   }
  })
  box(0,2.606,-.076,4.23,.687,.46,'iron',.06)
  for(let j=0;j<n;j++){
   let x=x0+j*pitch,delay=(n-j-1)*.147
   let scroll=ease((turn-(at('verify')?.45:.11)-delay)/(at('verify')?.107:.219))
   let value=Number(readout[j])||0
   if(small&&j===n-1)value=7*transfer
   else if(at('sum')&&j===n-1)value=7+2*ease(turn)
   else if(at('fault','verify','finish')&&(j>4||j===4&&s.fixed)){
    if(at('verify')&&j>4)value=10-ease(turn/.29)
    value+=scroll
   }
   else if(at('clear','reset')&&value)value+=(10-value)*ease((clearAt-.042*j)/.48)
   else if(at('nines','load')&&j>4)value=9*transfer
   else if(at('aligned')&&j===7)value=9*misplaced
   cyl(x,2.567,.061,.359,.418,'black',X)
   for(let q=-1;q<=1;q++){
    let num=Math.round(value)+q, angle=(num-value)*T/10-.448
    aroundX(x,2.567,.061,angle,()=>{
     box(0,0,.362,.41,.238,.033,'black',.006)
     if(abs(num-value)<.985){
      const v0=clamp(value-num),v1=clamp(1+value-num)
      label(String((num+10)%10),0,(1-v0-v1)*.113,.388,.172,.223*(v1-v0),'#f7eed3',v0,v1)
     }
    })
   }
   box(x+pitch*.47,2.647,.391,.041,.521,.143,'bronze',.009)
  }
  for(const r of pair)box(0,2.705+r*.198,.49-r*.079,4.138,.131,.154,enamel,.038)
  box(0,2.962,.309,4.264,.064,.078,'chrome',.03)
  // The rightmost division is the units reference, fixed to the chassis.
  box(0,1.373,1.015,4.198,.147,.076,dark,.016)
  for(let i=0;i<8;i++){
   let x=x0+i*pitch
   box(x,1.276,1.062,.023,.089,.031,i===7?'red':'steel',.005)
  }
  box(x0+7*pitch,1.285,1.083,.104,.056,.037,'red',.008)
  group(-misplaced*pitch,0,0,0,0,0,()=>{
   axleX(0,1.819,.316,.14,4.28,'steel')
   for(let j=0;j<n;j++){
    const x=x0+j*pitch,rot=crank*T
    const active=j===4?lever:1
    const carrying=at('verify','fault','finish')&&j>=4&&j<7
    const raised=(carrying?.171*sin(PI*ease((crank-(at('verify')?.45:.11)-(6-j)*.147)/.244)):0)+(at('probe')?.131*sin(PI*p):0)
    {
     axleX(x,1.816,.303,.423,.315,'brass',true)
     gear(x+.176,1.816,.303,.477,.073,14,'bronze',rot,X)
     // Four individual pins and a five-tooth sector extend from the wheel.
     const digit=Number(('0000'+entered)[j])||0
     every(9,i=>aroundX(x,1.816,.303,rot+i*.45-1.8,()=>{
       const proud=i<5?digit>=5:i-5<digit%5
       box(0,0,proud?.469:.391,.215,.061,.097,'steel',.012)
     }))
     let shaftY=1.908
     aroundZ(x+.135,shaftY,.858,.134+(.429-raised)*(1-active)-raised*active,()=>{
      box(0,.16,0,.087,.461,.124,'steel',.026)
      box(-.037,.402,-.113,.153,.104,.331,'brass',.025)
      screw(0,0,.083,.069,Z)
     })
    }
    if(j===4)dust(x+.12,2.123,.88,.135,.038)
    box(x,1.366,1.054,.037,.144,.04,'cream',.009)
   }
  })
  // Withdraw the plate from the two locating studs, clear the register,
  // then lay it face up in the service area on the left. No disappearing lid.
  const up=sweep(.02,.45),across=sweep(.3,.89),lay=sweep(.66,1)
  loose(()=>group(-6.62*across,2.202+1.947*up-4.403*lay,.473+.57*sweep(0,.25),-.064-1.507*lay,0,0,()=>{
   box(0,-.36,.45,4.23,.846,.159,enamel,.05)
   group(0,.115,.408,-.454,0,0,()=>{
    box(0,0,0,4.204,.516,.063,enamel,.028)
    box(0,.147,.034,4.073,.027,.014,'steel',.007)
   })
   box(0,-.36,.54,1.79,.355,.041,'bronze',.035)
   box(0,-.36,.574,1.722,.286,.025,dark,.028)
   label('P I N W H E E L',0,-.354,.592,1.468,.171,'#d3b77d')
   for(let r of pair)screw(r*1.87,-.36,.551,.076,Z)
   for(let r of pair){
    box(0,-.36+r*.366,.537,4.078,.018,.014,dark,.004)
    box(r*1.344,-.354,.543,.589,.024,.016,'brass',.004)
   }
  }))
  group(0,.902,1.678,-.268,0,0,()=>{
   box(0,0,0,4.613,.449,1.341,enamel,.11)
   for(let i=0;i<10;i++){
    let q=i%5, first=i<5
    const contact=keyTravel>.75?.90:small?.12:min(.33,(floor(keyTravel*7.5)+.5)/7.5)
    const selected=(keyTravel>.75?(small?2:1):(small?7:9))===i
    const h=keyPress&&selected?.188*(1-ease(abs(keyTravel-contact)/.062)):0
    let x=(q-2)*.602,z=first?.321:-.292
    cyl(x,.218,z,.145,.069,'iron')
    torus(x,.254,z,.105,.016,'bronze')
    cyl(x,.31-h,z,.087,.379,'chrome')
    cyl(x,.529-h,z,.232,.161,first?'black':'cream')
    cyl(x,.593-h,z,.198,.045,first?'#282622':'#e9dfbe')
    torus(x,.594-h,z,.211,.021,'brass')
    aroundX(x,.62-h,z,-PI/2,()=>label(''+i,0,0,0,.173,.202,first?'#f1e2c0':'#242120'))
   }
   for(let r of pair){
    box(r*1.99,.263,0,.417,.097,.826,'iron',.047)
    const travel=at('aligned')?.127*abs(sin(PI*p)):0
    if(r===1)box(r*1.99,.406,r*.117,.367,.253,.415,'red',.069)
    else for(const sign of pair){
     const h=.406-(sign===(s.wrong?1:-1)?travel:0)
     box(-1.99,h,.222*sign,.367,.253,.375,'red',.069)
    }
   }
  })
  // Side crank and a separate clearing sweep.
  const cy=1.527,cz=-.023
  axleX(2.54,cy,cz,.284,.465,'steel',true)
  aroundX(2.842+.078*sin(PI*crank),cy,cz,-T*crank,()=>{
   rod([0,0,0],[0,-.963,0],.093,'brass')
   for(let y of [0,-.963])cyl(0,y,0,.161,.176,'brass',X)
   screw(.11,0,0,.09,X,.7)
   cyl(.366,-.963,0,.143,.594,'darkwood',X)
   torus(.644,-.963,0,.144,.026,'brass',X)
   ball(.666,-.963,0,.081,.132,.132,'wood')
  })
  aroundX(2.592,1.762,.617,.12-1.26*sin(PI*inputReset),()=>{
   rod([0,0,0],[0,0,.521],.053,'steel')
   ball(0,0,.521,.116,.079,.083,'cream')
   screw(.071,0,0,.059,X,.64)
  })
  aroundZ(-2.259,2.409,.426,.211+1.483*sin(PI*clearAt),()=>{
   rod([0,0,0],[0,.622,.226],.065,'brass')
   ball(0,.622,.226,.115,.132,.116,'red')
   screw(0,0,.094,.102,Z)
  })
  if(open>.1)focus(.11,2.068,.75,1.492)
  else if(keyPress)focus(0,1.317,1.62,1.989)
  else focus(.48,2.58,.262,1.992)
  break
 }
 case 10:{
  // A bent lug on each passing cutter makes one step on the six-finger chuck.
  // The yellow witness mark follows the wood even when the sleeve slips.
  const drawing=at('finish')||d.done,cut=at('sharpen')?turn:a.sharpen?1:0
  const blade=at('crank','sharpen')?turn:at('probe')?.122*sin(PI*p):0
  const yaw=.553, Y0=2.155, finger=action('fixed',s.fixed,1), tight=action('aligned',s.aligned,1)
  let stepCount=6*blade
  const ratchet=(floor(stepCount)+ease((stepCount%1-.45)/.47))*T/6
  const chuckAngle=(finger*ratchet)+(at('aligned')?1.015*sin(PI*p):0)
  const pencilAngle=at('point')?PI*.83*sin(PI*p):chuckAngle*tight
  const centre=a.centre?0:at('centre')?.077*(1-p):.077
  const tipped=at('seat')?.56+.44*ease(p):d.done||a.seat?1:.56
  const dx=-.354*(1-tipped)
  function pencil(length,spin,mark,flat){
   aroundX(0,0,0,spin,()=>{
    // Six individual lacquered faces, a cut cedar cone and a graphite core.
    const face=.131,woodlen=.512-.174*flat
    cyl(-(length+woodlen)/2,0,0,.129,length-woodlen,'#b86a18',X)
    every(6,(i,t)=>aroundX(0,0,0,t,()=>{
     box(-(length+woodlen)/2,0,face,length-woodlen,.151,.012,i%2?'#efae2c':'#e29a1c',.004)
    }))
    group(-woodlen,0,0,0,0,-PI/2,()=>{
     cyl(0,(woodlen-.095)/2,0,.148,woodlen-.095,'#d69c61',Y,.046)
     cyl(.018*flat,woodlen-.0475,0,.046,.095,'iron',Y,.004)
    })
    if(flat>.06)box(-woodlen*.61,.076*flat,.001,woodlen*.741,.119*flat,.124,'#d89826',.018)
    cyl(-length-.08,0,0,.152,.203,'brass',X)
    for(let i of [-.157,-.103,-.015])torus(-length+i,0,0,.151,.008,'bronze',X)
    cyl(-length-.261,0,0,.132,.161,'#aa6152',X)
    aroundX(-2.557,0,.144,0,()=>label('HB',0,0,0,.258,.111,'#622e0e'))
    if(mark>.001)box(-2.27+.235*mark,0,.142,.47*mark,.036,.013,'black',.004)
   })
  }
  group(.23,0,-.09,0,yaw,0,()=>{
   // Enamelled feet and a chip pan under the guarded assembly.
   box(0,.184,0,3.228,.299,2.256,'iron',.104)
   box(0,.312,0,3.012,.206,2.045,'black',.088)
   for(let r of pair){
    for(let sign of pair){
     let x=r*1.317,z=sign*.86
     box(x,.083,z,.624,.16,.654,'rubber',.057)
     box(x,.426,z,.394,.21,.319,'iron',.063)
     screw(x,.556,z,.087,Y,sign-.55*r)
     rod([x,.537,z],[r*1.196,1.69,sign*.345],.114,'iron')
     rod([x-.034,.538,z+.071],[r*1.196-.034,1.69,sign*.345+.071],.046,'steel')
    }
    box(r*1.198,1.189,0,.234,1.531,.644,'iron',.102)
    box(r*1.196,.629,0,.396,.45,1.181,'black',.132)
    axleX(r*1.191,Y0,0,.726,.309,'iron')
    for(let i of pair)torus(r*1.191+i*.134,Y0,0,.704,.046,'steel',X)
   }
   box(.019,.456,.321,1.766,.096,1.428,'bronze',.035)
   for(let r of pair)box(.019+r*.855,.59,.321,.063,.257,1.426,'steel',.025)
   box(0,.612,1.032,1.77,.313,.069,'steel',.025)
   box(0,.602,1.081,.969,.212,.049,'bronze',.022)
   label('Nº   1906',0,.608,1.114,.721,.15,'#e8cf92')
   const chipCount=Math.round(8*dirt)+Math.ceil(20*cut)
   for(let i=0;i<chipCount;i++){
    const fall=cut&&at('sharpen')?1-clamp((cut*21-i)*.5)**2:0
    group(-.46+.886*((i*.527)%1),.546+fall*.876+.054*cos(i*3),.316+.456*sin(i*3.52),.23*i,i*.73,.15*i,()=>{
     box(0,0,0,.183,.029,.079,i%4?'#c68d52':'#ecb969',.011)
     rod([-.081,0,0],[-.121,.049,0],.025,'#e3ae74')
    })
   }
   axleX(-1.476,Y0,0,.58,.292,'bronze',true)
   axleX(-1.637,Y0,0,.442,.101,'brass')
   aroundX(-1.711,Y0+centre,0,chuckAngle,()=>{
    axleX(0,0,0,.306,.17,'iron')
    every(6,(i,t)=>aroundX(0,0,0,t,()=>{
     box(-.066,0,.226+(1-tight)*.048,.138,.169,.152,'steel',.025)
     box(.8,0,.394,.307,.123,.217,'brass',.027)
     box(.853,0,.499,.183,.145,.084,'chrome',.014)
     rod([.082,0,.273],[.674,0,.348],.039,'steel')
    }))
   })
   axleX(-.891,Y0,0,.334,.359,'bronze',true)
   cyl(-1.363,Y0+.651,0,.103,.21,'brass')
   cyl(-1.363,Y0+.802,0,.184,.126,'brass')
   every(14,(i,t)=>cyl(-1.363+.182*cos(t),Y0+.802,.182*sin(t),.017,.104,'bronze'))
   if(!drawing)group(.127+dx,Y0+centre,0,0,0,0,()=>pencil(3.062,pencilAngle,a.mark?1:at('mark')?p:0,1-cut))
   // A clamping shoe at the guide and a fixed index flank the six rollers.
   axleX(-1.537,Y0+.467,.304,.071,.266,'iron')
   box(-1.602,Y0+.326,.416,.219,.146,.096,'bronze',.025)
   screw(-1.625,Y0+.333,.467,.048,Z,.634)
   box(-1.533,Y0,.589,.176,.036,.03,'cream',.009)
   // A short rest sets the depth of the point. The inner edge of each
   // cutting arm runs along the cone from the cedar to the graphite.
   axleX(.181,Y0,0,.054,.108,'steel')
   // The cutting arms rotate about the same spindle as the hand crank.
   aroundX(.355,Y0,0,T*blade,()=>{
    axleX(.384,0,0,.219,.98,'steel')
    axleX(.446,0,0,.652,.172,'bronze',true)
    every(6,(i,t)=>aroundX(0,0,0,t,()=>{
     box(.234,0,.405,.229,.172,.643,'steel',.035)
     rod([.19,0,.683],[-.632,.139,.531],.083,'iron')
     rod([.184,-.028,.582],[-.578,.101,.461],.044,'chrome')
     path([[-.628,.124,.525],[-.741,0,.162],[-.319,0,.061],[-.238,0,.026],[.105,0,.257],[.176,0,.449]],.019,'steel')
     rod([-.741,0,.162],[-.288,0,.047],.011,'chrome')
     rod([-.488,.065,.493],[-.513,0,.111],.039,'iron')
     path([[-.632,.139,.531],[-.712,.13,.555],[-.842-.275*finger,.144,.583-.124*finger]],.048,'steel')
     screw(.237,.004,.735,.047,Z,.39)
    }))
   })
   // Sectioned steel safety shield. The rear half stays on the casting.
   for(let i=0;i<7;i++)aroundX(0,Y0,0,PI-.5+i*.176,()=>{
    box(-.021,0,.93,2.139,.181,.085,'iron',.031)
   })
   // Withdraw the curved guard along the open side of its two catches.
   const rise=sweep(.01,.36),pass=sweep(.34,.78),lower=sweep(.665,1)
   loose(()=>group(7.261*pass,Y0+1.995*rise-4.484*lower,.462*rise,-1.006*lower,0,0,()=>{
    for(let i=0;i<22;i++)aroundX(0,0,0,-1.734+i*.111,()=>{
      box(-.019,0,.963,2.117,.117,.091,'black',.003)
      for(const side of pair)box(1.016*side,0,1.011,.077,.121,.044,'steel',.005)
    })
    for(const side of pair){
     box(.737*side,.288,.988,.094,.203,.121,'bronze',.024)
     screw(.737*side,.306,1.054,.052,Z,side*.482)
     box(0,side*.192+.293,.978,1.568,.017,.025,'brass',.006)
    }
    box(0,.293,.978,1.414,.351,.081,'bronze',.037)
    box(0,.293,1.021,1.352,.298,.021,'darkwood',.008)
    label('A U T O M A T I C',0,.304,1.036,1.176,.158,'#f1dbab')
   }))
   axleX(1.483,Y0,0,.208,.459,'steel')
   gear(1.444,Y0,0,.717,.167,30,'brass',T*blade,X)
   torus(1.547,Y0,0,.562,.034,'chrome',X)
   aroundX(1.764,Y0,0,T*blade-.58,()=>{
    for(const r of [0,-1.248])axleX(0,r,0,.158,.159,'bronze')
    rod([0,0,0],[0,-1.248,0],.092,'steel')
    screw(.117,0,0,.083,X,.79)
    axleX(.173,-1.248,0,.072,.393,'chrome')
    ball(.574,-1.248,0,.329,.164,.164,'wood')
    axleX(.306,-1.248,0,.112,.095,'brass')
   })
   dust(-.749,Y0+.108,.598,.195,.209)
  })
  {
   // Withdraw through the open jaws before swinging the point over the pad.
   const t=d.done?1:drawing?p:0,q=range(t,.401,1),cols=16,slide=range(t,0,.39)
   const back=range(t,0,.172),approach=range(t,.211,.4),swing=range(t,.136,.407)
   const C=cos(.531),S=sin(.531),c=cos(-.144),n=sin(-.144)
   const w=x=>sin(PI*x)*.625,m=x=>.387-.831*x
   // Each vein is the stroke of the pencil itself, centre to edge and back.
   const sample=(i)=>{const v=i/cols;return [-1.261+2.467*v,.034,m(v)]}
   const vein=(i)=>{const v=(i+.53)/cols;return [-1.261+2.467*v,.034,m(v)+(i%2?-1:1)*.944*w(v)]}
   const blendPoint=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
   const current=min(cols-1,floor(q*cols)),frac=q*cols-current
   const here=blendPoint(sample(current),sample(current+1),range(frac,0,.267))
   const tipPt=blendPoint(here,vein(current),sin(PI*clamp((frac-.267)/.733)))
   const [x,,z]=tipPt
   const tip=.127-2.19*back
   const blend=(a,b)=>a+(b-a)*approach
   const tx=blend(.23+tip*cos(yaw),-.11+c*x+n*(.045*S+z*C))
   const ty=blend(Y0,.596+.045*C-z*S)+.39*sin(PI*swing)
   const tz=blend(-.09-tip*sin(yaw),2.61-n*x+c*(.045*S+z*C))
   if(drawing&&R.measure){R.min[0]=min(-2.792,R.min[0]);R.max[2]=max(3.81,R.max[2])}
   if(drawing)loose(()=>group(tx,ty,tz,0,yaw-1.106*swing,-2.41*swing,()=>pencil(3.062,0,1,0)))
   // Two folding struts hold the drawing board at its writing angle.
   loose(()=>group(-.11,0,2.61+6.69*(1-slide),0,-.144,0,()=>{
    for(let side of pair){
     const x=1.33*side
     rod([x,.865,-.719],[x,.071,-.583],.058,'darkwood')
     rod([x,.069,-.62],[x,.068,.671],.053,'darkwood')
     ball(x,.054,-.599,.094,.054,.096,'rubber')
     ball(x,.054,.642,.094,.054,.096,'rubber')
    }
   }))
   loose(()=>group(-.11,.596,2.61+6.69*(1-slide),.531,-.144,0,()=>{
    box(0,-.071,0,3.467,.121,1.868,'darkwood',.038)
    box(0,0,0,3.311,.038,1.782,'paper',.023)
    const width=t=>sin(PI*t)*.625,mid=t=>.387-.831*t
    for(let dir of pair){
     let outline=[]
     for(let i=0;i<=cols;i++){let t=i/cols;outline.push([-1.261+2.467*t,.031,mid(t)+width(t)*dir])}
     path(outline,.009,'#867b69')
    }
    if(q>0)rod(sample(0),here,.015,'#554d45')
    for(let i=0;i<=current;i++){
     const extent=i===current?sin(PI*.5*clamp((frac-.267)/.3665)):1
     if(extent>.001)rod(sample(i+1),blendPoint(sample(i+1),vein(i),extent),i%4===0?.017:.012,i%4===0?'#585554':'#888075')
    }
   }))
  }
  if(drawing)focus(0,.591,2.619,1.947)
  else if(at('fixed','probe','clean','open'))focus(-.141,2.241,.598,1.256)
  else focus(-1.176,2.165,.781,1.351)
  break
 }
 case 11:{
  // Spinning reel. This is a Scotch yoke with its groove at right angles
  // to the spool axle. A disengaged peg only catches the end of the slide.
  const y=1.79,turning=at('wind','trace','verify','finish')
  const crank=turning?turn*T:0, inSlot=action('fixed',s.fixed)
  let spoolTravel=at('shaft')?.69*(.5-.5*cos(T*p)):inSlot*.32*(1-cos(crank))+(1-inSlot)*.127*(1-cos(crank))*.5
  let spool=-1.936+spoolTravel, rotor=crank*3.0
  let bail=at('bail')?s.latched?1:ease(p):at('snap')?s.latched?0:1-ease(p):+!!(a.bail&&!a.snap)
  let loop=at('aligned')?s.fault?1-action('aligned',s.aligned,1):s.wrong?ease(p):.26*sin(PI*p):0
  let hump=at('unwind')?1-p:a.unwind?0:a.wind?1:at('wind')?p:0
  let layer=at('finish')?p:d.done?1:0
  const body='#171f21'
  // Cradle on the rear casting leaves the spool and handle free to turn.
  box(.864,.182,-.43,2.47,.362,1.145,'darkwood',.103)
  box(.864,.384,-.43,2.257,.102,.992,'wood',.049)
  for(let x of [.159,1.441]){
   box(x,.644,-.426,.346,.504,.688,'wood',.094)
   box(x,.901,-.426,.358,.118,.717,'leather',.058)
  }
  // Mount and foot. The side cover moves axially clear of the main wheel.
  box(1.163,3.748,-.262,2.313,.164,.696,body,.078)
  box(1.163,3.816,-.262,2.181,.073,.632,'steel',.032)
  for(let r of pair)screw(1.163+r*.858,3.856,-.262,.088,Y,r*.479)
  path([[1.46,2.132,-.229],[1.414,2.861,-.239],[1.04,3.466,-.26],[1.05,3.693,-.264]],.166,body)
  ball(1.07,3.637,-.262,.309,.175,.221,body)
  // Web the stem into the casting. The mounting saddle is cushioned by two pads.
  rod([1.448,2.692,-.309],[1.144,3.437,-.292],.153,body)
  ball(1.419,2.791,-.269,.244,.195,.237,body)
  for(let q of pair)box(.851+q*.686,.885,.046,.307,.103,.301,'leather',.041)
  cyl(1.219,y,-.129,1.047,.983,body,Z)
  box(.492,y,-.128,1.814,1.592,.951,body,.296)
  cyl(1.206,y,.365,.943,.117,'bronze',Z)
  cyl(1.206,y,.434,.881,.043,'iron',Z)
  box(.587,y,.381,1.631,1.253,.109,'iron',.048)
  axleX(-.322,y,0,.568,.635,body,true)
  const pivot=1.206
  gear(pivot,y,.574,.749,.191,30,'brass',crank,Z)
  torus(pivot,y,.68,.577,.041,'bronze',Z)
  every(5,(i,t)=>cyl(pivot+.431*cos(t+crank),y+.431*sin(t+crank),.684,.088,.015,'bronze',Z))
  let pinX=pivot-.32*cos(crank),pinY=y-.32*sin(crank)
  let slideX=pivot-.32+spoolTravel-(1-inSlot)*.261
  axleX((slideX+spool)/2,y,.015,.086,slideX-spool,'chrome')
  rod([-.198,y,.72],[slideX-.134,y,.72],.099,'chrome')
  for(let yy of [y-.513,y+.513])rod([.09,yy,.68],[1.857,yy,.68],.042,'steel')
  slot(slideX,y,.778,.905,.378,.186,.139)
  cyl(pinX,pinY,.798,.08,.279,'chrome',Z)
  screw(pinX,pinY,.942,.063,Z,crank)
  screw(pivot,y,.713,.117,Z,crank)
  box(-.035,y,.544,.246,.424,.387,'bronze',.044)
  dust(slideX-.061,y-.235,.866,.109,.149)
  // Pull the handle straight off its square drive, set the side plate on
  // the mat, and slide the handle back onto the spindle for the open test.
  const raise=sweep(0,.16)-sweep(.66,1),aside=sweep(.15,.37)-sweep(.68,.9)
  const plateOut=sweep(.265,.515),park=sweep(.375,.769),lay=sweep(.68,1)
  for(const r of pair){
    cyl(.049,y+r*.513,.672,.096,.52,'bronze',Z)
    screw(.049,y+r*.513,.948,.071,Z,.43*r)
    cyl(1.868,y+r*.513,.672,.096,.52,'bronze',Z)
    screw(1.868,y+r*.513,.948,.071,Z,-.56*r)
  }
  cyl(pivot,y,.968,.124,.584,'steel',Z)
  box(pivot,y,1.253,.184,.184,.148,'iron',.023)
  loose(()=>group(-.339+6.781*park,.084+.19*plateOut-1.24*lay,.009+1.102*plateOut,-1.571*lay,0,0,()=>{
   cyl(1.541,y-.084,1.059,1.048,.143,body,Z)
   box(.825,y-.084,1.052,1.623,1.592,.155,body,.076)
   torus(1.541,y-.084,1.123,.987,.019,'steel',Z)
   for(let i of pair){
    screw(.206,y-.084+.64*i,1.138,.073,Z,.739*i)
    screw(2.174,y-.084+.559*i,1.141,.069,Z,.483*i)
   }
   label('Nº   11',1.534,y+.453,1.142,.741,.185,'#d4b375')
   torus(1.541,y-.084,1.129,.922,.008,'bronze',Z)
   box(.401,y-.084,1.135,.52,.022,.018,'brass',.007)
   cyl(1.541,y-.084,1.237,.356,.216,'iron',Z)
   torus(1.541,y-.084,1.347,.289,.034,'brass',Z)
  }))
  loose(()=>group(-.339-.831*aside,.084+1.951*aside,.009+1.395*raise,0,0,0,()=>{
   aroundZ(1.541,y-.084,1.428,crank+.941,()=>{
    cyl(0,0,0,.199,.179,'chrome',Z)
    screw(0,0,.098,.142,Z,.751)
    path([[0,0,0],[.075,-.489,.11],[.013,-1.124,.132]],.089,'steel')
    cyl(.013,-1.124,.298,.092,.48,'chrome',Z)
    ball(.013,-1.124,.618,.237,.199,.421,'black')
    torus(.013,-1.124,.442,.205,.027,'bronze',Z)
    screw(.013,-1.124,1.04,.064,Z)
   })
  }))
  // A grooved line bed and two lips travel with the spindle. The bail
  // rotates independently. The winding front follows the same cam.
  axleX(-.756,y,.015,.791,.333,body)
  torus(-.91,y,.015,.792,.034,'chrome',X)
  axleX(spool,y,.015,.659,1.146,body)
  for(const r of pair){
    axleX(spool+r*.567,y,.015,.879,.087,'iron')
    torus(spool+r*.599,y,.015,.856,.034,'chrome',X)
    torus(spool+r*.519,y,.015,.798,.021,'brass',X)
  }
  every(36,(i,t)=>{
    let u=i/35, x=spool+(u-.5)*1.013
    let r=.716+.118*hump*u*u*u+.038*ease((layer*.973-u+.043)*26)
    torus(x,y,.015,r,.018,i%3?'#7c814d':'#a5a56a',X)
  })
  for(let i of pair){
   torus(spool+.615*i,y,.015,.705,.017,'iron',X)
   torus(spool+.612*i,y,.015,.676,.012,'steel',X)
  }
  axleX(spool-.651,y,.015,.493,.134,body,true)
  cyl(spool-.787,y,.015,.268,.176,'bronze',X)
  every(12,(i,t)=>aroundX(spool-.802,y,.015,t,()=>{
    box(0,.261,0,.139,.062,.047,'brass',.009)
  }))
  screw(spool-.897,y,.015,.162,X)
  // The swivel wire opens about its hinge pins, then closes over the line guide.
  aroundX(-.778,y,.015,rotor-.197,()=>{
   for(let sign of pair){
    rod([0,sign*.601,0],[-.103,sign*1.072,.015],.086,body)
    axleX(-.128,sign*1.047,0,.155,.267,body,true)
   }
   group(-.107,0,0,0,bail*.584,0,()=>{
    let arc=[]
    for(let j=0;j<=26;j++){
     let t=j*PI/26
     arc.push([-2.174*sin(t),1.071*cos(t),.473*sin(t)])
    }
    path(arc,.047,'chrome')
    rod([0,1.074,0],[-.493,1.034,.188],.118,'iron')
    cyl(-.524,1.033,.181,.119,.23,'brass',Z)
    torus(-.524,1.033,.263,.112,.03,'chrome',Z)
    if(loop>.0001){
      const centre=[-.524,1.063,.315],t=loop**.7
      const looseLine=[centre,[-.779,1.03,.837],[-.806,.067,1.08],[-.455,.605,.761],centre]
      path(looseLine.map(b=>b.map((v,i)=>centre[i]+t*(v-centre[i]))),.014,'#c9d3a0')
    }
    {
      // The guide stays put as the spool travels beneath it.
      const lift=bail*(a.unwind?1-loop:at('unwind')?p:0)
      path([[-.524,1.11,.234],[-.807-.128*lift,1.01,.536+.276*lift],[-.722-.276*lift,.328,.668]],.014,'#b4bf86')
    }
   })
  })
  if(R.measure)R.max[2]=max(2.551,R.max[2])
  if(open>.06||at('fixed','shaft','trace','verify'))focus(1.011,y,.65,1.348)
  else if(at('aligned','snap'))focus(-.842,y+1,.71,1.488)
  else focus(spool,y,0,1.697)
  break
 }
 case 12:{
  // Positive local Z faces the pawl carrier. The AW ratios use a stationary
  // sun, orbiting planets and an annulus. The indicator chain hangs free.
  const inStand=at('stand')?ease(p):+!!a.stand
  const coasting=at('coast','free','verify')
  const input=at('low','middle','finish','drive')?T*turn:0
  const ratio=at('low')?.75:at('finish')?4/3:1
  const zero=at('middle')?1.5*PI:at('finish')?3.5*PI:d.done?3.5*PI+T*4/3:0
  const shell=zero+(coasting?T*turn:input*ratio)
  const driver=coasting?0:input
  // Preserve the carrier phase in the interval between the low and high tests.
  const planet=(a.drive?.75*T:0)+(a.low?.75*T:0)+(a.middle?.75*T:0)+(coasting?0:input*(at('finish')?1:.75))
  const fixed=action('fixed',s.fixed), gap=action('aligned',s.aligned,1)
  const y=1.747+.278*inStand, direction=.883
  const withdraw=sweep(.203,.864)
  const support=sweep(0,.234)-sweep(.827,1)
  const bracket='#263636'
  group(0,y,0,0,direction,0,()=>{
   {
    const base=-y+.112
    box(0,base,0,2.239,.214,5.174,bracket,.082)
    box(0,base+.118,0,2.132,.04,5.094,'steel',.017)
    for(const v of pair){
     const z=2.231*v,h=y-.348
     // Release the rear shoe before the sleeve travels along the arbor.
     const spread=support*(v<0?1:0)
     loose(()=>group(-2.87*spread,-.171*spread,0,0,0,0,()=>{
     box(0,base+.176+h/2,z,1.05,max(.144,h),.264,bracket,.114)
     box(0,base+.216,z,1.761,.251,.497,bracket,.061)
     for(let r of pair){
       screw(r*.689,base+.359,z,.094,Y,r*.936)
       rod([r*.716,base+.362,z],[r*.371,base+h*.735,z],.067,'steel')
     }
     cyl(0,base+h+.236,z,.404,.32,bracket,Z)
     cyl(0,base+h+.236,z+.184*v,.328,.066,'brass',Z)
     torus(0,0,z+.224*v,.291,.029,'bronze',Z)
     box(0,.366,z,.233,.134,.232,bracket,.056)
     cyl(0,.433,z,.064,.281,'chrome')
     aroundZ(0,.574-.12*inStand,z,.62-.58*inStand,()=>{
      box(0,0,0,.424,.069,.108,'steel',.032)
      for(let q of pair)ball(.214*q,0,0,.075,.063,.059,'black')
     })
     }))
    }
   }
   cyl(0,0,0,.181,5.744,'steel',Z)
   for(let v of pair){
    for(let i=0;i<9;i++)torus(0,0,v*(2.505+.041*i),.173,.014,'chrome',Z)
    cyl(0,0,1.987*v,.255,.437,'bronze',Z)
    torus(0,0,2.112*v,.272,.033,'chrome',Z)
   }
   // The rear driver comes off with the shell. Its input angle stays
   // independent of the wheel angle during the two coasting tests.
   loose(()=>group(0,(1.487-y)*sweep(.68,1),-7.965*withdraw,0,0,0,()=>{
   gear(0,0,-1.713,1.334,.163,18,'iron',driver,Z)
   aroundZ(0,0,-1.606,driver,()=>{
    torus(0,0,0,1.095,.048,'steel',Z)
    every(9,(i,t)=>{
     cyl(.888*cos(t),.888*sin(t),.006,.111,.037,'black',Z)
     torus(.888*cos(t),.888*sin(t),.019,.111,.014,'steel',Z)
    })
    cyl(0,0,.047,.551,.164,'steel',Z)
    torus(0,0,.126,.469,.047,'bronze',Z)
   })
   }))
   // Hold the whole gear train in the bore at all times. The moving
   // shell uncovers first the pawls, then the planets and their carrier.
   {
    const matrix=R.m
    R.m=matrix.map((v,i)=>i<8?v*.717:i>=12?v-.391*matrix[i-4]:v)
    cyl(0,0,-.263,.746,2.076,'bronze',Z)
    for(let i=0;i<7;i++)torus(0,0,-.519+i*.137,.74,.031,i%2?'steel':'iron',Z)
    cyl(0,0,.719,.967,.228,'iron',Z)
    torus(0,0,.83,.904,.047,'steel',Z)
    gear(0,0,1.047,.331,.279,16,'steel',0,Z)
    aroundZ(0,0,1.041,planet,()=>{
     every(3,(i,t)=>aroundZ(0,0,0,t,()=>{
      gear(.592,0,0,.312,.274,16,'brass',planet+.16,Z)
      rod([.216,0,.155],[.579,0,.155],.076,'bronze')
      cyl(.592,0,.157,.132,.08,'steel',Z)
      screw(.592,0,.208,.085,Z,planet+t)
     }))
    })
    // The ratchet is an annulus with discrete engagement faces.
    torus(0,0,1.057,1.127,.091,'bronze',Z)
    torus(0,0,1.048,1.465,.063,'steel',Z)
    aroundZ(0,0,1.142,shell,()=>{
     every(28,(i,t)=>aroundZ(0,0,0,t,()=>{
      box(0,1.47,0,.354,.144,.177,'bronze',.017)
      aroundZ(0,1.403,.026,.33,()=>box(0,0,0,.284,.103,.186,'brass',.017))
     }))
     box(0,1.492,.123,.055,.169,.042,'red',.011)
    })
    for(let index of [0,1]){
     const seated=index?1:fixed, push=at('probe')?p:0
     const tooth=(shell/T*28+index*.5)%1
     const rise=seated*(1-push)*(.256+.118*(ease(tooth/.824)-range(tooth,.824,1)))
     aroundZ(0,0,1.28,PI*(index+.007),()=>{
       // Small helical return spring. Its seat and free end stay connected
       // to the carrier and the back of the pawl while it rocks.
       box(-.149,.944,-.09,.651,.109,.189,'iron',.035)
       cyl(-.301,1.06,-.089,.148,.26,'bronze',Z)
       cyl(.017,.972,-.032,.079,.106,'steel',Z)
       const y0=1.006, end=y0+.092+.282*sin(rise)
       const spring=[]
       for(let i=0;i<=28;i++){
        const u=i/28
        spring.push([.016+.045*cos(3.5*T*u),y0+(end-y0)*u,.032+.045*sin(3.5*T*u)])
       }
       path(spring,.017,'brass')
       rod([.017,end,.032],[.186+.18*(1-seated),end+.027+.131*(1-seated),.037],.019,'brass')
       aroundZ(-.301,1.06,.035,rise,()=>{
        box(.218,.039,0,.717,.155,.187,'steel',.043)
        box(.526,.094,0,.121,.138,.185,'chrome',.018)
        cyl(0,0,.019,.132,.227,'iron',Z)
        screw(0,0,.164,.091,Z,.93)
       })
       if(!index)dust(.062,1.023,.137,.182,.061,8)
     })
    }
    R.m=matrix
   }
   // The flange carries 18 eyelets and a red reference mark.
   loose(()=>group(0,(1.487-y)*sweep(.68,1),-7.965*withdraw,0,0,shell,()=>{
    cyl(0,0,0,1.115,2.766,'steel',Z)
    torus(0,0,0,1.111,.012,'iron',Z)
    box(0,1.11,0,.326,.094,.38,'iron',.045)
    screw(0,1.167,0,.098,Y,.293)
    for(let j of pair)torus(0,0,.067*j,1.113,.014,'chrome',Z)
    for(let j of [-1,1]){
      for(let b of [.797,.883,1.004])torus(0,0,b*j,1.115,.024,'chrome',Z)
      cyl(0,0,1.235*j,1.443,.143,'steel',Z)
      torus(0,0,1.235*j,1.438,.043,'chrome',Z)
      torus(0,0,1.312*j,1.083,.044,'iron',Z)
      cyl(0,0,1.411*j,.879,.268,'bronze',Z)
      torus(0,0,1.554*j,.821,.045,'chrome',Z)
      cyl(0,0,1.576*j,.538,.154,'steel',Z)
      torus(0,0,1.653*j,.453,.035,'iron',Z)
      every(18,(i,t)=>{
       cyl(1.289*cos(t),1.289*sin(t),1.31*j,.082,.018,'iron',Z)
       torus(1.289*cos(t),1.289*sin(t),1.319*j,.079,.014,'chrome',Z)
      })
    }
    box(0,1.133,1.356,.117,.423,.031,'red',.009)
    label('III',0,.697,1.585,.37,.185,'#edcb87')
    torus(0,0,1.55,.586,.018,'brass',Z)
    every(6,(i,t)=>screw(.687*sin(t+.527),.687*cos(t+.527),1.553,.055,Z,t))
    for(let i=0;i<12;i++)aroundZ(0,0,1.339,i*T/12,()=>{
     box(0,1.169,0,.026,.104,.025,'chrome',.005)
    })
   }))
   // A hinged indicator clears the ratchet for the pawl comparison.
   aroundZ(-.391,-.59,2.166,.844*(1-inStand)+.918*open,()=>{
    rod([0,0,0],[-.821,2.112,-.599],.045,'steel')
    rod([-.821,2.112,-.599],[.393,2.112,-.738],.043,'steel')
    box(.391,2.065,-.728,.094,.196,.073,'cream',.023)
    screw(0,0,.088,.092,Z,.445)
   })
   // Concentric indicator rod and short chain at the end of the axle.
   const gapOffset=at('second')?.226-.091*ease(p):at('low')?-.073*p:at('middle')?-.073*(1-p):
    at('finish')?.091*p:d.done?.091:(a.second?.135:.226)*(1-gap)
   cyl(0,0,2.779+gapOffset,.099,.448,'brass',Z)
   torus(0,0,2.891+gapOffset,.096,.022,'red',Z)
   for(let i=0;i<9;i++){
    let z=3.042+gapOffset+.191*(1-Math.exp(-.476*i)),v=-i*.132
    torus(0,v,z,.089,.024,'steel',i%2?X:Z)
   }
   if(R.measure){
    R.max[1]=max(y+1.486,R.max[1])
    R.max[0]=max(2.83,R.max[0])
    R.min[0]=min(-2.83,R.min[0])
   }
   if(at('second','aligned'))focus(0,-.083,2.717,1.013)
   else if(open>.35)focus(-.071,.684,.63,.98)
   else focus(0,0,.913,1.992)
  })
  break
 }
 case 13:{
  // Six index positions on the barrel. A pin touching a tine bends it
  // briefly before it passes. The fan and gear train follow the barrel.
  const winding=at('wind','rewind')?turn:0
  const playing=at('hear','test','bare','finish')
  const clear=action('fixed',s.fixed,1), adjusted=action('aligned',s.aligned)
  const play=playing?drumAngle(p,clear,adjusted):at('track')?.098*sin(PI*p):at('probe')?.081*sin(p*PI):0
  const barrelX=-.514, cy=1.852,cz=-.346,radius=.719
  const up=sweep(.152,.38),aside=sweep(.35,.739),down=sweep(.691,.877)
  const baseY=.489+1.73*up-2.031*down
  const withdraw=sweep(.0,.157)-sweep(.862,1)
  // Removable walnut cabinet and brass lip. The weighted movement settles
  // back onto the sounding board when the wooden cabinet is present.
  // Lift clear of the rim before the case slides to the left. Its brass
  // hinges, upright lid, inlay, latch and feet stay together throughout.
  const cabinet=aside>0?loose:fn=>fn()
  cabinet(()=>group(-8.95*aside,0,-.361*aside,0,0,0,()=>{
   box(0,.268,0,5.397,.276,3.666,'darkwood',.125)
   for(let i of pair){
    for(let j of pair)ball(2.182*i,.156,1.321*j,.255,.154,.255,'wood')
    box(i*2.491,1.064,0,.294,1.547,3.404,'wood',.062)
    box(i*2.493,1.844,0,.308,.055,3.419,'darkwood',.023)
    box(i*2.491,.508,0,.31,.129,3.43,'darkwood',.041)
    box(0,.907,i*1.551,4.945,1.236, .276,'wood',.048)
    box(0,1.537,i*1.551,4.713,.067,.307,'darkwood',.025)
    box(i*2.074,1.035,1.701,.446,.536,.034,'bronze',.016)
    box(i*2.074,1.035,1.723,.417,.503,.023,'darkwood',.011)
    for(let j of pair)screw(i*2.074,1.035+j*.166,1.736,.045,Z,.38*j)
    box(0,.448,i*1.551,4.963,.132,.354,'darkwood',.061)
    box(0,1.447,i*1.694,4.849,.051,.052,'brass',.018)
    box(0,.562,i*1.694,4.936,.041,.056,'darkwood',.013)
    box(i*2.633,1.506,0,.043,.047,3.348,'brass',.019)
    cyl(i*1.587,1.626,-1.512,.112,.544,'brass',X)
   }
   cyl(0,1.046,1.727,.165,.145,'brass',Z)
   ball(0,1.046,1.844,.172,.161,.117,'bronze')
   box(0,1.002,1.698,.573,.709,.047,'bronze',.022)
   box(0,1.002,1.731,.493,.63,.026,'brass',.012)
   for(const j of pair)screw(0,1.018+.253*j,1.751,.044,Z,j*.741)
   const lidAngle=-1.721
   group(0,1.592,-1.589,lidAngle,0,0,()=>{
    box(0,0,1.64,5.282,.312,3.391,'darkwood',.096)
    box(0,.179,1.647,5.028,.113,3.214,'wood',.046)
    box(0,-.172,1.643,4.968,.102,3.152,'wood',.041)
    box(0,-.221,1.639,4.541,.063,2.689,'#4b3020',.025)
    for(let i of pair){
     box(0,-.262,1.639+1.277*i,4.43,.031,.029,'gold',.009)
     box(2.207*i,-.262,1.639,.031,.032,2.579,'gold',.009)
    }
    for(let j of pair){
     box(0,-.267,1.639+1.196*j,4.26,.023,.016,'brass',.007)
     box(2.129*j,-.267,1.639,.016,.023,2.397,'brass',.007)
     box(1.589*j,-.196,.286,.443,.064,.456,'bronze',.032)
     for(let b of pair)screw(1.589*j+.114*b,-.232,.277,.058,Y,.32*b)
    }
    aroundX(0,-.263,1.678,PI/2,()=>{
     label('Nº   13',0,.129,.011,1.412,.392,'#cfab70')
     label('S I X    P I N S',0,-.184,.011,1.736,.171,'#bf965d')
    })
   })
  }))
  group(0,baseY,0,0,0,0,()=>{
   const Yc=cy-.489
   box(0,-.146,0,4.388,.081,2.576,'#305244',.036)
   box(0,.047,0,4.521,.189,2.669,'bronze',.09)
   box(0,.182,0,4.447,.105,2.57,'brass',.045)
   for(let j of pair)for(let i of pair){
    cyl(i*2.018,.23,1.067*j,.15,.067,'bronze')
    screw(i*2.018,.299,1.067*j,.097,Y,i*.493+j)
    cyl(i*1.936,-.082,j*.925,.204,.13,'rubber')
   }
   // Cylindrical brass drum, bearings, drive pinions and indexing lines.
   axleX(-.138,Yc,cz,.089,3.801,'chrome')
   for(let dir of pair){
     let x=barrelX+dir*1.504
     box(x,.759,cz,.177,1.094,.503,'bronze',.061)
     axleX(x,Yc,cz,.318,.235,'brass',true)
     torus(x+.123*dir,Yc,cz,.229,.044,'steel',X)
     box(x,.338,cz,.306,.168,1.022,'bronze',.042)
     for(let side of pair)screw(x,.449,cz+side*.379,.071,Y,.411*side)
     screw(x,Yc,.006,.072,Z)
   }
   const notes=pinLanes, N=18, width=.143
   const xx=i=>barrelX+(i-(N-1)/2)*width
   axleX(barrelX,Yc,cz,radius,2.728,'brass',true)
   for(const side of pair)axleX(barrelX+side*1.312,Yc,cz,.736,.081,'gold')
   aroundX(barrelX,Yc,cz,T*play,()=>{
    for(let i=0;i<N;i++){
      let x=xx(i)-barrelX
      torus(x,0,0,radius,.005,'bronze',X)
      let ix=notes.indexOf(i), initial=ix>=0?contactAt(ix):.35+.092*(i%7)
      if(ix>=0)aroundX(x,0,0,-T*initial,()=>{
       cyl(0,0,radius+.041,.026,.107,'chrome',Z)
       ball(0,0,radius+.097,.024,.024,.027,'steel')
      })
      // Flush locator marks identify the unused pin lanes.
      for(let j=0;j<3;j++)aroundX(x,0,0,(j*.319+i*.267)*T,()=>{
       cyl(0,0,radius,.017,.008,'bronze',Z)
      })
    }
   })
   // Steel comb bolted to one sounding bridge.
   box(barrelX,.637,1.018,2.823,.788,.408,'bronze',.077)
   for(let i=0;i<N;i++){
    const hit=notes.indexOf(i),age=play-contactAt(hit)
    const touch=playing&&hit>=0&&age>-.022&&age<.083
    const bend=touch?(age<0?-.067*ease((age+.022)/.022):-.067*cos(age*362)*Math.exp(-age*37)):0
    // The tip clears the cylinder wall at rest. Only raised pins reach it.
    aroundX(xx(i),1.011,1.006,.545+.0023*i+bend,()=>{
     box(0,0,-.274,.126,.069,.654,'steel',.013)
     box(0,.032,-.567,.124,.018,.132,'chrome',.004)
     if(i<10)box(0,-.057,-.41,.117,.074,.261-.014*i,'iron',.018)
    })
   }
   box(barrelX,1.058,1.088,2.779,.157,.322,'steel',.034)
   for(let i of [-1,0,1])screw(barrelX+1.032*i,1.158,1.074,.108,Y,.674*i+.434)
   // Governor train and stop. A displaced lever remains visibly in
   // contact with the brass rim even after the thread is removed.
   gear(1.208,Yc,cz,.701,.127,36,'bronze',play*T,X)
   gear(1.209,.684,.317,.303,.126,12,'brass',-play*T*3,X)
   axleX(1.079,.684,.317,.119,.426,'steel',true)
   box(1.057,.513,.317,.174,.533,.247,'bronze',.041)
   axleX(1.057,.684,.317,.177,.154,'brass')
   cyl(1.715,.704,.709,.367,.912,'bronze')
   torus(1.715,1.116,.709,.358,.034,'brass')
   const priorPlays=['hear','test','bare','finish'].filter(k=>a[k]).length
   gear(1.715,1.197,.709,.447,.117,24,'brass',T*(winding-(play+priorPlays)*.25),Y)
   gear(1.732,1.197,.056,.248,.117,12,'steel',T*play*3,Y)
   gear(1.73,1.197,-.369,.205,.104,9,'brass',-T*play*4,Y)
   box(1.816,1.319,.046,.211,.111,1.644,'bronze',.054)
   for(let x of [.683,-.654])screw(1.811,1.381,x,.077,Y)
   cyl(1.716,1.373,-.432,.066,1.331,'steel')
   group(1.716,1.816,-.432,0,play*T*9,0,()=>{
    box(0,0,0,.955,.059,.114,'brass',.021)
    for(let dir of pair)aroundZ(.38*dir,0,0,-.213*dir,()=>{
      box(0,.091,0,.243,.262,.074,'steel',.023)
    })
    cyl(0,0,0,.138,.244,'brass')
    screw(0,.149,0,.094,Y)
   })
   cyl(2.089,.917,.416,.075,1.409,'brass')
   const stopX=1.692+.203*adjusted,stopZ=.025+.243*adjusted
   path([[2.089,1.659,.416],[2.089,1.71,.178],[stopX,1.787,stopZ]],.059,'steel')
   screw(2.089,1.689,.416,.095,Y)
   if(clear<.995){
    let snag=at('fixed')?(s.fault?1-clear:s.wrong?p:0):0
    path([[.689,1.973,-.086],[.77,1.954,.108],[.821,1.795,.323],[.936+.233*clear-.17*snag,1.692,.217],[1.172,1.544,.217],[1.311,1.473,.372],[1.313,1.128,.83]],.019*(1-clear),'#e1c5a0')
   }
   dust(1.133,1.097,.397,.18,.116,10)
   // Pull the removable winding key clear of the side before lifting.
   loose(()=>group(1.34*withdraw,0,0,0,0,0,()=>{
    axleX(2.433,1.007,.641,.104,1.463,'brass',true)
    axleX(2.675,1.007,.641,.211,.124,'bronze',true)
    aroundX(3.121,1.007,.641,T*winding+.38,()=>{
     box(0,0,0,.139,.604,.229,'brass',.056)
     for(let j of pair)torus(0,.332*j,0,.223,.071,'gold',Z)
    })
   }))
   if(R.measure)R.max[0]=max(R.max[0],3.422)
   if(at('wind','rewind'))focus(2.421,1.138,.476,1.275)
   else if(at('clean','fixed','aligned','probe','test'))focus(1.188,1.578,.132,1.152)
   else focus(-.445,1.38,.316,1.864)
  })
  break
 }
 }
}
