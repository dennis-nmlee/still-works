// Serve the checkout locally. Requires Playwright and a browser.
// LISTEN_URL=http://127.0.0.1:8789/ node tool-audio19-test.cjs
// Set WEBKIT=1 for WebKit or CHROMIUM=/path/to/chromium for a local executable.
// Render to memory only. Each path uses the same 87 timed gestures and holds.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=new URL(process.env.LISTEN_URL||'http://127.0.0.1:8789/')
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname)&&url.pathname.endsWith('/'))
const safari=process.env.WEBKIT==='1'

async function checkTools(native){
 const {BenchAudio}=await import('./audio.js')
 const {create,step,act,view,coupled}=await import('./engine.js')
 const {toolMotion}=await import('./tool-motion.js')
 const rate=44100,start=.15,hold=.9
 const db=amplitude=>+(20*Math.log10(Math.max(1e-7,amplitude))).toFixed(2)
 const result={path:native?'native':'worklet',actions:0,windows:0,peak:0,hold:0,tail:0}
 const levels=[],resume=[]
 for(let id=1;id<=20;id++){
  const state=create(id)
  while(step(state)){
   const op=step(state),key=op.key,motion=toolMotion(id,key)
   const check=(ok,issue)=>{if(!ok)throw Error([result.path,id,key,issue].join(' '))}
   const e={...view(state,op),key,part:op.label,mode:'all',x:.5,force:.35,speed:.25,dir:1}
   if(op.options&&op.wrong)e.good=true
   if(key==='verify')e.good=coupled(state)
   check(act(state,key,op.right)===true,'campaign stopped')
   if(!motion)continue
   let t=0
   const duration=motion.assisted/1000,end=start+hold+duration
   const ctx=new OfflineAudioContext(2,Math.ceil(rate*(end+1.5)),rate)
   if(native)Object.defineProperty(ctx,'audioWorklet',{value:undefined})
   const a=new BenchAudio({context:ctx,clock:()=>t})
   a.setup({haptics:0,ambience:0})
   check(a.unlock()&&await a.ceilingReady===!native,'wrong output path')
   const pack=await a.prepare(id)
   check(pack?.studio&&pack.handling&&pack.motor&&pack.brush,'missing machine pack')
   if(e.kind==='brush')check(pack.dry,'missing dry brush')
   if(key==='fixed')check(pack.seats?.length===5,'missing fitting takes')
   else if(key!=='clean')check(pack.contacts?.has(key),'missing contact take')

   // Match assisted motion at about 60 Hz. Exact midpoint and end frames
   // keep the pause out of the measured moving windows.
   const sweep=key==='clean',spring=['press','snap'].includes(e.kind)
   const frames=2*Math.round(duration*30),dt=duration/frames
   function move(p){
    const delta=p-e.p
    if(!delta)return
    const phase=3*Math.PI*p
    e.dir=(sweep?Math.sin(phase):delta)<0?-1:1
    e.force=sweep?.21+.56*Math.abs(Math.sin(phase)):.28+.65*p
    e.speed=sweep?Math.abs(Math.sin(phase)):Math.min(1,.3*Math.abs(delta)/dt)
    e.p=p
    a.move(e)
    if(!e.latched&&p===1){a.strike(e);e.latched=true}
   }
   t=start
   a.touch(e)
   for(let i=1;i<=frames;i++){
    const u=i/frames,z=!spring?u:u<=.65?u/.65:(1-u)/.35
    t=start+u*duration+(u>.5?hold:0)
    if(spring&&u>=.65&&!e.latched)move(1)
    move(sweep?u:.5-.5*Math.cos(Math.PI*z))
    if(i===5||i===frames/2+5){
     const drag=a.g?.drag
     check(drag?.tool?.tool===motion.tool&&drag.detail?.buffer,'missing tool or recorded layer')
    }
   }
   a.release(e)
   const pcm=await ctx.startRendering(),x=pcm.getChannelData(0),y=pcm.getChannelData(1)
   function scan(from,to){
    const first=Math.floor(from*rate),last=Math.floor(to*rate)
    let peak=0,sum=0
    for(let k=first;k<last;k++){
     peak=Math.max(peak,Math.abs(x[k]),Math.abs(y[k]))
     sum+=x[k]*x[k]+y[k]*y[k]
    }
    return {peak,rms:Math.sqrt(sum/(2*(last-first)))}
   }
   const midpoint=start+duration/2
   const peak=scan(0,pcm.duration).peak
   check(peak>.001&&peak<=.9,'invalid peak '+peak)
   result.peak=Math.max(result.peak,peak)
   const quiet=scan(midpoint+.63,midpoint+.88).peak,tail=scan(end+.72,pcm.duration).peak
   check(quiet<1e-5&&tail<1e-5,'lingering sound')
   result.hold=Math.max(result.hold,quiet)
   result.tail=Math.max(result.tail,tail)
   const recovery=scan(midpoint+hold+.045,midpoint+hold+.245).rms
   check(recovery>.001,'weak restart '+db(recovery)+' dBFS')
   resume.push(db(recovery))
   for(let i=1;i<=8;i++){
    const at=start+duration*i/10+(i>=5?hold:0)
    const {rms}=scan(at,at+duration/10)
    check(rms>10**(-70/20),'weak window '+i+' at '+db(rms)+' dBFS')
    levels.push(db(rms))
   }
   result.actions++
  }
 }
 result.windows=levels.length
 result.quietestDb=Math.min(...levels)
 result.medianDb=levels.sort((a,b)=>a-b)[Math.floor(levels.length/2)]
 result.weakestRestartDb=Math.min(...resume)
 return result
}

