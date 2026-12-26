// Tool contact points are in the assemblies' own coordinates. Follow the
// moving part, including a wrong seat, independently of zoom and lens motion.
import {add,unit,cross,point,transform,pi,tau,sin,cos} from './lathe.js?v=8'

const ease=(p,a=0,b=1)=>{
 const t=Math.max(0,Math.min(1,(p-a)/(b-a)))
 return t*t*(3-2*t)
}
const turn=(x,y,z,yaw,X,Y,Z)=>point(transform(x,y,z,0,yaw),X,Y,Z)
const roll=(x,y,z,angle,X,Y,Z)=>point(transform(x,y,z,0,0,angle),X,Y,Z)
const tilt=(x,y,z,angle,X,Y,Z)=>point(transform(x,y,z,angle),X,Y,Z)

export function contact(s){
 const {id,key:k,p,wrong}=s,probe=k==='probe',fix=k==='fixed',align=k==='aligned'
 const state=s.state||{},wave=sin(pi*p)
 // Match the plate, escapement and spring seat curves in models A, B and C.
 const seated=error=>id<=7?(state.error?error*(1-p):0)+(wrong?error:1)*p:
   id<=13?(wrong||s.choice==null?0:ease(p)):wrong?0:p
 const seat=seated(.29),set=seated(.21)
 const pick=(tool,tip,axis,spin=0,gap=.033)=>({tool,tip,axis,spin,gap})
 const check=(tip,axis)=>pick('probe',tip,axis)
 const pinch=(tip,gap,axis)=>pick('tweezers',tip,axis,0,gap)
 const grip=(tip,gap,axis)=>pick('pliers',tip,axis,0,gap)
 const press=(tip,axis)=>pick('setter',tip,axis)
 const driver=(tip,angle)=>pick('driver',tip,[0,0,1],angle)
 const hand=s.left?-1:1
 switch(id){
  case 2: // Spring leaf and removable pattern plate.
   if(fix)return press([.27,1.571+.269*(1-seat),.33],[hand*.78,1,.46])
   if(align)return pinch([-.267,1.452+.39*wave,.681],.046,[hand*.84,1,.54])
   break
  case 3: { // Follow the eccentric fork rather than the shutter's centre.
   const a=2.521*(fix?1-seat:1-.541*p),pin=.126*cos(a)-.068*sin(a)
   if(probe)return check([pin+.17,1.936,1.549])
   if(fix)return pinch([pin+.058+.112*(1-seat),1.925,1.532],.023,[-1.15,1,1.1])
   if(align){
    const tilt=transform(0,4.535+.081*(1-set),-.065,-.079*(1-set),0,.04*(1-set))
    return pick('cup',point(tilt,.45,.035,.655),[-.04*(1-set),1,-.079*(1-set)])
   }
   break
  }
  case 4:
   if(fix){
    // Walk the pad around the O-ring as it slides into its groove.
    const a=1.46*ease(p,.25,.78)-.25
    return press([1.094-.176*(1-seat),.64-.08*(1-seat)+.222*sin(a),-.093+.044*(1-seat)+.222*cos(a)],[hand*1.1,.35+sin(a),.65+cos(a)])
   }
   if(align)return pinch([-2.66,.64,-.229],.041,[-.96,.79+.34*sin(pi*set),.63-.33*cos(pi*set)])
   break
  case 5: { // Knitting hook is already modelled for the loop and ladder.
   const a=.18+2.47*seat
   if(fix)return pinch([0,4.287+.241*cos(a),1.397+.213*sin(a)],.025,[1.31*hand,1.45,.72])
   if(k==='open'||k==='close')return grip([0,3.297+.841*(k==='open'?p:1-p),1.456],.046)
   break
  }
  case 6:
   if(k==='open'||k==='close'){
    const lift=k==='open'?p:1-p
    return driver([-2.062,1.697,1.361+.667*lift],lift*tau*1.5)
   }
   if(probe||fix){
    const end=[-2.062+.281*(fix?1-seat:1)+.082*(probe?p:0),2.135,1.131]
    return probe?check(end):grip(end,.035)
   }
   break
  case 7:
   if(fix||k==='testfeed'){
    const end=roll(.074,2.264,.939,fix?(1-seat)*.174:.174-wave*.198,.246,.46,.044)
    return fix?pinch(end,.043):check(end)
   }
   // Chase the free end as far as the first tunnel, then feed under the lip.
   if(k==='thread'){
    // Feed the tape at the mouth once its free end has cleared the lip.
    const u=Math.min(.34,p),drift=.282*p*(.648-(.61-2.594*u))/(.038+2.594*p)
    return pinch([.61-2.594*u,2.356+drift,.921],.025,[1.06,.62,.87])
   }
   if(align)return press([.04,2.379+.065*(1-set),.916],[1.06,.62,.87])
   break
  case 8: {
   const spoil=s.fault?1-seat:wrong?ease(p):0
   if(k==='straight')return grip([.20,2.49+.135*(1-p),.546],.029)
   if(fix)return grip([.32+.931*seat+.61*spoil,2.49-.254*spoil,.561+.148*spoil],.03,[-.68,.8,1.25])
   if(align)return check([1.21+.54*set,1.821,.765])
   break
  }
  case 9:
   if(fix||probe){
    const angle=.134+(fix?.429*(1-seat):.429-.131*wave)
    const tip=roll(.378,1.908,.858,angle,-.037,.402,.056)
    return fix?pinch(tip,.055,[1.2*hand,1.42,.94]):check(tip)
   }
   break
  case 10:
   if(probe||fix){
    const f=fix?seat:0,a=probe?.122*wave*tau:0
    const tip=turn(.23,0,-.09,.553,...tilt(-.487-.275*f,2.155,0,a,0,.144,.583-.124*f))
    return fix?grip(tip,.051,[1.31*hand,1.6,.81]):check(tip)
   }
   break
  case 11:
   if(fix||k==='shaft'){
    const x=.625+(fix?.261*seat:.345*(1-cos(tau*p)))
    return fix?grip([x-.142,2.037,.849],.047):check([x-.246,1.79,.82])
   }
   if(k==='unwind'||align){
    const loop=s.fault?1-set:wrong?ease(p):.26*wave
    const lift=align?1-loop:p
    return pinch(tilt(-.778,1.79,.015,-.197,...turn(-.107,0,0,.584,-.807-.128*lift,1.01,.536+.276*lift)),.016)
   }
   break
  case 12: { // The carrier is scaled in the plane of the hub only.
   const hub=(x,y,z)=>turn(0,2.025,0,.883,x*.717,y*.717,z-.391)
   if(probe)return check(hub(...roll(0,0,1.28,.007*pi,.224,1.23-.085*p,.133)))
   if(fix){
    const tip=hub(...roll(0,0,1.28,.007*pi,.186+.18*(1-seat),1.125+.282*sin(.256*seat)+.131*(1-seat),.052))
    return pinch(tip,.018)
   }
   if(align)return grip(turn(0,2.025,0,.883,0,0,2.891+.135*(1-set)),.096)
   break
  }
  case 13: {
   const snag=s.fault?1-seat:wrong?p:0
   if(fix)return pinch([.936+.233*seat-.17*snag,1.88,.217],.02,[hand*.78,1,.74])
   if(probe)return check([.821+.115*p,1.983-.103*p,.323-.106*p])
   if(align)return grip([1.692+.203*set,1.975,.025+.243*set],.059)
   break
  }
  case 14:
   if(fix||probe){
    const a=pi*(fix?.344+.656*ease(seat,.26,.9):.344+.046*sin(tau*p))
    return check(tilt(1.922,1.81,1.434,a,0,1.037,0),[-.85,.38,1.11])
   }
   if(align)return check(roll(.022,3.056,1.458,.08-.41*set,-.351,0,.029),[1.05*hand,-.42,1.09])
   break
  case 15:
   if(fix||probe){
    const center=roll(-1.733,1.271,.61,.316,1.009,.032+(fix?.258:.183)*wave,0)
    return fix?pick('tweezers',add(center,[0,0,.114]),[0,.06,1],pi*(1-seat),.086):check(add(center,[0,0,.125]))
   }
   if(align)return press([-1.569-.141*(1-set),1.304,.734])
   break
  case 16:
   if(fix)return press(roll(-.168,5.008,.223,-(.638*(1-seat)+.192),.13,.151,.023))
   if(probe)return check([0,5.995+.103+.106*sin(tau*p),.445],[1.1*hand,-.45,1.09])
   break
  case 17:
   if(fix)return pinch(tilt(0,.967,1.792,-.311*seat-.242*wave,0,-.282-.13*seat,.057+.312*seat),.024,[1.14*hand,.08,1.14])
   if(align||probe){
    const a=align?(1-set)*pi/8+pi/4:pi/8+.38*wave
    return check(point(transform(0,1.287,1.08,.227,a),-.378,.093,.378))
   }
   break
  case 18:
   if(probe)return check(roll(-.219,3.891,1.152,-.44*wave,.264,0,.031))
   if(fix)return pinch([.277,4.155,1.172+.161*(1-seat)],.023)
   if(align){
    const a=1.311-2.622*(1-set)/30
    return check(roll(0,4.112,1.164,a,0,.799,.018))
   }
   break
  case 19: {
   const drop=Math.max(state.error?1-ease(p,0,.37):0,wrong?ease(p,0,.9):0)
   if(fix)return grip([.32,3.272+.886*ease(1-seat,.15,1)-.265*drop,.704],.036)
   if(align)return press([.32,3.433+.417*(1-set),0],[.46*hand,1,.35])
   break
  }
  case 20:
   if(fix){
    const bypass=(s.fault?1-ease(p):0)+(wrong?ease(p):0)
    return pinch([1.742-.216*(1-seat),.727,1.564+.197*bypass],.02,[-1.18,-.34,1.32])
   }
   if(align)return driver([1.328,2.818,1.379],-pi*.125*.63*(1-set))
   break
 }
}

