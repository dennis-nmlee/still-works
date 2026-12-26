import {BenchAudio} from './audio.js?v=19';
import {Score} from './score.js?v=20';
const el=document.querySelector('#log');el.textContent='';
const rate=44100,write=s=>el.textContent+=s+'\n';
const assert=(ok,info)=>{if(!ok)throw new Error(info)};
const at=s=>Math.round(s*rate);
const db=x=>x?20*Math.log10(Math.max(1e-9,x)):-180;
function stats(ch,start=0,end=ch.length/rate){
  let peak=0,energy=0,diffPeak=0;
  const first=at(start),last=at(end);
  for(let i=first;i<last;i++){
    const x=ch[i];peak=Math.max(peak,Math.abs(x));energy+=x*x;
    if(i>first)diffPeak=Math.max(diffPeak,Math.abs(x-ch[i-1]));
  }
  return {peak,rms:Math.sqrt(energy/(last-first)),diffPeak};
}
function stereo(buf){
  const [l,r]=[buf.getChannelData(0),buf.getChannelData(1)];
  const mono=Float32Array.from(l,(x,i)=>(x+r[i])*.5);
  return {l,r,mono,peak:Math.max(stats(l).peak,stats(r).peak)};
}
const testSettings={haptics:0,ambience:0};
async function fixture(seconds,seq,settings={},asset=0){
  let t=.1;
  const ctx=new OfflineAudioContext(2,at(seconds),rate);
  const bench=new BenchAudio({context:ctx,clock:()=>t});
  bench.setup({...testSettings,...settings});
  const opened=bench.unlock();
  if(settings.mute)assert(!opened&&!bench.output&&!bench.fail,'Muted start created audio nodes or failed');
  else assert(opened,'Context failed');
  if(asset)assert(await bench.prepare(asset),'Missing workshop foley for '+asset);
  const logs=[],trigger=bench._hit.bind(bench);
  bench._hit=(e,bus,name,amp,offset=0,...args)=>{
    if(bench._listen(e,bus))logs.push([bus,name,t+offset]);
    trigger(e,bus,name,amp,offset,...args);
  };
  const play=(id,kind,when,duration,good,extra={})=>{
    t=when;
    let e={id,kind,p:0,good,open:true,speed:.62,force:.58,x:.41,...extra};
    bench.touch(e);
    const n=Math.ceil(60*duration);
    for(let i=1;i<=n;i++){t=when+i*duration/n;e={...e,p:i/n};bench.move(e)}
    bench.strike(e);bench.release(e);
  };
  seq(bench,play,sec=>t=sec);
  await bench.ceilingReady
  const pcm=await ctx.startRendering();
  const out=stereo(pcm);
  assert(out.peak<=.90,'Peak exceeds the 90% ceiling');
  return {...out,logs};
}
async function music(mode,seconds,volume=.55){
  if(document.hidden){
    write('Return to this tab to check the music.')
    await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
  }
  // The loudest story passage is just after 6 s, outside the quick check.
  // Cover a complete loop at maximum volume, including the mixer latency.
  const duration=volume===1?seconds+.025:5
  const ctx=new OfflineAudioContext(2,at(duration),rate)
  const bench=new BenchAudio({context:ctx,clock:()=>0})
  const opt={...testSettings,music:true,volume}
  bench.setup(opt)
  const score=new Score(bench,msg=>{throw Error(msg)})
  score.allow()
  await score.sync(mode,opt)
  const src=score.voice?.player
  assert(src?.loop&&Math.abs(src.buffer.duration-seconds)<.15,mode+' duration or loop flag')
  await bench.ceilingReady
  const pcm=await ctx.startRendering()
  const channels=[0,1].map(i=>stats(pcm.getChannelData(i)))
  const peak=Math.max(...channels.map(x=>x.peak))
  assert(peak<10**(-1/20)&&channels.every(x=>x.rms>.0001),mode+' missing or less than 1 dB headroom')
  write(mode+' · '+Math.round(volume*100)+'% · '+(volume===1?'full '+seconds+' s':'first 5 s')+' peak '+db(peak).toFixed(1)+' dBFS')
  return peak
}
async function run(){
  let peakAll=0;
  const ids=location.search.includes('pilot')?[1,4,5]:Array.from({length:20},(_,i)=>i+1);
  for(const id of ids){
    const kind=({1:'press',2:'turn',3:'snap',4:'press',5:'turn',7:'press',8:'press',13:'pluck',15:'press',16:'press',19:'wind',20:'test'})[id]||'turn';
    const {peak,mono,logs}=await fixture(4,(_,play)=>{
      play(id,kind,.2,.6,false);play(id,kind,2.1,.6,true);
    },{},id);
    const bad=stats(mono,.2,1.7),ok=stats(mono,2.1,3.6);
    assert(ok.rms>.001&&bad.rms>.001,'Silent machine '+id);
    const first=logs.filter(x=>x[2]<2).map(x=>x[1]).join('/');
    const second=logs.filter(x=>x[2]>=2).map(x=>x[1]).join('/');
    assert(first!==second,'Identical drive sequence for '+id);
    const delta=db(ok.rms/bad.rms);
    assert(Math.abs(delta)<6,'Loudness differential '+delta+'dB for '+id);
    peakAll=Math.max(peakAll,peak);
    write(('0'+id).slice(-2)+' '+kind+'   peak '+db(peak).toFixed(1)+' dBFS   corrected Δ '+delta.toFixed(1)+' dB RMS   contacts '+first.split('/').length+' / '+second.split('/').length);
  }
  for(const tool of ['brush','cloth','fit','press','turn']){
    const job=tool==='turn'?5:tool==='cloth'?4:1;
    const {mono,peak}=await fixture(19,(_,play)=>{
      for(let i=0;i<30;i++)play(job,tool,.2+i*.6,.25,true,{force:.65,speed:.7});
    },{},job);
    let min=Infinity,maxLag=0,tail=0;
    for(let j=0;j<30;j++){
      const n=at(.2+.6*j);let k=n;
      while(k<mono.length&&Math.abs(mono[k])<.002)k++;
      maxLag=Math.max(maxLag,(k-n)*1000/rate);
      if(j){
        let a=0,b=0;
        for(let m=n;m<n+at(.4);m++){a+=(mono[m]-mono[m-at(.6)])**2;b+=mono[m]**2}
        min=Math.min(min,Math.sqrt(a/b));
      }
      tail=Math.max(tail,stats(mono,.74+j*.6,.78+j*.6).rms);
    }
    assert(min>.015,tool+' adjacent hits identical');
    assert(maxLag<50,tool+' delayed attack');
    assert(tail<.0015,tool+' excessive tail');
    peakAll=Math.max(peakAll,peak);
    write(tool+' ×30   adjacent difference ≥'+(100*min).toFixed(1)+'%   attack ≤'+maxLag.toFixed(1)+' ms   tail '+db(tail).toFixed(1)+' dBFS');
  }
  const paused=await fixture(1.25,(a,_,at)=>{
    const e={id:1,kind:'press',p:0,force:.54,speed:.4};
    a.touch(e);at(.16);a.move({...e,p:.31});at(.24);a.move({...e,p:.36});
    at(.55);a.move({...e,p:.36});at(.75);a.move({...e,p:.09,dir:-1});at(.85);a.release(e);
  });
  assert(paused.logs.every(([bus])=>bus!=='result'),'Partial stroke printed');
  assert(stats(paused.mono,.48,.72).peak<.0001,'Stationary press sounded');
  write('No print on rocking. Hold is silent at >240 ms.');
  const muted=await fixture(1.6,(_,play)=>play(1,'press',.2,.8,true),{mute:true});
  assert(muted.peak===0&&muted.logs.length===0,'Muted start produced sound');
  const toggled=await fixture(3.5,(a,play,at)=>{
    play(1,'press',.2,.32,true);
    at(.85);a.setup({mute:true});
    play(1,'press',1.2,.32,true);
    at(2);a.setup({mute:false});assert(a.unlock(),'Could not resume sound');
    play(1,'press',2.3,.32,true);
  });
  assert(stats(toggled.mono,1.2,1.95).peak<.000001,'Sound leaked while muted');
  assert(!toggled.logs.some(row=>row[2]>=1.2&&row[2]<2),'Muted contact was triggered');
  assert(stats(toggled.mono,2.3,3.3).rms>.001,'Unmuted stroke silent');
  peakAll=Math.max(peakAll,toggled.peak);
  write('Muted start created no audio nodes. Live mute and re-enable passed.');
  const fast=await fixture(4,(_,play)=>{
    for(let i=0;i<14;i++)play(5,'turn',.2+.21*i,.18,true,{force:1,speed:1});
  },{profile:'close',contact:1,mechanism:1});
  peakAll=Math.max(peakAll,fast.peak);
  write('Mute is digital zero. Rapid drive peak '+db(fast.peak).toFixed(1)+' dBFS.');
  const full=new URLSearchParams(location.search).has('full')
  for(const [name,duration] of [['sunday',62],['bench',132]]){
    peakAll=Math.max(peakAll,await music(name,duration))
    if(full)peakAll=Math.max(peakAll,await music(name,duration,1))
  }
  if(full){
    const {checkListening}=await import('./listening-check.js?v=19')
    const r=await checkListening(write)
    assert(r.cases===395&&r.comparisons===20,'Missing listening checks')
    write(r.cases+' audible combinations · '+r.comparisons+' distinct fault comparisons')
    peakAll=Math.max(peakAll,10**(r.maxStereoPeakDBFS/20))
  }
  write('PASS • overall peak '+db(peakAll).toFixed(1)+' dBFS');document.title='PASS';
}
run().catch(e=>{write('FAIL '+e.message+'\n'+e.stack);document.title='FAIL'});
