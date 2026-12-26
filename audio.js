import {toolMotion} from './tool-motion.js?v=19'
import {jobs} from './jobs.js?v=14'
import {drumAngle,contactAt,pinLanes} from './hands.js?v=14'
/**
 * STILL WORKS • original instrument for the bench
 * Motion is measured in units of a mechanical stroke, not time.
 * An operation is touch → move* → strike? → release. No timers or looping
 * clips drive mechanism events. Only surface textures loop, gated by travel.
 */
const bound=(x=0,lo=0,hi=1)=>Math.max(lo,Math.min(hi,Number(x)||0));
const defaults={intimate:true,mute:false,contact:.8,mechanism:.85,ambience:0,haptics:.4,profile:'balanced',smooth:false};
const strokeKinds=['press','turn','wind','test','snap','cut','pluck'];
const action=e=>strokeKinds.includes(e.kind);
const label=e=>String(e.part||'').toLowerCase();
// Contact model: main resonance Hz, two band ratios, damping ms, grain
// fraction, treble cutoff Hz, rise ms. All bands are driven by a short
// irregular pressure burst. Only the music box comb sustains a pitched note.
const resonators={
  walnut: [254,2.14,4.59,38,.27,1800,1],
  creak: [513,1.29,2.14,23,.37,1400,8],
  iron: [442,2.63,4.81,30,.29,3300,.45],
  steel: [1455,1.92,3.21,24,.24,5300,.3],
  pin: [2290,1.46,2.42,12,.41,6500,.22],
  spring: [766,1.63,3.09,44,.18,4800,1],
  brass: [1123,2.69,4.2,45,.22,4500,.3],
  glass: [1694,2.68,4.12,73,.13,7100,.75],
  felt: [181,1.92,3.15,30,.65,930,3],
  drum: [309,1.53,3.87,46,.27,2290,1.1],
  rubber: [632,2.08,2.57,15,.4,1730,2.5],
  paper: [812,1.64,3.69,30,.94,4530,6],
  fabric: [353,1.56,3.61,41,.96,1720,8],
  air: [487,2.03,3.69,63,.993,4660,10],
  dust: [954,1.96,3.1,19,.96,5950,3],
  celluloid: [583,2.01,4.17,21,.29,2680,.6],
  hard: [803,2.91,4.62,13,.32,3750,.45],
  drop: [620,2.08,2.59,27,.09,2300,3],
  snag: [1150,1.21,3.21,21,.61,2810,2],
  // Dedicated resonators for moving bodies and the work they leave.
  needle: [2543,1.59,2.78,9,.58,6280,.65],
  leaf: [1638,2.44,3.94,11,.66,4680,.48],
  iris: [800,1.98,3.53,22,.34,4460,.64],
  peel: [473,2.31,3.82,24,.93,3170,4],
  apple: [333,1.89,3.12,25,.71,2310,2],
  vinyl: [769,1.8,3.19,16,.4,3800,1.65],
  snip: [2012,1.88,3.6,15,.63,6850,.5],
  wire: [960,2.01,3.07,41,.27,4705,.45],
  carry: [1236,1.67,4.03,14,.3,4900,.25],
  woodchip: [1088,1.79,3.58,18,.91,2390,1.2],
  bail: [667,2.56,4.43,42,.21,3160,.37],
  bearing: [731,2.08,3.26,22,.57,2050,1],
  ratchet: [1364,2.36,3.12,12,.49,5030,.22],
  whir: [496,2.19,5.63,41,.63,4050,4],
  flap: [461,2.51,4.25,19,.5,3110,.48],
  ring: [1945,2.54,3.14,59,.24,4810,.5],
  crimp: [328,1.87,3.51,18,.68,2241,2],
  candy: [797,1.53,3.14,28,.24,2680,.6],
  zip: [1040,1.66,3.01,29,.67,4500,1.4],
  token: [1613,1.46,2.62,50,.21,5640,.38],
  flag: [597,2.4,3.72,31,.4,3800,.53],
  fibre: [1445,1.68,2.51,12,.93,4600,.43],
  pallet: [1934,1.37,2.95,10,.22,4830,.29],
  type: [378,2.45,3.98,28,.41,2510,.8],
  // Compliant surfaces, small springs, split metal and thin shells.
  wick: [461,2.51,3.22,32,.86,1400,3.2],
  curl: [274,2.86,4.67,49,.89,2940,2],
  buckle: [389,1.28,3.27,19,.44,2950,.7],
  comb: [1710,1.83,2.74,14,.62,5120,.24],
  cam: [652,1.75,3.75,21,.34,3380,.65],
  twine: [362,2.03,2.98,43,.32,1900,2.5],
  seam: [760,1.83,3.28,16,.92,3690,.68],
  hoop: [1103,2.77,4.23,47,.26,4520,.4],
  jet: [2140,1.44,2.13,42,.99,6090,4],
  meniscus: [897,1.83,2.53,19,.14,3080,2],
  shoe: [315,1.99,3.71,31,.55,1390,1.3],
  escapement: [1129,2.09,3.41,11,.42,3590,.19],
  hinge: [726,1.36,2.26,35,.49,2110,5],
  detent: [1021,1.96,3.51,18,.32,3160,.61],
  button: [1220,2.15,3.58,12,.37,3390,.85],
  rind: [448,2.66,4.81,18,.95,3730,.44],
  twill: [410,1.98,3.08,18,.95,1850,3.1],
  flint: [1690,1.43,2.62,12,.83,5400,.67],
  shutter: [1014,1.8,3.54,13,.45,4190,.25],
  ferrule: [852,1.48,3.61,38,.28,3040,.42],
  pluck: [1042,2.01,5.64,237,.025,5500,.4]
};
const surface={
  // contact centre, Q, friction gain
  graphite:[2820,.67,.14], laid:[3280,1.12,.127],
  silk:[2300,1.66,.106], cork:[715,1.4,.15],
  ribbon:[2630,.83,.113], helicoid:[2430,1.32,.105],
  chip:[2650,.78,.115], shear:[1600,1.62,.112],
  guide:[1830,.9,.082], nib:[3780,1.1,.106],
  bristle:[4450,1.9,.097], cotton:[1300,.72,.13],
  thread:[2100,1.55,.084], paper:[2920,.85,.098],
  lacquer:[1300,1.55,.11], damp:[902,.8,.132],
  grip:[1170,2.3,.085], slide:[2870,.68,.065],
  fluid:[970,1.73,.138], motor:[1010,1.2,.072]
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
// Clamp the energy, then the instantaneous peak. The same contact moving to
// a different material should change its colour without sounding closer.
function level(x,target,limit){
  let sum=0,peak=0;
  for(const s of x){sum+=s*s;peak=Math.max(peak,Math.abs(s))}
  const gain=Math.min(target*Math.sqrt(x.length/Math.max(1e-10,sum)),limit/(peak||1));
  for(let i=0;i<x.length;i++)x[i]*=gain;
}
// A very short random force excites broad, damped bands. The centre, loss
// and relative area change with the host casting, not just playback speed.
function colour(src,out,rate,hz,Q,gain) {
  const w=2*Math.PI*Math.min(.38,hz/rate),a=Math.sin(w)/(2*Q);
  const k=a/(1+a),c=2*Math.cos(w)/(1+a),r=(a-1)/(1+a);
  const amp=gain/Math.sqrt(k);
  let d=0,f=0;
  for(let i=2;i<src.length;i++){
    const y=k*(src[i]-src[i-2])+c*d+r*f;
    out[i]+=amp*y;f=d;d=y;
  }
}
export function impulse(ctx,name,take,id=1,near=false,studio=false) {
  const [hz,r1,r2,ms,rough,cut,ramp]=resonators[name],rate=ctx.sampleRate;
  const rand=rng(917*hz+take*18183+id*23993),note=name==='pluck';
  const [body,panel]=caseModes[id]||caseModes[1];
  const shape=.51+.23*body/350+.26*panel/1370;
  const hardness=.82+rand()*.32;
  const gentle=near&&!note;
  const decay=(gentle?1.38:1)*.001*ms*(.84+rand()*.29)*(note?1:.68+.14*rough);
  const n=Math.ceil(rate*decay*5),buf=ctx.createBuffer(1,n,rate);
  const out=buf.getChannelData(0),pulse=new Float32Array(n);
  const rise=1/(.001*rate*((gentle?2.1:0)+Math.max(.72,ramp*(.85+rand()*.54))));
  const loss=Math.exp(-1/(decay*rate));
  // Contact begins over a finite area, yielding a narrow front for steel
  // and a much wider, shedding edge for fibre, ink or paper.
  const attack=Math.round((.002+.01*rand())*rate),give=.06+.29*rand();
  let env=1,echo=0;
  for(let i=0;i<n;i++){
    if(i===attack)echo=give*(gentle?.18:1);
    pulse[i]=(rand()*2-1)*(Math.min(i*rise,1)*env+echo);
    env*=loss;echo*=loss*loss;
  }
  if(note){
    const w=2*Math.PI*hz/rate;
    let a=1;
    for(let i=0;i<n;i++){
      out[i]=a*Math.min(i*rise,1)*(Math.sin(w*i)+a*(.28*Math.sin(w*i*r1)+.14*Math.sin(w*i*r2)))+.16*pulse[i];
      a*=loss;
    }
  }else{
    const fund=hz*shape*(.94+.1*rand()),q=.62+4.5*(1-rough)**1.2*hardness;
    colour(pulse,out,rate,fund,q,.84-.4*rough);
    colour(pulse,out,rate,fund*r1*(.82+.22*rand()),q*.77,.26+.18*rand());
    colour(pulse,out,rate,fund*r2,1.15,.06+.14*rand());
    colour(pulse,out,rate,body,1.16,.085+.095*rand());
    colour(pulse,out,rate,panel,.73,.05+.14*rand());
    colour(pulse,out,rate,hardness*cut*.62,.57,rough*.82);
    // Very short, inharmonic initial contact. Softer fibre and air keep
    // their diffuse excitation. No sustained pitched tail on a metal stop.
    if(studio&&rough<.72){
      const w=2*Math.PI*fund/rate,damp=Math.exp(-1/(rate*Math.min(.009,decay*.39)));
      const mass=.28*(1-rough)*hardness,phase=rand()*.4;
      let a=1;
      for(let i=0;i<n&&a>.002;i++,a*=damp){
        const t=w*i;
        out[i]+=mass*a*Math.min(1,i*rise*1.8)*(Math.sin(t+phase)
          +a*(.55*Math.sin(t*r1)+.24*Math.sin(t*r2)));
      }
    }
  }
  const smooth=1-Math.exp(-2*Math.PI*Math.min(studio&&!note?5700:gentle?3600:5100,hardness*cut)*.9/rate);
  let lp=0,m=0;
  for(let i=0;i<n;i++){
    lp+=smooth*(out[i]-lp);m+=smooth*(lp-m);
    out[i]=m*Math.min(1,(n-i-1)/80);
  }
  level(out,note?.131:.112,note?.65:.8);
  return buf;
}

// closeN / legacy detailN packs share the same timeline. The first eight seconds
// are continuous bristles / cloth, followed by the local mechanism. Cache at
// most two decoded jobs. A missing or late file leaves the motion model live.
const library=new Map();
const packKey=(id,near)=>(near?'close':'detail')+id;
const soundBytes=name=>fetch(new URL('./'+name+'.mp3',import.meta.url))
  .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
function fetchWorkshop(id,ctx,near){
  const token=packKey(id,near);
  let row=library.get(token);
  if(!row){
    row={};
    // Fetch only the current machine's dry brush. The original eight
    // seconds remain available in the main pack, even offline after v15.
    if(near&&jobs[id].steps.some(o=>o.kind==='brush'))row.hair=soundBytes('brush16-'+id);
    row.bytes=soundBytes(token);
    library.set(token,row);
    while(library.size>2)library.delete(library.keys().next().value);
  }
  if(!ctx)return row.bytes;
  // Retry a missing main take on a later gesture. Retain a usable dry
  // brush while the rest of its pack is unavailable.
  if(row.partial&&Date.now()>=row.retryAt){
    row.partial=false;row.ready=null;row.bytes=soundBytes(token);
  }
  if(!row.ready){
    const decode=bytes=>bytes?.then(data=>data&&ctx.decodeAudioData(data)).catch(()=>null);
    const hair=decode(row.hair);
    row.ready=decode(row.bytes).then(async buf=>{
      row.bytes=row.hair=null;
      if(!buf||buf.duration<10.8)buf=null;
      // A slow optional layer must never hold up a mechanism or restart a stroke.
      if(buf){
        const main=extract(ctx,buf,near,id);
        if(row.pack?.dry){
          const {brush,passes,dry}=row.pack;
          Object.assign(main,{brush,passes,dry});
        }
        row.pack=main;
      }
      const take=await hair;
      if(take?.duration>=7.96){
        const brush=stereoBand(ctx,take,.055,7.95,.104);
        Object.assign(row.pack??={studio:near},{brush,passes:rotations(ctx,brush),dry:true});
      }
      if(!buf&&row.pack){
        row.partial=true;row.retryAt=Date.now()+3000
        return null
      }
      return row.pack;
    }).catch(()=>null).then(data=>{
      if(!data&&!row.partial&&library.get(token)===row)library.delete(token);
      return data;
    });
  }
  return row.ready;
}
// Equal-power splice at the loop boundary, clear of adjacent sounds.
function band(ctx,pcm,start,stop,amplitude){
  const rate=ctx.sampleRate,edge=Math.round(.143*rate),from=Math.round(start*rate);
  const n=Math.round(stop*rate)-from-edge;
  const clip=ctx.createBuffer(1,n,rate),x=clip.getChannelData(0);
  x.set(pcm.subarray(from,from+n));
  for(let i=0;i<edge;i++){
    const phase=i/edge*Math.PI/2;
    x[i]=x[i]*Math.sin(phase)+pcm[from+n+i]*Math.cos(phase);
  }
  level(x,amplitude,.51);
  return clip;
}
// Both channels share the splice and keep their natural side reflections.
function stereoBand(ctx,buf,start,stop,gain){
  const channels=Math.min(2,buf.numberOfChannels);
  let out;
  for(let ch=0;ch<channels;ch++){
    const sample=band(ctx,buf.getChannelData(ch),start,stop,gain);
    out??=ctx.createBuffer(channels,sample.length,ctx.sampleRate);
    out.copyToChannel(sample.getChannelData(0),ch);
  }
  return out;
}
function rotations(ctx,brush){
  // Start each fresh stroke on another of the three passes. Rotate
  // the entire already-spliced loop to keep the re-grip coordinate exact.
  const passes=[brush];
  for(const shift of [1,2]){
    const n=brush.length,cut=Math.round(n*shift/3);
    const next=ctx.createBuffer(brush.numberOfChannels,n,brush.sampleRate);
    for(let ch=0;ch<brush.numberOfChannels;ch++){
      const y=next.getChannelData(ch),x=brush.getChannelData(ch);
      y.set(x.subarray(cut));y.set(x.subarray(0,cut),n-cut);
    }
    passes.push(next);
  }
  return passes;
}
function extract(ctx,buf,detail,id){
  const rate=buf.sampleRate,pcm=buf.getChannelData(0);
  const brush=stereoBand(ctx,buf,.055,7.95,.104);
  // A real peel stroke needs a much longer uninterrupted path than the
  // three-second gearbox bed. Never apply it to the dry wooden gauge.
  const peel=id===6&&buf.duration>23.65;
  const motor=peel?stereoBand(ctx,buf,16.76,23.62,.089):
    band(ctx,pcm,8.16,Math.min(11.04,buf.duration-.04),.073);
  // Measure local energy with 8 ms windows. Cut from the last quiet point
  // before a transient, then taper the tail to prevent a clipped second tap.
  const candidates=[],hops=[],hop=Math.floor(rate*.008);
  const last=Math.floor((Math.min(buf.duration-.02,11.06))*rate);
  for(let first=Math.round(rate*8.124);first+hop<last;first+=hop){
    let power=0;
    for(let i=first;i<first+hop;i++)power+=pcm[i]**2;
    hops.push({power,first});
  }
  for(let k=1;k<hops.length-1;k++){
    const {power,first}=hops[k];
    if(power<hops[k-1].power||power<hops[k+1].power)continue;
    candidates.push({k,power,first});
  }
  candidates.sort((a,b)=>b.power-a.power);
  const keep=[],taps=[],ticks=[];
  for(const {k,power,first} of candidates){
    if(power<candidates[0].power*.018||keep.length>=10)break;
    if(keep.some(t=>Math.abs(first-t)<rate*.118))continue;
    let start=k-1;
    while(start>0&&k-start<4&&hops[start].power>.062*power)start--;
    const from=hops[start].first,n=Math.min(Math.floor(rate*.138),last-from);
    if(n<.045*rate)continue;
    const clip=ctx.createBuffer(1,n,rate),x=clip.getChannelData(0);
    for(let i=0;i<n;i++){
      const u=i/n;
      x[i]=pcm[from+i]*Math.min(1,i/(rate*.004))*(1-u*u)**2;
    }
    level(x,.085,.66);
    // The meter has two independent sources. A token cannot trigger
    // the escapement, even when the two actions occur close together.
    (detail&&id===18&&first>rate*8.82?ticks:taps).push(clip);
    keep.push(first);
  }
  if(buf.duration<16.57)return {brush,motor,taps};
  const handling=stereoBand(ctx,buf,11.26,14.38,.099);
  const seats=Array.from({length:5},(_,i)=>{
    const n=Math.floor(rate*.376),clip=ctx.createBuffer(buf.numberOfChannels,n,rate);
    for(let ch=0;ch<buf.numberOfChannels;ch++){
      const x=clip.getChannelData(ch),a=Math.floor(rate*(14.6+.4*i));
      x.set(buf.getChannelData(ch).subarray(a,a+n));
      for(let k=0;k<n;k++)x[k]*=Math.min(1,k/(rate*.013),(n-k-1)/(rate*.061));
      level(x,.086,.47);
    }
    return clip;
  });
  const passes=rotations(ctx,brush);
  const pack={brush,motor,taps,ticks,handling,seats,passes};
  pack.studio=detail;
  // A dedicated edit for each inspection site and each additional action.
  // The numeric order is checked against the action manifest at build time.
  const steps=jobs[id].steps.filter(o=>o.key!=='clean'&&o.key!=='fixed');
  const start=peel?23.8:16.7;
  const end=start+.26*(steps.length+3);
  const close=(index)=>{
    const n=Math.round(rate*.226),a=Math.round(rate*(start+.26*index));
    const clip=ctx.createBuffer(2,n,rate);
    for(let ch=0;ch<2;ch++){
      const x=clip.getChannelData(ch);
      x.set(buf.getChannelData(ch).subarray(a,a+n));
      for(let k=0;k<n;k++)x[k]*=Math.min(1,k/(rate*.009),(n-k-1)/(rate*.047));
      level(x,.093,.48);
    }
    return clip;
  };
  pack.sites=[0,1,2].map(close);
  pack.contacts=new Map(steps.map((o,k)=>[o.key,close(k+3)]));
  if(buf.duration>end+3.45)pack.fibres=stereoBand(ctx,buf,end+.149,end+3.418,.088);
  return pack;
}
// Relative amount of rubbing to expose under each moving drive. These are
// calibrated from the movement itself, e.g. only the felt guide rubs during
// a press, while the spinning cutter occupies most of the sharpener stroke.
// Match the loudest 80 ms of each sweep to the moving part. Cloth
// around rubber has much more low-mid energy than dry sable on steel.
// Static per-tool calibration against the same three passes in v15.
// Zeroes are cloth jobs. The effects bus adds its 15% after this match.
const hairLevel=[0,1.5085,1.4669,1.4924,0,1.4928,0,0,1.3305,1.7555,1.359,0,1.5436,1.3927,1.6293,1.4786,0,1.4194,1.7246,1.6147,0];
const napLevel=[0,.74,.67,.71,.62,.88,.61,.50,.74,.61,.61,.67,.78,.75,.70,.66,.52,.64,.76,.65,.60];
const dragWeight=[0,.31,.49,.15,.52,.37,.84,.26,.24,.21,.65,.73,
 .37,.23,.26,.20,.52,.32,.17,.89,.23];
// The contact on the housing or insert. These stay local to a machine even
// for the large-button alternative to a manual seat and release.
const join=[null,'steel','ferrule','leaf','rubber','twine','hinge','vinyl',
 'wire','cam','woodchip','bail','hoop','comb','flap','ring','brass',
 'buckle','flag','ferrule','paper'];
// Centre of contact, travel span and pressure for each rub or roll.
// The second list locates individual shoulders and detents on that path.
// The last pair is the impulse transferred to the housing at the stop.
const seats=[null,
  [[[.71,.074,.41]],[[.52,'pin',.068],[.82,'spring',.052]],'steel',.045], // stamp
  [[[.48,.24,.63]],[[.28,'iron',.061],[.77,'spring',.061]],'ferrule',.055],
  [[],[[.63,'pin',.082],[.79,'leaf',.061]],'spring',.068],
  [[[.55,.235,1.07]],[[.41,'rubber',.09],[.84,'rubber',.054]],'meniscus',.049],
  [[[.55,.14,.39]],[[.32,'twine',.072],[.65,'pin',.066]],'pin',.081],
  [[[.80,.114,.44]],[[.26,'iron',.061],[.67,'spring',.076]],'hinge',.063],
  [[],[[.33,'vinyl',.072],[.58,'ratchet',.078],[.78,'ratchet',.068]],'buckle',.073],
  [[[.275,.08,.63],[.775,.095,.56]],[],'wire',.045], // two guide holes
  [[[.39,.114,.41]],[[.55,'cam',.092]],'brass',.05],
  [[[.64,.18,.50]],[[.23,'walnut',.074],[.57,'brass',.063],[.73,'brass',.05]],'iron',.05],
  [[[.31,.15,.36]],[[.29,'bearing',.08],[.48,'ferrule',.06]],'bail',.069],
  [[],[[.62,'hoop',.07],[.89,'spring',.07]],'ratchet',.074],
  [[[.43,.21,.65]],[[.14,'comb',.052],[.54,'twine',.100]],'fabric',.053],
  [[[.61,.1,.47]],[[.42,'flap',.073],[.69,'paper',.062]],'flap',.056],
  [[[.40,.071,.25]],[[.27,'hoop',.055],[.5,'ring',.058],[.78,'ring',.049]],'hoop',.052],
  [[[.34,.16,.42]],[[.22,'brass',.059],[.7,'ratchet',.088]],'spring',.064],
  [[[.52,.32,.91]],[[.19,'paper',.074],[.86,'buckle',.068]],'paper',.072],
  [[[.57,.119,.34]],[[.22,'brass',.064],[.76,'hoop',.065]],'brass',.05],
  [[],[[.39,'bearing',.086],[.53,'bearing',.062],[.77,'pin',.088]],'ferrule',.06],
  [[[.24,.16,.53],[.64,.22,.83]],[],'wick',.064] // over roller, under ribbon
];
const dialContact=[null,'cam','needle','iris','celluloid','pin','shoe','button',
 'detent','carry','iron','bearing','ratchet','whir','buckle','crimp','zip',
 'token','pallet','spring','escapement'];
const tapNames=[null,
  'felt','needle','shutter iris','drop meniscus','pin',
  'peel apple rind','vinyl hard button','wire crimp snip','button hard detent carry',
  'woodchip flint','bearing ferrule','ratchet','ratchet','flap','crimp ring',
  'zip ratchet','candy','token','fibre whir','type'
];
function allowsTap(e,bus,name){
  if(!tapNames[e.id]||!e.kind||e.kind==='brush'||e.kind==='cloth')return false;
  if(e.id===1&&bus!=='result')return false;
  if(e.id===4&&!['fill','dip'].includes(e.key))return false;
  if([6,10,11].includes(e.id)&&e.kind==='turn')return false;
  if(e.id===17&&name==='candy'&&bus!=='result')return false;
  if(e.id===19&&e.key==='probe')return false;
  return tapNames[e.id].split(' ').includes(name);
}
function motorOn(e){
  if(e.kind!=='turn')return false;
  return e.id===6&&e.key!=='rock'||e.id===10||e.id===11;
}
// Positions where the brush or cloth catches on a local lip, guide or
// ridge. The sound already in contact changes level slightly. No detached
// clicks are triggered. Reverse the direction only on the middle pass.
const catches=[null,
  [.15,.39,.63,.85], [.33,.70], [.49], [.18,.78], [.54,.63],
  [.65], [.12,.51,.87], [.31,.66], [.59,.72], [.13,.26,.39,.54,.68,.84],
  [.21,.84], [.25,.71], [.19,.80], [.60], [.35,.74],
  [.09,.20,.32,.45,.57,.69,.81,.93], [.78], [.35,.48], [.14,.32,.50,.68,.86], [.08,.92]
];
function brushLoad(e){
  const u=1-Math.abs(e.p*3%2-1),scale=e.kind==='cloth'?12:25;
  let pinch=0;
  for(const notch of catches[e.id]||[]){
    const f=Math.max(0,1-Math.abs(notch-u)*scale);
    pinch+=f*f*(3-2*f);
  }
  return .98+pinch*(e.clean?.06:.16);
}
// Close contact of the implement, separate from the mechanism it moves.
// Each row specifies the working tip, the yielding grip, two friction
// bands (Hz), texture level and amount of recorded handling. No free ticks.
const implementsAtBench={
  pick:     ['pin','ferrule',  2680,760,.046,.079],
  fork:     ['brass','leaf',   1960,550,.053,.075],
  stylus:   ['hard','felt',    1540,470,.040,.083],
  tweezers: ['leaf','spring',  2240,695,.044,.073],
  pliers:   ['iron','hinge',   1460,420,.066,.080],
  driver:   ['steel','walnut', 1640,490,.052,.083],
  setter:   ['shoe','rubber',  1250,370,.066,.076],
  probe:    ['ferrule','felt', 1820,610,.055,.079],
  cup:      ['rubber','felt',   830,315,.075,.090],
  hook:     ['twine','needle', 2460,630,.048,.078],
  blade:    ['seam','fabric',  2760,710,.048,.064],
  pencil:   ['woodchip','paper',2350,600,.034,.038],
  brush:    ['dust','brass',   2690,720,.016,0],
  cloth:    ['fabric','twill', 1290,450,.028,0]
}
// Irregular clusters of tiny stick/slip impulses. Excite both sides of
// the contact. Different tips slide, chatter or yield at different rates.
const catchesPerSecond={pick:126,fork:105,stylus:195,tweezers:92,pliers:84,
  driver:164,setter:72,probe:98,cup:58,hook:168,blade:310,pencil:380}
function friction(ctx,id,tool,frequency,base){
  const rate=ctx.sampleRate,n=Math.round(rate*1.73),r=rng(id*713+frequency*13|0)
  const buffer=ctx.createBuffer(1,n,rate),wave=buffer.getChannelData(0)
  const force=new Float32Array(n),density=catchesPerSecond[tool]
  for(let i=0;i<n;){
    const soft=tool==='cup'||tool==='setter'
    const len=Math.ceil((.00024+r()**2*.0014)*rate*(soft?2:1))
    const load=(.15+.85*r()**2)*(.65+.35*Math.sin(i/rate*34+id))
    for(let j=0;j<len&&i+j<n;j++)force[i+j]+=load*(2*r()-1)*(1-j/len)**2
    i+=Math.max(1,Math.round(rate*(.09+2.73*r()**2)/density))
  }
  colour(force,wave,rate,base,1.65,.55)
  colour(force,wave,rate,frequency,2.35,.49)
  colour(force,wave,rate,resonators[join[id]][0],2.1,.32)
  for(let j=0;j<rate*.006;j++){
    wave[j]*=j/(rate*.006)
    wave[n-1-j]*=j/(rate*.006)
  }
  level(wave,.085,.68)
  return buffer
}
function toolLoad(e,tool){
  const p=e.p
  if(tool==='brush'||tool==='cloth')return Math.abs(Math.sin(3*Math.PI*p))**.67*brushLoad(e)
  const edge=e.kind==='press'?p:Math.min(p,1-p)
  const pressure=bound((edge-.085)/.125)
  if(tool==='stylus')return bound((Math.min(p,Math.abs(p-.5),1-p)-.065)/.08)
  if(tool==='probe'&&e.kind!=='press')return pressure*(1-.94*Math.sin(Math.PI*bound((p-.47)/.2)))
  if(tool==='setter')return pressure*(1-.32*Math.sin(Math.PI*bound((p-.62)/.22)))
  return pressure
}
function normalize(e) {
  return {...e,key:opKey(e),p:bound(e.p),x:bound(e.x??.5),speed:bound(e.speed??.55),dir:e.dir===-1?-1:1,force:bound(e.force??.5),mode:e.mode||'all'};
}
function envelope(param,now,value,duration=.018) { param.setTargetAtTime(value,now,duration); }
function hold(param,t) {
  if(typeof param.cancelAndHoldAtTime==='function') param.cancelAndHoldAtTime(t);
  else {const v=param.value; param.cancelScheduledValues(t);param.setValueAtTime(v,t)}
}
// The original lookahead guard stays in front of both paths. Browsers
// without AudioWorklet and the first moments of startup use a second
// native peak guard, with the makeup cancelled to retain quiet details.
function protect(c,input,output){
  const guard=c.createDynamicsCompressor(),native=c.createGain()
  guard.threshold.value=-5.5;guard.knee.value=0;guard.ratio.value=20
  guard.attack.value=0;guard.release.value=.04
  const unity=10**(.6*guard.threshold.value*(1-1/guard.ratio.value)/20)
  native.gain.value=unity
  input.connect(guard).connect(native).connect(output)
  if(!c.audioWorklet||!globalThis.AudioWorkletNode)return Promise.resolve(false)
  return c.audioWorklet.addModule(new URL('./ceiling.js?v=19',import.meta.url)).then(()=>{
    if(c.state==='closed')return false
    const limiter=new AudioWorkletNode(c,'still-works-ceiling',{outputChannelCount:[2]})
    const wet=c.createGain()
    wet.gain.value=0
    input.connect(limiter).connect(wet).connect(output)
    limiter.onprocessorerror=()=>{
      const t=c.currentTime
      wet.gain.cancelScheduledValues(t);native.gain.cancelScheduledValues(t)
      wet.gain.setValueAtTime(0,t);native.gain.setValueAtTime(unity,t)
    }
    if(typeof c.startRendering==='function'){
      native.gain.value=0;wet.gain.value=1
    }else{
      // Prime the delay line first, then crossfade at matched latency.
      const t=c.currentTime+.025
      wet.gain.setValueAtTime(0,t);native.gain.setValueAtTime(unity,t)
      wet.gain.linearRampToValueAtTime(1,t+.025)
      native.gain.linearRampToValueAtTime(0,t+.025)
    }
    return true
  }).catch(()=>false)
}
export class BenchAudio {
  constructor({context=null,clock=null}={}) {
    this.opt={...defaults};this.context=context;this.clock=clock;
    this.active=new Set();this.cache=new Map();this.takes={};this.g=null;
    this.sleep=false;this.lastVib=-1;this.fail=false;
    this.job=0;this.lastTap=-1;this.lastSample=-1;
  }
  // Safe to call from render before the first gesture. No playback is
  // scheduled by a fetch or decode, so a late response cannot retrigger FX.
  prepare(id){
    if(!Number.isInteger(id)||id<1||id>20)return;
    this.job=id;
    if(this.opt.mute||this.sleep)return;
    return fetchWorkshop(id,this.output&&this.context,this.opt.intimate);
  }
  _pack(id){
    return library.get(packKey(id,this.opt.intimate))?.pack;
  }
  get time(){return this.clock?this.clock():this.context?.currentTime??0}
  setup(settings={}) {
    const prev=this.opt.mute,prior=this.opt.intimate;
    this.opt={...this.opt,...settings};
    if(!this.output) return this;
    if((prev||prior!==this.opt.intimate)&&!this.opt.mute)this.prepare(this.job);
    if((!prev&&this.opt.mute)||prior!==this.opt.intimate)this._hush();
    const t=this.time,s=this.opt;
    const soft=s.profile==='soft',close=s.profile==='close';
    envelope(this.output.gain,t,s.mute||this.sleep?0:1);
    envelope(this.bus.contact.gain,t,bound(s.contact)*(close?1.18:1));
    envelope(this.bus.drive.gain,t,bound(s.mechanism)*(soft?.73:1));
    envelope(this.bus.result.gain,t,bound(s.mechanism)*(soft?.65:1));
    envelope(this.tone.frequency,t,s.smooth?2450:soft?3700:close?14900:12500);
    envelope(this.air.gain,t,bound(s.ambience)*.017);
    return this;
  }
  unlock(){
    if(this.fail||this.opt.mute&&!this.output)return false;
    this.sleep=false;
    try{
      if(!this.output){this._init();this.prepare(this.job)}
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
    comp.threshold.value=-9;comp.knee.value=4;comp.ratio.value=5.6;comp.attack.value=.003;comp.release.value=.16;
    // v14 master × 1.5 (+3.52 dB). Keep every bus and the existing compressor
    // at the same operating level, including score ducking and the room return.
    const master=c.createGain();master.gain.value=1.36*1.5;
    // At full volume the story score would peak at +2 dBFS. Catch only peaks
    // above -2.6 dBFS with linked lookahead. With a hard knee, Web Audio's
    // automatic makeup is 60% of the full-scale reduction in dB. Cancel it so
    // ordinary signals retain the linear gain outside peak recovery.
    const guard=c.createDynamicsCompressor(),trim=c.createGain();
    guard.threshold.value=-2.6;guard.knee.value=0;guard.ratio.value=20;
    guard.attack.value=0;guard.release.value=.04;
    trim.gain.value=10**(.6*guard.threshold.value*(1-1/guard.ratio.value)/20);
    const output=c.createGain();output.gain.value=0;
    this.tone.connect(filter).connect(comp).connect(master).connect(guard).connect(trim);
    this.ceilingReady=protect(c,trim,output);
    output.connect(c.destination);
    this.output=output;
    // +1.214 dB for the three effects buses only. Room and score join later.
    const effects=c.createGain();effects.gain.value=1.15;
    effects.connect(this.tone);
    this.bus={};
    for (const name of ['contact','drive','result']) {
      const g=c.createGain();g.connect(effects);this.bus[name]=g;
    }
    const low=c.createBiquadFilter(),panel=c.createBiquadFilter(),lid=c.createBiquadFilter();
    low.type=panel.type='peaking';low.Q.value=2;panel.Q.value=3.2;
    lid.type='lowpass';lid.Q.value=-2;
    this.bus.drive.disconnect();
    this.bus.drive.connect(low).connect(panel).connect(lid).connect(effects);
    this.bridge={low,panel,lid};
    // Early reflection from the bench. One tap only, no feedback network.
    const delay=c.createDelay(.05),wall=c.createBiquadFilter(),returnGain=c.createGain();
    delay.delayTime.value=.014;wall.frequency.value=2500;returnGain.gain.value=.08;
    filter.connect(delay).connect(wall).connect(returnGain).connect(comp);
    // Reusable continuous noise, de-clicked and tapered at the wrap point.
    this.noise=c.createBuffer(1,Math.floor(c.sampleRate*4.93),c.sampleRate);
    const v=this.noise.getChannelData(0);const r=rng(443395);
    // A diffuse pink component favours gentle movement over air hiss.
    let wool=0,fibre=0;
    for(let i=0;i<v.length;i++){
      const x=(r()-.5)*2;
      wool+=.061*(x-wool);fibre+=.35*(x-fibre);
      v[i]=(.23*x+.69*fibre+1.1*wool)*Math.min(1,i/120,(v.length-i-1)/120);
    }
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
  _pan(e) {return (e.x-.5)*(.86)}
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
    const variant=e.id+'-'+name;
    const idx=this.takes[variant]=((this.takes[variant]??-5)+5)%13;
    const key=variant+'-'+idx+'-'+this.opt.intimate,c=this.context;
    if(!this.cache.has(key)){
      if(this.cache.size>=256)this.cache.delete(this.cache.keys().next().value);
      this.cache.set(key,impulse(c,name,idx,e.id,true,this.opt.intimate));
    }
    const source=this._track(c.createBufferSource()),g=c.createGain();
    source.buffer=this.cache.get(key);
    const soft=this.opt.smooth&&(resonators[name][5]>=4200||['snag','peel','seam','curl','rind'].includes(name));
    source.playbackRate.value=name==='pluck'?rate:bound(.85+.37*(rate-1)+.07*e.force+.032*e.speed,.71,1.18);
    const bright=['needle','flint','pin','hard','leaf','ratchet','glass','token','ring','brass','pallet','jet'].includes(name);
    const weight=soft?.62:name==='pluck'?.91:bright?.86:1;
    // Keep the mechanical cues just above the soft contact behind them.
    const pad=name==='pluck'?1:
      e.inspect?(bus==='contact'?.26:.37):
      e.kind==='fit'||e.key==='fixed'||e.key==='aligned'?.32:
      bus==='contact'?.38:bus==='drive'?.53:.54;
    const crisp=this._pack(e.id)?.contacts,studio=this.opt.intimate;
    const clue=e.id===7&&['ratchet','snag'].includes(name)||e.id===9&&['brass','carry'].includes(name)||
      e.id===1&&bus==='drive'&&['steel','pin','brass','felt'].includes(name);
    const scale=!crisp||name==='pluck'?1:clue?1.36:e.inspect?1.1:bright?.94:bus==='drive'?1.11:1;
    g.gain.value=scale*pad*vol*weight*(.73+.34*e.force+.11*e.speed)*(bus==='drive'&&!e.open?.83:1);
    if(studio&&name!=='pluck'){
      const quiet=[1,3,7,9,13,17].includes(e.id);
      g.gain.value*=e.inspect?(bus==='contact'?1.54:2.23):
        bus==='contact'?1.16:bus==='drive'?(quiet?1.33:1.65):quiet?1.22:1.46;
      // A seat acts as its own stop. A body thud over every stop
      // masks the particular lip, spring or rubber ring.
      if(!e.inspect&&e.kind==='fit'&&e.key!=='fixed')g.gain.value*=name==='detent'?.54:.69;
      if(e.key==='fixed'&&bus==='contact'&&vol<=.045)g.gain.value*=.52;
      if(!e.inspect&&e.kind==='press'&&[4,8,15,16].includes(e.id)){
        g.gain.value*=({4:.89,8:.74,15:.79,16:.76})[e.id];
      }
      if(!e.inspect&&e.kind==='turn'&&[9,11,12,14].includes(e.id))g.gain.value*=1.22;
    }
    source.connect(g);
    this._stereo(e,g,this.bus[bus]);
    source.start(this.time+delay);
    const pack=this._pack(e.id);
    // Place a single local mechanical detail at a real contact. Fast teeth
    // retain their own impulses rather than repeating an entire machine clip.
    const ticking=studio&&e.id===18&&!e.inspect&&['pallet','escapement'].includes(name);
    const pool=ticking?pack?.ticks:pack?.taps;
    if(pool?.length&&this.time+delay-this.lastTap>(pool.length>1?.125:.45)&&
      (ticking||allowsTap(e,bus,name))&&vol>=.045){
      const grain=this._track(c.createBufferSource()),level=c.createGain();
      const t=this.time+delay,n=pool.length;
      this.lastTap=t;
      const step=n<4?1:1+idx%(n-1);
      this.lastSample=(this.lastSample+step)%n;
      grain.buffer=pool[this.lastSample];
      grain.playbackRate.value=.84+.07*e.speed+.059*e.force+.034*Math.sin(idx*2.3);
      // Some mechanisms have one strong contact followed by tiny incidental
      // rustles. Change the pressure window on subsequent exposures.
      const loud=(studio?.84:1)*(crisp?(e.id===1?.97:1.14):1.22)*g.gain.value*(e.id===17?.23:e.id===1?.87:1.24);
      level.gain.setValueAtTime(loud,t);
      envelope(level.gain,t+.033+.021*e.force+.001*idx,0,.022);
      grain.connect(level);this._stereo(e,level,this.bus[bus]);
      grain.start(t);
    }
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
  // A light press into the material, then the surface yielding. Nothing
  // can free-run or invent a mechanical tooth.
  _seat(e,gain,delay=0){
    const pack=this._pack(e.id),set=pack?.seats;
    if(!set||!this._listen(e,'contact'))return;
    const c=this.context,t=this.time+delay,seq=this.seatCount=(this.seatCount||0)+1;
    const src=this._track(c.createBufferSource()),f=c.createGain();
    const probe=pack.sites?.[e.inspectIndex],movement=pack.contacts?.get(e.key);
    src.buffer=probe||movement||set[(seq*3+e.id)%set.length];
    src.playbackRate.value=.86+.09*e.force+.065*Math.sin(seq*2.41);
    // The fitting stops at the seat. Let the short contact die away
    // before a quick re-grip, keeping inspection tails separate.
    const volume=gain*(this.opt.smooth?.72:1)*(pack.studio?
      (e.inspect?.13:movement?.31:e.good?.95:.28):(pack.contacts?(e.inspect?1.43:.94):1));
    if(pack.studio){
      f.gain.setValueAtTime(0,t);
      f.gain.linearRampToValueAtTime(volume,t+(e.inspect?.029:movement?.018:.006));
    }else f.gain.setValueAtTime(volume,t);
    envelope(f.gain,t+(e.inspect?.174:.117),0,e.inspect?.049:.035);
    src.connect(f);this._stereo(e,f,this.bus.contact);src.start(t);
  }
  probe(id,site,faulty,amount=1,pan=0,index){
    const items=sites[id],a=bound(amount);
    if(!items||!a||this.sleep)return;
    const idx=index??items.findIndex(([name])=>name.toLowerCase()===String(site).toLowerCase());
    const [,first,normal,fault,ms]=items[idx]||items[0];
    const event=normalize({id,inspect:true,inspectIndex:idx,part:site,open:true,good:!faulty,x:.5+bound(pan,-1,1)*.5,
      force:a,speed:a*.73});
    this._vib(faulty?7:12);
    if(this.opt.mute||!this.output&&!this.unlock())return;
    this._case(event);
    const delay=.001*ms*(1.31-.34*a),strength=Math.sqrt(a);
    const hit=(bus,what,level,at=0,speed=1)=>this._hit(event,bus,what,level*strength,at,speed);
    this._seat(event,.102*strength);
    hit('contact',first,.117);
    hit('drive',profiles[id][0],.065,.007,.84);
    // Compensate for different decay times so an air leak and a short
    // mechanical stop can both be heard at the same volume setting.
    const limit=faulty?(id===4&&idx===1?.060:fault==='air'?.082:fault==='felt'?.129:[12,18].includes(id)?.114:.133):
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
  // Excite the tip against the material and the hand against the handle
  // independently. Keep the dry brush recording clear of handling bumps.
  _implement(e,noise,detail,handling,pan,pack){
    const motion=toolMotion(e.id,e.key)
    if(!motion)return
    const {tool}=motion,[,,hz,lower,grain,bed]=implementsAtBench[tool]
    const c=this.context,[body,panel]=caseModes[e.id]
    const mix=c.createGain(),tip=c.createBiquadFilter(),heel=c.createBiquadFilter()
    mix.gain.value=0
    const send=(src,f,frequency,q,level)=>{
      f.type='bandpass';f.frequency.value=frequency;f.Q.value=q
      const g=c.createGain();g.gain.value=level
      src.connect(f).connect(g).connect(mix)
    }
    const frequency=hz*.8+.2*panel
    const base=lower*.64+body*.36,density=catchesPerSecond[tool]
    const air=grain*(density?.15:.48)
    send(noise,tip,frequency,1.22,air)
    send(noise,heel,base,.78,air*.75)
    let slide
    if(density){
      const textures=this.textures??=new Map(),key=e.id+'-'+tool
      if(!textures.has(key)){
        textures.set(key,friction(c,e.id,tool,frequency,base))
        if(textures.size>10)textures.delete(textures.keys().next().value)
      }
      slide=this._track(c.createBufferSource())
      slide.buffer=textures.get(key)
      slide.loop=true
      const level=c.createGain()
      level.gain.value=grain*(tool==="driver"&&e.id===16?.74:1.17)
      slide.connect(level).connect(mix)
      slide.start(this.time,e.p*slide.buffer.duration)
    }
    // Existing stereo handling has the specific grain of the machine.
    // A low, broad body band fills the gaps between its discrete seats.
    if(handling&&detail&&bed){
      const floor=c.createBiquadFilter()
      send(detail,floor,.72*panel+.28*lower,.74,bed*(pack.studio?.28:.21))
    }
    mix.connect(pan||this.bus.contact)
    return {mix,tip,frequency,tool,slide}
  }
  _toolTravel(e,d,t,grace,speed,ridges,back){
    const {mix,tip,frequency,tool,slide}=d.tool,load=toolLoad(e,tool)
    // The short grip movement at approach and withdrawal is quieter
    // than the tool bearing on the work. Pause even if pointerup is lost.
    const edge=Math.min(e.p,1-e.p)
    const grip=d.cleaning?0:.27*bound(edge/.08)*(1-.7*load)
    const peak=(u,w)=>Math.exp(-(((e.p-u)/w)**2))
    // Lean in, draw the part home, unload. The driver takes up torque
    // progressively while spring jaws have a short squeeze at each end.
    const bite=tool==='driver'?.42+.53*e.p+.17*Math.cos(28*e.p):
      tool==='tweezers'||tool==='pliers'?.27+.78*peak(.235,.08)+.48*peak(.52,.13)+.67*peak(.78,.08):
      .34+.67*peak(.21,.09)+.42*peak(.42,.085)+.61*peak(.705,.13)
    if(slide)envelope(slide.playbackRate,t,(.73+.39*speed+.13*e.force+.09*ridges)*(back?.92:1),.032)
    const body=(load*(slide?bite:1)+grip)*(.62+.61*Math.sqrt(speed))*(.84+.32*e.force)
    const volume=body*(1+.19*ridges)*(back?.82:1)*(this.opt.smooth?.72:1)
    hold(mix.gain,t)
    envelope(mix.gain,t,volume,.016)
    envelope(mix.gain,t+grace,0,.013)
    envelope(tip.frequency,t,frequency*(.84+.28*speed+.14*e.force+.06*ridges),.034)
  }
  _toolClicks(e,g,at){
    const motion=toolMotion(e.id,e.key)
    if(!motion||e.key==='clean'||e.inspect)return
    const {tool,brace}=motion,[tip,grip]=implementsAtBench[tool]
    const forward=e.p>g.p
    // Let the springs in the real ratchet, cutter and pencil lead.
    // A retreat cannot report a new engagement or successful fit.
    if(e.id===16&&tool==='driver'||tool==='pencil'||tool==='blade')return
    const tap=(p,name,gain,rate=1)=>at(p,name,gain*(forward?1.52:.94),'contact',rate)
    if(tool==='stylus'){
      for(const pos of [.13,.63]){
        tap(pos,tip,.067,1.05)
        tap(pos+.235,grip,.044,.89)
      }
      return
    }
    if(brace){
      tap(e.id===1?.12:.105,implementsAtBench[brace][0],.060,.83)
      tap(.90,implementsAtBench[brace][1],.051,.84)
    }
    const pinch=tool==='tweezers'||tool==='pliers'
    if(pinch)tap(.145,grip,.059,.91)
    tap(pinch?.224:.194,tip,.075)
    if(e.kind==='press')return
    if(tool==='probe'){
      tap(.465,grip,.050,.86)
      tap(.665,tip,.069,1.11)
    }
    if(tool==='cup')tap(.72,'rubber',.068,.78)
    tap(pinch?.824:.805,grip,pinch?.063:.052,1.08)
  }
  _drag(e){
    const c=this.context,t=this.time,mat=material(e),[centre,q,gain]=surface[mat];
    const [cells,depth,undertone,volume,width]=weave[mat];
    const [body,air]=caseModes[e.id]||caseModes[1],pack=this._pack(e.id);
    const cleaning=['brush','cloth'].includes(e.kind),machine=motorOn(e);
    const rotor=e.id===19&&e.kind==='test';
    const handling=!cleaning&&!machine&&!rotor&&!!pack?.handling;
    const dry=e.kind==='brush'&&pack?.dry;
    const sweep=pack?.passes?.[this.g?.pass??0]||pack?.brush;
    const writing=e.kind==='write'||e.id===5&&['turn','thread'].includes(e.kind)||
      e.id===20&&['paper','thread'].includes(e.kind);
    const clip=cleaning?sweep:machine?pack?.motor:handling?(writing&&pack.fibres||pack.handling):null;
    // White noise feeds two broad friction bands. No continuous oscillator.
    // Keeping this layer beneath foley protects a brush stroke from holes
    // between the individual sweeps in the source.
    const freq=(.5+body*.00028+air*.000062)*centre;
    const texture=c.createBiquadFilter(),under=c.createGain(),model=c.createGain();
    texture.type='bandpass';texture.frequency.value=undertone;texture.Q.value=.77;
    under.gain.value=volume;
    const noise=this._track(c.createBufferSource()),filter=c.createBiquadFilter(),mix=c.createGain();
    if(rotor&&(!this.shaver||this.shaverClose!==this.opt.intimate)){
      this.shaverClose=this.opt.intimate;
      // Three lobes touch lightly during one turn. The random pressure at
      // each contact excites the cutter and casing, never a pure buzzer.
      const n=c.sampleRate*2;
      this.shaver=c.createBuffer(1,n,c.sampleRate);
      const press=new Float32Array(n),v=this.shaver.getChannelData(0),rnd=rng(511990);
      let phase=0,load=.6;
      for(let i=0;i<n;i++){
        phase+=(this.shaverClose?156:119.4)/c.sampleRate;
        if(phase>=1){phase-=1;load=.64+.36*rnd()}
        press[i]=(rnd()-.5)*((this.shaverClose?.43:.14)+Math.max(0,1-3*phase)*load*(this.shaverClose?.56:1));
      }
      colour(press,v,c.sampleRate,348,3.5,.91);
      colour(press,v,c.sampleRate,987,3.3,.42);
      colour(press,v,c.sampleRate,2430,1.6,.32);
      for(let i=0;i<n;i++)v[i]*=Math.min(1,i/90,(n-1-i)/90);
      level(v,.19,.86);
    }
    noise.buffer=rotor?this.shaver:this.noise;noise.loop=true;
    filter.type='bandpass';filter.Q.value=q;filter.frequency.value=freq;
    // Long air-like sweeps make a sealed housing sound as if it leaks.
    // Keep only the soft lower band of its guide, with a little more
    // texture where two exposed surfaces actually rub.
    const rubbing=['write','thread','paper'].includes(e.kind);
    const quietDrive=[1,3,4,7,9,12,14,17].includes(e.id);
    const driveGain=quietDrive?.077:e.id===16?.203:.146;
    model.gain.value=rotor?1.27:cleaning?(clip?.046:.70):
      handling?(rubbing?.23:.042):rubbing?(e.kind==='write'?.51:.35):clip?.14:driveGain;
    if(this.opt.intimate)model.gain.value*=rotor?.51:clip?(cleaning?.42:rubbing?.48:.28):.67;
    if(dry)model.gain.value*=.34;
    noise.connect(filter).connect(model);noise.connect(texture).connect(under).connect(model);
    const edge=c.createBiquadFilter();
    edge.type='lowpass';edge.Q.value=-3;
    edge.frequency.value=cleaning?3000:mat==='nib'?4100:rubbing?3290:
      rotor?3650:e.kind==='press'?1170:1680;
    model.connect(edge).connect(mix);
    mix.gain.value=0;
    const pan=this._stereo(e,mix,this.bus.contact);
    noise.start(t,(t*.776+e.id*.12)%noise.buffer.duration);
    let detail,nap,drift=0;
    if(clip){
      detail=this._track(c.createBufferSource());
      detail.buffer=clip;detail.loop=true;
      const send=c.createGain();
      const focus=[1,2,3,4,5,7,12,13,14,16,17].includes(e.id);
      const loading=e.kind==='fit'?3.35:rubbing?.96:action(e)?(focus?1.22:1.91):1.75;
      const fabric=e.kind==='cloth';
      const brushing=pack.handling?(fabric?.76:1.01):fabric?1.38:1.83;
      send.gain.value=handling?loading:cleaning?brushing:pack.handling&&[6,10].includes(e.id)?(e.id===6?1.58:1.64):e.id===6?1.83:1.99;
      if(pack.contacts){
        // Light drag beneath the free mechanism. A moving nib carries
        // the local paper grain and leaves the bearing sound behind.
        send.gain.value*=cleaning?(fabric?1.32:1.07):
          machine?(e.id===11?.73:.9):rubbing?(e.id===4?1.02:1.15):e.kind==='fit'?1.02:
          action(e)?([7,9].includes(e.id)?.81:[1,2,4,5,8,16,18,20].includes(e.id)?1.12:1.38):1.18;
      }
      if(pack.studio){
        send.gain.value*=cleaning?napLevel[e.id]*(fabric?.92:.81):machine?(e.id===6?.58:e.id===11?.47:.79):
          writing&&pack.fibres?(e.id===5?.47:.85):rubbing?.65:e.kind==='fit'?(.22+.035*(e.id%3)):action(e)?.24:.22;
      }
      if(dry)send.gain.value*=hairLevel[e.id];
      const bristles=c.createBiquadFilter();
      bristles.type='lowpass';
      bristles.frequency.value=pack.contacts?(cleaning?(pack.studio?10900:12100):writing?(mat==='laid'?11100:8600):
        machine?8500:handling?(rubbing?9200:e.kind==='fit'?8400:6400):7200):handling?(rubbing?4400:3050):cleaning?(pack.handling?5800:3240):3900;bristles.Q.value=-3;
      if(dry)bristles.frequency.value=7400;
      if(cleaning){
        const rub=c.createBiquadFilter();rub.type='highpass';rub.frequency.value=pack.studio?155:e.kind==='cloth'?255:210;rub.Q.value=-4;
        detail.connect(rub).connect(bristles);
      }else detail.connect(bristles);
      bristles.connect(send).connect(mix);
      const take=this.transports=(this.transports||0)+1;
      // Preserve the three recorded passes when regripping at a reversal.
      // A fresh entry into the fibres on every pass. The fine contact
      // drifts against the longer strokes and follows the same gain gate.
      // The new hair recordings already contain flex and release. Keep
      // handling transients out of these strokes, including on regrip.
      if(dry)drift=.026*Math.sin(2.4*take+.7*e.id);
      if(cleaning&&!dry&&pack.handling){
        drift=.039*Math.sin(2.4*take+.7*e.id);
        nap=this._track(c.createBufferSource());
        nap.buffer=pack.handling;nap.loop=true;
        nap.playbackRate.value=.66+.17*Math.sin(take*1.5+e.id);
        const fine=c.createGain();
        fine.gain.value=pack.studio?.023:pack.contacts?(e.kind==='cloth'?.235:.157):e.kind==='cloth'?.43:.38;
        nap.connect(fine).connect(bristles);
        nap.start(t,(take*1.442+e.p*3.4)%nap.buffer.duration);
      }
      detail.playbackRate.value=cleaning?1.036+drift:.92;
      const offset=cleaning?.006*((take*7)%11):
        machine&&e.id===6&&pack.handling?.09*Math.sin(take*1.63)+.09:(take-1)*1.859;
      detail.start(t,(e.p*clip.duration+offset)%clip.duration);
    }
    const tool=this._implement(e,noise,detail,handling,pan,pack);
    return {noise,filter,mix,detail,nap,drift,dry,handling,writing,rotor,cleaning,machine,freq,gain,pan,tool,
      mat,cells,depth,texture,undertone,width};
  }
  _silence(t) {
    const d=this.g?.drag;if(!d)return;
    hold(d.mix.gain,t);envelope(d.mix.gain,t,0,.014);
    if(d.tool){hold(d.tool.mix.gain,t);envelope(d.tool.mix.gain,t,0,.012)}
    d.tool?.slide?.stop(t+.125);d.noise.stop(t+.125);d.detail?.stop(t+.125);d.nap?.stop(t+.125);this.g.drag=null;
  }
  touch(event) {
    const e=normalize(event),[shell,grip]=profiles[e.id]||profiles[1];
    if(this.g) this._silence(this.time);
    this._case(e);
    const fresh=(e.kind==='brush'||e.kind==='cloth')&&e.p<.001;
    const counter='pass-'+e.id;
    if(fresh)this.takes[counter]=((this.takes[counter]??-1)+1)%3;
    this.g={e,p:e.p,t:this.time,stroke:false,travel:0,pass:this.takes[counter]??0};
    const hand={brush:'dust',cloth:'fabric',oil:'rubber',paper:'paper',thread:'fabric',write:'paper',fit:join[e.id],dial:grip,look:'fabric',lift:grip};
    const touched=e.key==='wind'&&e.id===18?'creak':
      e.kind==='thread'&&e.id===8?'wire':e.kind==='thread'&&e.id===20?'paper':
      e.kind==='write'&&e.id===10?'woodchip':
      e.kind==='turn'&&e.id===17?'hard':
      hand[e.kind]||grip;
    // A feathering contact keeps the next mechanism's variation in sequence.
    const feather=e.kind==='brush'&&this._pack(e.id)?.dry;
    this._hit(e,'contact',touched,feather?.005:['brush','cloth','look'].includes(e.kind)?.029:e.kind==='fit'?.042:action(e)?.034:.044);
    if(e.id===3&&e.kind==='lift')this._hit(e,'drive','leaf',.069,.023,.9);
    if(e.id===7&&e.kind==='thread')this._hit(e,'contact','vinyl',.058,.015,1.25);
    if(e.id===10&&e.kind==='fit')this._hit(e,'contact','walnut',.073,.015,1.22);
    if(e.id===11&&e.kind==='snap')this._hit(e,'drive','spring',.058,.012,1.45);
    if(e.id===15&&e.kind==='slide')this._hit(e,'drive','ring',.046,.009,1.35);
    if(['press','snap'].includes(e.kind))this._hit(e,'drive',shell,.017,.011,.92);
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
    if(kind==='cloth'||kind==='brush')return;
    this._toolClicks(e,g,at);
    if(this.opt.intimate&&key==='fixed'){
      for(const [place,mat,weight] of seats[id][1]){
        at(place,mat,forward?weight:weight*.73,'contact',forward?1:.83);
      }
    }
    // First take-up of slack. The handle only loads once during a turn.
    if(!g.takenUp&&this._pack(id)?.contacts?.has(key)&&
        ['look','write','turn','wind','pluck'].includes(kind)){
      g.takenUp=true;
      this._seat(e,kind==='write'?.016:kind==='look'?.019:.035);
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
          // The guide rubs through the rounded end without moving the work.
          if(!loaded){
            at(.43,'seam',.079,'result',.81);
            at(.47,'twill',.085,'contact',.72);
          }
          at(.37,loaded?'cam':'snag',this.opt.intimate&&!loaded?.091:.08);
          if(this.opt.intimate&&loaded)at(.47,'cam',.055,'drive',.75);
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
        if(key==='row'||key==='finish'){
          // The loose loop leaves the guide without pulling the yarn taut.
          for(const pos of [.12,.34,.67,.89]){
            if(this.opt.intimate&&!loaded&&pos===.89)continue;
            at(pos,'twill',.059,'contact',.81);
          }
        }
        break;
      case 6:
        if(key==='rock')at(.53,'walnut',.079,'contact',1.4);
        else if(kind==='turn')for(let j=0;j<8;j++){
          if(!loaded&&j===4){
            at(.56,'hinge',.072,'drive',.81);
            continue;
          }
          at((j+.35)/8,'rind',.027,'result');
          if(j===4||j===7)at((j+.69)/8,'curl',.049,'result',.91+j*.029);
        }
        break;
      case 7:
        if(['emboss','first','check'].includes(key)&&forward&&!e.latched){
          const text=key==='emboss'?String(e.value||'TOOLS').slice(0,9):'KK',count=text.length;
          for(let i=0;i<count;i++){
            at((i+.50)/count,'vinyl',this.opt.intimate?.119:.136,'result');
            at((i+.53)/count,'hard',.099,'drive',.84);
            // A slipping roller cannot index the next letter.
            if(loaded)at((i+.81)/count,'ratchet',this.opt.intimate?.136:.119);
            else if(!i)at((i+.61)/count,'snag',this.opt.intimate?.093:.073);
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
          if(this.opt.intimate){
            // The shaft still turns on a slip. Only a fresh face sheds a curl.
            const engaged=loaded&&e.good;
            if(engaged||!i)at((i+.45)/6,'woodchip',.070,'result');
            if(engaged)at((i+.72)/6,'flint',.040,'result',.81);
            else at((i+.33)/6,'rubber',.080,'drive',.82);
            if(loaded)at((i+.92)/6,'detent',.094);
            else at((i+.92)/6,'shoe',.056,'drive',.78);
            continue;
          }
          if(loaded){
            at((i+.45)/6,'woodchip',.052,'result');
            at((i+.72)/6,'flint',.036,'result',.81);
          }else{
            // The pencil is slipping. Only the first edge shaves wood.
            if(i===0)at(.45/6,'woodchip',.049,'result');
            at((i+.33)/6,'rubber',.064,'drive',.82);
          }
          at((i+.92)/6,loaded?'detent':'snag',.046);
        }
        break;
      case 11:
        if(kind==='turn'){
          at(.24,loaded?'ferrule':'snag',this.opt.intimate?.081:.069);
          at(.74,loaded?'ferrule':'snag',this.opt.intimate?.074:.059,'drive',.88);
          if(this.opt.intimate&&key==='finish'){
            // Each end of spool travel takes up the line or slips at the guide.
            at(.285,loaded?'twine':'snag',loaded?.045:.060,'result',.82);
            at(.785,loaded?'twine':'snag',loaded?.036:.054,'result',.97);
          }
        }
        break;
      case 12:
        if(key==='probe'&&forward){at(.31,'ratchet',.088);at(.66,'shoe',.09)}
        if(['low','middle','finish','drive'].includes(key)){
          at(.08,'iron',.079);
          if(!loaded)at(.56,'shoe',.081,'drive',.75);
        }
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
        // A strip behind the platen cannot peel away from inked type.
        if(this.opt.intimate&&kind==='press'&&e.latched&&!forward&&
          (key==='arrival1'||key==='arrival2')){
          if(loaded&&e.good)at(.80,'wick',.093,'result',.82);
          else at(.67,'curl',.065,'contact',.82);
        }
        break;
    }
  }
  move(event) {
    const e=normalize(event),t=this.time;
    if(!this.g)this.touch({...e,p:0});
    const g=this.g,delta=e.p-g.p,dist=Math.abs(delta);
    if(!dist||dist<.0001&&e.p!==1&&e.p!==0)return;
    const speed=bound(e.speed,.04),load=e.kind==='press'?e.p:.43;
    if(this._listen(e,'contact')){
      // A held finger silences the contact. On moving again, pick up the
      // original surface at the stopped position, even after a long hold.
      // A late download may join an active stroke here, never by itself.
      const prior=g.drag;
      const pack=this._pack(e.id)
      if(prior&&(t-g.t>.26||!prior.rotor&&!prior.detail&&(pack?.handling||prior.cleaning&&pack?.brush)||
        e.kind==='brush'&&!prior.dry&&pack?.dry))this._silence(t);
      const d=g.drag||=this._drag({...e,p:g.p});
      const rough=!e.clean&&!e.good,drag=rough?1.065:1;
      const friction=d.cleaning||e.kind==='write';
      // Fibres are pinned to position. A reverse pass settles the nap. The
      // swipe changes contact area much more than pitch.
      const phase=e.p*d.cells*Math.PI*2+e.id*.754;
      const ridges=.52*Math.sin(phase)+.31*Math.sin(phase*.463+.57)+.17*Math.sin(phase*1.71);
      const scale=d.depth*(d.cleaning?.16:rough?1.14:.83);
      const reverse=d.cleaning?(e.p>1/3&&e.p<2/3?.91:1):delta<0?(friction?.85:.79):1;
      // The cutter keeps spinning under a slipping pencil, but the wood
      // loses contact on the flat side once per revolution.
      const slip=e.id===10&&e.kind==='turn'&&!e.good;
      const free=this.opt.intimate?.60:.21;
      let stops=slip?free+(1-free)*(.5+.5*Math.cos(e.p*12*Math.PI)):e.id===19&&d.mat==='shear'&&!e.good&&e.p>.38&&e.p<.62?.24:1;
      // Ease off as the feed, slide or pawl misses its mark. A healthy
      // neighbouring part carries on. The tool never introduces a free tick.
      if(!e.good&&action(e)){
        const losing=(at,spread)=>{
          const q=bound(1-Math.abs(e.p-at)/spread);
          return 1-.87*q*q*(3-2*q);
        };
        if(e.id===2)stops*=losing(.39,.075);
        if(e.id===5)stops*=losing(42/48,this.opt.intimate?.045:.041);
        if(e.id===6&&e.key!=='rock'){
          // The arm misses one side of the fruit. The gear clicks continue
          // as the blade clears the skin and picks up the ribbon again.
          const gap=bound((Math.abs(e.p-.55)-.061)/.044);
          stops*=.057+.943*gap*gap*(3-2*gap);
        }
        if(e.id===7&&e.kind==='press'&&e.p>.3)stops*=.74;
        if(e.id===9&&e.kind==='turn')stops*=losing(.84,.079);
        if(e.id===11)stops*=losing(.25,.068)*losing(.75,.068);
        if(e.id===12)stops*=losing(9/16,.135);
        if(e.id===16)stops*=losing(6/11,.122);
      }
      const width=d.width*(.65+e.force*.57);
      const dryNib=e.id===4&&e.key==='dry'&&e.p>.28?1.15:1;
      const pressure=(d.cleaning?.87+.38*Math.sqrt(speed):.60+.62*Math.sqrt(speed))
        *(.84+e.force*.31)*(.85+load*.25)*drag;
      const strength=d.cleaning?(e.kind==='cloth'?.92:1.11)*
        brushLoad(e):
        friction?1.06:action(e)?dragWeight[e.id]:e.kind==='look'?.25:
        ['fit','dial','lift'].includes(e.kind)?.41:.66;
      if(this.opt.intimate&&e.kind==='turn'){
        // The cutter clears the wood between bites. The bearing keeps turning.
        if(e.id===10)stops*=.50+.36*(.5-.5*Math.cos(e.p*12*Math.PI));
        // A crest at the cam lifts each latch. Let the wool trail the ticks.
        if(e.id===5)stops*=.65+.11*(.5-.5*Math.cos(e.p*96*Math.PI));
      }
      const area=d.handling&&e.id===4&&e.kind==='press'&&!e.good?.61:1;
      // Wind around the seal only while the push rod moves. A regrip
      // resumes at the same lip. The vent itself fires once on contact.
      if(this.opt.intimate&&e.id===4&&e.kind==='press'&&!e.good&&
          delta>0&&e.key==='fill')stops*=1+.72*Math.exp(-(((e.p-.55)/.18)**2));
      // A ferrule clears its guide before the spring takes up load.
      // The brush lifts its tips at both ends of each of its three sweeps.
      let contact=1;
      if(this.opt.intimate){
        const peak=(p,w)=>Math.exp(-(((e.p-p)/w)**2));
        if(d.cleaning){
          const load=Math.abs(Math.sin(3*Math.PI*e.p));
          contact=d.dry?(.18+.99*load**.66)*(1+.60*(brushLoad(e)-.98)):
            (.245+.90*load**.61)*(1+.91*(brushLoad(e)-.98));
        }else if(e.key==='fixed'&&d.handling){
          contact=.013;
          for(const [p,w,pressure] of seats[e.id][0])contact+=pressure*peak(p,w);
        }else if(d.handling&&!d.writing&&!['thread','paper'].includes(e.kind)){
          contact=e.kind==='fit'?
            .029+.94*peak(.89-(e.id%5)*.036,.053+.014*(e.id%4))+
            .59*peak(.19+.025*(e.id%7),.036+.011*(e.id%5)):
            e.kind==='press'?(e.id===4&&!e.good?1.16:
              [1,4,16].includes(e.id)?.18+.78*peak(.56,.32):.06+.49*peak(.73,.22)):
            e.kind==='turn'?(e.id===14?.84:.44):.08+.68*peak(.28,.16)+.79*peak(.81,.11);
        }
      }
      const level=contact*area*strength*d.gain*pressure*(friction&&this.opt.smooth?.70:1)
        *(1+scale*ridges)*reverse*stops*dryNib;
      hold(d.mix.gain,t);envelope(d.mix.gain,t,level,d.cleaning?.026:.018);
      // A modest grace interval covers uneven mobile frame delivery. A
      // stopped finger rapidly fades out even with a missing pointerup.
      const grace=Math.max(d.cleaning?.058:.045,Math.min(.15,t-g.t)*1.15);
      envelope(d.mix.gain,t+grace,0,d.cleaning?.021:.015);
      if(d.tool)this._toolTravel(e,d,t,grace,speed,ridges,delta<0);
      const grain=(1+.041*Math.sin(e.p*47)+.024*Math.sin(e.p*81)+scale*.17*ridges)*dryNib;
      const rel=(.77+.33*speed+.13*load)*(delta<0?.93:1);
      envelope(d.texture.frequency,t,d.undertone*rel*grain,.028);
      envelope(d.filter.Q,t,surface[d.mat][1]*(1.02-.44*width),.032);
      envelope(d.noise.playbackRate,t,rel*(1.06-.17*width),.039);
      envelope(d.filter.frequency,t,d.freq*(.69+speed*.32+load*.25)*grain*drag,.028);
      if(d.detail)envelope(d.detail.playbackRate,t,d.cleaning?1.031+.024*speed+d.drift+
        (d.dry?.061*(e.force-.53)+.025*Math.sin(13*e.p+e.id):d.nap?.037*Math.sin(13*e.p+e.id+d.drift*56)+.043*(e.force-.53):0):
        .89+.08*speed+.05*load+(delta<0?-.052:.02),.078);
      if(d.pan)envelope(d.pan.pan,t,this._pan(e),.034);
    }
    this._path(e,g,t);
    const [,,,tooth,count,missing]=profiles[e.id]||profiles[1];
    let divisions=0;
    if(e.kind==='dial'){
      // Choosing a colour makes no extra tooth clicks.
      divisions=e.key==='style'?0:e.key==='aligned'?1:e.id===1?4:e.id===14?3:2;
    }
    else if(['turn','wind','test','press','pluck'].includes(e.kind))divisions=count;
    if(e.id===3&&e.kind==='turn')divisions=5;
    if(e.id===4&&e.kind==='turn')divisions=3;
    if(e.id===7&&e.key==='wheel')divisions=10;
    if(e.id===8&&e.kind==='thread')divisions=4;
    if(e.id===15&&e.kind==='slide')divisions=5;
    if(e.id===11&&e.kind==='snap')divisions=0;
    if(e.id===19&&e.kind==='test')divisions=25;
    if(e.id===14&&e.kind==='turn')divisions=0;
    if(e.id===17&&e.kind==='turn')divisions=3;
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
      if(e.kind==='dial'){
        this._hit(e,'drive',dialContact[e.id],.057,offset,delta<0?.84:1.13);
      }else if(!e.good&&k===missing&&e.id!==13&&!(e.id===6&&e.key==='rock')&&
               !(this.opt.intimate&&e.id===15&&e.fixed)){
        if(!(this.opt.intimate&&(e.id===5||e.id===15&&e.kind==='press'&&delta<0)))this._hit(e,'drive','snag',.047,offset,.82);
      }else{
        this._tooth(e,k,tooth,offset,delta);
      }
    }
    if(n&&e.kind!=='brush'&&(e.kind==='dial'||count<=10))this._vib(6);
    if(e.id===4&&!e.good&&e.kind==='press'&&g.p<.53&&e.p>=.53)
      this._hit(e,'drive','air',this.opt.intimate?.036:.074,0,1.32);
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
        const boundGuide=!(this.opt.intimate?(e.fixed??e.good):e.good)&&k>=12&&k<=16;
        h('needle',boundGuide?(this.opt.intimate?.024:.037):.068,0,ratio);
        if(['sew','sample'].includes(e.key)||!e.key){
          const slipped=boundGuide;
          h('seam',slipped?.026:.057,slipped?.038:.004,slipped?.81:1.05,'result');
        }
        if(!e.fixed&&k===13)h('snag',.092,.057,.89);
        if(k%2===0)h('iron',.031,.021,1.18);return;
      case 3: h('rubber',.043,0,ratio*.9);return;
      case 4: h('celluloid',.044,0,ratio*1.45);return;
      case 5:
        if(this.opt.intimate){
          // Small increases in tension as the marked loop approaches.
          h('pin',k>=40&&k<=44?.082:.064,0,ratio);return;
        }
        break;
      case 6:
        if(e.key!=='rock'&&!/wood|test piece/.test(label(e))&&
          !(!e.good&&k===5))h('peel',.032,.004,ratio,'result');
        h('ratchet',.039,0,ratio);return;
      case 8: h('bearing',.044,0,ratio*.89);return;
      case 9: h('detent',.042,0,ratio*.86);return;
      case 10:
        if(k%2===0)h('pin',.044,.005,ratio*.7);break;
      case 11:
        if(k===5||k===11)h(e.good?'air':'snag',.034,.006,1.53,'result');
        h('bearing',.026,0,ratio);return;
      case 12:
        if(['low','middle','finish','drive'].includes(e.key)){
          const skip=!e.good&&k>=9&&k<=11;
          h('bearing',skip?.011:.033,0,ratio);return;
        }break;
      case 13:
        if(e.kind==='wind'){h('ratchet',.06,0,ratio*1.44);return}
        h('whir',.019,0,1.18);
        return;
      case 15:
        if(this.opt.intimate&&e.kind==='press'){
          // One ring travels down the rails. No ring on handle return.
          if(!e.fixed||e.key==='press'){if(delta>0)h('shoe',.044,0,ratio)}
          else if(delta>0)h(k===1?'ring':'ferrule',k===1?.070:.045,0,ratio);
          else if(k===1)h('hinge',.034,0,ratio);
          return;
        }
        if(e.key==='press')h('shoe',.052,0,ratio);
        else h('ring',.044,0,ratio*1.16);
        return;
      case 16:
        if(e.kind==='press'&&delta>0){
          if(!e.good&&k===7)return;
          if(k%2)h('zip',.069,0,ratio*1.13);
          return;
        }
        if(k%3===1)h('zip',.063,0,ratio*1.23);break;
      case 17:
        if(k===1||k===2){
          h('candy',.042,.008,ratio*1.28);h('candy',.027,.037,ratio*.96);
        }
        h('buckle',.052,0,ratio*.86);return;
      case 18:
        if(e.kind==='wind'){h('ratchet',.056,0,ratio*1.25);return}
        h(k%2?'pallet':'escapement',.063,0,k%2?1.11:.83);return;
      case 19:
        if(e.kind!=='wind'){
          // Coupling loses purchase while the gear train stays in motion.
          h('bearing',.011,0,.77);
          if(e.key==='probe'||!e.good&&(k%5===0||k>=10&&k<=15))return;
          h(e.key==='run'?'whir':'fibre',k%6===1?.051:.024,0,ratio,'result');return;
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
    // Align the short recorded surface detail to the physical stop.
    // A released partial motion never produces an impact or a print.
    const actual=this._pack(e.id)?.contacts?.has(e.key);
    if(actual&&e.kind!=='fit'&&e.key!=='aligned'&&e.key!=='fixed'&&
        !['look','write','pluck','turn','wind'].includes(e.kind)){
      const reduced=this.opt.intimate&&[8,15,20].includes(e.id);
      this._seat(e,action(e)?(reduced?(e.fixed?.037:.018):.055):['thread','paper'].includes(e.kind)?.044:.068);
    }
    if(!action(e)){
      if(e.kind==='fit'||e.key==='fixed'||e.key==='aligned')this._seat(e,e.good?.125:.092);
      if(this.opt.intimate&&e.key==='fixed'){
        // Leave the actual local seat audible. Only the housing's
        // reaction and a very light detent follow it. A missed lip
        // scrapes and stops short of this contact.
        const [,,caseSound,level]=seats[e.id];
        if(e.good){
          h(caseSound,level,.011,.92,'drive');
          h('detent',.017,.037,.79,'drive');
        }else{
          h('shoe',.071,.009,.91,'drive');
          h('snag',.092,.049,.84,'contact');
        }
        this._vib(e.good?17:9,e.good?19:0);
        return;
      }
      if(e.key==='fixed'||e.key==='aligned'){
        h(e.good?'detent':'shoe',.081,.019,.89,'drive');
        if(!e.good)h('snag',.068,.045,.81,'contact');
      }
      if(e.kind==='fit'){
        h(/seal|rubber|sac/.test(label(e))?'rubber':join[e.id],.095,0,1,'contact');
        h(shell,.068,.011,.91,'drive');if(e.good)h(dialContact[e.id],.046,.031,1.09,'drive');
        this._vib(e.good?17:9,e.good?19:0);
      }else if(e.kind==='oil'){h('drop',.05,0,.97,'contact')}
      else if(e.kind==='lift'||e.kind==='slide'){h(join[e.id],.080,0,.9,'contact');h(shell,.061,.023,.87,'drive')}
      else if(e.kind==='thread'){
        h(({7:'vinyl',8:'wire',20:'paper'})[e.id]||'fabric',.105,0,1,'contact');
        h(({2:'button',5:'twine',7:'hard',11:'bail',15:'ring',20:'buckle'})[e.id]||'pin',.063,.017,1.08,'drive');
      }
      else if(e.kind==='write'){h(e.key!=='dry'?'paper':'snag',.034,0,1.05,'contact')}
      else if(e.kind==='dial'){
        if(e.key==='style'){h(join[e.id],.036,0,.91,'contact');return}
        h(({3:'rubber',4:'glass',7:'button',9:'cam',14:'flap',16:'detent',17:'buckle',18:'pallet',20:'cam'})[e.id]||'brass',.12,0,1.11,'drive');
        this._vib(13);
      }
      else if(e.kind==='paper'){h('paper',.094,0,.83,'contact')}
      // The bristles themselves trail off on release. No end-of-pass click.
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
        h('paper',this.opt.intimate?.112:.134,.022,1.44);
        h('felt',this.opt.intimate?.126:.163,.032,1.18);
        this._vib(18);return;
      }
      if(key==='form'){h('snip',.117,0,.88,'drive');h('wire',.124,.024,1.27);h('iron',.106,.046,.91);return}
    }
    if(e.id===9&&(e.kind==='press'||key==='sum')){
      h('hard',.104);h('cam',.086,.016,.89,'drive');
      this._vib(9);return;
    }
    if(e.id===11&&e.kind==='turn'&&key){
      h('bearing',.054,0,.86,'drive');h(e.fixed?'twine':'snag',.045,.026,1.38);
      this._vib(9);return;
    }
    if(e.id===12&&key==='probe'){h('shoe',.095,0,1,'drive');return}
    if(e.kind==='wind'&&key){
      h(dialContact[e.id],.10,0,1,'drive');h(shell,.076,.016,1.14,'drive');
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
    if(![1,13,19].includes(e.id)&&!(this.opt.intimate&&[5,15,20].includes(e.id)))h(shell,.028,.009,.91,'drive');
    switch(e.id){
      case 1:
        h('felt',.139,0,1.04);h('walnut',.164,.004,.92);h('iron',.09,.007,.85,'drive');
        if(this.g)this.g.wheels=e.wheels??(e.good?3:2);
        else this._advance(e,e.wheels??(e.good?3:2),0);
        this._vib(34,27);break;
      case 2:
        h('needle',.083);h('felt',.105,.007,1.37);h(e.good?'steel':'snag',.069,.018,.91,'drive');
        this._vib(10);break;
      case 3:
        h('iris',.133,0,1,'drive');h('leaf',.09,.012,1.21);h('leaf',.076,.032,.91);
        h(e.good?'steel':'snag',.094,e.good?.112:.202,.79,'drive');
        if(e.good)h('iris',.067,.116,1.34);
        this._vib(e.good?16:9,23);break;
      case 4:
        if(this.opt.intimate&&e.key==='fill'){
          h('rubber',.087);
          h('air',e.good?.047:.069,.024,e.good?.96:1.13);
          if(e.good){h('drop',.082,.133,.78);h('drop',.057,.235,1.11)}
          this._vib(8);break;
        }
        h('rubber',.099);h('air',e.good?.059:.121,.018,e.good?.91:1.26);
        if(e.good&&(!e.key||e.key==='fill')){h('drop',.066,.13,.77);h('drop',.043,.236,1.27)}
        this._vib(8);break;
      case 5:
        if(this.opt.intimate&&e.kind==='turn'){
          h('fabric',.068);h('drum',.035,.018,1.07,'drive');
          this._vib(11);break;
        }
        h('fabric',.074);h('drum',.046,.012,1.07,'drive');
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
        if(this.opt.intimate&&e.key==='fasten'){
          // The sheath dampens the cut. The two legs finish against
          // the curved anvil in a brief stagger after piercing the stack.
          h('snip',.116,0,.91,'drive');h('wire',.063,.013,.92);
          h('paper',.105,.033,1.36);h('crimp',.109,.056,1.15);
          h('steel',.082,.063,1.10);h('steel',.091,.091,.97);
          this._vib(24,18);break;
        }
        h('snip',.132,0,.87,'drive');h('wire',.063,.01,.92);
        h('paper',.114,.024,1.6);h('crimp',.118,.034,1.2);
        if(e.good){h('steel',.085,.034,1.14);h('steel',.093,.042,.96)}
        this._vib(24,18);break;
      case 9:
        h('hard',.077);h('carry',.091,.060,.85);h('carry',.089,.116,1.02);
        if(e.good)h('brass',.091,.170,1.34);
        this._vib(13);break;
      case 10:
        if(this.opt.intimate&&(key==='sharpen'||key==='crank')){
          if(e.good){h('woodchip',.077);h('dust',.063,.066,.87)}
          else h('rubber',.065,.035,.77,'drive');
          h('walnut',.069,.021,.87,'drive');this._vib(9);break;
        }
        h('woodchip',.135);h(e.good?'walnut':'snag',.096,.013,1.17,'drive');
        h('dust',.074,.071,.74);h('woodchip',.056,.095,.87);
        this._vib(9);break;
      case 11:
        h('bail',.104,0,1.08,'drive');h('spring',.067,.01,1.56,'drive');
        h(e.good?'air':'snag',.083,.023,1.27);this._vib(15);break;
      case 12:
        h('bearing',.096,0,1.02,'drive');h(e.good?'iron':'snag',.107,.02,.9);
        if(e.good)h('ratchet',.125,.099,.78);
        this._vib(e.good?18:9,e.good?0:29);break;
      case 13:
        h('whir',.023,0,1.17,'drive');
        h(e.good?'walnut':'snag',.016,.014,1.27);
        this._vib(7);break;
      case 14:
        h('buckle',.047,0,1.1,'drive');
        if(!(e.good||e.fixed)){
          h('snag',this.opt.intimate?(this.opt.smooth?.114:.089):.074,.038,.92);
          h('paper',this.opt.intimate?.062:.045,.158,.8);
        }else h(e.good||e.fixed?'flap':'snag',this.opt.intimate?.099:.108,.063,1.04);
        if((e.good||e.fixed)&&(e.key==='hour'||e.key==='check'||/hour|01:00|1:00|roll/.test(label(e))))h('flap',.093,.165,.78);
        this._vib(12);break;
      case 15:
        if(this.opt.intimate&&(e.key==='set'||e.key==='scrap')){
          h('iron',.119,0,.88,'drive');
          if(e.fixed){
            h('crimp',.131,.029,.89);
            h(e.good?'ring':'snag',.072,.067,.85,'drive');
          }
          h('felt',e.fixed?.092:.172,.043,.91);
          this._vib(24);break;
        }
        h('ring',.087,0,.93,'drive');h('iron',.133,.014,.89,'drive');
        h(e.good?'crimp':'snag',.183,.019,.96);h('felt',.105,.023,.91);
        this._vib(24);break;
      case 16:
        h('zip',.095,0,1.24,'drive');h(e.good?'brass':'snag',.102,.018,.92);
        if(e.good)h('walnut',.108,.026,1.62);
        this._vib(e.good?17:10,e.good?0:24);break;
      case 17:
        h('iron',this.opt.intimate&&!e.good?.141:.115,0,.78,'drive');h('hard',.079,.013,1.34,'drive');
        if(e.good){h('candy',this.opt.intimate?.109:.128,.128,.86);h('drum',this.opt.intimate?.091:.110,.135,1.15);h('candy',this.opt.intimate?.059:.074,.234,1.04);h('candy',.031,.283,1.14)}
        this._vib(14);break;
      case 18:
        h('pallet',.094,0,.76,'drive');h(e.good?'flag':'snag',this.opt.intimate&&e.good?(this.opt.smooth?.110:.128):.149,.019,.94);
        if(e.good)h('spring',.054,.033,1.51,'drive');
        this._vib(14);break;
      case 19:
        h('whir',.046,0,.91,'drive');h(e.good?'fibre':'snag',.054,.007,1.27);
        if(e.good){h('fibre',.053,.017,.86);h('fabric',.034,.067,1.45)}
        this._vib(10);break;
      case 20:
        if(this.opt.intimate&&e.key==='transfer'){
          // Test the fresh ribbon against a loose blotter, without indexing a ring.
          h('felt',.085,0,.86);h('wick',.100,.027,.80);
          h('paper',.062,.089,.91);this._vib(13);break;
        }
        if(this.opt.intimate&&(e.key==='arrival1'||e.key==='arrival2')){
          h('drum',.090,0,.92,'drive');h('brass',.054,.024,1.22,'drive');
          if(e.fixed&&e.good){
            h('type',.127,.076,1.03);
            h('paper',.074,.096,.94);
          }else{
            h('felt',.114,.076,.83);
            h('paper',.058,.151,.73);
          }
          this._vib(21);break;
        }
        h('drum',.103,0,.92,'drive');h('brass',.058,.024,1.22,'drive');
        h(e.good?'type':'felt',.115,.074,1.03);h('paper',.082,.094,.94);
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
        h('spring',.036+rush*.027,delay,1.03,'drive');
        h(e.good?'steel':'felt',.048+rush*.06,delay+.03,1.07,'drive');
      }else if(e.id===4&&e.kind==='turn'){h('celluloid',.053,delay,.94,'drive')}
      else if(e.id===4){h('air',.046,.016,.85);h('celluloid',.058,delay,.83,'drive')}
      else if(e.id===5)h('fabric',.039,0,.92);
      else if(e.id===7&&e.kind==='press')h('vinyl',.059,delay,.90,'drive');
      else if(e.id===8&&e.kind==='press')h('bearing',.045,delay,.86,'drive');
      else if(e.id===15&&e.kind==='press')h('hinge',.047,delay,.95,'drive');
      else if(e.id===16&&e.kind==='press')h('ferrule',.042,delay,.94,'drive');
      else if(e.id===20&&e.kind==='press')h('paper',.052,delay,.77);
    }else if(g.travel>.07&&!['brush','cloth','look'].includes(e.kind))h(({write:'paper',brush:'twill',cloth:'fabric',thread:'seam',paper:'paper',fit:join[e.id]})[e.kind]||profiles[e.id][1],.033);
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