// Build in the local tool frame. Positive Y runs from contact to handle.
// Narrow jaws start open, take up their play and release before lifting.
function jaws(R,pliers,gap,release){
 const {box,group,cyl}=R
 const spread=gap+.097*release
 // Flat tapered arms, gently rounded to catch the strip light.
 function arm(x,y,X,Y,width,depth,material){
  group((x+X)/2,(y+Y)/2,0,0,0,-Math.atan2(X-x,Y-y),()=>{
   box(0,0,0,width,.012+Math.hypot(X-x,Y-y),depth,material,.017)
  })
 }
 for(const d of [-1,1]){
  const end=d*(spread+.022)
  arm(end,0,end,.124,.039,.057,'steel')
  if(pliers)for(let j=0;j<3;j++)box(end-d*.019,.022+.031*j,0,.009,.013,.052,'iron',.004)
  if(pliers){
   arm(end,.11,d*.06,.41,.076,.092,'chrome')
   arm(d*.06,.37,0,.56,.122,.122,'steel')
   const bow=d*(.177+.136*release)
   arm(0,.51,-bow,.865,.121,.131,'iron')
   arm(-bow,.85,-bow*1.31,1.28,.176,.192,'darkwood')
   arm(-bow*1.31,1.266,-bow*1.21,1.943,.182,.192,'darkwood')
   R.ball(-bow*1.21,1.94,0,.091,.105,.096,'darkwood')
   box(-bow*1.236,1.782,0,.055,.055,.195,'brass',.026)
   arm(-bow,.832,-bow*1.06,.911,.187,.199,'brass')
  }else{
   const bend=d*(.122+release*.052)
   arm(end,.112,bend,.511,.05,.079,'chrome')
   arm(bend,.502,d*.121,.993,.071,.143,'steel')
   arm(d*.121,.978,d*.039,1.92,.078,.143,'steel')
   arm(d*.121,.697,d*.118,.941,.08,.154,'bronze')
   for(let i=0;i<4;i++)box(d*.122,.717+.067*i,0,.088,.019,.159,'brass',.007)
  }
 }
 if(pliers){
  cyl(0,.531,0,.161,.172,'steel','z')
  cyl(0,.531,0,.092,.201,'brass','z')
  R.screw(0,.531,.106,.055,'z',.61)
 }else box(0,1.941,0,.151,.144,.143,'steel',.036)
}
function handle(R,tool,load){
 const {box,cyl}=R
 if(tool==='driver'){
  box(0,.111,0,.157,.223,.028,'steel',.008)
  cyl(0,.266,0,.04,.141,'chrome','y',.071)
  cyl(0,.639,0,.07,.622,'chrome')
  cyl(0,.979,0,.126,.189,'brass')
  cyl(0,1.147,0,.144,.186,'darkwood','y',.196)
  cyl(0,1.727,0,.197,1.02,'darkwood')
  for(let j=0;j<8;j++)R.group(0,1.739,0,0,j*pi/4,0,()=>box(0,0,.193,.061,.907,.021,'wood',.01))
  cyl(0,2.248,0,.204,.077,'brass')
  R.ball(0,2.281,0,.191,.106,.191,'darkwood')
  return
 }
 if(tool==='cup'){
  const r=.222+.027*load,h=.112-.035*load
  cyl(0,h*.5,0,r,h,'rubber','y',.096)
  R.torus(0,.015,0,r,.017,'rubber')
  cyl(0,h+.038,0,.101,.089,'rubber')
 }else if(tool==='setter'){
  const h=.15-.033*load
  cyl(0,h*.5,0,.074+.009*load,h,'cream')
  cyl(0,h+.052,0,.085,.121,'brass','y',.059)
 }else{
  R.ball(0,.018,0,.026,.026,.026,'brass')
  cyl(0,.125,0,.026,.223,'brass','y',.041)
 }
 cyl(0,.44,0,.045,.589,'chrome','y',.072)
 cyl(0,.762,0,.102,.215,'brass')
 for(const h of [.692,.733,.831])cyl(0,h,0,.108,.018,'bronze')
 cyl(0,1.48,0,.131,1.281,tool==='probe'?'green':'darkwood')
 for(const y of [.929,1.008,2.024])cyl(0,y,0,.135,.016,'bronze')
 cyl(0,2.144,0,.132,.088,'brass')
 R.ball(0,2.194,0,.128,.071,.128,'bronze')
}

