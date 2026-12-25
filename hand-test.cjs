// Run with Playwright's Chromium and a local web server on port 8898.
// Native Chromium touch input goes through hit testing, capture and pointer release.
// The assisted stamp runs at ordinary speed. The campaign shortcuts button
// animations but performs the fits, pen line and last gesture on the object.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.env.HAND_URL||'http://127.0.0.1:8898/'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname),'Local test server required')
const story='still.test.4.story',stamp='still.test.4.1'
async function exercise(browser){
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 const errors=[]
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
 const storyPage=fresh=>p.goto(base+'?qa=story&software'+(fresh?'&fresh':''))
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
 // Hold while an automatic stroke is in progress. There must be a single print.
 await p.goto(base+'?job=1&fresh&software')
 await p.locator('#action').waitFor()
 const [x,y]=await at()
 await p.locator('#action').tap()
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
 const jobs=await p.evaluate(async()=>(await import('./jobs.js')).jobs.slice(1))
 let good=0,bad=0,centre=0,penSeed
 async function fit(op,i,left){
  const before=await read(),state=before.state
  const label=state.id+' '+op.key+' '+op.options[i]+(left?' LH':' RH')
  const [x,y]=await at()
  const middle=i===1&&op.options.length===3
  const side=(i===0?-1:1)*(left?-1:1)
  await down(x,y)
  await move(x+(middle?0:112*side),y+(middle?112:0))
  assert.equal(await message(),op.options[i]+' · Release to fit',label)
  assert.deepEqual((await read()).state.settings,state.settings,label+' committed before lift')
  await up()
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
  const initial=(await read()).state
  const [x,y]=await at()
  await down(x,y);await move(x+112,y);await move(x,y);await up()
  assert.deepEqual((await read()).state,initial)
  await down(x,y);await move(x+112,y);await cancel()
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
  await click('tray')
  assert.ok(await p.locator('dialog .paper svg').isVisible())
  await click('dismiss')
  return a.trace
 }
 async function interrupted(){
  penSeed=await read()
  let [x,y,w]=await at()
  await down(x-.31*w,y);await move(x-.2*w,y-16);await move(x-.08*w,y-44);await up()
  const part=(await read()).state
  assert.ok(part.travel>.25&&part.travel<.6&&!part.done)
  assert.ok(part.trace.at(-1)[1]<.4)
  await storyPage(false);await click('begin')
  assert.deepEqual((await read()).state.trace,part.trace)
  ;[x,y]=await at()
  await down(x,y);await move(x+35,y+18);await cancel()
  assert.deepEqual((await read()).state.trace,part.trace)
  assert.equal((await read()).state.travel,part.travel)
  await down(x-w*.31,y);await move(x-.16*w,y+40);await move(x+.24*w,y+77);await up()
  const line=await checkLine()
  assert.deepEqual(line.slice(0,part.trace.length-1),part.trace.slice(0,-1))
  assert.ok(line.at(-1)[1]>.55)
  console.log('PASS interrupted pen, reload, cancellation and regrip')
 }
 for(const j of jobs){
  assert.equal((await read()).state.id,j.id)
  for(const op of j.steps){
   if(op.wrong){
    if(j.id===1&&op.key==='fixed')await withdraw()
    for(const left of [false,true]){
     await hand(left)
     for(let i=0;i<op.options.length;i++)if(i!==op.right)await fit(op,i,left)
     await fit(op,op.right,left)
     if(!left)await click('undo')
    }
   }else if(j.id===4&&op.key==='finish')await interrupted()
   else await click(op.options?'opt'+op.right:'act')
   if(op.key==='open'){
    const {probes}=await import('./probes.js')
    const i=probes[j.id].fault
    await click('testSite'+i,'locate')
    assert((await read()).state.survey.solved)
   }
  }
  assert.ok((await read()).state.done,'Job '+j.id+' functional test')
  console.log('Job '+j.id+' passed')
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
 const [endX,endY,width]=await at()
 await down(endX-.25*width,endY);await move(endX+.25*width,endY);await up()
 const db=await read()
 assert.equal(db.end,3)
 assert.equal(db.album[20].stamp,'0020')
 assert.equal(Object.keys(db.album).length,20)
 assert.equal(await p.locator('#story').getAttribute('data-page'),'ending')
 assert.equal(await p.locator('dialog[open]').count(),0)
 await click('seeAlbum')
 assert.equal(await p.locator('.grid button').count(),20)
 console.log('PASS all fits and final swipe', {good,bad,centre})
 // Restart just the pen from an isolated snapshot. Many tiny events must
 // retain the full width and the last part of the nib path.
 await p.goto(base+'README.md')
 await p.evaluate(([key,db])=>localStorage.setItem(key,JSON.stringify(db)),[story,penSeed])
 await storyPage(false);await click('begin')
 const [cx,cy,w]=await at()
 await down(cx-.37*w,cy)
 for(let i=1;i<=136;i++)await move(cx-.37*w+i*1.35,cy)
 await move(cx+.19*w,cy+18)
 await move(cx+.34*w,cy+38)
 await up()
 const line=await checkLine()
 assert.ok(line[40][1]===.5&&line.at(-1)[1]>.57,'Late change lost on a long stroke')
 assert.equal(await p.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
 assert.deepEqual(errors,[])
 console.log('PASS continuous freehand pen, no campaign writes or page errors')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{await exercise(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
