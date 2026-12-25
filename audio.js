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
  pluck: [1042,2.01,5.64,237,.025,5500,.4,-.005]
};
const surface={
  // contact centre, Q, friction gain, sympathetic tone, tone share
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
  2:['iron','hard','thread','needle',16,11],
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
  18:['flag','token','motor','pallet',7,0],
  19:['iron','brass','motor','ratchet',12,0],
  20:['drum','ring','guide','pallet',6,0]
};
function material(e) {
  const s=label(e);
  if(e.kind==='cloth' && /damp|wet|oxide|rust/.test(s)) return 'damp';
  if(e.id===3&&/focus|knob/.test(s))return 'grip';
  if(e.id===4&&e.kind==='press')return e.good?'guide':'fluid';
  if(e.id===5&&/cloth|swatch|band/.test(s))return 'cotton';
  if(e.id===6&&/wood|test piece/.test(s))return 'lacquer';
  if(e.id===11&&e.kind==='thread')return 'thread';
  if(e.id===16&&action(e))return 'slide';
  if(e.kind==='write') return /cotton|rough|tooth/.test(s)?'bristle':'nib';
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
  return {...e,p:bound(e.p),x:bound(e.x??.5),speed:bound(e.speed??.55),dir:e.dir===-1?-1:1,force:bound(e.force??.5),mode:e.mode||'all'};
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
    const soft=this.opt.smooth&&['steel','dust','snag','pin','paper'].includes(name);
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
  _drag(e){
    const c=this.context,t=this.time,[freq,q,gain,note,balance]=surface[material(e)];
    const noise=this._track(c.createBufferSource()),filter=c.createBiquadFilter(),mix=c.createGain();
    noise.buffer=this.noise;noise.loop=true;
    const harmonic=this._track(c.createOscillator()),body=c.createGain();
    filter.type='bandpass';filter.Q.value=q;filter.frequency.value=freq;
    harmonic.frequency.value=note;body.gain.value=balance/gain;
    noise.connect(filter).connect(mix);harmonic.connect(body).connect(mix);
    mix.gain.value=0;
    const pan=this._stereo(e,mix,this.bus.contact);
    noise.start(t,(t*.776+e.id*.12)%this.noise.duration);harmonic.start(t);
    return {noise,filter,mix,harmonic,body,freq,gain,note,balance,pan};
  }
  _silence(t) {
    const d=this.g?.drag;if(!d)return;
    hold(d.mix.gain,t); envelope(d.mix.gain,t,0,.007);
    d.noise.stop(t+.06);d.harmonic.stop(t+.06);this.g.drag=null;
  }
  touch(event) {
    const e=normalize(event),[shell,grip]=profiles[e.id]||profiles[1];
    if(this.g) this._silence(this.time);
    this.g={e,p:e.p,t:this.time,stroke:false,travel:0};
    const hand={brush:'dust',cloth:'fabric',oil:'rubber',paper:'paper',thread:'fabric',write:'paper',fit:'felt',dial:'hard',look:'fabric',lift:'felt'};
    const touched=hand[e.kind]||grip;
    this._hit(e,'contact',touched,.103);
    if(e.id===3&&e.kind==='lift')this._hit(e,'drive','leaf',.069,.023,.9);
    if(e.id===7&&e.kind==='thread')this._hit(e,'contact','vinyl',.058,.015,1.25);
    if(e.id===10&&e.kind==='fit')this._hit(e,'contact','walnut',.073,.015,1.22);
    if(e.id===11&&e.kind==='snap')this._hit(e,'drive','spring',.058,.012,1.45);
    if(e.id===15&&e.kind==='slide')this._hit(e,'drive','ring',.046,.009,1.35);
    if(action(e)) this._hit(e,'drive',shell,.036,.011,.92);
  }
  move(event) {
    const e=normalize(event),t=this.time;
    if(!this.g)this.touch({...e,p:0});
    const g=this.g,delta=e.p-g.p,dist=Math.abs(delta);
    if(dist<.0001)return;
    const speed=bound(e.speed,.04),load=e.kind==='press'?e.p:.43;
    if(this._listen(e,'contact')){
      const d=g.drag||=this._drag(e);
      const drag=e.good?1:1.21,friction=e.kind==='brush'||e.kind==='write';
      const pressure=(.37+Math.sqrt(speed)*.9)*(.73+e.force*.47)*(.8+load*.32)*drag;
      const level=d.gain*pressure*(friction&&this.opt.smooth?.55:1);
      hold(d.mix.gain,t);envelope(d.mix.gain,t,level,.009);
      // Never rely on a pointer-up event to stop continuous motion sound.
      envelope(d.mix.gain,t+.031,0,.017);
      const grain=1+.074*Math.sin(e.p*47)+.044*Math.sin(e.p*81);
      envelope(d.filter.frequency,t,d.freq*(.65+speed*.44+load*.29)*grain*drag,.012);
      envelope(d.harmonic.frequency,t,d.note*(.6+speed*.49+load*.32)*(delta<0?.83:1)*grain,.013);
      if(d.pan)envelope(d.pan.pan,t,this._pan(e),.016);
    }
    const [,,,tooth,count,missing]=profiles[e.id]||profiles[1];
    let divisions=0;
    if(e.kind==='dial')divisions=e.id===1&&e.stage===7?2:9;
    else if(['turn','wind','test','press','pluck'].includes(e.kind))divisions=count;
    else if(e.kind==='brush')divisions=7;
    if(e.id===3&&e.kind==='turn')divisions=5;
    if(e.id===4&&e.kind==='turn')divisions=3;
    if(e.id===8&&e.kind==='thread')divisions=4;
    if(e.id===15&&e.kind==='slide')divisions=5;
    if(e.id===11&&e.kind==='snap')divisions=0;
    if(e.id===19&&e.kind==='test')divisions=25;
    if(e.id===5&&e.kind==='turn'&&e.stage===7)divisions=1;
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
    const prev=Math.floor(g.p*divisions),now=Math.floor(e.p*divisions),n=Math.abs(now-prev);
    for(let i=0;i<n;i++){
      const k=delta<0?prev-i:prev+i+1;
      const phase=bound((k-g.p*divisions)/(delta*divisions));
      const offset=phase*Math.min(.038,t-g.t);
      if(e.kind==='brush'){
        this._hit(e,'contact','dust',.051,offset,1.15-.21*speed);
        if(k===3||k===6)this._hit(e,'contact','snag',.024,offset,.92);
      }else if(e.kind==='dial'){
        this._hit(e,'drive','hard',.071,offset,delta<0?.84:1.13);
      }else if(!e.good&&k===missing){
        this._hit(e,'drive','snag',.047,offset,.82);
      }else{
        this._tooth(e,k,tooth,offset,delta);
      }
    }
    if(n&&e.kind!=='brush'&&(e.kind==='dial'||count<=10))this._vib(6);
    if(e.id===4&&!e.good&&e.kind==='press'&&g.p<.53&&e.p>=.53)this._hit(e,'drive','air',.074,0,1.32);
    if(e.id===7&&e.kind==='press'&&g.p<.41&&e.p>=.41)this._hit(e,'drive','vinyl',.074,0,1.22);
    if(e.id===1&&e.staged){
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
        h('needle',.066,0,ratio);h('felt',.053,.006,1.61,'result');
        if(k%2===0)h('iron',.043,.012,1.18);return;
      case 3: h('rubber',.043,0,ratio*.9);return;
      case 4: h('celluloid',.044,0,ratio*1.45);return;
      case 6:
        if(!/wood|test piece/.test(label(e)))h('peel',.071,.004,ratio,'result');break;
      case 8: h('bearing',.044,0,ratio*.89);return;
      case 9: h('carry',.06,0,ratio*.86);return;
      case 10:
        if(k%2===0)h('pin',.044,.005,ratio*.7);break;
      case 11:
        if(k===5||k===11)h(e.good?'air':'snag',.034,.006,1.53,'result');break;
      case 13:
        if(e.kind==='wind'){h('ratchet',.06,0,ratio*1.44);return}
        h('whir',.038,0,1.51);
        return;
      case 15:h('ring',.044,0,ratio*1.16);return;
      case 16:
        if(k%3===1)h('zip',.063,0,ratio*1.23);break;
      case 17:
        if(k===3||k===4)h('candy',.062,.008,ratio*1.28);break;
      case 18:
        if(e.kind==='wind'){h('ratchet',.056,0,ratio*1.25);return}break;
      case 19:
        if(e.kind!=='wind'){
          if(!e.good&&k%5===0)return;
          h('fibre',.066,0,ratio,'result');h('bearing',.052,0,.77);return;
        }break;
    }
    h(tooth,.065,0,ratio);
  }
  strike(event) {
    const e=normalize(event),[shell]=profiles[e.id]||profiles[1];
    if(this.g) {if(this.g.stroke)return;this.g.stroke=true}
    const h=(name,v,t=0,r=1,b='result')=>this._hit(e,b,name,v,t,r);
    if(!action(e)){
      if(e.kind==='fit'){
        h(/seal|rubber|sac/.test(label(e))?'rubber':'steel',.119,0,1,'contact');
        h(shell,.077,.011,.91,'drive');if(e.good)h('spring',.053,.031,1.2,'drive');
        this._vib(e.good?17:9,e.good?19:0);
      }else if(e.kind==='oil'){h('drop',.05,0,.97,'contact')}
      else if(e.kind==='lift'||e.kind==='slide'){h('felt',.121,0,1,'contact');h(shell,.061,.023,.87,'drive')}
      else if(e.kind==='thread'){h('fabric',.105,0,1,'contact');h('pin',.053,.017,1.26,'drive')}
      else if(e.kind==='write'){h(e.good?'paper':'snag',.051,0,1.12,'contact')}
      else if(e.kind==='dial'){h('brass',.123,0,1.11,'drive');this._vib(13)}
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
        if(e.good){h('drop',.043,.082,.77);h('drop',.028,.14,1.27)}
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
        h('hard',.07,0,1.1,'drive');h(e.good?'flap':'snag',.15,.015,1.04);
        if(e.good&&/hour|01:00|1:00|roll/.test(label(e)))h('flap',.132,.078,.78);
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
        h('rubber',.078,0,.94);h('paper',.083,.017,.78);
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