// A second tool only helps on parts that need restraint. It reaches its
// own bearing first, supports it while the other hand works, then lifts.
function support(s){
 if(s.key!=='fixed')return
 const {id,p,wrong}=s
 switch(id){
  case 2: // Hold the plate flat while the retaining leaf comes down.
   return [-.793,1.53+.041*(1-p),.591]
  case 3: // Immobilise the fork at the pivot while centring its free end.
   return [.708,1.784,1.569]
  case 5: // Guard the needle shank just below the moving latch.
   return [0,4.139,1.469]
  case 6: // Restrain the coiled part so the spring end can slide home.
   return [-2.17,1.782,1.193]
  case 7: return [.074,2.264,.978] // pawl pivot
  case 8: return [.068,2.49,.575] // wire upstream of the sliding jaw
  case 11: return [.886,1.79,.954] // crank pin at rest
  case 14: // Hold the lip as the flap falls, following the brass spring.
   return [1.89,2.891-.108*(wrong?1:1-p)-.074*sin(pi*p),1.514]
  case 17: return tilt(0,.967,1.792,-.311*(wrong?0:p)-.242*sin(pi*p),-.27,-.05,.046)
  case 19: return [-.017,3.027,.042] // spindle cross-pin
  case 20: return [.797,1.342,1.713] // left platen pin
 }
}

