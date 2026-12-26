// Run with Playwright's Chromium and a local web server on port 8898.
// Native Chromium touch input goes through hit testing, capture and pointer release.
// The assisted stamp runs at ordinary speed. The campaign shortcuts button
// animations but performs the fits, pen line and last gesture on the pad.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {gesture}=require('./pad-input.cjs')
const base=process.env.HAND_URL||'http://127.0.0.1:8898/'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname),'Local test server required')
const story='still.test.4.story',stamp='still.test.4.1'
async function exercise(browser){
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 const errors=[]
 const {probes}=await import('./probes.js')
 const {decisions}=await import('./decisions.js')
 p.setDefaultTimeout(25000)
 p.on('pageerror',e=>errors.push(e.message))
 const session=await p.context().newCDPSession(p)
 const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x:Math.round(x),y:Math.round(y),id:1}]})
 const down=(x,y)=>touch('touchStart',x,y),move=(x,y)=>touch('touchMove',x,y),up=()=>touch('touchEnd'),cancel=()=>touch('touchCancel')
 const read=(key=story)=>p.evaluate(k=>JSON.parse(localStorage[k]),key)
 const field=()=>p.locator('#object').boundingBox()
 const click=(...names)=>p.evaluate(keys=>{
  for(const key of keys){
   const scope=document.querySelector('dialog[open]')||document.querySelector('#story:not([hidden])')||document.querySelector('#work')
   const el=scope.querySelector('[data-do="'+key+'"]')
   if(!el||el.disabled||!el.getClientRects().length)throw Error('Missing button '+key+' in '+scope.innerText.slice(0,160))
   el.click()
  }
 },names)
 const storyPage=fresh=>p.goto(base+'?qa=story&software&lite'+(fresh?'&fresh':''))
 const message=()=>p.locator('#tell').textContent()
 const at=async()=>{
  const b=await field()
  assert.ok(b&&b.width>250&&b.height>245)
  return [b.x+b.width*.5,b.y+b.height*.4,b.width]
 }
 const hand=async left=>{
  if((await read()).opt.left===left)return
  await click('sound')
  await p.locator('[data-pref=left]').evaluate(el=>el.click())
  await click('dismiss')
  assert.equal((await read()).opt.left,left)
 }
 async function buttons(use){
   if(!!(await read()).opt.buttons===use)return
   const before=await read()
   if(!use)await click('handMode')
   else if(await p.locator('#controls [data-do=how]').isVisible())await click('how','buttonMode')
   else{
    await click('sound')
    await p.locator('[data-pref=buttons]').evaluate(el=>el.click())
    await click('dismiss')
   }
   assert.equal((await read()).opt.buttons,use)
   assert.deepEqual((await read()).state,before.state,'Switching modes changed the repair')
 }
 const path=async positions=>(await gesture(p,positions)).points
 async function trace(positions){
   const [first,...rest]=await path(positions)
   await down(...first)
   for(const point of rest)await move(...point)
 }
 const idle=()=>p.waitForFunction(()=>!document.querySelector('#controls.busy'))
 // Hold while an automatic stroke is in progress. There must be a single print.
 await p.goto(base+'?job=1&fresh&software')
 await p.locator('[data-do=how]').waitFor()
 const [x,y]=await at()
 await click('how','buttonMode')
 await p.locator('[data-do=act]').tap()
 await p.waitForFunction(()=>parseFloat(document.querySelector('#track').style.transform.split('(')[1])>.02)
 await down(x,y)
 assert.match(await message(),/Paused/)
 const progress=()=>p.locator('#track').evaluate(t=>t.style.transform)
 const frozen=await progress()
 await p.waitForTimeout(480)
 assert.equal(await progress(),frozen)
 assert.deepEqual((await read(stamp)).state.strip,[])
 await up()
 await p.waitForFunction(key=>JSON.parse(localStorage[key]).state.parts.failure,stamp,{timeout:25000})
 assert.deepEqual((await read(stamp)).state.strip,['0000'])
 assert.equal((await read(stamp)).past.length,1)
 console.log('PASS assisted stamp pause, release and one impression')
 // Direct fits, including both edges and the centre of the depth selector.
 await storyPage(true)
 await click('begin','enter','sound')
 await p.locator('[data-pref=mute]').evaluate(el=>el.click())
 await click('dismiss')
 await buttons(true)
 const jobs=await p.evaluate(async()=>(await import('./jobs.js')).jobs.slice(1))
 let good=0,bad=0,centre=0,penSeed
 async function fit(op,i,left){
  const before=await read(),state=before.state
  const label=state.id+' '+op.key+' '+op.options[i]+(left?' LH':' RH')
  const middle=i===1&&op.options.length===3
  await click('opt'+i)
  const picked=(await read()).state
  assert.equal(picked.pick?.slot,i,label+' fit selected')
  assert.deepEqual(picked.settings,state.settings,label+' selection committed prematurely')
  await trace()
  assert.deepEqual((await read()).state.settings,state.settings,label+' committed before lift')
  await up();await idle()
  const after=await read(),s=after.state
  assert.equal(s.settings[op.key],i,label)
  assert.deepEqual(s.tray,state.tray,label+' tray')
  assert.equal(s.parts.clean,state.parts.clean,label+' cleaning')
  assert.equal(after.past.length,before.past.length+1,label+' duplicate')
  if(i===op.right){
   assert.ok(s.parts[op.key]&&!s.error,label)
   good++
   if(middle)centre++
  }else{
   assert.ok(s.error&&!s.parts[op.key],label)
   assert.deepEqual(s.parts,state.parts,label+' wrong fit advanced')
   bad++
  }
 }
 async function withdraw(){
  await click('opt0')
  const initial=(await read()).state
  await trace([0,.45,.05]);await up();await idle()
  assert.deepEqual((await read()).state,initial)
  await trace([0,.4]);await cancel();await idle()
  assert.deepEqual((await read()).state,initial)
 }
 async function checkLine(){
  const db=await read(),a=db.album[4]
  assert.ok(db.state.done&&a)
  assert.deepEqual(db.state.trace,a.trace)
  assert.equal(a.trace.length,73)
  for(const [i,[t,h]] of a.trace.entries()){
   assert.ok(Math.abs(t-i/72)<1e-6&&h>=0&&h<=1)
  }
  assert.equal(await p.locator('#panel').evaluate(e=>e.open),false)
  await click('extras','sampleResult')
  assert.ok(await p.locator('dialog .paper svg').isVisible())
  await click('dismiss')
  return a.trace
 }
 async function interrupted(){
  penSeed=await read()
  let [a,b,c]=await path([0,.18,.39])
  await down(...a);await move(b[0],b[1]-10);await move(c[0],c[1]-24);await up()
  await idle()
  const part=(await read()).state
  assert.ok(part.travel>.25&&part.travel<.6&&!part.done)
  assert.ok(part.trace.at(-1)[1]<.4)
  await storyPage(false);await click('begin')
  assert.deepEqual((await read()).state.trace,part.trace)
  ;[a,b]=await path([part.travel,.52])
  await down(...a);await move(b[0],b[1]-9);await cancel();await idle()
  const cancelled=(await read()).state
  assert(!cancelled.done&&!cancelled.parts.finish)
  assert(cancelled.travel>=part.travel&&cancelled.travel<.6)
  assert.deepEqual(cancelled.trace.slice(0,part.trace.length-1),part.trace.slice(0,-1))
  ;[a,b,c]=await path([cancelled.travel,.67,.99])
  await down(...a);await move(b[0],b[1]+16);await move(c[0],c[1]+28);await up();await idle()
  const line=await checkLine()
  assert.deepEqual(line.slice(0,part.trace.length-1),part.trace.slice(0,-1))
  assert.ok(line.at(-1)[1]>.55)
  console.log('PASS interrupted pen, reload, cancellation and regrip')
 }
 for(const j of jobs){
  assert.equal((await read()).state.id,j.id)
  for(const op of j.steps){
   if(op.key==='fixed'){
    const jTrial=decisions[j.id]
    const last=(await read()).state
    await click('trial'+((jTrial.right+1)%3))
    const attempted=(await read()).state
    assert(!attempted.decision.solved&&attempted.decision.feedback)
    assert.deepEqual(attempted.parts,last.parts)
    await click('trial'+jTrial.right)
    assert((await read()).state.decision.solved)
   }
   if(op.wrong){
    await buttons(false)
    if(j.id===1&&op.key==='fixed')await withdraw()
    for(const left of [false,true]){
     await hand(left)
     for(let i=0;i<op.options.length;i++)if(i!==op.right)await fit(op,i,left)
     await fit(op,op.right,left)
     if(!left)await click('undo')
    }
    await buttons(true)
   }else if(j.id===4&&op.key==='finish'){
    await buttons(false)
    await interrupted()
   }else{
    await buttons(true)
    await click(op.options?'opt'+op.right:'act')
   }
   if(op.key==='open'){
    const i=probes[j.id].fault
    await click('testSite'+((i+1)%3))
    assert(await p.locator('[data-do=locate]').isDisabled())
    await click('testSite'+i,'locate')
    assert((await read()).state.survey.solved)
   }
  }
  assert.ok((await read()).state.done,'Job '+j.id+' functional test')
  console.log('Job '+j.id+' passed')
  await session.send('HeapProfiler.collectGarbage')
  if(j.id!==20){
   await click('next')
   if(j.id%4===0)await click(j.id===4?'bench':'enter')
  }
 }
 assert.deepEqual({good,bad,centre},{good:80,bad:82,centre:2})
 // A drag generates a browser click after pointerup. That click must not
 // open the arrival strip dialog over Sunday's closing scene.
 await click('act','act')
 assert.equal((await read()).end,2)
 await buttons(false)
 await trace();await up();await idle()
 const db=await read()
 assert.equal(db.end,3)
 assert.equal(db.album[20].stamp,'0020')
 assert.equal(Object.keys(db.album).length,20)
 assert.equal(await p.locator('#story').getAttribute('data-page'),'ending')
 assert.equal(await p.locator('dialog[open]').count(),0)
 await click('backWorkshop','extras','album')
 assert.equal(await p.locator('.grid button').count(),20)
 console.log('PASS all fits and final swipe', {good,bad,centre})
 // Restart just the pen from an isolated snapshot. Many tiny events must
 // retain the full width and the last part of the nib path.
 await p.goto(base+'README.md')
 await p.evaluate(([key,db])=>localStorage.setItem(key,JSON.stringify(db)),[story,penSeed])
 await storyPage(false);await click('begin')
 const [[cx,cy],[x1,y1]]=await path([0,1])
 await down(cx,cy)
 for(let i=1;i<=96;i++)await move(cx+(x1-cx)*i/130,cy)
 await move(cx+(x1-cx)*.81,cy+18)
 await move(x1,y1+26)
 await up();await idle()
 const line=await checkLine()
 assert.ok(Math.abs(line[40][1]-.5)<.01&&line.at(-1)[1]>.57,'Late change lost on a long stroke')
 assert.equal(await p.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
 assert.deepEqual(errors,[])
 console.log('PASS continuous freehand pen, no campaign writes or page errors')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{await exercise(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
