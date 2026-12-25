// Dry impulses and travel events. Web Audio filters and motion noise are
// checked separately in the browser fixture at audio.html.
import assert from 'node:assert/strict';
import {BenchAudio,impulse} from './audio.js';
const rate=44100;
const ctx={sampleRate:rate,createBuffer(ch,n,sr){
  assert.equal(sr,rate);assert.equal(ch,1);
  const samples=new Float32Array(n);return {getChannelData(){return samples}};
}};
const db=x=>(20*Math.log10(x||1e-9)).toFixed(1);
function render(id,kind,n,good=true,dur=.52,opt={}) {
  const a=new BenchAudio(),onset=.03,interval=dur+.45;
  const samples=new Float32Array(Math.ceil((n*interval+1.2)*rate)),events=[];
  let time=0;
  a._hit=(e,bus,name,amp,offset=0,speed=1)=>{
    events.push({bus,name,time:time+offset,offset});
    const take=a.takes[name]=((a.takes[name]??-5)+5)%13;
    const key=name+'-'+take;
    if(!a.cache.has(key))a.cache.set(key,impulse(ctx,name,take).getChannelData(0));
    const data=a.cache.get(key),start=Math.round((time+offset)*rate);
    const step=speed*(name==='pluck'?1:.967+.049*e.force+.025*e.speed);
    const gain=amp*(.74+.43*e.force+.10*e.speed);
    for(let i=0;i*step<data.length-1;i++){
      const x=i*step,j=Math.floor(x);
      samples[start+i]+=(data[j]+(x-j)*(data[j+1]-data[j]))*gain;
    }
  };
  for(let k=0;k<n;k++){
    time=onset+k*interval;
    const e={id,kind,p:0,good,open:true,speed:.62,force:.58,x:.41,...opt};
    a.touch(e);
    const m=Math.ceil(dur*60);
    for(let i=1;i<=m;i++){time=onset+k*interval+dur*i/m;e.p=i/m;a.move(e)}
    if(!opt.cancel)a.strike(e);
    a.release(e);
  }
  const peak=samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
  assert.ok(peak<1&&peak>.01,'dry peak '+peak);
  const trace=events.map(x=>x.name).join(' ');
  const steps=Math.round(interval*rate);
  let diff=1,lag=0,tail=0;
  for(let i=0;i<n;i++){
    const pos=Math.round(onset*rate)+i*steps;
    let j=pos;while(j<samples.length&&Math.abs(samples[j])<.002)j++;
    lag=Math.max(lag,(j-pos)/rate*1000);
    let delta=0,power=0;
    for(let q=pos;q<pos+steps;q++){
      const x=samples[q];
      if(i)delta+=(x-samples[q-steps])**2;
      power+=x*x;
      if(q>pos+steps-.025*rate)tail=Math.max(tail,Math.abs(x));
    }
    if(i)diff=Math.min(diff,Math.sqrt(delta/power));
  }
  assert.ok(lag<50&&diff>.015,kind+' diff '+diff+' lag '+lag);
  return {events,trace,peak,diff,lag,tail};
}
const ids=process.argv.includes('--pilot')?[1,4,5]:Array.from({length:20},(_,i)=>i+1);
let maxPeak=0;
for(const id of ids){
  const kind=({1:'press',2:'turn',3:'snap',4:'press',5:'turn',7:'press',8:'press',13:'pluck',15:'press',16:'press',19:'wind',20:'test'})[id]||'turn';
  const faulty=render(id,kind,1,false),good=render(id,kind,1,true);
  assert.notEqual(faulty.trace,good.trace,'fault did not change audio for '+id);
  maxPeak=Math.max(faulty.peak,good.peak,maxPeak);
  console.log(id,db(faulty.peak),db(good.peak),good.trace);
}
for(const tool of ['brush','cloth','fit','press','turn']){
  const r=render(tool==='turn'?5:1,tool,30,true,.25);
  console.log(tool+' ×30   peak '+db(r.peak)+' dBFS   relative adjacent difference ≥'+(r.diff*100).toFixed(1)+'%   onset ≤'+r.lag.toFixed(1)+' ms   tail peak '+db(r.tail)+' dBFS');
  assert.ok(r.tail<.003);
  maxPeak=Math.max(maxPeak,r.peak);
}
const fast=render(5,'turn',1,true,.3),slow=render(5,'turn',1,true,.6);
const pins=run=>run.events.filter(h=>h.name==='pin'&&h.bus==='drive');
assert.equal(pins(fast).length,pins(slow).length);
const span=run=>pins(run).at(-1).time-pins(run)[0].time;
const ratio=span(slow)/span(fast);
assert.ok(ratio>1.93&&ratio<2.07);
assert.ok(!render(1,'press',1,false,.25,{cancel:true}).events.some(e=>e.bus==='result'));
console.log('PASS. Dry contacts peak',db(maxPeak),'dBFS. Needle duration ratio',ratio.toFixed(2));
assert.equal(pins(fast).length,48)
assert.equal(pins(render(5,'turn',1,false)).length,47)
const plucks=r=>r.events.filter(x=>x.name==='pluck')
const cleanNotes=plucks(render(13,'pluck',1,true,2))
const oldNotes=plucks(render(13,'pluck',1,false,2))
assert.equal(cleanNotes.length,6)
assert.equal(oldNotes.length,6)
assert(oldNotes[2].time>cleanNotes[2].time+.04)
console.log('PASS. Needle ring has 47 or 48 ticks. All six pins pluck, with a delayed third contact before repair.')