// Local scales shorten the handles without shifting the point or narrowing
// the aperture below the width of the part. Wrist motion pivots about the tip.
const scales={probe:.68,driver:.76,setter:.71,pliers:.69,tweezers:.72,cup:.74}
function operate(R,s,yaw,pose,brace=false){
 const {tool,tip,axis,spin=0,gap=0}=pose,p=s.p,hand=s.left?-1:1
 const sign=Math.sign(axis?.[0])||hand
 // Keep the spring fork and its eccentric pin visible between the blades.
 const size=brace?.51:s.id===3&&tool==='tweezers'?.56:scales[tool]
 const atPress=s.kind==='press'
 const grip=tool==='pliers'||tool==='tweezers'
 const probe=tool==='probe',seat=tool==='setter'
 // Separate the approach, seating and release. The probe stays on a
 // spring through its reversal. Nothing here depends on wall-clock time.
 const edge=atPress?p:Math.min(p,1-p)
 const raise=1-ease(edge,0,brace?.11:.18)
 const glide=1-ease(edge,0,brace?.095:.141)
 const close=ease(edge,brace?.065:.12,brace?.124:.23)
 const work=ease(p,.22,.68),finish=ease(p,.69,.85)
 const lever=sin(pi*ease(p,.23,.8))
 const settle=sin(pi*ease(p,.62,.84))
 const check=probe&&!atPress&&!brace?sin(pi*ease(p,.47,.67)):0
 const pressure=close*(1-(seat&&!brace?.32*settle:check))
 const free=1-close
 const angle=brace?.1*lever:grip?
   (s.key==='thread'||s.id===8||s.id===20?.35:.19)*lever-.17*finish:
   probe?.25*sin(tau*work):.19*work-.24*settle
 const base=unit(axis||[hand*1.37,.84,.94])
 const side=[sign*cos(yaw),.38,-sign*sin(yaw)]
 const straight=tool==='driver'||tool==='cup'||s.id===15&&grip
 const v=straight?base:unit(add(add(base,[0,1,0],angle+.17*free),side,.14*work-.16*finish))
 const front=[sin(yaw),.41,cos(yaw)]
 const x=tool==='driver'?[1,0,0]:unit(cross(v,front)),z=cross(x,v)
 // A small check lift moves the point clear between two probing contacts.
 const origin=add(add(tip,v,.61*raise+(seat&&!brace?.041*settle:.088*check)),side,9*glide**3)
 const twist=straight?0:sign*(grip?.20*free-.09*lever:seat?.27*work:0)
 const old=R.m
 R.m=[...x.map(n=>size*n),0,...v.map(n=>size*n),0,...z.map(n=>size*n),0,...origin,1]
 R.group(0,0,0,0,spin+twist,0,()=>{
  if(grip)jaws(R,tool==='pliers',gap/size,free)
  else handle(R,tool,pressure)
 })
 R.m=old
}

export function handTool(R,s,yaw){
 const pose=contact(s)
 if(!pose)return
 const brace=support(s)
 if(brace){
  const side=Math.sign(pose.axis?.[0])||(s.left?-1:1)
  const needle=[5,6,7,11,19].includes(s.id)
  // The clock's crystal, the dispenser door and the pigeon clock's
  // hinge constrain access regardless of the player's preferred hand.
  const axis=s.id===14?[.22,-1,1.26]:s.id===19?[-1.4,.19,.91]:
    s.id===20?[-1.37,.46,1.14]:s.id===8?[-.92,-.28,1.34]:
    s.id===17?[-.58,.75,1.41]:[-1.44*side,.55,.98]
  operate(R,s,yaw,{tool:needle?'probe':'setter',tip:brace,axis},true)
 }
 operate(R,s,yaw,pose)
}
