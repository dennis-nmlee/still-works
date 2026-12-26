// CHROMIUM=/path/to/chromium node peak19-test.cjs [checkout]
// Set WEBKIT=1 to run in Playwright WebKit. Requires ffmpeg on PATH.
// IMPULSES=1 runs a separate synthetic transient check in place of the game mix.
// EDGES=1 injects deliberately discontinuous full-scale steps outside game content.
// FALLBACK=1 disables AudioWorklet in the isolated test tab to exercise native protection.
// UNITY=1 checks both static routes and the timed transition on a quiet source.
// No game storage, speaker output, external fetches or retained PCM.
const {chromium,webkit}=require('playwright')
const {createServer}=require('node:http')
const {spawn}=require('node:child_process')
const {readFile,existsSync}=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||__dirname),useWebKit=process.env.WEBKIT==='1'
const server=createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice(1)
 if(!file)return res.writeHead(200,{'content-type':'text/html'}).end('Combined audio output check')
 if(/^pcm\/(44100|48000)$/.test(file)&&req.method==='POST'){
  // Inspect the final floating point master. Keep the oversampler in
  // floating point too, to avoid clipping the signal being measured.
  const rate=Number(file.slice(4))
  const p=spawn('ffmpeg',['-nostats','-hide_banner','-threads','1','-filter_threads','1',
   '-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-af',
   'aresample='+(4*rate)+':filter_size=64:cutoff=1:osf=flt,astats=measure_perchannel=none:measure_overall=Peak_level','-f','null','-'])
  let log=''
  p.stderr.on('data',d=>log+=d)
  p.on('error',e=>console.error(e.message))
  p.stdin.on('error',()=>{})
  p.on('close',status=>{
   const match=log.match(/Peak level dB:\s*([-\d.]+)/)
   if(status||!match)return res.writeHead(500).end(log)
   res.end(match[1])
  })
  return req.pipe(p.stdin)
 }
 if(!/^[\w-]+\.(?:js|mp3)$/.test(file))return res.writeHead(404).end()
 readFile(path.join(root,file),(err,buf)=>{
  if(err)return res.writeHead(404).end()
  res.writeHead(200,{'content-type':file.endsWith('.mp3')?'audio/mpeg':'text/javascript'}).end(buf)
 })
})
// Record the pre-protection stereo pair on channels 3 and 4. The production
// output runs simultaneously on 1 and 2. Test unity gain independently
// from the intentional master mute ramp.
async function quiet({rate,title}){
 const {BenchAudio}=await import('./audio.js')
 const ctx=new OfflineAudioContext(4,Math.round(.18*rate),rate)
 const render=ctx.startRendering.bind(ctx)
 if(title==='transition')Object.defineProperty(ctx,'startRendering',{value:undefined})
 if(title==='native')Object.defineProperty(ctx,'audioWorklet',{value:undefined})
 const dry=ctx.createChannelSplitter(2),reference=ctx.createChannelMerger(4)
 dry.connect(reference,0,2);dry.connect(reference,1,3);reference.connect(ctx.destination)
 const tap=AudioNode.prototype.connect
 let captured=false
 AudioNode.prototype.connect=function(dest,...rest){
  // Final makeup trim into the native fallback, before the mute stage.
  if(dest instanceof DynamicsCompressorNode&&this instanceof GainNode&&this.gain.value<1){
   captured=true;tap.call(this,dry)
  }
  return tap.call(this,dest,...rest)
 }
 const a=new BenchAudio({context:ctx,clock:()=>0})
 a.setup({haptics:0,ambience:0})
 if(!a.unlock())throw Error('Quiet source could not start')
 AudioNode.prototype.connect=tap
 if(!captured)throw Error('No reference signal')
 // Remove only the intentional master mute ramp. DynamicsCompressor
 // itself fades in on startup, so test continuity through the transition
 // and measure the steady-state null separately.
 a.output.gain.cancelScheduledValues(0);a.output.gain.value=1
 const input=ctx.createBuffer(2,ctx.length,rate)
 for(let ch=0;ch<2;ch++){
  const data=input.getChannelData(ch)
  for(let i=0;i<data.length;i++)data[i]=.003*Math.cos(i*(ch?.22:.29))+.0004*Math.sin(i*1.27)
 }
 const source=ctx.createBufferSource()
 source.buffer=input;source.connect(a.soundtrack);source.start(0)
 if(await a.ceilingReady!==(title!=='native'))throw Error('Wrong path '+title)
 const buf=await render(),delay=Math.floor(rate*.006)
 let inputPower=0,errorPower=0,missing=0,first=-1,lowest=Infinity,highest=0,dip=0
 const settled=Math.round(rate*(title==='worklet'?0:title==='transition'?.055:.14))
 for(let ch=0;ch<2;ch++){
  const actual=buf.getChannelData(ch),ref=buf.getChannelData(ch+2)
  let last=0
  for(let i=0;i<actual.length;i++){
   const v=i<delay?0:ref[i-delay],error=actual[i]-v
   if(first<0&&Math.abs(v)>1e-5)first=i
   if(Math.abs(v)>1e-5){
    const ratio=actual[i]/v
    if(!Number.isFinite(ratio)||ratio<=0)missing++
    lowest=Math.min(lowest,ratio);highest=Math.max(highest,ratio)
    dip=Math.max(dip,last-ratio);last=ratio
   }
   if(i>=settled){inputPower+=v*v;errorPower+=error*error}
  }
 }
 const residual=Math.sqrt(errorPower/inputPower)
 return {rate,title,delay,first,missing,lowest,highest,dip,residual}
}
async function measure({rate,title,impulses,edges,fallback,withCeiling}){
 const {BenchAudio}=await import('./audio.js')
 const story=title==='sunday',duration=(impulses||edges)?4:story?63:133
 const ctx=new OfflineAudioContext(2,duration*rate,rate)
 let t=0,actions=0
 if(fallback)Object.defineProperty(ctx,'audioWorklet',{value:undefined})
 const a=new BenchAudio({context:ctx,clock:()=>t})
 if(edges){
  a.setup({haptics:0,ambience:0})
  if(!a.unlock())throw Error('Cannot start master')
  const input=ctx.createBuffer(2,ctx.length,rate)
  const patterns=[[1],[1,1],[1,1,-1,-1],[.14,-.33,-.56,1,.75,-.22,.06],[1,-1]]
  for(let i=0;i<patterns.length;i++){
   // Exercise both isolated single-channel transients and identical channels.
   const at=Math.round((i*.75+.2)*rate)
   for(let ch=0;ch<=(i%2);ch++)input.getChannelData(ch).set(patterns[i],at)
  }
  const source=ctx.createBufferSource()
  source.buffer=input;source.connect(a.soundtrack);source.start(0)
  actions=patterns.length
 }else if(impulses){
  // Test the shared master under brief overloads independently of the
  // sound library. A single sample, sudden steps and ramps exercise
  // different attack times and reconstructed peaks between samples.
  a.setup({haptics:0,ambience:0})
  if(!a.unlock())throw Error('Cannot start master')
  const input=ctx.createBuffer(2,ctx.length,rate)
  const bursts=[[.2,1/rate,1000,true],[.6,.002,400,true],[1,.08,1000,false],[1.5,.04,2000,true],
   [2,.005,4400,false],[2.5,.2,8000,false],[3,.25,40,true],[3.5,.25,300,false]]
  for(const ch of [0,1]){
   const pcm=input.getChannelData(ch),level=(title==='full'?1:.5)*(ch?.95:1)
   for(const [start,span,hz,hard] of bursts){
    for(let j=0;j<Math.round(span*rate);j++){
     const envelope=hard?1:Math.min(1,Math.sin(Math.PI*j/(span*rate))*4)
     pcm[Math.round(start*rate)+j]=level*envelope*Math.cos(2*Math.PI*hz*j/rate)
    }
   }
  }
  const source=ctx.createBufferSource()
  source.buffer=input;source.connect(a.soundtrack);source.start(0)
  actions=bursts.length
 }else{
  const {Score}=await import('./score.js'),{dial,view}=await import('./engine.js')
  const {listeningState}=await import('./listening.js')
  const plan=[]
  const opt={music:true,volume:1,profile:'close',ambience:1,mechanism:1,contact:1,haptics:0,intimate:true}
  a.setup(opt)
  const score=new Score(a,message=>{throw Error(message)})
  score.allow()
  await score.sync(title,opt)
  if(Math.abs((score.voice?.player.buffer.duration||0)-(duration-1))>.2)throw Error('Missing score '+title)
  // Deliberately leave the score unducked, even at full contact, to test
  // a harder overlap than the game's normal 19% music during motion.
  const burst=story?5.7:46.1
  for(let i=0;i<5;i++)plan.push([burst+i*.205,5,'turn',.18])
  for(let id=1;id<=20;id++)plan.push([story?7.4+2.68*(id-1):54+3.14*(id-1),id,'fixed',2.5])
  plan.push([story?1:32,3,'aligned',2.62])
  if(!story)plan.push([1,1,'clean',7.44],[12,16,'clean',7.44],[24,6,'clean',7.44],[117,19,'clean',7.44])
  for(const [start,id,key,span] of plan.sort((a,b)=>a[0]-b[0])){
   if(!await a.prepare(id))throw Error('No sound pack '+id)
   const fast=key==='turn',sweep=key==='clean',n=fast?11:Math.ceil(span*60)
   const state=!fast&&listeningState(id,key,false),op=!fast&&dial(state,key)
   const e=fast?{id,kind:'turn',p:0,good:true,open:true,speed:1,force:1,x:.41}:
     {...view(state,op),key,part:op.label,mode:'all',good:true,dir:1,speed:sweep?0:.25,force:.35,x:.5}
   t=start;a.touch(e)
   for(let i=1;i<=n;i++){
    const u=i/n,p=fast||sweep?u:.5-.5*Math.cos(Math.PI*u)
    if(sweep){
     const load=Math.sin(p*3*Math.PI)
     e.speed=Math.abs(load);e.force=.21+.56*e.speed;e.dir=load<0?-1:1
     e.x=id===16?.5:.5-.225*Math.cos(p*3*Math.PI)
    }else if(!fast){
     e.speed=Math.min(1,Math.abs(p-e.p)*.3*n/span)
     e.force=.28+.65*p
    }
    t=start+span*u;e.p=p;a.move(e)
   }
   a.strike(e);a.release(e)
  }
  actions=plan.length
 }
 if(!fallback&&withCeiling&&await a.ceilingReady!==true)throw Error('AudioWorklet did not start')
 const out=await ctx.startRendering()
 const left=out.getChannelData(0),right=out.getChannelData(1),raw=new Float32Array(left.length*2)
 let peak=0,at=0,clipped=0,over=0,squares=0
 for(let i=0;i<left.length;i++){
  const l=left[i],r=right[i],x=Math.max(Math.abs(l),Math.abs(r))
  if(x>peak){peak=x;at=i/rate}
  if(x>.9)over++
  if(x>=1)clipped++
  squares+=l*l+r*r;raw[2*i]=l;raw[2*i+1]=r
 }
 if(!(peak>.05&&Number.isFinite(squares)))throw Error('Missing or invalid output')
 const result=await fetch('/pcm/'+rate,{method:'POST',body:raw.buffer})
 if(!result.ok)throw Error(await result.text())
 const dBTP=Number(await result.text())
 return {title,rate,seconds:out.duration,actions,peak,at,over,clipped,dBTP,truePeak:10**(dBTP/20)}
}
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await (useWebKit?webkit:chromium).launch(useWebKit?{}:{executablePath:process.env.CHROMIUM||undefined})
 const rows=[]
 try{
  const impulses=process.env.IMPULSES==='1',edges=process.env.EDGES==='1',fallback=process.env.FALLBACK==='1'
  const unity=process.env.UNITY==='1'
  for(const rate of [44100,48000])for(const title of unity?['native','worklet','transition']:edges?['edges']:impulses?['half','full']:['sunday','bench']){
   const page=await browser.newPage()
   try{
    await page.goto('http://127.0.0.1:'+server.address().port+'/')
    const row=unity?await page.evaluate(quiet,{title,rate}):await page.evaluate(measure,{rate,title,impulses,edges,fallback,withCeiling:existsSync(path.join(root,'ceiling.js'))})
    console.log(JSON.stringify(row))
    rows.push(row)
   }finally{await page.close()}
  }
 }finally{await browser.close()}
 if(process.env.UNITY==='1'){
  for(const r of rows){
   assert(r.first===3*r.delay&&!r.missing&&r.lowest>.3&&r.highest<=1.001&&r.dip<=.001,'Startup dropout '+JSON.stringify(r))
   assert(r.residual<(r.title==='native'?.0001:1e-6),'Steady level changed '+JSON.stringify(r))
  }
  return console.log('PASS',useWebKit?'WebKit':'Chromium','quiet steady and transition paths')
 }
 for(const r of rows)assert(!r.over&&!r.clipped&&r.truePeak<=.9,'90% ceiling exceeded '+JSON.stringify(r))
 console.log('PASS',useWebKit?'WebKit':'Chromium','peak',Math.max(...rows.map(r=>r.peak)),'4x peak',Math.max(...rows.map(r=>r.truePeak)))
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
