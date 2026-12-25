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
 const focus=(x,y,z,r)=>R.focus?.(x,y,z,r)
 switch(s.id){
 case 8: {
  // Spool brake, feed clutch, two wire guides and a vertical former.
  const down=at('press','form','fasten')?p:0, fold=ease((down-.27)/.47)
  const grip=at('clutch')?p:at('grip')?1-p:+!!(a.clutch&&!a.grip)
  const threaded=action('fixed',s.fixed,1),far=action('aligned',s.aligned,1)
  const wrongThread=at('fixed')&&(selected('fixed',1)===false||s.fault)&&threaded<.7
  const advance=at('spool')?p*.41:at('fixed')?threaded*.33:down*.13*threaded
  const centre=1.48, spoolX=-.99,spoolY=1.70
  box(0,.128,0,5.02,.256,1.97,'rubber',.115)
  box(0,.275,0,5.18,.25,2.03,'black',.105)
  box(-.04,.422,0,4.96,.09,1.85,'iron',.04)
  box(-1.1,.615,-.12,2.53,.38,1.18,'black',.13)
  box(centre,.50,.43,1.38,.109,.87,'steel',.04)
  for(const r of pair){
   screw(centre+r*.55,.568,.43,.069,Y,r*.64)
   box(centre+r*.19,.558,.56,.24,.016,.086,'iron',.009)
  }
  // The paper corner rests on the anvil. Turn the stack at the last check.
  const pages=a.stack||at('stack','fasten','finish')||d.pages
  const scrap=!a.open||at('open')
  const flip=at('finish')?p:d.done?1:0
  if(pages||scrap){
   const pull=at('stack')?1-p:at('open')?p:0
   const sheets=pages?3:1
   group(2.04+.39*pull,.596+1.04*sin(PI*flip)-.477*ease((flip-.67)*3.04),1.05+1.43*pull+1.51*ease(flip*3),PI*flip,0,-.021*sin(PI*flip),()=>{
    for(let i=0;i<sheets;i++)box(.012*i,.026*i,.009*i,2.63,.022,1.9,'paper',.009)
    let height=(sheets-1)*.026+.017
    if(a.press&&scrap||down>.93||a.fasten)for(const q of pair)cyl(-.56+q*.26,height,-.49,.036,.009,'black')
    if(d.pages||at('fasten')&&down>.96){
     rod([-.82,height+.02,-.49],[-.3,height+.02,-.49],.026,'chrome')
     for(const r of pair)path([[-.56+r*.26,height,-.49],[-.56+r*.26,-.025,-.49],[-.56+r*.041,-.028,-.49]],.025,'chrome')
    }
   })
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
   screw(0,0,.37,.131,Z,.33)
  })
  // The brass grip separates before the wire can enter the second guide.
  for(const x of [.073,.746]){
   box(x,2.405,.244,.17,.583,.35,'steel',.027)
   screw(x,2.27,.44,.067,Z,-1.22)
   axleX(x,2.49,.546,.11,.12,'bronze',true)
  }
  let jaw=.396+.161*down
  box(jaw,2.38,.51,.338,.143,.24,'brass',.024)
  aroundZ(.276,2.59,.55,.47*grip,()=>{
   box(.181,.029,0,.474,.13,.216,'steel',.029)
   box(.376,.072,.01,.242,.139,.254,'iron',.035)
   screw(0,.008,.122,.073,Z)
  })
  const xEnd=.32+.931*threaded+.61*(wrongThread?(s.fault?1:p):0)
  let kink=(a.straight?0:at('straight')?1-p:1)*.135
  path([[spoolX,2.49,.546],[.068,2.49,.546],[xEnd-.12,2.49+kink,.546],[xEnd,2.49-(wrongThread?.254:0),.546+(wrongThread?.148:0)]],.028,'chrome')
  dust(.34,2.21,.49,.292,.117)
  // Cast cover rotates aside on the rear hinge and remains attached.
  if(open<.995)group(-1.96,1.71,.714,0,-open*PI*.8,0,()=>{
   cyl(.946,0,0,.985,.125,'black',Z)
   box(1.53,.224,0,1.65,1.52,.128,'black',.063)
   torus(.946,0,.072,.932,.017,'bronze',Z)
   label('No.  8',.969,.121,.081,1.054,.314,'#d1ae66')
   label('WIRE  FEED',.958,-.158,.081,.859,.117,'#c0a057')
   for(const i of pair)screw(.976+.742*i,-.013,.082,.071,Z,i*.62)
  })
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
  cyl(centre,3.146-descent,0,.276,.994,'chrome')
  cyl(centre,3.58-descent,0,.684,.16,'iron')
  torus(centre,3.644-descent,0,.656,.041,'brass')
  ball(centre,3.72-descent,0,.889,.328,.835,'black')
  box(centre,1.435-descent,.56,.787,.6,.347,'steel',.043)
  box(centre,1.349-descent,.748,.591,.39,.05,'chrome',.017)
  if(threaded>.03&&(a.grip||at('grip','aligned','form','fasten'))){
   const rad=fold*PI/2,leg=.19, y=1.117-ease((down-.6)/.4)*.433
   const len=leg*(.24+.76*far)
   path([[centre-.26-leg*cos(rad),y-leg*sin(rad),.56],[centre-.26,y,.56],[centre+.26,y,.56],[centre+.26+len*cos(rad),y-len*sin(rad),.56]],.031,'chrome')
  }
  if(at('fixed','straight','clutch','grip','clean'))focus(.28,2.4,.48,1.14)
  else if(at('spool','open'))focus(-.97,1.74,.441,1.34)
  else focus(centre,flip>.55?.43:1.03,.58+2.48*flip,1.36)
  break
 }
 case 9:{
  // Each window sits over a faceted ten-position drum. The unit drum
  // signals its left neighbour with a peg on the carry rotor.
  const enamel='#203f38',dark='#132c29',pitch=.486,n=8,x0=-pitch*3.5
  const keyPress=at('small','nines','load'),sweep=at('reset','clear')?p:0
  const crank=at('sum','fault','verify','finish')?turn:0
  const lever=action('fixed',s.fixed), right=action('aligned',s.aligned,1)
  const misplaced=at('aligned')?1-right:0
  const readout=(at('verify','fault','finish')?'0999':(s.value||'0000')).padStart(n,'0').slice(-n)
  const entered=a.load||a.nines||at('nines','load')&&p>.47?'0999':a.small||at('small')&&p>.47?'0007':'0000'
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
   let scroll=ease((turn-.11-delay)/.219)
   let value=Number(readout[j])||0
   if(at('sum')&&j===n-1)value=9*ease(turn)
   else if(at('fault','verify','finish')&&(j>4||j===4&&s.fixed))value+=scroll
   else if(at('clear','reset')&&value)value+=(10-value)*ease((sweep-.042*j)/.48)
   else if(at('nines','load')&&j>4)value=9*ease((p-(7-j)*.1)/.47)
   else if(s.fault&&at('aligned')&&j>=4)value=Number('1009'[j-4])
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
  group(-misplaced*pitch,0,0,0,0,0,()=>{
   axleX(0,1.819,.316,.14,4.28,'steel')
   for(let j=0;j<n;j++){
    const x=x0+j*pitch,rot=crank*T-.32*j
    const active=j===4?lever:1
    const raised=.171*sin(PI*ease((crank-.12-(7-j)*.147)/.244))+(at('probe')?.131*sin(PI*p):0)
    if(open>.016){
     axleX(x,1.816,.303,.423,.315,'brass',true)
     gear(x+.176,1.816,.303,.477,.073,14,'bronze',rot,X)
     every(8,(i,t)=>aroundX(x,1.816,.303,rot+t,()=>{
       box(0,0,.435,.215,.061,.097,'steel',.012)
     }))
     let shaftY=1.908
     aroundZ(x+.135,shaftY,.858,.134+(.429-raised)*(1-active)-raised*active,()=>{
      box(0,.16,0,.087,.461,.124,'steel',.026)
      box(-.037,.402,-.113,.153,.104,.331,'brass',.025)
      screw(0,0,.083,.069,Z)
     })
    }
    if(j===4&&open>.05)dust(x+.12,2.123,.88,.135,.038)
    box(x,1.366,1.054,.037,.144,.04,'cream',.009)
   }
  })
  if(open<.995)group(0,2.202,.473,-.064-open*1.51,0,0,()=>{
   box(0,-.36,.45,4.23,.846,.159,enamel,.05)
   box(0,-.36,.54,1.79,.355,.041,'bronze',.035)
   box(0,-.36,.574,1.722,.286,.025,dark,.028)
   label('P I N W H E E L',0,-.354,.592,1.468,.171,'#d3b77d')
   for(let r of pair)screw(r*1.87,-.36,.551,.076,Z)
  })
  group(0,.902,1.678,-.268,0,0,()=>{
   box(0,0,0,4.613,.449,1.341,enamel,.11)
   for(let i=0;i<10;i++){
    let q=i%5, first=i<5
    let selected=(at('small')?(p<.5?7:2):(p<.65?9:1))===i
    let h=keyPress&&selected?.188*abs(sin((at('small')?2:4)*PI*p)):0
    let x=(q-2)*.602,z=first?.321:-.292
    cyl(x,.31-h,z,.087,.379,'chrome')
    cyl(x,.529-h,z,.232,.161,first?'black':'cream')
    torus(x,.594-h,z,.203,.018,'brass')
    aroundX(x,.62-h,z,-PI/2,()=>label(''+i,0,0,0,.173,.202,first?'#f1e2c0':'#242120'))
   }
   for(let r of pair){
    box(r*1.99,.263,0,.417,.097,.826,'iron',.047)
    box(r*1.99,.406,r*.117,.367,.253,.415,r===1?'red':'cream',.069)
   }
  })
  // Side crank and a separate clearing sweep.
  const cy=1.527,cz=-.023
  axleX(2.54,cy,cz,.284,.465,'steel',true)
  aroundX(2.842,cy,cz,-T*crank-.637,()=>{
   rod([0,0,0],[0,-.963,0],.093,'brass')
   for(let y of [0,-.963])cyl(0,y,0,.161,.176,'brass',X)
   screw(.11,0,0,.09,X,.7)
   cyl(.366,-.963,0,.143,.594,'darkwood',X)
   torus(.644,-.963,0,.144,.026,'brass',X)
   ball(.666,-.963,0,.081,.132,.132,'wood')
  })
  aroundZ(-2.259,2.409,.426,.211+1.483*sweep,()=>{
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
  const blade=at('crank','sharpen')?turn:at('probe')?.122*p:0
  const yaw=.553, Y0=2.155, finger=action('fixed',s.fixed,1), tight=action('aligned',s.aligned,1)
  let stepCount=6*blade
  const ratchet=(floor(stepCount)+ease((stepCount%1-.45)/.47))*T/6
  const chuckAngle=(finger*ratchet)+(at('aligned')?1.015*p:0)
  const pencilAngle=at('point')?PI*.83*p:chuckAngle*tight
  const centre=a.centre?0:at('centre')?.077*(1-p):.077
  const tipped=at('seat')?p:d.done||a.seat?1:.56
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
   const chipCount=Math.round(8*dirt+20*cut)
   for(let i=0;i<chipCount;i++){
    const fall=cut&&at('sharpen')&&i>chipCount-3?clamp(1-(cut*20-i)*.38):0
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
   // The cutting arms rotate about the same spindle as the hand crank.
   aroundX(.355,Y0,0,T*blade,()=>{
    axleX(.384,0,0,.219,.98,'steel')
    axleX(.446,0,0,.652,.172,'bronze',true)
    every(6,(i,t)=>aroundX(0,0,0,t,()=>{
     box(.234,0,.405,.229,.172,.643,'steel',.035)
     rod([.19,0,.683],[-.632,.139,.531],.083,'iron')
     rod([.184,-.028,.582],[-.578,.101,.461],.044,'chrome')
     path([[-.632,.139,.531],[-.712,.13,.555],[-.842-.275*finger,.144,.583-.124*finger]],.048,'steel')
     screw(.237,.004,.735,.047,Z,.39)
    }))
   })
   // Hinged steel safety shield. The rear half stays on the casting.
   for(let i=0;i<7;i++)aroundX(0,Y0,0,PI-.5+i*.176,()=>{
    box(-.021,0,.93,2.139,.181,.085,'iron',.031)
   })
   if(open<.994)group(0,Y0-.684,.716,open*1.84,0,0,()=>{
    for(let i=0;i<15;i++)aroundX(0,.684,-.716,-1.754+i*.164,()=>{
      box(-.019,0,.962,2.117,.176,.103,'black',.021)
      for(const side of pair)box(1.017*side,0,1.014,.062,.178,.034,'steel',.012)
    })
    box(0,.997,.288,1.37,.33,.048,'bronze',.039)
    label('A U T O M A T I C',0,.994,.318,1.127,.148,'#f1dbab')
   })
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
  if(drawing){
   let q=d.done?1:p, cols=26
   group(-.11,.596,2.61,.531,-.144,0,()=>{
    box(0,-.071,0,3.467,.121,1.868,'darkwood',.038)
    box(0,0,0,3.311,.038,1.782,'paper',.023)
    const width=t=>sin(PI*t)*.625,mid=t=>.387-.831*t
    for(let dir of pair){
     let outline=[]
     for(let i=0;i<=cols;i++){let t=i/cols;outline.push([-1.261+2.467*t,.031,mid(t)+width(t)*dir])}
     path(outline,.009,'#867b69')
    }
    rod([-1.489,.034,.464],[-1.261+2.467*q,.034,mid(q)],.015,'#554d45')
    for(let i=1;i<q*cols;i++){
     const t=i/cols,x=-1.262+2.467*t
     for(let r of pair)rod([x-.186,.034,mid(t)+.069],[x,.034,mid(t)+r*width(t)*.92],i%4===0?.017:.011,i%4===0?'#585554':'#999185')
    }
    group(-1.261+2.467*q,.045,mid(q)+.884*sin(PI*q*cols)*width(q),0,-.47,-2.382,()=>pencil(2.966,0,1,0))
   })
   focus(0,.591,2.619,1.947)
  }else if(at('fixed','probe','clean','open'))focus(-.141,2.241,.598,1.256)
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
  let bail=at('bail')?ease(p):at('snap')?1-ease(p):+!!(a.bail&&!a.snap)
  let loop=at('aligned')?1-action('aligned',s.aligned,1):0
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
  cyl(1.219,y,-.129,1.047,.983,body,Z)
  box(.492,y,-.128,1.814,1.592,.951,body,.296)
  cyl(1.206,y,.365,.943,.117,'bronze',Z)
  cyl(1.206,y,.434,.881,.043,'iron',Z)
  box(.587,y,.381,1.631,1.253,.109,'iron',.048)
  axleX(-.322,y,0,.568,.635,body,true)
  const pivot=1.219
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
  if(open<.994)group(-.339,.084+.736*open,.009+open*.39,0,-open*.71,-open*.801,()=>{
   cyl(1.541,y-.084,1.059,1.048,.143,body,Z)
   box(.825,y-.084,1.052,1.623,1.592,.155,body,.076)
   torus(1.541,y-.084,1.123,.987,.019,'steel',Z)
   for(let i of pair){
    screw(.206,y-.084+.64*i,1.138,.073,Z,.739*i)
    screw(2.174,y-.084+.559*i,1.141,.069,Z,.483*i)
   }
   label('Nº  300',1.534,y+.453,1.142,.741,.185,'#d4b375')
   cyl(1.541,y-.084,1.237,.356,.216,'iron',Z)
   torus(1.541,y-.084,1.347,.289,.034,'brass',Z)
   aroundZ(1.541,y-.084,1.428,crank+.941,()=>{
    cyl(0,0,0,.199,.179,'chrome',Z)
    screw(0,0,.098,.142,Z,.751)
    path([[0,0,0],[.075,-.489,.11],[.013,-1.124,.132]],.089,'steel')
    cyl(.013,-1.124,.298,.092,.48,'chrome',Z)
    ball(.013,-1.124,.618,.237,.199,.421,'black')
    screw(.013,-1.124,1.04,.064,Z)
   })
  })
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
  axleX(spool-.651,y,.015,.493,.134,body,true)
  cyl(spool-.787,y,.015,.268,.176,'bronze',X)
  screw(spool-.897,y,.015,.162,X)
  // The swivel wire opens about its hinge pins, then closes over the roller.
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
    if(loop>0)path([[-.524,1.063,.315],[-.779,1.03,.446+.391*loop],[-.806,.53-.463*loop,.613+.467*loop],[-.455,.605,.761],[-.524,1.063,.315]],.014,'#c9d3a0')
    if(!bail||at('aligned','snap','unwind')){
      path([[-.524,1.11,.234],[-.807,1.01,.536],[spool+.865,.328,.668]],.014,'#b4bf86')
    }
   })
  })
  if(open>.06||at('fixed','shaft','trace','verify'))focus(1.011,y,.65,1.348)
  else if(at('aligned','snap'))focus(-.842,y+1,.71,1.488)
  else focus(spool,y,0,1.697)
  break
 }
 case 12:{
  // Positive local Z faces the pawl carrier. The AW ratios use a stationary
  // sun, orbiting planets and an annulus. The indicator chain hangs free.
  const inStand=at('stand')?p:+!!a.stand
  const coasting=at('coast','free','verify')
  const input=at('low','middle','finish','drive')?T*turn:0
  const ratio=at('low')?.75:at('finish')?4/3:1
  const zero=at('middle')?1.5*PI:at('finish')?3.5*PI:d.done?3.5*PI+T*4/3:0
  const shell=zero+(coasting?T*turn:input*ratio)
  const driver=coasting?0:input, planet=coasting?0:input*(at('finish')?1:.75)
  const fixed=action('fixed',s.fixed), gap=action('aligned',s.aligned,1)
  const y=1.655+.37*inStand, direction=.883
  const bracket='#263636'
  group(0,y,0,0,direction,0,()=>{
   if(inStand>0){
    const base=-y+.112
    box(0,base,0,2.239,.214,5.174,bracket,.082)
    box(0,base+.118,0,2.132,.04,5.094,'steel',.017)
    for(const v of pair){
     const z=2.231*v,h=max(.12,y*inStand-.16)
     box(0,base+.176+h/2,z,1.05,max(.144,h),.264,bracket,.114)
     box(0,base+.216,z,1.761,.251,.497,bracket,.061)
     for(let r of pair){
       screw(r*.689,base+.359,z,.094,Y,r*.936)
       rod([r*.716,base+.362,z],[r*.371,base+inStand*1.407,z],.067,'steel')
     }
     cyl(0,base+h+.236,z,.404,.32,bracket,Z)
     cyl(0,base+h+.236,z+.184*v,.328,.066,'brass',Z)
    }
   }
   cyl(0,0,0,.181,5.744,'steel',Z)
   for(let v of pair){
    for(let i=0;i<9;i++)torus(0,0,v*(2.505+.041*i),.173,.014,'chrome',Z)
    cyl(0,0,1.987*v,.255,.437,'bronze',Z)
    torus(0,0,2.112*v,.272,.033,'chrome',Z)
   }
   // Sprocket and its dust cap remain attached to the input shaft.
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
   // Draw the three orbiting planets while the shell is on the tray.
   if(open>.021){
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
     const rise=seated*(1-push)*(.285+.071*((shell/T*28+index*.5)%1))
     aroundZ(0,0,1.28,PI*(index+.007),()=>{
       // Small helical return spring. Its seat and free end stay connected
       // to the carrier and the back of the pawl while it rocks.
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
   }
   // Move the polished shell toward the tray as the cartridge slides free.
   if(open<.996)group(0,0,-open*2.21,0,0,shell,()=>{
    cyl(0,0,0,1.065,2.766,'steel',Z)
    for(let j of [-1,1]){
      for(let b of [.797,.883,1.004])torus(0,0,b*j,1.065,.024,'chrome',Z)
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
    for(let i=0;i<12;i++)aroundZ(0,0,1.339,i*T/12,()=>{
     box(0,1.169,0,.026,.104,.025,'chrome',.005)
    })
   })
   if(inStand&&open<.2){
    rod([-.391,-.59,2.166],[-1.212,1.522,1.567],.045,'steel')
    rod([-1.212,1.522,1.567],[.002,1.522,1.428],.043,'steel')
    box(0,1.475,1.438,.094,.196,.073,'cream',.023)
   }
   // Concentric indicator rod and short chain at the end of the axle.
   const gapOffset=at('second')?.226*(1-p):at('low')?-.073*p:at('finish')?.091*p:(1-gap)*.226
   cyl(0,0,2.779+gapOffset,.099,.448,'brass',Z)
   torus(0,0,2.891+gapOffset,.096,.022,'red',Z)
   for(let i=0;i<9;i++){
    let z=3.042+gapOffset+.191*(1-Math.exp(-.476*i)),v=-i*.132
    torus(0,v,z,.089,.024,'steel',i%2?X:Z)
   }
   if(at('second','aligned'))focus(0,-.083,2.717,1.013)
   else if(open>.35)focus(0,.667,1.065,1.178)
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
  const rub=(1-adjusted)*.014*sin(T*turn*4)
  const delayed=.068*(1-clear)*sin(PI*clamp((turn-.321)*5.4))
  const play=playing?turn-delayed-rub:at('track')?.098*p:at('probe')?.081*sin(p*PI):0
  const barrelX=-.514, cy=1.852,cz=-.346,radius=.719
  const moved=open*.67, baseY=.489-moved*.498
  // Removable walnut cabinet and brass lip. The weighted movement settles
  // back onto the sounding board when the wooden cabinet is present.
  if(open<.998)group(0,0,-.628*open,0,0,0,()=>{
   box(0,.268,0,5.397,.276,3.666,'darkwood',.125)
   for(let i of pair){
    for(let j of pair)ball(2.182*i,.156,1.321*j,.255,.154,.255,'wood')
    box(i*2.491,1.064,0,.294,1.547-moved,3.404,'wood',.062)
    box(0,.907,i*1.551,4.945,1.236-moved, .276,'wood',.048)
    box(0,1.447-moved*.5,i*1.694,4.849,.051,.052,'brass',.018)
    box(0,.562,i*1.694,4.936,.041,.056,'darkwood',.013)
    box(i*2.633,1.506-moved*.5,0,.043,.047,3.348,'brass',.019)
    cyl(i*1.587,1.626,-1.512,.112,.544,'brass',X)
   }
   cyl(0,1.046,1.727,.165,.145,'brass',Z)
   ball(0,1.046,1.844,.172,.161,.117,'bronze')
   const lidAngle=-1.721+.436*open
   group(0,1.592,-1.589,lidAngle,0,0,()=>{
    box(0,0,1.64,5.282,.312,3.391,'darkwood',.096)
    box(0,.179,1.647,5.028,.113,3.214,'wood',.046)
    box(0,-.172,1.643,4.968,.102,3.152,'wood',.041)
    box(0,-.221,1.639,4.541,.063,2.689,'#4b3020',.025)
    for(let i of pair){
     box(0,-.262,1.639+1.277*i,4.43,.031,.029,'gold',.009)
     box(2.207*i,-.262,1.639,.031,.032,2.579,'gold',.009)
    }
    aroundX(0,-.263,1.678,PI/2,()=>{
     label('Nº   13',0,.129,.011,1.412,.392,'#cfab70')
     label('S I X    P I N S',0,-.184,.011,1.736,.171,'#bf965d')
    })
   })
  })
  group(0,baseY,0,0,0,0,()=>{
   const Yc=cy-.489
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
     screw(x,Yc,.006,.072,Z)
   }
   const notes=[1,8,4,12,6,16], N=18, width=.143
   const xx=i=>barrelX+(i-(N-1)/2)*width
   axleX(barrelX,Yc,cz,radius,2.728,'brass',true)
   for(const side of pair)axleX(barrelX+side*1.312,Yc,cz,.736,.081,'gold')
   aroundX(barrelX,Yc,cz,T*play,()=>{
    for(let i=0;i<N;i++){
      let x=xx(i)-barrelX
      torus(x,0,0,radius,.005,'bronze',X)
      let ix=notes.indexOf(i), initial=ix>=0?(.079+ix/6):.35+.092*(i%7)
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
    const hit=notes.indexOf(i),age=play-(.079+hit/6)
    const touch=playing&&hit>=0&&age>-.022&&age<.083
    const bend=touch?(age<0?-.067*ease((age+.022)/.022):-.067*cos(age*362)*Math.exp(-age*37)):0
    aroundX(xx(i),1.011,1.006,.574+.0023*i+bend,()=>{
     box(0,0,-.361,.126,.092,.811,'steel',.016)
     box(0,.048,-.68,.126,.011,.126,'chrome',.004)
     if(i<10)box(0,-.057,-.41,.117,.074,.261-.014*i,'iron',.018)
    })
   }
   box(barrelX,1.058,1.088,2.779,.157,.322,'steel',.034)
   for(let i of [-1,0,1])screw(barrelX+1.032*i,1.158,1.074,.108,Y,.674*i+.434)
   // Governor train and stop. A displaced lever remains visibly in
   // contact with the brass rim even after the thread is removed.
   gear(1.208,Yc,cz,.701,.127,36,'bronze',play*T,X)
   gear(1.209,.684,.317,.303,.126,14,'brass',-play*T*36/14,X)
   cyl(1.715,.704,.709,.367,.912,'bronze')
   torus(1.715,1.116,.709,.358,.034,'brass')
   gear(1.715,1.197,.709,.447,.117,24,'brass',T*(winding-play*.25),Y)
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
    let snag=at('fixed')&&s.wrong?p:0
    path([[.689,1.973,-.086],[.77,1.954,.108],[.821,1.795,.323],[.936+.233*clear-.17*snag,1.692,.217],[1.172,1.544,.217],[1.311,1.473,.372],[1.313,1.128,.83]],.019*(1-clear),'#e1c5a0')
   }
   dust(1.133,1.097,.397,.18,.116,10)
   axleX(2.433,1.007,.641,.104,1.463,'brass',true)
   axleX(2.675,1.007,.641,.211,.124,'bronze',true)
   aroundX(3.121,1.007,.641,T*winding+.38,()=>{
    box(0,0,0,.139,.604,.229,'brass',.056)
    for(let j of pair)torus(0,.332*j,0,.223,.071,'gold',Z)
   })
   if(at('wind','rewind'))focus(2.421,1.138,.476,1.275)
   else if(at('clean','fixed','aligned','probe','test'))focus(1.188,1.578,.132,1.152)
   else focus(-.445,1.38,.316,1.864)
  })
  break
 }
 }
}