// Lose the first mechanism request. The brush is independently usable,
// and loading the main pack on retry must preserve that exact buffer.
async function checkRetry(b){
 const page=await b.newPage({serviceWorkers:'block'})
 let attempts=0
 await page.route('**/close1.mp3',async r=>{if(++attempts===1)await r.abort('failed');else await r.continue()})
 await page.goto(new URL('README.md',url).href)
 const result=await page.evaluate(async()=>{
  const {BenchAudio}=await import('./audio.js')
  const ctx=new OfflineAudioContext(2,44100*3,44100)
  let t=.08
  const a=new BenchAudio({context:ctx,clock:()=>t})
  a.setup({haptics:0,ambience:0});a.unlock();await a.ceilingReady
  const first=await a.prepare(1),partial=a._pack(1)
  const dry=partial.brush
  const e={id:1,key:'clean',kind:'brush',p:0,good:true,x:.5,force:.42,speed:.5,mode:'all'}
  a.touch(e)
  for(let i=1;i<=60;i++){t+=1/60;e.p=i/60;a.move(e)}
  a.release(e)
  await new Promise(r=>setTimeout(r,3100))
  const recovered=await a.prepare(1)
  t=1.5;Object.assign(e,{key:'fixed',kind:'fit',p:0});a.touch(e)
  for(let i=1;i<=60;i++){t+=1/60;e.p=i/60;a.move(e)}
  a.strike(e);a.release(e)
  const out=await ctx.startRendering()
  const level=(a,b)=>out.getChannelData(0).slice(Math.floor(a*44100),Math.floor(b*44100)).reduce((max,x)=>Math.max(max,Math.abs(x)),0)
  return [!first,!!partial?.dry,!!recovered?.handling,!!recovered?.dry,dry===recovered?.brush,level(.10,1),level(1.5,3)]
 })
 const [unavailable,dry,main,recovered,preserved,brushPeak,fitPeak]=result
 assert.equal(attempts,2)
 assert(unavailable&&dry&&main&&recovered&&preserved,'Retry dropped the dry brush or main pack')
 assert([brushPeak,fitPeak].every(x=>x>.001&&x<=.90),'Retry signal invalid')
 console.log('PASS recording retry with dry brush preserved', {brushPeak,fitPeak})
 await page.close()
}

;(async()=>{
 const browser=await (safari?webkit:chromium).launch(safari?{}:{executablePath:process.env.CHROMIUM||undefined})
 try{
  await checkRetry(browser)
  for(const native of [false,true]){
   const page=await browser.newPage({serviceWorkers:'block'})
   await page.goto(new URL('README.md',url).href)
   const result=await page.evaluate(checkTools,native)
   assert.equal(result.actions,87)
   assert.equal(result.windows,696)
   console.log('PASS',safari?'WebKit':'Chromium',result)
   await page.close()
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
