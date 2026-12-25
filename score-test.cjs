// Playwright Chromium, local HTTP server. Uses a temporary profile and the
// isolated story save with normal animation timing. No microphone is used.
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const base = process.env.SCORE_URL || 'http://127.0.0.1:8124/'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname),'Use localhost')
const url = new URL('?qa=story&natural&software',base).href

// Observe three branches of the game's Web Audio graph. Each meter ends in
// an unconnected analyser, so the actual master signal reaches its destination
// exactly once. Track retirement at disconnect time, not just the ended event,
// which can be deferred while the audio clock is suspended.
function observe(){
 const tracks=[], links=new WeakMap()
 const {connect,disconnect}=AudioNode.prototype
 const {start,stop}=AudioBufferSourceNode.prototype
 let master,mechanism,ctx,collect=false,samples=[]
 function meter(source){
   const node=source.context.createAnalyser()
   node.fftSize=4096
   connect.call(source,node)
   const data=new Float32Array(node.fftSize)
   return ()=>{
     node.getFloatTimeDomainData(data)
     let peak=0
     for(const n of data)peak=Math.max(peak,Math.abs(n))
     return peak
   }
 }
 AudioNode.prototype.connect=function(target,...rest){
   const result=connect.call(this,target,...rest)
   if(this instanceof AudioBufferSourceNode && target instanceof GainNode)links.set(this,target)
   if(target===this.context.destination && this instanceof GainNode){
     ctx=this.context
     master=meter(this)
   }
   if(this instanceof BiquadFilterNode && this.type==='highpass' && target instanceof DynamicsCompressorNode)
     mechanism=meter(this)
   return result
 }
 AudioBufferSourceNode.prototype.start=function(...args){
   const result=start.apply(this,args)
   if(this.loop && this.buffer?.duration>10){
     const bus=links.get(this)
     const entry={source:this,bus,began:this.context.currentTime,offset:args[1]||0,seconds:Math.round(this.buffer.duration),peak:meter(bus),until:Infinity}
     tracks.push(entry)
     this.addEventListener('ended',()=>entry.until=0,{once:true})
   }
   return result
 }
 AudioBufferSourceNode.prototype.stop=function(at,...rest){
   const result=stop.call(this,at,...rest)
   const entry=tracks.find(t=>t.source===this)
   if(entry)entry.until=at??0
   return result
 }
 AudioNode.prototype.disconnect=function(...args){
   const result=disconnect.apply(this,args)
   if(!args.length)for(const t of tracks)if(t.source===this||t.bus===this)t.until=0
   return result
 }
 function read(){
   const now=ctx?.currentTime || 0
   const active=tracks.filter(t=>t.until>now)
   const t=active.at(-1)
   return {time:now,age:t?now-t.began:0,offset:t?.offset,state:ctx?.state,tracks:active.map(t=>t.seconds),gain:t?.bus.gain.value??0,
     music:t?.peak()??0,effects:mechanism?.()??0,mix:master?.()??0}
 }
 setInterval(()=>{if(collect)samples.push(read())},25)
 window.meters={read,begin(){samples=[];collect=true},end(){collect=false;return samples}}
}

async function run(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 page.setDefaultTimeout(20000)
 await page.addInitScript(observe)
 const tap=k=>page.locator('[data-do="'+k+'"]').first().tap()
 const read=()=>page.evaluate(()=>meters.read())
 const pref=k=>page.locator('dialog[open] [data-pref="'+k+'"]')
 async function audible(seconds){
   await page.waitForFunction(sec=>{
     const r=meters.read()
     return r.state==='running' && r.tracks.length===1 && r.tracks[0]===sec && r.mix>.000025 && r.music>.00001
   },seconds)
 }
 const muted=()=>page.waitForFunction(()=>{const r=meters.read();return !r.tracks.length&&r.mix<1e-6})
 const cover=()=>page.locator('#story [data-do=score]')
 await page.goto(url+'&fresh')
 assert.equal(await cover().innerText(),'Music off')
 assert.equal((await read()).mix,0)
 await tap('score')
 await audible(62)
 await tap('direct')
 await audible(132)
 console.log('PASS both music tracks produce PCM on the master output')

 // Fast switch away and back. Wait for the audio context to suspend without
 // letting a real-time fade mask a stale source during the next resume.
 for(let i=0;i<2;i++){
   const pause=await page.evaluate(()=>{
     const current=meters.read()
     window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
     return current.offset+current.age
   })
   await page.waitForFunction(()=>meters.read().state==='suspended')
   assert.deepEqual((await read()).tracks,[],'old music still connected while suspended')
   await page.evaluate(()=>{meters.begin();window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))})
   await audible(132)
   const resumed=await page.evaluate(()=>meters.end())
   const offset=(await read()).offset
   assert(Math.abs(offset-pause)<.06,'lost playback position after page interruption')
   assert(resumed.every(r=>r.tracks.length<=1),'duplicate track after resume')
 }
 console.log('PASS two simulated pagehide/pageshow interruptions retained position without stacked sources')

 await tap('sound')
 await pref('mute').check()
 await muted()
 await pref('mute').uncheck()
 await audible(132)
 await pref('volume').press('Home')
 assert.equal(await pref('volume').inputValue(),'0')
 await muted()
 await tap('dismiss')
 await page.goto(url)
 assert.equal(await cover().innerText(),'Music off','zero volume persisted as on')
 assert.equal(await cover().getAttribute('aria-pressed'),'false')
 await tap('score')
 await audible(62)
 assert.equal(await cover().getAttribute('aria-pressed'),'true')
 await page.reload()
 assert.equal(await cover().innerText(),'Play music','returning player needs an activation gesture')
 assert.equal((await read()).mix,0)
 await tap('score')
 await audible(62)
 assert.equal(await cover().innerText(),'Music on')
 console.log('PASS master mute, unmute, zero volume, reload and one-tap restoration')

 await tap('direct')
 await audible(132)
 await page.waitForFunction(()=>!document.querySelector('.pageStub')&&meters.read().age>=2)
 const before=await read()
 assert(before.gain>0)
 await page.evaluate(()=>meters.begin())
 await tap('act')
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.failure)
 const stroke=await page.evaluate(()=>meters.end())
 await page.waitForFunction(g=>meters.read().gain>=g*.95,before.gain)
 const after=await read()
 const low=Math.min(...stroke.map(r=>r.gain))
 const ratio=low/before.gain
 const peak=Math.max(...stroke.map(r=>r.mix))
 assert(stroke.length>8 && stroke.at(-1).time-stroke[0].time>1,'stamp skipped its normal stroke')
 assert(stroke.every(r=>r.tracks.length===1&&r.tracks[0]===132),'music dropped during press')
 assert(stroke.some(r=>r.effects>.001&&r.music>.000001&&r.mix>.001&&r.gain<before.gain*.5),'missing simultaneous effects and score')
 assert(ratio>.17 && ratio<.23,'expected music gain near 19% during contact')
 assert(peak>.001 && peak<.99,'missing or clipped master')
 console.log('PASS full stamp with music', {before:before.gain,low,ratio,recovered:after.gain,observedMonoPeakDbFS:20*Math.log10(peak)})
 assert.equal(await page.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
 assert.deepEqual(errors,[])
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=user-gesture-required']})
 try{await run(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
