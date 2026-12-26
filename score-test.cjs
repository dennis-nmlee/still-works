// Playwright Chromium, local HTTP server. Uses a temporary profile and the
// isolated story save with normal animation timing. No microphone is used.
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {gesture}=require('./pad-input.cjs')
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
 let master,mechanism,ctx,collect=false,samples=[],brushes=0
 const resumes=[],layers=new Set()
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
   if(this.loop && this.buffer?.duration>7 && this.buffer.duration<8){
     brushes++
     resumes.push({at:this.context.currentTime,travel:parseFloat(document.querySelector('#track').style.transform.slice(7)),position:(args[1]||0)/this.buffer.duration,previousStopped:[...layers].every(x=>x.stopping)})
     const layer={stopping:false};layers.add(layer)
     const off=this.stop.bind(this)
     this.stop=(...args)=>{layer.stopping=true;return off(...args)}
   }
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
   return {brushes,resumes,time:now,wall:performance.now(),age:t?now-t.began:0,offset:t?.offset,state:ctx?.state,tracks:active.map(t=>t.seconds),gain:t?.bus.gain.value??0,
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
 assert.equal(await cover().innerText(),'Play music')
 assert.equal((await read()).mix,0)
 // On v19 even an untouched cover wrote music=false. Simulate this
 // on a static page so pagehide cannot replace the fixture before reload.
 const seeded=await page.evaluate(()=>JSON.parse(localStorage['still.test.4.story']))
 await page.goto(base+'README.md')
 await page.evaluate(d=>{
   delete d.opt.musicChosen
   d.opt.music=false
   localStorage['still.test.4.story']=JSON.stringify(d)
 },seeded)
 await page.goto(url)
 assert.equal(await cover().innerText(),'Play music')
 await tap('direct')
 await audible(132)
 assert.equal((await read()).offset,30.65)
 await tap('sound')
 await pref('music').uncheck()
 await muted()
 await tap('dismiss')
 await page.reload()
 assert.equal(await cover().innerText(),'Music off')
 await tap('direct')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['still.test.4.story']).opt.music),false)
 assert.equal((await read()).mix,0)
 console.log('PASS v19 default on first direct tap and explicit opt-out at 55% on reload')
 await page.goto(url+'&fresh')
 await tap('begin')
 await audible(62)
 await tap('enter')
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
 const {points:[start,end]}=await gesture(page,[0,1])
 await page.mouse.move(...start)
 await page.mouse.down()
 await page.mouse.move(...end,{steps:12})
 await page.mouse.up()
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
 assert(peak>.001 && peak<=.90,'missing master or peak above 90%')
 console.log('PASS full stamp with music', {before:before.gain,low,ratio,recovered:after.gain,observedMonoPeakDbFS:20*Math.log10(peak)})
 // Keep the real-time clock, including both probe experiments. One sustained
 // cleaning gesture should run through the three separate passes. Holding
 // still between passes must silence contact without muting the music.
 const state=()=>page.evaluate(()=>JSON.parse(localStorage['still.test.4.story']).state)
 const pathFor=async()=>(await gesture(page,[0,.27,.68,1])).points
 const draw=async(start=true)=>{
   const [a,...rest]=await pathFor()
   if(start){await page.mouse.move(...a);await page.mouse.down()}
   for(const pt of rest)await page.mouse.move(...pt)
 }
 // Keep a finger down until the second impression latches. Ease back and
 // press again within one contact. The plunger should settle exactly once.
 const [,,partWay,stop]=await pathFor()
 await draw()
 await page.waitForFunction(()=>parseFloat(document.querySelector('#track').style.transform.slice(7))===1)
 await page.mouse.move(...partWay)
 await page.waitForFunction(()=>parseFloat(document.querySelector('#track').style.transform.slice(7))<.8)
 await page.mouse.move(...stop)
 await page.mouse.up()
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.again)
 assert.deepEqual((await state()).strip,['0000','0001'])
 console.log('PASS linked return and repress, two impressions from two contacts')
 await draw()
 await page.mouse.up()
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.open)

 for(const site of [1,0]){
   await tap('testSite'+site)
   await page.waitForFunction(i=>JSON.parse(localStorage['still.test.4.story']).state.survey.seen.includes(i),site)
 }
 await tap('locate')
 assert((await state()).survey.solved)
 await page.waitForTimeout(700)
 const count=(await read()).brushes
 let active=0
 const levels=[]
 for(const i of [0,1,2]){
   await page.evaluate(()=>meters.begin())
   await draw(i===0)
   if(i<2){
     await page.waitForFunction(pass=>Number(document.querySelector('#guide').dataset.pass)===pass,i+1)
     // The pad already indicates the reverse stroke. Wait for the loaded bristles to
     // arrive before measuring the silent hold.
     await page.waitForFunction(pass=>parseFloat(document.querySelector('#track').style.transform.slice(7))>=pass/3-1e-5,i+1)
     assert(!(await state()).parts.clean)
   }else{
     await page.mouse.up()
     await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.clean)
   }
   const chunk=await page.evaluate(()=>meters.end())
   const n=chunk.filter(r=>r.effects>.00005).length
   assert(n>=8&&n/chunk.length>.6,'missing contact during brush pass '+(i+1))
   assert(chunk.every(r=>r.mix<=.90&&r.tracks.length===1),'peak above 90% or missing music')
   active+=chunk.at(-1).time-chunk[0].time
   levels.push(Math.round(100*n/chunk.length))
   await page.waitForTimeout(670)
   const resting=await read()
   assert(resting.effects<.00001,'contact leaked while brush was still')
   assert(resting.music>0)
 }
 // Idle for over 260 ms repositions the material at the same place
 // as the visible bristles. No older layer should still be playing.
 const passes=(await read()).resumes.slice(count)
 console.log('Measured brush offsets',passes)
 // An overloaded software renderer can also pause for >260 ms during
 // a stroke. Every additional restart must match the *actual* travel.
 for(let i=0;i<3;i++)assert(passes.some(layer=>Math.abs(layer.position-i/3)<.012),'missing pass '+i)
 for(const [i,layer] of passes.entries()){
   assert(layer.previousStopped,'contact sources stacked')
   assert(Math.abs(layer.position-layer.travel)<.012,'resumed at the wrong stroke offset')
 }
 assert(active>=1.9,'manual passes skipped the loaded part of the stroke')
 console.log('PASS sustained brushing with music, two silent holds and release',{seconds:active,contactPercent:levels})
 // No pause at either edge. Every turn must register before the next
 // drag, even when the part is still moving, and only one job step lands.
 await tap('undo')
 const depth=await page.evaluate(()=>JSON.parse(localStorage['still.test.4.story']).past.length)
 const path=await pathFor()
 await page.mouse.move(...path[0])
 await page.mouse.down()
 await page.mouse.move(...path[1])
 const travel=Number(await page.locator('#guide').getAttribute('data-progress'))
 const error=Math.abs(travel-.27)*Math.hypot(path[3][0]-path[0][0],path[3][1]-path[0][1])
 assert(error<3,'pad lagged a short drag by '+error+'px')
 await page.mouse.move(...path[2])
 await page.mouse.move(...path[3])
 assert.equal(await page.locator('#guide').getAttribute('data-pass'),'1')
 await draw(false)
 assert.equal(await page.locator('#guide').getAttribute('data-pass'),'2')
 await draw(false)
 await page.mouse.up()
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.clean)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['still.test.4.story']).past.length),depth+1)
 console.log('PASS immediate pad response and continuous quick reversals',{errorPx:error})
 // Lift and regrip immediately while each pass is still settling.
 await tap('undo')
 for(let i=0;i<3;i++){
   assert.equal(await page.locator('#guide').getAttribute('data-pass'),String(i))
   await draw()
   await page.mouse.up()
 }
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.clean)
 console.log('PASS three fast separate grips')
 // The assisted option still runs the full 7.44 seconds. Use the same
 // monotonic clock as requestAnimationFrame. Chromium's simulated audio
 // clock can run slower than real time when the renderer is under load.
 await tap('undo')
 await tap('sound')
 await pref('buttons').check()
 await tap('dismiss')
 await page.evaluate(()=>meters.begin())
 await tap('act')
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.story']).state.parts.clean)
 const assisted=await page.evaluate(()=>meters.end())
 const seconds=(assisted.at(-1).wall-assisted[0].wall)/1000
 assert(seconds>=7.32,'assisted brushing was shortened')
 assert(assisted.filter(r=>r.effects>.00005).length>assisted.length*.65,'missing assisted contact')
 assert(assisted.every(r=>r.tracks.length===1&&r.mix<=.90),'missing music or assisted peak above 90%')
 console.log('PASS full assisted brushing with music',{seconds})
 assert.equal(await page.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
 assert.deepEqual(errors,[])
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=user-gesture-required']})
 try{await run(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
