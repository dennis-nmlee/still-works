import {jobs} from './jobs.js?v=10'
import {drumAngle,contactAt,pinLanes} from './hands.js'
/**
 * STILL WORKS • original instrument for the bench
 * Web Audio API only. Motion is in units of a *mechanical stroke*, not time.
 * An operation is touch → move* → strike? → release. No timers or looping
 * samples drive mechanism events. Without movement, friction dies away.
 */
const bound=(x=0,lo=0,hi=1)=>Math.max(lo,Math.min(hi,Number(x)||0));
const defaults={mute:false,contact:.8,mechanism:.85,ambience:0,haptics:.4,profile:'balanced',smooth:false};
const strokeKinds=['press','turn','wind','test','snap','cut','pluck'];
const action=e=>strokeKinds.includes(e.kind);
const label=e=>String(e.part||'').toLowerCase();
// f₀, two modal ratios, amplitude decay (ms), noise fraction, surface cutoff,
// attack ramp (ms), fractional frequency bend. Each hit excites three modes.
const resonators={
  walnut: [254,2.14,4.59,38,.27,1800,1,-.10],
  creak: [513,1.29,2.14,23,.37,1400,8,-.24],
  iron: [442,2.63,4.81,30,.29,3300,.45,-.025],
  steel: [1455,1.92,3.21,24,.24,5300,.3,.01],
  pin: [2290,1.46,2.42,12,.41,6500,.22,-.03],
  spring: [766,1.63,3.09,44,.18,4800,1, .26],
  brass: [1123,2.69,4.2,45,.22,4500,.3,-.02],
  glass: [1694,2.68,4.12,73,.13,7100,.75, .015],
  felt: [181,1.92,3.15,30,.65,930,3,-.32],
  drum: [309,1.53,3.87,46,.27,2290,1.1,-.17],
  rubber: [632,2.08,2.57,15,.4,1730,2.5,-.48],
  paper: [812,1.64,3.69,30,.94,4530,6,-.19],
  fabric: [353,1.56,3.61,41,.96,1720,8,-.12],
  air: [487,2.03,3.69,63,.993,4660,10,.24],
  dust: [954,1.96,3.1,19,.96,5950,3,.14],
  celluloid: [583,2.01,4.17,21,.29,2680,.6,-.076],
  hard: [803,2.91,4.62,13,.32,3750,.45,-.06],
  drop: [620,2.08,2.59,27,.09,2300,3, .91],
  snag: [1150,1.21,3.21,21,.61,2810,2,-.53],
  // Dedicated resonators for moving bodies and the work they leave.
  needle: [2543,1.59,2.78,9,.58,6280,.65,-.024],
  leaf: [1638,2.44,3.94,11,.66,4680,.48,.15],
  iris: [800,1.98,3.53,22,.34,4460,.64,-.3],
  peel: [473,2.31,3.82,24,.93,3170,4,-.3],
  apple: [333,1.89,3.12,25,.71,2310,2,-.22],
  vinyl: [769,1.8,3.19,16,.4,3800,1.65,-.31],
  snip: [2012,1.88,3.6,15,.63,6850,.5,-.51],
  wire: [960,2.01,3.07,41,.27,4705,.45,.12],
  carry: [1236,1.67,4.03,14,.3,4900,.25,-.06],
  woodchip: [1088,1.79,3.58,18,.91,2390,1.2,-.32],
  bail: [667,2.56,4.43,42,.21,3160,.37,-.042],
  bearing: [731,2.08,3.26,22,.57,2050,1,.1],
  ratchet: [1364,2.36,3.12,12,.49,5030,.22,-.07],
  whir: [496,2.19,5.63,41,.63,4050,4,-.25],
  flap: [461,2.51,4.25,19,.5,3110,.48,-.09],
  ring: [1945,2.54,3.14,59,.24,4810,.5,-.032],
  crimp: [328,1.87,3.51,18,.68,2241,2,-.15],
  candy: [797,1.53,3.14,28,.24,2680,.6,-.05],
  zip: [1040,1.66,3.01,29,.67,4500,1.4,-.52],
  token: [1613,1.46,2.62,50,.21,5640,.38,-.018],
  flag: [597,2.4,3.72,31,.4,3800,.53,-.15],
  fibre: [1445,1.68,2.51,12,.93,4600,.43,-.07],
  pallet: [1934,1.37,2.95,10,.22,4830,.29,.015],
  type: [378,2.45,3.98,28,.41,2510,.8,-.23],
  // Compliant surfaces, small springs, split metal and thin shells.
  wick: [461,2.51,3.22,32,.86,1400,3.2,-.37],
  curl: [274,2.86,4.67,49,.89,2940,2,-.35],
  buckle: [389,1.28,3.27,19,.44,2950,.7,.32],
  comb: [1710,1.83,2.74,14,.62,5120,.24,-.084],
  cam: [652,1.75,3.75,21,.34,3380,.65,-.16],
  twine: [362,2.03,2.98,43,.32,1900,2.5,-.09],
  seam: [760,1.83,3.28,16,.92,3690,.68,-.38],
  hoop: [1103,2.77,4.23,47,.26,4520,.4,.013],
  jet: [2140,1.44,2.13,42,.99,6090,4,-.60],
  meniscus: [897,1.83,2.53,19,.14,3080,2,.73],
  shoe: [315,1.99,3.71,31,.55,1390,1.3,-.26],
  escapement: [1129,2.09,3.41,11,.42,3590,.19,-.066],
  hinge: [726,1.36,2.26,35,.49,2110,5,.26],
  detent: [1021,1.96,3.51,18,.32,3160,.61,-.18],
  button: [1220,2.15,3.58,12,.37,3390,.85,-.13],
  rind: [448,2.66,4.81,18,.95,3730,.44,.42],
  twill: [410,1.98,3.08,18,.95,1850,3.1,-.22],
  flint: [1690,1.43,2.62,12,.83,5400,.67,-.22],
  shutter: [1014,1.8,3.54,13,.45,4190,.25,-.079],
  ferrule: [852,1.48,3.61,38,.28,3040,.42,.04],
  pluck: [1042,2.01,5.64,237,.025,5500,.4,-.005]
};
const surface={
  // contact centre, Q, friction gain, sympathetic tone, tone share
  graphite:[2820,.67,.14,928,.006], laid:[3280,1.12,.127,1530,.006],
  silk:[2300,1.66,.106,1470,.003], cork:[715,1.4,.15,236,.008],
  ribbon:[2630,.83,.113,548,.005], helicoid:[2430,1.32,.105,573,.011],
  chip:[2650,.78,.115,432,.007], shear:[1600,1.62,.112,182,.024],
  guide:[1830,.9,.082,412,.009], nib:[3780,1.1,.106,1720,.004],
  bristle:[4450,1.9,.097,1788,.003], cotton:[1300,.72,.13,398,.002],
  thread:[2100,1.55,.084,810,.004], paper:[2920,.85,.098,810,.003],
  lacquer:[1300,1.55,.11,610,.005], damp:[902,.8,.132,375,.001],
  grip:[1170,2.3,.085,279,.011], slide:[2870,.68,.065,891,.007],
  fluid:[970,1.73,.138,625,.004], motor:[1010,1.2,.072,190,.016]
};
const profiles={
  // body, handle, moving texture, detent, divisions per turn, missed tooth
  1:['iron','creak','guide','pin',0,0],
  2:['iron','hard','thread','needle',32,0],
  3:['celluloid','rubber','lacquer','leaf',0,0],
  4:['celluloid','rubber','slide','hard',0,0],
  5:['drum','walnut','thread','pin',48,42],
  6:['iron','creak','fluid','ratchet',10,6],
  7:['celluloid','vinyl','grip','hard',0,0],
  8:['drum','iron','guide','wire',3,2],
  9:['hard','celluloid','guide','carry',9,0],
  10:['iron','walnut','bristle','woodchip',8,5],
  11:['bail','rubber','motor','bearing',12,0],
  12:['drum','bearing','guide','ratchet',18,9],
  13:['walnut','brass','motor','pin',8,5],
  14:['celluloid','hard','motor','pin',5,0],
  15:['iron','creak','guide','ring',2,1],
  16:['walnut','creak','slide','ratchet',11,6],
  17:['drum','token','grip','hard',6,0],
  18:['iron','creak','motor','pallet',7,0],
  19:['iron','brass','motor','ratchet',12,0],
  20:['drum','buckle','guide','pallet',6,0]
};
// Excitations of the case. A short bridge from the drive to the surrounding
// body makes e.g. an exposed pinion sound different with its cover replaced.
// [low body mode, air or panel mode, covered cutoff], in Hz. These and the
// gesture resonators are design values, not measurements of branded units.
const caseModes=[null,
 [289,1210,6580], [406,1770,5800], [341,960,4280], [678,1520,3860],
 [243,875,7100], [290,1580,6850], [513,1250,4180], [352,1980,5220],
 [268,890,3870], [426,1710,5490], [597,1380,4930], [249,1380,4630],
 [221,603,5060], [335,1540,3910], [277,1110,6670], [444,1970,6530],
 [271,890,4820], [408,1670,3820], [705,1640,4500], [234,704,3950]
];
// [cells per stroke, grain, secondary noise band Hz, gain, contact width]
const weave={
 guide:[15,.14,580,.36,.52], nib:[49,.24,1270,.42,.09],
 graphite:[67,.31,1750,.34,.22], laid:[36,.34,520,.37,.17],
 bristle:[30,.32,1520,.49,.38], cotton:[16,.17,452,.68,.94],
 thread:[28,.21,3700,.26,.31], paper:[19,.24,810,.47,.81],
 lacquer:[11,.13,3530,.20,.57], damp:[12,.19,2120,.36,.85],
 grip:[13,.19,2410,.23,.74], slide:[26,.21,730,.29,.22],
 fluid:[16,.20,2430,.31,.72], motor:[10,.08,270,.50,.68],
 silk:[31,.14,4210,.20,.08], cork:[14,.23,1530,.41,.88],
 ribbon:[38,.24,830,.30,.41], helicoid:[22,.23,468,.45,.26],
 chip:[57,.32,943,.47,.41], shear:[54,.37,2750,.31,.34]
};
const opKey=e=>{
  const op=jobs[e.id]?.steps[e.stage];
  return e.key??(op&&op.kind===e.kind?op.key:'');
};
// Probe impulse pairs. The first movement loads the part, the second is
// its response. The fourth entry is the alternative when a fit fails.
// The time between the two is in milliseconds at normal fingertip speed.
// Order follows the three inspection targets on each machine.
const sites=[null,
 [['Hundreds catch','cam','brass','shoe',73],['Tens catch','cam','pin','felt',59],['Units catch','cam','steel','shoe',51]],
 [['Fork','iron','hinge','snag',41],['Pinion','bearing','cam','hard',52],['Template','ferrule','detent','snag',37]],
 [['Iris','shutter','iris','snag',56],['Return lever','leaf','shutter','snag',46],['Release','button','spring','shoe',36]],
 [['Seal','rubber','air','jet',64],['Sac','wick','rubber','jet',83],['Tube','ferrule','meniscus','air',84]],
 [['Yarn','fabric','twine','snag',98],['Latch','cam','pin','felt',58],['Cam','iron','bearing','snag',46]],
 [['Fork','apple','iron','snag',57],['Feed screw','zip','detent','shoe',58],['Pivot','hinge','spring','snag',61]],
 [['Die wheel','hard','button','shoe',47],['Feed pawl','vinyl','ratchet','snag',66],['Cutter','buckle','snip','vinyl',58]],
 [['Reel','bearing','wire','shoe',88],['Wire guide','wire','pin','snag',68],['Former','cam','crimp','shoe',39]],
 [['Carry lever','carry','brass','shoe',67],['Register','hard','cam','snag',49],['Reset','cam','buckle','shoe',74]],
 [['Cutter','steel','woodchip','snag',32],['Crank','creak','iron','shoe',61],['Sleeve','ferrule','detent','snag',69]],
 [['Rotor','bearing','bail','shoe',74],['Slide','cam','ferrule','snag',72],['Line guide','twine','spring','shoe',37]],
 [['Left pawl','bearing','ratchet','shoe',67],['Right pawl','bearing','ratchet','shoe',67],['Bearing','hoop','bearing','snag',38]],
 [['Comb','comb','wire','snag',36],['Barrel','brass','ratchet','shoe',69],['Governor','whir','bearing','snag',42]],
 [['Hour flap','buckle','flap','snag',92],['Minute lip','hard','flap','snag',63],['Drive','bearing','escapement','shoe',46]],
 [['Guide','ring','pin','snag',97],['Lever','creak','cam','shoe',49],['Lower die','iron','crimp','snag',58]],
 [['Spiral','zip','ferrule','shoe',35],['Bit','steel','brass','shoe',41],['Pawl','cam','ratchet','snag',53]],
 [['Coin gate','token','brass','shoe',86],['Pocket','cam','candy','snag',92],['Chute','hard','drum','felt',107]],
 [['Flag pivot','hinge','flag','snag',55],['Pointer','pin','spring','shoe',44],['Timer','pallet','escapement','snag',144]],
 [['Mainspring','brass','ratchet','shoe',43],['Gears','cam','whir','snag',39],['Rotor coupling','bearing','ferrule','snag',68]],
 [['Escapement','pallet','escapement','shoe',149],['Paper path','paper','buckle','curl',75],['Pad','wick','type','felt',56]]
];
function material(e) {
  const s=label(e),k=e.key;
  if(e.kind==='write')return e.id===10?'graphite':k==='rough'||/laid|cotton|rough|tooth/.test(s)?'laid':'nib';
  if(e.kind==='cloth'&&[4,7,11,16,20].includes(e.id))return e.id===7?'cork':'damp';
  if(e.kind==='thread')return ({7:'ribbon',8:'helicoid',11:'silk',20:'paper'})[e.id]||'thread';
  if(e.id===4&&k==='dip')return 'fluid';
  if(e.id===4&&k==='draw')return 'cork';
  if(e.id===6&&k==='rock')return 'lacquer';
  if(e.id===7&&e.kind==='press')return 'ribbon';
  if(e.id===10&&e.kind==='turn')return 'chip';
  if(e.id===11&&k==='finish')return 'silk';
  if(e.id===16&&action(e))return 'helicoid';
  if(e.id===19&&e.kind==='test')return k==='probe'?'motor':'shear';
  if(e.id===20&&k==='ink')return 'ribbon';
  if(e.kind==='cloth' && /damp|wet|oxide|rust/.test(s)) return 'damp';
  if(e.id===3&&/focus|knob/.test(s))return 'grip';
  if(e.id===4&&e.kind==='press')return e.good?'guide':'fluid';
  if(e.id===5&&/cloth|swatch|band/.test(s))return 'cotton';
  if(e.id===6&&/wood|test piece/.test(s))return 'lacquer';
  if(e.kind==='fit' && /rubber|seal/.test(s)) return 'grip';
  return ({brush:'bristle',cloth:'cotton',paper:'paper',thread:'thread',oil:'fluid',lift:'lacquer',fit:'slide',dial:'grip',look:'cotton'})[e.kind]||profiles[e.id]?.[2]||'guide';
}
function rng(seed) {
  let z=seed|0;
  return ()=>{z=(Math.imul(z,1664525)+1013904223)|0;return (z>>>0)/4294967296};
}
// One shared sine table keeps new contacts cheap even on a cold phone.
const wave=Float32Array.from({length:16384},(_,i)=>Math.sin(i*Math.PI/8192));
// Reproducible physical variations. Location changes the modal balance;
// contact stiffness and damping change the actual envelope and spectrum.
export function impulse(ctx,name,take) {
  const [hz,r1,r2,ms,rough,cut,ramp,bend]=resonators[name], rate=ctx.sampleRate;
  const rand=rng(917*hz+take*18183+1);
  const decay=.001*ms*(.83+rand()*.32), n=Math.ceil(rate*decay*5);
  const buf=ctx.createBuffer(1,n,rate), out=buf.getChannelData(0);
  const pitch=hz*(name==='pluck'?1:.97+rand()*.061)*16384/rate;
  const m1=r1*(.987+rand()*.026),m2=r2*(.98+rand()*.04);
  const k1=.22+rand()*.46,k2=.10+rand()*.29, noise=rough*(.9+rand()*.12);
  const a=1-Math.exp(-2*Math.PI*cut*(.78+rand()*.37)/rate);
  const rise=1/(.001*rate*ramp*(.7+rand()*.75)), roll=1/(decay*rate);
  const ampStep=Math.exp(-roll), overtoneStep=Math.exp(-.97*roll), bendStep=Math.exp(-1.38*roll);
  let lp=0,dc=0,phi=0,envelope=1,overtone=1,sweep=1,z=take*17341+hz;
  for(let i=0;i<n;i++) {
    const env=Math.min(i*rise,1)*envelope;
    z=(Math.imul(z,1664525)+1013904223)|0;
    lp+=a*(z/2147483648-lp); dc+=.023*(lp-dc);
    phi+=pitch*(1+bend*(1-sweep));
    const modes=.64*wave[phi&16383]+(.59*k1*wave[(phi*m1)&16383]+.5*k2*wave[(phi*m2)&16383])*overtone;
    envelope*=ampStep;overtone*=overtoneStep;sweep*=bendStep;
    out[i]=env*((1-noise)*modes+noise*(lp-dc)*1.75)*Math.min(1,(n-i)/64);
  }
  return buf;
}
function normalize(e) {
  return {...e,key:opKey(e),p:bound(e.p),x:bound(e.x??.5),speed:bound(e.speed??.55),dir:e.dir===-1?-1:1,force:bound(e.force??.5),mode:e.mode||'all'};
}
function envelope(param,now,value,duration=.018) { param.setTargetAtTime(value,now,duration); }
function hold(param,t) {
  if(typeof param.cancelAndHoldAtTime==='function') param.cancelAndHoldAtTime(t);
  else {const v=param.value; param.cancelScheduledValues(t);param.setValueAtTime(v,t)}
}
export class BenchAudio {
  constructor({context=null,clock=null}={}) {
    this.opt={...defaults};this.context=context;this.clock=clock;
    this.active=new Set();this.cache=new Map();this.takes={};this.g=null;
    this.sleep=false;this.lastVib=-1;this.fail=false;
  }
  get time(){return this.clock?this.clock():this.context?.currentTime??0}
  setup(settings={}) {
    const prev=this.opt.mute;
    this.opt={...this.opt,...settings};
    if(!this.output) return this;
    if(!prev&&this.opt.mute) this._hush();
    const t=this.time,s=this.opt;
    const soft=s.profile==='soft',close=s.profile==='close';
    envelope(this.output.gain,t,s.mute||this.sleep?0:1);
    envelope(this.bus.contact.gain,t,bound(s.contact)*(close?1.18:1));
    envelope(this.bus.drive.gain,t,bound(s.mechanism)*(soft?.73:1));
    envelope(this.bus.result.gain,t,bound(s.mechanism)*(soft?.65:1));
    envelope(this.tone.frequency,t,s.smooth?3100:soft?4700:close?12800:9700);
    envelope(this.air.gain,t,bound(s.ambience)*.027);
    return this;
  }
  unlock(){
    if(this.fail||this.opt.mute&&!this.output)return false;
    this.sleep=false;
    try{
      if(!this.output) this._init();
      if(!this.output)return false;
      if(['suspended','interrupted'].includes(this.context.state))this.context.resume().catch(()=>{});
      envelope(this.output.gain,this.time,this.opt.mute?0:1,.006);
      return true;
    }catch(err){ this.fail=true;console.warn('Bench sound unavailable',err);return false; }
  }
  _init(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!this.context&&!Audio) return;
    const c=this.context||new Audio({latencyHint:'interactive'}); this.context=c;
    this.tone=c.createBiquadFilter();this.tone.type='lowpass';this.tone.Q.value=-2;
    this.tone.frequency.value=8900;
    const filter=c.createBiquadFilter();filter.type='highpass';filter.frequency.value=75;filter.Q.value=-2;
    const comp=this.soundtrack=c.createDynamicsCompressor();
    comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=5.6;comp.attack.value=.003;comp.release.value=.16;
    const limiter=c.createWaveShaper();
    limiter.curve=Float32Array.from({length:2049},(_,i)=>.925*Math.tanh(1.48*(i-1024)/1024));
    const output=c.createGain();output.gain.value=0;
    this.tone.connect(filter).connect(comp).connect(limiter).connect(output).connect(c.destination);
    this.output=output;
    this.bus={};
    for (const name of ['contact','drive','result']) {
      const g=c.createGain();g.connect(this.tone);this.bus[name]=g;
    }
    const low=c.createBiquadFilter(),panel=c.createBiquadFilter(),lid=c.createBiquadFilter();
    low.type=panel.type='peaking';low.Q.value=2;panel.Q.value=3.2;
    lid.type='lowpass';lid.Q.value=-2;
    this.bus.drive.disconnect();
    this.bus.drive.connect(low).connect(panel).connect(lid).connect(this.tone);
    this.bridge={low,panel,lid};
    // Early reflection from the bench. One tap only, no feedback network.
    const delay=c.createDelay(.05),wall=c.createBiquadFilter(),returnGain=c.createGain();
    delay.delayTime.value=.014;wall.frequency.value=2500;returnGain.gain.value=.08;
    filter.connect(delay).connect(wall).connect(returnGain).connect(comp);
    // Reusable continuous noise, de-clicked and tapered at the wrap point.
    this.noise=c.createBuffer(1,Math.floor(c.sampleRate*4.539),c.sampleRate);
    const v=this.noise.getChannelData(0);const r=rng(443395);
    for(let i=0;i<v.length;i++)v[i]=(r()-.5)*2*Math.min(1,i/120,(v.length-i-1)/120);
    const wind=c.createBufferSource(),room=c.createBiquadFilter();
    this.air=c.createGain();this.air.gain.value=0;
    room.type='lowpass';room.frequency.value=647;room.Q.value=-3;
    wind.buffer=this.noise;wind.loop=true;wind.connect(room).connect(this.air).connect(this.tone);wind.start();
    this.setup();
  }
  /** Optional local recording tap. No microphone or external data is used. */
  captureStream(){
    if(!this.unlock()||!this.context.createMediaStreamDestination) return null;
    if(!this.capture){this.capture=this.context.createMediaStreamDestination();this.output.connect(this.capture)}
    return this.capture.stream;
  }
  _listen(e,bus) {return this.output&&!this.sleep&&!this.opt.mute&&(e.mode==='all'||!e.mode||e.mode===bus)}
  _pan(e) {return (e.x-.5)*.58}
  _stereo(e,source,target) {
    if(!this.context.createStereoPanner){source.connect(target);return null}
    const pan=this.context.createStereoPanner();pan.pan.value=this._pan(e);
    source.connect(pan).connect(target);return pan;
  }
  _track(src) {
    this.active.add(src);
    src.onended=()=>{this.active.delete(src);src.disconnect()};
    return src;
  }
  _hit(e,bus,name,vol,delay=0,rate=1){
    if(!this._listen(e,bus)) return;
    const idx=this.takes[name]=((this.takes[name]??-5)+5)%13;
    const key=name+'-'+idx,c=this.context;
    if(!this.cache.has(key))this.cache.set(key,impulse(c,name,idx));
    const source=this._track(c.createBufferSource()),g=c.createGain();
    source.buffer=this.cache.get(key);
    const soft=this.opt.smooth&&(resonators[name][5]>=4200||['snag','peel','seam','curl','rind'].includes(name));
    source.playbackRate.value=rate*(name==='pluck'?1:.967+.049*e.force+.025*e.speed);
    g.gain.value=vol*(soft?.64:1)*(.74+.43*e.force+.10*e.speed)*(bus==='drive'&&!e.open?.83:1);
    source.connect(g);
    this._stereo(e,g,this.bus[bus]);
    source.start(this.time+delay);
  }
  _vib(ms,delay=0) {
    const amount=bound(this.opt.haptics),t=this.time;
    if(this.sleep||!amount||t-this.lastVib<.057||!globalThis.navigator?.vibrate)return;
    this.lastVib=t;
    const m=x=>Math.max(1,Math.round(x*amount));
    try{navigator.vibrate(delay?[m(ms),delay,m(ms*.52)]:m(ms))}catch{}
  }
  _case(e){
    if(!this.bridge||this.sleep||this.opt.mute)return;
    const {low,panel,lid}=this.bridge,[base,air,cut]=caseModes[e.id]||caseModes[1],t=this.time;
    low.frequency.setValueAtTime(base,t);
    panel.frequency.setValueAtTime(air,t);
    low.gain.setValueAtTime(e.open?.7:e.id===13?4.6:3.7,t);
    panel.gain.setValueAtTime(e.open?.6:1.9,t);
    lid.frequency.setValueAtTime(Math.min(this.context.sampleRate*.475,e.open?13400:cut),t);
  }
  probe(id,site,faulty,amount=1,pan=0,index){
    const items=sites[id],a=bound(amount);
    if(!items||!a||this.sleep)return;
    const idx=index??items.findIndex(([name])=>name.toLowerCase()===String(site).toLowerCase());
    const [,first,normal,fault,ms]=items[idx]||items[0];
    const event=normalize({id,part:site,open:true,good:!faulty,x:.5+bound(pan,-1,1)*.5,
      force:a,speed:a*.73});
    this._vib(faulty?7:12);
    if(this.opt.mute||!this.output&&!this.unlock())return;
    this._case(event);
    const delay=.001*ms*(1.31-.34*a),strength=Math.sqrt(a);
    const hit=(bus,what,level,at=0,speed=1)=>this._hit(event,bus,what,level*strength,at,speed);
    hit('contact',first,.117);
    hit('drive',profiles[id][0],.065,.007,.84);
    // Compensate for different decay times so an air leak and a short
    // mechanical stop can both be heard at the same volume setting.
    const limit=faulty?(id===4&&idx===1?.060:fault==='air'?.082:fault==='felt'?.154:.133):
      normal==='spring'||normal==='brass'?.098:.133;
    hit('drive',faulty?fault:normal,limit,delay,id===14&&idx===0?.77:1);
    const loose=faulty&&fault==='snag';
    if(loose)hit('contact','flint',.049,delay+.026,.71);
    if(id===4&&idx===0&&faulty)hit('drive','air',.108,.029,1.28);
    if(id===8&&idx===0)hit('drive','bearing',.058,delay+.043,.81);
    if(id===13&&idx===2&&!faulty)hit('drive','whir',.069,.072,1.17);
    if(id===15&&idx===0&&!faulty)hit('drive','ring',.051,.129,1.18);
    if(id===17&&idx===2&&!faulty)hit('drive','buckle',.067,.157,1.28);
  }
  _drag(e){
    const c=this.context,t=this.time,mat=material(e),[freq,q,gain,note,balance]=surface[mat];
    const [cells,depth,undertone,volume,width]=weave[mat];
    const texture=c.createBiquadFilter(),under=c.createGain();
    texture.type='bandpass';texture.frequency.value=undertone;texture.Q.value=.8;
    under.gain.value=volume;
    const noise=this._track(c.createBufferSource()),filter=c.createBiquadFilter(),mix=c.createGain();
    noise.buffer=this.noise;noise.loop=true;
    const harmonic=this._track(c.createOscillator()),body=c.createGain();
    filter.type='bandpass';filter.Q.value=q;filter.frequency.value=freq;
    harmonic.frequency.value=note;body.gain.value=balance/gain;
    noise.connect(filter).connect(mix);harmonic.connect(body).connect(mix);
    noise.connect(texture).connect(under).connect(mix);
    mix.gain.value=0;
    const pan=this._stereo(e,mix,this.bus.contact);
    noise.start(t,(t*.776+e.id*.12)%this.noise.duration);harmonic.start(t);
    return {noise,filter,mix,harmonic,body,freq,gain,note,balance,pan,
      mat,cells,depth,texture,undertone,width};
  }
  _silence(t) {
    const d=this.g?.drag;if(!d)return;
    hold(d.mix.gain,t); envelope(d.mix.gain,t,0,.007);
    d.noise.stop(t+.06);d.harmonic.stop(t+.06);this.g.drag=null;
  }
  touch(event) {
    const e=normalize(event),[shell,grip]=profiles[e.id]||profiles[1];
    if(this.g) this._silence(this.time);
    this._case(e);
    this.g={e,p:e.p,t:this.time,stroke:false,travel:0};
    const hand={brush:'dust',cloth:'fabric',oil:'rubber',paper:'paper',thread:'fabric',write:'paper',fit:'felt',dial:'hard',look:'fabric',lift:'felt'};
    const touched=e.key==='wind'&&e.id===18?'creak':
      e.kind==='thread'&&e.id===8?'wire':e.kind==='thread'&&e.id===20?'paper':
      e.kind==='write'&&e.id===10?'woodchip':
      e.kind==='turn'&&e.id===17?'hard':
      hand[e.kind]||grip;
    this._hit(e,'contact',touched,.103);
    if(e.id===3&&e.kind==='lift')this._hit(e,'drive','leaf',.069,.023,.9);
    if(e.id===7&&e.kind==='thread')this._hit(e,'contact','vinyl',.058,.015,1.25);
    if(e.id===10&&e.kind==='fit')this._hit(e,'contact','walnut',.073,.015,1.22);
    if(e.id===11&&e.kind==='snap')this._hit(e,'drive','spring',.058,.012,1.45);
    if(e.id===15&&e.kind==='slide')this._hit(e,'drive','ring',.046,.009,1.35);
    if(action(e)) this._hit(e,'drive',shell,.036,.011,.92);
  }
  // Secondary contacts use positions on the moving part. Crossing several
  // marks in a single frame interpolates their actual order. A pause does
  // not advance a timer. A return stroke can have a different set of marks.
  _path(e,g,t){
    const {kind,key,id,p}=e,from=g.p,forward=p>from;
    const span=Math.min(.041,Math.max(0,t-g.t)),loaded=e.fixed??e.good;
    const at=(place,name,level,bus='drive',rate=1,lag=0)=>{
      if(forward?from>=place||p<place:from<=place||p>place)return;
      const delay=(place-from)/(p-from)*span+lag;
      this._hit(e,bus,name,level,delay,rate);
    };
    if(kind==='cloth'){
      const mat=e.id===7?'rubber':e.id===4?'wick':'twill';
      for(let i=0;i<6;i++)at(.065+i*.162,mat,(forward?.049:.032)*(i%2?.9:1.12),'contact',.81+.06*i);
      if(forward&&!e.clean)at(.27,'curl',.028,'contact',1.42);
      return;
    }
    if(kind==='paper'||kind==='thread'){
      const line=kind==='thread',wire=line&&id===8;
      const mat=!line||id===20?'paper':wire?'wire':id===7?'vinyl':id===11?'twine':'seam';
      if(key==='ladder')at(.77,'twine',.049,'contact');
      const count=wire?2:line?5:3;
      for(let i=0;i<count;i++)at((i+.55)/count,mat,wire?.06:.05,'contact',(forward?1:.81)+.12*(i%2));
      return;
    }
    if(kind==='write'){
      const graphite=id===10,dry=key==='dry',n=key==='rough'?21:graphite?32:14;
      for(let i=0;i<n;i++){
        const skip=dry&&i>3;
        at((i+.47)/n,skip?'flint':graphite?'woodchip':key==='rough'?'seam':'paper',
          skip?.041:graphite?.035:.027,'contact',.85+(i%4)*.115);
      }
      if(id===4&&!dry)at(.10,'wick',.049,'contact',1.22);
      return;
    }
    if(!key)return;
    switch(id){
      case 1:
        if(kind==='press'){
          if(forward)at(.19,'wick',.078,'contact',1.18);
          else if(e.latched)at(.12,'rubber',.057,'contact',.86);
        }
        break;
      case 2:
        if(key==='sew'||key==='sample'){
          at(.37,loaded?'cam':'snag',.08);
          at(.86,'cam',.074);
        }
        break;
      case 3:
        if(key==='hood'){at(.21,'hinge',.072);at(.63,'buckle',.083);at(.86,'leaf',.072)}
        if(key==='probe')at(.67,'snag',.064);
        if(key==='slow'){at(.27,'shutter',.081);at(.47,'leaf',.074);at(.68,'leaf',.069)}
        break;
      case 4:
        if(key==='dip')at(.76,'meniscus',.044,'contact',.89);
        if(key==='draw'){at(.32,'rubber',.054,'contact');at(.82,'air',.066,'contact',1.21)}
        if(key==='probe'&&forward)at(.29,'jet',.049);
        break;
      case 5:
        if(key==='row'||key==='finish')for(const pos of [.12,.34,.67,.89])at(pos,'twill',.059,'contact',.81);
        break;
      case 6:
        if(key==='rock')at(.53,'walnut',.079,'contact',1.4);
        else if(kind==='turn')for(let j=0;j<8;j++){
          if(!loaded&&j===4)continue;
          at((j+.35)/8,'rind',.068,'result');
          at((j+.69)/8,'curl',.047,'result',.91+j*.029);
        }
        break;
      case 7:
        if(['emboss','first','check'].includes(key)&&forward&&!e.latched){
          const text=key==='emboss'?String(e.value||'TOOLS').slice(0,9):'KK',count=text.length;
          for(let i=0;i<count;i++){
            at((i+.50)/count,'vinyl',.136,'result');
            at((i+.53)/count,'hard',.099,'drive',.84);
            at((i+.70)/count,loaded?'ratchet':'snag',.088);
            if(i+1<count&&text[i]!==text[i+1])at((i+.92)/count,'button',.066);
          }
        }
        if(key==='space'&&e.latched&&!forward)at(.55,loaded?'ratchet':'snag',.078);
        if(kind==='cut'&&forward)at(.49,'snip',.154,'result');
        break;
      case 8:
        if(['form','fasten'].includes(key)&&!forward&&e.latched){
          at(.78,'wire',.084);at(.53,'bearing',.063);at(.23,loaded?'detent':'snag',.085);
        }
        break;
      case 9:
        if(!forward||e.latched||kind!=='press')break;
        for(const a of key==='small'?[.12,.90]:[.07,.2,.33,.90]){
          at(a,'button',.112,'contact');at(a,'cam',.068,'drive',.87,.011);
        }
        at(.46,'bearing',.073);at(.54,'cam',.084);at(.69,'detent',.085);
        break;
      case 10:
        if(kind==='turn')for(let i=0;i<6;i++){
          at((i+.45)/6,'woodchip',.088,'result');
          at((i+.72)/6,'flint',.036,'result',.81);
          at((i+.92)/6,loaded?'detent':'snag',.072);
        }
        break;
      case 11:
        if(kind==='turn'){
          at(.24,loaded?'ferrule':'snag',.069);at(.74,loaded?'ferrule':'snag',.059,'drive',.88);
        }
        break;
      case 12:
        if(key==='probe'&&forward){at(.31,'ratchet',.088);at(.66,'shoe',.09)}
        if(['low','middle','finish','drive'].includes(key))at(.08,'iron',.079);
        break;
      case 13:
        if(kind==='pluck'&&!e.aligned)at(.41,'snag',.042,'drive',1.28);
        break;
      case 14:
        if(key==='probe')at(.65,'buckle',.076);
        break;
      case 15:
        if(key==='feed'){at(.33,'ring',.073);at(.8,'ferrule',.062)}
        if(key==='tilt')for(const a of [.25,.30,.39,.62,.69,.83])at(a,'ring',.036,'drive',.92+a*.4);
        break;
      case 16:
        if(kind==='press'&&forward&&['drive','finish','back'].includes(key)){
          for(const a of [.20,.39,.55,.68,.82,.92])at(a,'creak',.043,'contact',key==='back'?1.14:.79);
        }
        break;
      case 17:
        if(key==='small'){at(.16,'token',.104);at(.75,'iron',.069)}
        else if(key==='token'||key==='load'){at(.17,'token',.105);at(.67,'buckle',.069)}
        else if(key==='empty')at(.61,'shoe',.094);
        break;
      case 18:
        if(key==='coin'||key==='load'){at(.21,'token',.086);at(.48,'iron',.076);at(.79,'token',.064,'drive',.81)}
        break;
      case 19:
        if(key==='run'){at(.38,'snag',.069);at(.62,'detent',.066)}
        if(key==='verify'){at(.47,'bearing',.068);at(.965,'bearing',.068)}
        break;
      case 20:
        if(key==='ring1'||key==='ring2'){at(.18,'ring',.096);at(.63,'hoop',.074);at(.81,'iron',.046)}
        if(key==='chamber')at(.69,'cam',.078);
        if(kind==='press'&&forward)at(.69,'buckle',.075);
        break;
    }
  }
  move(event) {
    const e=normalize(event),t=this.time;
    if(!this.g)this.touch({...e,p:0});
    const g=this.g,delta=e.p-g.p,dist=Math.abs(delta);
    if(dist<.0001)return;
    const speed=bound(e.speed,.04),load=e.kind==='press'?e.p:.43;
    if(this._listen(e,'contact')){
      const d=g.drag||=this._drag(e);
      const rough=!e.clean&&!e.good,drag=rough?1.125:1;
      const friction=e.kind==='brush'||e.kind==='write'||e.kind==='cloth';
      // A narrow nib traces finer grains than a broad cotton pad. The same
      // fibres reappear under the tool when it reverses. The return pass
      // has less purchase and produces a softer noise band.
      const phase=e.p*d.cells*Math.PI*2+e.id*.754;
      const ridges=.52*Math.sin(phase)+.31*Math.sin(phase*.463+.57)+.17*Math.sin(phase*1.71);
      const scale=d.depth*(rough?1.19:.82);
      const reverse=delta<0?(friction?.71:.86):1;
      const stops=e.id===19&&d.mat==='shear'&&!e.good&&e.p>.38&&e.p<.62?.19:1;
      const width=d.width*(.65+e.force*.57);
      const dryNib=e.id===4&&e.key==='dry'&&e.p>.28?1.22:1;
      const pressure=(.37+Math.sqrt(speed)*.9)*(.73+e.force*.47)*(.8+load*.32)*drag;
      const level=.91*d.gain*pressure*(friction&&this.opt.smooth?.55:1)
        *(1+scale*ridges)*reverse*stops*dryNib;
      hold(d.mix.gain,t);envelope(d.mix.gain,t,level,.009);
      // Never rely on a pointer-up event to stop continuous motion sound.
      envelope(d.mix.gain,t+.031,0,.017);
      const grain=(1+.074*Math.sin(e.p*47)+.044*Math.sin(e.p*81)+scale*.24*ridges)*dryNib;
      const rel=(.68+.58*speed+.16*load)*(delta<0?.89:1);
      envelope(d.texture.frequency,t,d.undertone*rel*grain,.016);
      envelope(d.filter.Q,t,surface[d.mat][1]*(1.15-.42*width),.018);
      envelope(d.noise.playbackRate,t,rel*(1.06-.17*width),.019);
      envelope(d.filter.frequency,t,d.freq*(.65+speed*.44+load*.29)*grain*drag,.012);
      envelope(d.harmonic.frequency,t,d.note*(.6+speed*.49+load*.32)*(delta<0?.83:1)*grain,.013);
      if(d.pan)envelope(d.pan.pan,t,this._pan(e),.016);
    }
    this._path(e,g,t);
    const [,,,tooth,count,missing]=profiles[e.id]||profiles[1];
    let divisions=0;
    if(e.kind==='dial')divisions=e.id===1&&e.stage===7?2:9;
    else if(['turn','wind','test','press','pluck'].includes(e.kind))divisions=count;
    else if(e.kind==='brush')divisions=7;
    if(e.id===3&&e.kind==='turn')divisions=5;
    if(e.id===4&&e.kind==='turn')divisions=3;
    if(e.id===7&&e.key==='wheel')divisions=10;
    if(e.id===8&&e.kind==='thread')divisions=4;
    if(e.id===15&&e.kind==='slide')divisions=5;
    if(e.id===11&&e.kind==='snap')divisions=0;
    if(e.id===19&&e.kind==='test')divisions=25;
    if(e.id===5&&e.kind==='turn'&&e.stage===7)divisions=1;
    if(e.id===3&&e.kind==='dial')divisions=0; // continuous focus
    if(e.id===8&&e.kind==='press'||e.id===9&&e.kind==='press')divisions=0;
    if(e.id===10&&e.kind==='turn'&&e.key)divisions=0;
    if(e.id===12){
      if(e.kind==='press')divisions=0;
      if(['drive','low','middle','finish'].includes(e.key))divisions=({low:9,middle:12,finish:16})[e.key]||12;
    }
    if(e.id===15&&e.kind==='slide'&&e.key)divisions=0;
    if(e.id===16&&e.kind==='dial')divisions=2;
    if(e.id===19&&e.key==='verify')divisions=0;
    if(e.id===20&&e.kind==='press')divisions=0;
    if(e.id===20&&e.kind==='turn'&&e.key!=='listen')divisions=3;
    if(e.id===13&&e.kind==='pluck'){
      const at=p=>drumAngle(p,e.fixed??e.good,e.aligned??e.good);
      const a=at(g.p),b=at(e.p);
      for(let j=0;j<pinLanes.length;j++){
        const i=b>=a?j:pinLanes.length-1-j,stop=contactAt(i);
        if((a<stop)===(b<stop))continue;
        const offset=bound((stop-a)/(b-a))*Math.min(.048,t-g.t);
        const point={...e,x:.24+pinLanes[i]*.031};
        const ratio=.669*Math.pow(1.043,pinLanes[i]);
        this._hit(point,'result','pluck',e.open?.078:.096,offset,ratio);
        if(!e.open)this._hit(point,'drive','walnut',.05,offset+.009,1.22);
      }
    }
    // At bottom dead centre the needle is halfway through its cycle.
    const centre=e.id===2&&e.kind==='turn'?.5:0;
    const prev=Math.floor(g.p*divisions+centre),now=Math.floor(e.p*divisions+centre),n=Math.abs(now-prev);
    for(let i=0;i<n;i++){
      const k=delta<0?prev-i:prev+i+1;
      const phase=bound((k-centre-g.p*divisions)/(delta*divisions));
      const offset=phase*Math.min(.038,t-g.t);
      if(e.kind==='brush'){
        this._hit(e,'contact','dust',.051,offset,1.15-.21*speed);
        if(k===3||k===6)this._hit(e,'contact',e.clean?'twill':'snag',.024,offset,.92);
        if(k%2===0){
          const surface=['','pin','seam','leaf','wick','twine','rind','vinyl','wire','carry','woodchip',
            'bail','hoop','comb','flap','ring','zip','buckle','pallet','fibre','paper'][e.id];
          this._hit(e,'contact',surface||'dust',.029,offset+.005,delta<0?.85:1.1);
        }
      }else if(e.kind==='dial'){
        this._hit(e,'drive','hard',.071,offset,delta<0?.84:1.13);
      }else if(!e.good&&k===missing&&e.id!==13&&!(e.id===6&&e.key==='rock')){
        this._hit(e,'drive','snag',.047,offset,.82);
      }else{
        this._tooth(e,k,tooth,offset,delta);
      }
    }
    if(n&&e.kind!=='brush'&&(e.kind==='dial'||count<=10))this._vib(6);
    if(e.id===4&&!e.good&&e.kind==='press'&&g.p<.53&&e.p>=.53)this._hit(e,'drive','air',.074,0,1.32);
    if(e.id===7&&e.kind==='press'&&!e.key&&g.p<.41&&e.p>=.41)this._hit(e,'drive','vinyl',.074,0,1.22);
    if(e.id===1&&e.staged&&e.wheels!==0){
      const thresholds=e.wheels===3?[.345,.527,.715]:e.wheels===2?[.395,.611]:[.50];
      const u=e.kind==='turn'?Math.max(0,(e.p-.32)/.68):e.latched?1-e.p:0;
      let deltaTime=0;
      g.rolls??=0;
      while(g.rolls<thresholds.length&&u+.007>=thresholds[g.rolls]){
        const k=g.rolls++;
        this._hit({...e,x:bound(.63-.092*k)},'drive',['steel','pin','brass'][k],.105-k*.006,deltaTime,1+k*.135);
        this._vib(7);deltaTime+=.037;
      }
    }
    if(e.id===1&&action(e)&&g.p<.43&&e.p>=.43)this._hit(e,'drive','spring',.036,0,1.36);
    g.p=e.p;g.t=t;g.e=e;g.travel+=dist;
  }
  _tooth(e,k,tooth,offset,delta){
    const spread=e.id===5?.24*Math.sin(k*.285):0;
    const h=(name,v,dt=0,pitch=1,bus='drive')=>this._hit({...e,x:bound(e.x+spread)},bus,name,v,offset+dt,pitch);
    const ratio=(delta<0?.84:1)*(k%2?.97:1.07);
    switch(e.id){
      case 2:
        h('needle',.064,0,ratio);
        if(['sew','sample'].includes(e.key)||!e.key)h('seam',.057,.004,1.05,'result');
        if(!e.fixed&&k===13)h('snag',.052,.007,.89);
        if(k%2===0)h('iron',.043,.012,1.18);return;
      case 3: h('rubber',.043,0,ratio*.9);return;
      case 4: h('celluloid',.044,0,ratio*1.45);return;
      case 6:
        if(e.key!=='rock'&&!/wood|test piece/.test(label(e)))h('peel',.071,.004,ratio,'result');break;
      case 8: h('bearing',.044,0,ratio*.89);return;
      case 9: h('detent',.059,0,ratio*.86);return;
      case 10:
        if(k%2===0)h('pin',.044,.005,ratio*.7);break;
      case 11:
        if(k===5||k===11)h(e.good?'air':'snag',.034,.006,1.53,'result');break;
      case 12:
        if(['low','middle','finish','drive'].includes(e.key)){
          h('bearing',.057,0,ratio);return;
        }break;
      case 13:
        if(e.kind==='wind'){h('ratchet',.06,0,ratio*1.44);return}
        h('whir',.038,0,1.51);
        return;
      case 15:
        if(e.key==='press')h('shoe',.052,0,ratio);
        else h('ring',.044,0,ratio*1.16);
        return;
      case 16:
        if(e.kind==='press'&&delta>0){
          if(k%2)h('zip',.069,0,ratio*1.13);
          return;
        }
        if(k%3===1)h('zip',.063,0,ratio*1.23);break;
      case 17:
        if(k===3||k===4)h('candy',.062,.008,ratio*1.28);break;
      case 18:
        if(e.kind==='wind'){h('ratchet',.056,0,ratio*1.25);return}break;
      case 19:
        if(e.kind!=='wind'){
          // Coupling loses purchase while the gear train stays in motion.
          h('bearing',.049,0,.77);
          if(e.key==='probe'||!e.good&&(k%5===0||k>=10&&k<=15))return;
          h(e.key==='run'?'whir':'fibre',.066,0,ratio,'result');return;
        }break;
    }
    if(e.id===20&&e.key==='ink'){h('paper',.058,0,ratio,'contact');return}
    if(e.id===20&&e.key==='chamber'){h('detent',.071,0,ratio);return}
    h(tooth,.065,0,ratio);
  }
  strike(event) {
    const e=normalize(event),[shell]=profiles[e.id]||profiles[1];
    if(this.g) {if(this.g.stroke)return;this.g.stroke=true}
    const h=(name,v,t=0,r=1,b='result')=>this._hit(e,b,name,v,t,r);
    if(!action(e)){
      if(e.key==='fixed'||e.key==='aligned'){
        h(e.good?'detent':'shoe',.081,.019,.89,'drive');
        if(!e.good)h('snag',.068,.045,.81,'contact');
      }
      if(e.kind==='fit'){
        h(/seal|rubber|sac/.test(label(e))?'rubber':'steel',.119,0,1,'contact');
        h(shell,.077,.011,.91,'drive');if(e.good)h('spring',.053,.031,1.2,'drive');
        this._vib(e.good?17:9,e.good?19:0);
      }else if(e.kind==='oil'){h('drop',.05,0,.97,'contact')}
      else if(e.kind==='lift'||e.kind==='slide'){h('felt',.121,0,1,'contact');h(shell,.061,.023,.87,'drive')}
      else if(e.kind==='thread'){
        h(({7:'vinyl',8:'wire',20:'paper'})[e.id]||'fabric',.105,0,1,'contact');
        h(({2:'button',5:'twine',7:'hard',11:'bail',15:'ring',20:'buckle'})[e.id]||'pin',.063,.017,1.08,'drive');
      }
      else if(e.kind==='write'){h(e.good?'paper':'snag',.051,0,1.12,'contact')}
      else if(e.kind==='dial'){
        h(({3:'rubber',4:'glass',7:'button',9:'cam',14:'flap',16:'detent',17:'buckle',18:'pallet',20:'cam'})[e.id]||'brass',.12,0,1.11,'drive');
        this._vib(13);
      }
      else if(e.kind==='paper'){h('paper',.094,0,.83,'contact')}
      else if(e.kind==='brush'||e.kind==='cloth'){h(e.kind==='brush'?'dust':'fabric',.046,0,.98,'contact')}
      return;
    }
    if(e.id===1&&e.kind==='turn'){
      h('iron',.077,.008,.92,'drive');
      if(!e.staged)this._advance(e,e.good?3:2,.024);this._vib(8);return;
    }
    if(e.id===4&&e.kind==='turn'){
      h('steel',.041,0,1.26,'drive');h('rubber',.076,.01,.81,'contact');return;
    }
    // Only the operation which actually makes something gets its output.
    // A bare spindle, unloaded drive or winding key has a different stop.
    const key=e.key;
    if(e.id===2){
      if(key==='slit'){h('snip',.112);h('seam',.093,.043,.76);return}
      if(key){h(e.fixed?'cam':'snag',.08,.004,1.05,'drive');h('iron',.069,.013,.89,'drive');return}
    }
    if(e.id===5&&key==='verify'){h('pin',.071,0,1.11,'drive');return}
    if(e.id===6&&key==='rock'){h('walnut',.117,0,1.11);h('hinge',.072,.025,.94,'drive');return}
    if(e.id===7&&key){
      if(e.kind==='cut'){h('vinyl',.102);h(e.good?'buckle':'shoe',.062,.015,.83,'drive')}
      else if(key==='testfeed'||key==='space')h('snag',.079,.014,.89,'drive');
      else h('celluloid',.077,.014,.92,'drive');
      this._vib(12);return;
    }
    if(e.id===8){
      if(key==='spool'){h('bearing',.073,0,.84,'drive');h('wire',.071,.028,.91);return}
      if(key==='grip'){h('detent',.083,0,1.18,'drive');h('wire',.093,.014,.88);return}
      if(key==='press'||key==='fasten'&&!e.good){
        h('cam',.113,0,1,'drive');h('iron',.096,.012,.87,'drive');
        h('paper',.134,.022,1.44);h('felt',.163,.032,1.18);
        this._vib(18);return;
      }
      if(key==='form'){h('snip',.117,0,.88,'drive');h('wire',.124,.024,1.27);h('iron',.106,.046,.91);return}
    }
    if(e.id===9&&(e.kind==='press'||key==='sum')){
      h('hard',.104);h('cam',.086,.016,.89,'drive');
      this._vib(9);return;
    }
    if(e.id===11&&e.kind==='turn'&&key){
      h('bearing',.088,0,.86,'drive');h(e.fixed?'twine':'snag',.077,.026,1.38);
      this._vib(9);return;
    }
    if(e.id===12&&key==='probe'){h('shoe',.095,0,1,'drive');return}
    if(e.kind==='wind'&&key){
      h('detent',.116,0,1,'drive');h('spring',.084,.016,1.14,'drive');
      this._vib(12);return;
    }
    if(e.id===15&&key==='press'){
      h('cam',.106,0,.95,'drive');h('felt',.141,.017,.78);return;
    }
    if(e.id===16&&key==='verify'){h('ratchet',.117,0,.91,'drive');return}
    if(e.id===17&&key==='drop'){h('buckle',.098,0,.89,'drive');return}
    if(e.id===19&&['run','probe','verify'].includes(key)){
      h('whir',.092,0,1.17,'drive');h('bearing',.093,.021,.92,'drive');return;
    }
    if(e.id===20&&e.kind==='turn'&&key){
      h(key==='listen'?'escapement':key==='ink'?'buckle':'cam',.082,0,.87,'drive');return;
    }
    h('walnut',.064,.009,.91,'drive');
    switch(e.id){
      case 1:
        h('felt',.197,0,1.04);h('walnut',.219,.004,.92);h('iron',.104,.007,.85,'drive');
        if(this.g)this.g.wheels=e.wheels??(e.good?3:2);
        else this._advance(e,e.wheels??(e.good?3:2),0);
        this._vib(34,27);break;
      case 2:
        h('needle',.083);h('felt',.105,.007,1.37);h(e.good?'steel':'snag',.069,.018,.91,'drive');
        this._vib(10);break;
      case 3:
        h('iris',.135,0,1,'drive');h('leaf',.106,.008,1.21);h('leaf',.073,.016,.91);
        h(e.good?'steel':'snag',.102,e.good?.063:.106,.79,'drive');
        if(e.good)h('iris',.057,.071,1.34);
        this._vib(e.good?16:9,23);break;
      case 4:
        h('rubber',.099);h('air',e.good?.074:.146,.018,e.good?.91:1.26);
        if(e.good&&(!e.key||e.key==='fill')){h('drop',.043,.082,.77);h('drop',.028,.14,1.27)}
        this._vib(8);break;
      case 5:
        h('fabric',.148);h('drum',.068,.012,1.07,'drive');
        h(e.good?'pin':'snag',.063,.028,1.28);this._vib(11);break;
      case 6:
        h('apple',.126);h(e.good?'peel':'snag',.106,.016,.84);
        if(e.good){h('walnut',.063,.091,1.49);h('felt',.108,.113,1.31)}
        this._vib(9);break;
      case 7:
        if(e.kind==='cut'){h('snip',.162);h('vinyl',.098,.012,.94)}
        else {h('vinyl',.163);h('hard',.122,.013,.83);h(e.good?'ratchet':'snag',.092,.046,1.09,'drive')}
        this._vib(19);break;
      case 8:
        h('snip',.132,0,.87,'drive');h('wire',.079,.01,.92);
        h('paper',.14,.021,1.6);h('crimp',.138,.024,1.2);
        if(e.good){h('steel',.085,.034,1.14);h('steel',.093,.042,.96)}
        this._vib(24,18);break;
      case 9:
        h('hard',.104);h('carry',.105,.024,.85);h('carry',.102,.049,1.02);
        if(e.good)h('brass',.085,.077,1.34);
        this._vib(13);break;
      case 10:
        h('woodchip',.135);h(e.good?'walnut':'snag',.096,.013,1.17,'drive');
        h('dust',.074,.071,.74);h('woodchip',.056,.095,.87);
        this._vib(9);break;
      case 11:
        h('bail',.104,0,1.08,'drive');h('spring',.067,.01,1.56,'drive');
        h(e.good?'air':'snag',.083,.023,1.27);this._vib(15);break;
      case 12:
        h('bearing',.096,0,1.02,'drive');h(e.good?'iron':'snag',.107,.02,.9);
        if(e.good)h('ratchet',.097,.041,.78);
        this._vib(e.good?18:9,e.good?0:29);break;
      case 13:
        h('whir',.067,0,1.17,'drive');
        h(e.good?'walnut':'snag',.073,.014,1.27);
        this._vib(7);break;
      case 14:
        h('hard',.07,0,1.1,'drive');h(e.good||e.fixed?'flap':'snag',.15,.015,1.04);
        if((e.good||e.fixed)&&(e.key==='hour'||e.key==='check'||/hour|01:00|1:00|roll/.test(label(e))))h('flap',.132,.078,.78);
        this._vib(12);break;
      case 15:
        h('ring',.087,0,.93,'drive');h('iron',.133,.014,.89,'drive');
        h(e.good?'crimp':'snag',.183,.019,.96);h('felt',.105,.023,.91);
        this._vib(24);break;
      case 16:
        h('zip',.095,0,1.24,'drive');h(e.good?'brass':'snag',.102,.018,.92);
        if(e.good)h('walnut',.108,.026,1.62);
        this._vib(e.good?17:10,e.good?0:24);break;
      case 17:
        h('iron',.115,0,.78,'drive');h('hard',.079,.013,1.34,'drive');
        if(e.good){h('candy',.143,.099,.86);h('drum',.116,.101,1.15);h('candy',.068,.172,1.04)}
        this._vib(14);break;
      case 18:
        h('pallet',.094,0,.76,'drive');h(e.good?'flag':'snag',.149,.019,.94);
        if(e.good)h('spring',.054,.033,1.51,'drive');
        this._vib(14);break;
      case 19:
        h('whir',.095,0,.91,'drive');h(e.good?'fibre':'snag',.101,.007,1.27);
        if(e.good){h('fibre',.073,.017,.86);h('fabric',.082,.067,1.45)}
        this._vib(10);break;
      case 20:
        h('drum',.131,0,.92,'drive');h('brass',.062,.017,1.22,'drive');
        h(e.good?'type':'felt',.162,.053,1.03);h('paper',.091,.069,.94);
        this._vib(21);break;
      default:
        h(shell,.14);h(e.good?'steel':'snag',.066,.027);this._vib(14);
    }
  }
  _advance(e,wheels,t){
    const notes=['steel','pin','brass','steel'];
    for(let i=0;i<bound(wheels,0,4);i++){
      this._hit({...e,x:bound(e.x+.12-.08*i)},'drive',notes[i],.103-.006*i,t+i*.021,1+i*.135);
    }
  }
  release(event) {
    const e=normalize(event),g=this.g;if(!g)return;
    this._silence(this.time);
    const h=(name,v,t=0,r=1,b='contact')=>this._hit(e,b,name,v,t,r);
    if(g.stroke&&action(e)){
      const rush=e.speed,delay=.107-.064*rush;
      if(e.id===1&&e.kind==='turn')h('spring',.061,delay,1.29,'drive');
      else if(e.id===1) {
        if(!e.staged)this._advance(e,g.wheels??(e.good?3:2),delay*.27);
        h('wick',.087,0,.94);h('paper',.083,.017,.78);
        h('spring',.039+rush*.03,delay,1.03,'drive');
        h(e.good?'steel':'felt',.048+rush*.06,delay+.03,1.07,'drive');
      }else if(e.id===4&&e.kind==='turn'){h('celluloid',.053,delay,.94,'drive')}
      else if(e.id===4){h('air',.046,.016,.85);h('celluloid',.058,delay,.83,'drive')}
      else if(e.id===5)h('fabric',.094,0,.92);
      else h(profiles[e.id]?.[0]||'iron',.046+rush*.032,delay,.97,'drive');
    }else if(g.travel>.07) h(e.kind==='write'?'paper':'fabric',.045);
    this.g=null;
  }
  _hush(){
    this.g=null;
    for(const src of this.active){try{src.stop(this.time);src.disconnect()}catch{}}
    this.active.clear();
    if(this.lastVib>=0)try{navigator.vibrate(0)}catch{}
  }
  suspend() {
    this.sleep=true;this._hush();
    if(!this.output)return;
    this.output.gain.cancelScheduledValues(this.time);
    this.output.gain.setValueAtTime(0,this.time);
    if(this.context.state==='running')this.context.suspend().catch(()=>{});
  }
  resume() {
    this.sleep=false;
    if(this.output)this.unlock();
  }
}
