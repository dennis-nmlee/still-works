// Usage: CHROMIUM=/path/to/chrome node journey11.cjs [firstJob [lastJob]]
// Depends only on Playwright. Starts a private loopback server by default.
// Use JOURNEY_DESKTOP=1 for mouse input. Default is emulated touch.
// No state injection, assisted strokes or finish shortcuts. The QA URL
// accelerates settling and isolates saves.
// Set JOURNEY_DIR to keep optional captures. JOURNEY_NATURAL=1 exercises
// normal timing. Use JOURNEY_URL for another localhost server.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {chromium}=require('playwright')
const {gesture}=require('./pad-input.cjs')
const first=Number(process.argv[2])||1,last=Number(process.argv[3])||20
assert.ok(first>=1 && first<=last && last<=20,'Expected jobs 1–20')
const natural=!!Number(process.env.JOURNEY_NATURAL)
const directory=process.env.JOURNEY_DIR
const storage='still.test.4.work'
const touch=!Number(process.env.JOURNEY_DESKTOP)
const width=touch?390:1366,height=touch?844:900
const timeout=natural?32000:12000

// Serve only the root-level game files, without writes or browser extensions.
function localServer(){
 const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2'}
 return http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  const type=types[name.split('.').pop()]
  if(!/^[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(name)||!type){res.writeHead(404);res.end();return}
  fs.readFile(path.join(__dirname,name),(err,body)=>{
   if(err){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',type)
   res.end(body)
  })
 })
}

async function journey(page,base){
 const errors=[],network=[],layout=[],ledger=[]
 const tested=new Set()
 const stats={steps:0,reversed:0,offTarget:0,swipe:0,siteComparisons:0,healthyRejected:0,wrongTrials:0,wrongFits:0,solvedTrials:0,fits:0,strokes:0,cleanPasses:0,reloads:0,undo:0,custom:0,ending:0}
 page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)})
 page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))network.push([r.status(),r.url()])})
 const cdp=await page.context().newCDPSession(page)
 const pointTap=(x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y)
 const send=async(type,xy)=>{
  if(touch)return cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy?[{id:1,x:Math.round(xy[0]),y:Math.round(xy[1]),radiusX:5,radiusY:5}]:[]})
  if(type==='touchStart'){await page.mouse.move(...xy);return page.mouse.down()}
  if(type==='touchMove')return page.mouse.move(...xy)
  return page.mouse.up()
 }
 const move=async(points,cancel=false,ms=0)=>{
  const start=Date.now()
  await send('touchStart',points[0])
  for(let n=1;n<points.length;n++){
   const gap=ms*n/(points.length-1)+start-Date.now()
   if(gap>0)await page.waitForTimeout(gap)
   await send('touchMove',points[n])
  }
  await send(cancel?'touchCancel':'touchEnd')
 }
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage)
 const save=async label=>{
  if(!directory)return
  fs.mkdirSync(directory,{recursive:true})
  await page.screenshot({path:path.join(directory,label+'.jpg'),quality:84})
 }
 const button=k=>page.locator('dialog[open] [data-do="'+k+'"]:visible, body:not(:has(dialog[open])) [data-do="'+k+'"]:visible').first()
 const tap=async k=>{
  const b=button(k)
  await b.waitFor({timeout})
  assert.ok(await b.isEnabled(),'Disabled '+k)
  await b.scrollIntoViewIfNeeded({timeout})
  const box=await b.boundingBox()
  assert.ok(box&&box.width>=30&&box.height>=30,'Tiny '+k)
  await b.evaluate(b=>{
   window.journeyClick=false
   b.addEventListener('click',()=>{window.journeyClick=true},{once:true})
  })
  await pointTap(box.x+box.width/2,box.y+box.height/2)
  try{
   await page.waitForFunction(()=>window.journeyClick,null,{timeout:900})
  }catch(e){
   if(await page.evaluate(()=>window.journeyClick))return
   assert.equal(await b.count(),1,'Control vanished before tap reached '+k)
   console.log('Retry input lost before click on',k)
   await (touch?b.tap({timeout}):b.click({timeout}))
  }
 }
 const waitFor=async (ev,key,value=true)=>{
  await page.waitForFunction(([storage,ev,key,value])=>{
   const d=JSON.parse(localStorage.getItem(storage)),s=d.state
   return (ev==='part'?s.parts[key]:ev==='trial'?s.decision?.selected:ev==='fit'?s.settings[key]:ev==='probe'?s.survey?.selected:ev==='clean'?s.travel>=value-.001:ev==='end'?d.end:ev==='job'?s.id:false)===(ev==='clean'?true:value)
  },[storage,ev,key,value],{timeout,polling:40})
 }
 const url=base+'?qa=work&software&lite&job='+first+(natural?'&natural':'')
 const open=async fresh=>{
  await page.goto(url+(fresh?'&fresh':''),{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#object[data-surface]',{timeout})
  await page.evaluate(()=>document.fonts.ready)
 }
 async function reload(){
  const old=await state()
  await open(false)
  const now=await state()
  for(const key of ['state','album','end','past','last','opt']) assert.deepEqual(now[key],old[key],'Changed '+key+' on resume')
  stats.reloads++
 }
 const readLayout=async label=>{
  const m=await page.evaluate(()=>{
   const clipped=[]
   for(const b of document.querySelectorAll('#controls button,#sub button')){
    if(!b.getClientRects().length)continue
    const r=b.getBoundingClientRect()
    if(r.width<44||r.height<44||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+1||r.top<0||b.scrollWidth>b.clientWidth+1)clipped.push(b.dataset.do)
   }
   const field=document.querySelector('#object').getBoundingClientRect()
   return {clipped,w:document.body.scrollWidth,x:window.scrollX,field:field.height,card:document.querySelector('#card').innerText}
  })
  assert.ok(!/\b(?:undefined|null|NaN)\b/.test(m.card),'Broken text '+label)
  if(m.clipped.length||m.w>width+.5||m.field<236||m.x!==0)layout.push([label,m.clipped,m.w,m.field])
 }
 let at
 try{
  await open(true)
  const {jobs,probes,decisions}=await page.evaluate(async()=>({
   jobs:(await import('./jobs.js')).jobs.slice(1),
   probes:(await import('./probes.js')).probes,
   decisions:(await import('./decisions.js')).decisions
  }))
  const wrongSwipe=async (op,tag)=>{
   const initial=(await state()).state
   const f=await page.locator('#object').boundingBox()
   await pointTap(f.x+8,f.y+8)
   assert.deepEqual((await state()).state.parts,initial.parts,tag+' corner tap')
   stats.offTarget++
   if(!op.options&&op.kind!=='press'){
    const y=f.y+f.height*.51
    await move([[.06,.51],[.95,.51]].map(([x])=>[f.x+f.width*x,y]))
    const s=(await state()).state
    assert.deepEqual(s.parts,initial.parts,tag+' uniform swipe')
    assert.equal(s.travel,initial.travel,tag+' off-target travel')
    stats.swipe++
   }
  }
  // Sample real CSS transforms. An animation can be running but stationary
  // if the browser interpolates equivalent start and end matrices.
  async function checkCue(task,label){
   const positions=await page.locator('#guide .thumb').evaluate(el=>{
    const animation=el.getAnimations()[0]
    if(!animation||animation.playState!=='running')throw Error('Missing moving hand')
    const prior=animation.currentTime
    const path=[0,.25,.5,.75].map(t=>{
     animation.currentTime=t*animation.effect.getComputedTiming().duration
     const {e,f}=new DOMMatrix(getComputedStyle(el).transform)
     return [e,f]
    })
    animation.currentTime=prior
    return path
   })
   const [a,b,c,d]=positions
   const sign=['left','up','ccw'].includes(task)?-1:1
   if(['cw','ccw'].includes(task)){
    assert.ok(a[1]<-10&&sign*b[0]>10&&c[1]>10&&sign*d[0]<-10,label+' circle cue '+positions)
   }else{
    const i=task==='up'||task==='down'?1:0
    assert.ok(sign*(d[i]-a[i])>20,label+' motion cue '+positions)
   }
  }
  async function stroke(op,label){
   const g=await gesture(page,natural?Array.from({length:25},(_,i)=>i/24):null)
   // On the first example of each motion, try the full opposite gesture.
   // No part, remaining travel or selected fit may advance on a miss.
   if(!tested.has(g.task)){
    await checkCue(g.task,label)
    const initial=await state()
    await pointTap(...g.points[0])
    assert.deepEqual((await state()).state.parts,initial.state.parts,label+' tap on pad')
    await move(g.points.slice().reverse())
    await page.waitForFunction(()=>!document.querySelector('#controls.busy'),null,{timeout})
    const wrong=await state()
    for(const k of ['parts','settings','pick','travel'])assert.deepEqual(wrong.state[k],initial.state[k],label+' reverse changed '+k)
    assert.equal(wrong.past.length,initial.past.length,label+' reverse added history')
    tested.add(g.task);stats.reversed++
   }
   if(g.points.some(([x,y])=>x<5||x>width-5||y<5||y>height-5))layout.push([label,'touch outside safe area'])
   const clean=op.key==='clean'
   if(clean)assert.equal(g.count,3,'Three cleaning passes expected')
   const ms=natural?(clean?2900:Math.max(1300,Math.round(g.length*9))):0
   await move(g.points,false,ms)
   stats.strokes++
   if(clean){
    stats.cleanPasses++
    if(g.pass<g.count-1){
     await waitFor('clean','',(g.pass+1)/g.count)
     const d=await state()
     assert.ok(!d.state.parts.clean,'Cleaning finished early')
     assert.ok(d.state.travel<(g.pass+1.5)/g.count,'Skipped pass')
     if(!g.pass)await reload()
     const next=await gesture(page)
     assert.equal(next.task,({right:'left',left:'right',up:'down',down:'up'})[g.task],label+' did not change direction')
     assert.equal(next.pass,g.pass+1,label+' failed to reverse')
     await stroke(op,label)
    }
   }
  }
  async function survey(id){
   const site=probes[id].fault,bad=(site+1)%3
   const f=await page.locator('#object').boundingBox()
   await pointTap(f.x+6,f.y+6)
   assert.deepEqual((await state()).state.survey.seen,[])
   await tap('testSite'+site)
   await waitFor('probe','',site)
   assert.ok(await button('locate').isDisabled(),'Single probe unlocked job '+id)
   await tap('testSite'+bad)
   await waitFor('probe','',bad)
   await tap('locate')
   const wrong=(await state()).state
   assert.ok(wrong.survey.excluded.includes(bad)&&!wrong.survey.solved)
   stats.healthyRejected++
   await tap('testSite'+site)
   await waitFor('probe','',site)
   await readLayout(id+' probe')
   if([1,3,8,14,19].includes(id))await save(id+'-probe')
   await tap('locate')
   const ok=(await state()).state
   assert.ok(ok.survey.solved)
   assert.equal(new Set(ok.survey.seen).size,2)
   assert.equal(ok.tray.length,1)
   stats.siteComparisons++
  }
  async function diagnose(id){
   const d=decisions[id],initial=(await state()).state
   await readLayout(id+' trial')
   if([1,4,10,13,18].includes(id))await save(id+'-trial')
   for(const i of [0,1,2].filter(c=>c!==d.right)){
    await tap('trial'+i)
    await waitFor('trial','',i)
    const incorrect=(await state()).state
    assert.ok(!incorrect.decision.solved&&incorrect.decision.feedback)
    assert.deepEqual(incorrect.parts,initial.parts)
    assert.deepEqual(incorrect.tray,initial.tray)
    stats.wrongTrials++
   }
   await tap('trial'+d.right)
   await waitFor('trial','',d.right)
   const chosen=(await state()).state
   assert.ok(chosen.decision.solved)
   assert.deepEqual(chosen.parts,initial.parts,'A correct prediction fitted the part itself')
   stats.solvedTrials++
  }
  async function fit(id,op,tag){
   const initial=(await state()).state
   for(const i of [...op.options.keys()].filter(c=>c!==op.right).concat([op.right])){
    await tap('opt'+i)
    const before=(await state()).state
    assert.deepEqual(before.parts,initial.parts,tag+' selection auto-applied')
    if(id===1||id===6||id===18)await save(tag+'-fit'+i)
    await stroke(op,tag+' #'+i)
    await waitFor('fit',op.key,i)
    const s=(await state()).state
    assert.equal(s.parts.clean,true)
    assert.deepEqual(s.tray,initial.tray)
    if(i!==op.right){
     assert.ok(!s.parts[op.key]&&s.error,tag+' did not retain incorrect position')
     assert.deepEqual(s.parts,initial.parts,tag+' advanced on a wrong fit')
     stats.wrongFits++
     if(op.key==='fixed')await reload()
     await readLayout(tag+' misplaced')
    }else{
     assert.ok(s.parts[op.key]&&!s.error,tag+' not seated correctly')
     stats.fits++
    }
   }
  }
  for(const j of jobs.filter(j=>j.id>=first&&j.id<=last)){
   const before=await state()
   assert.equal(before.state.id,j.id)
   assert.equal(Object.keys(before.album).length,j.id-first)
   for(const op of j.steps){
    const label=at=j.id+'-'+op.key
    if(process.env.JOURNEY_DEBUG)console.log(label)
    if(op.key==='fixed')await diagnose(j.id)
    await readLayout(label)
    if(op.index===0||op.key==='clean'||op.key==='finish')await save(label)
    await wrongSwipe(op,label)
    if(op.key==='style'){
     const i=op.options.length-1
     await tap('opt'+i)
     if(op.options[i]==='Custom'){
      await page.fill('#labelText','LARCH 7')
      await tap('custom')
     }
     await waitFor('part',op.key)
     assert.equal((await state()).state.choice,op.options[i]==='Custom'?'LARCH 7':op.options[i])
     stats.custom++
    }else if(op.wrong)await fit(j.id,op,label)
    else{
     await stroke(op,label)
     await waitFor('part',op.key)
    }
    const s=(await state()).state
    assert.ok(s.parts[op.key]&&!s.error,label+' unsuccessful')
    assert.equal(Object.keys(s.parts).length,op.index+1,'Overcounted '+label)
    if(op.key==='open')await survey(j.id)
    if(j.id===1&&op.key==='failure'){
     assert.deepEqual(s.strip,['0000'])
     await tap('undo')
     assert.ok(!(await state()).state.parts.failure)
     await stroke(op,label+' retry')
     await waitFor('part',op.key)
     assert.deepEqual((await state()).state.strip,['0000'])
     stats.undo++
    }
    stats.steps++
   }
   const done=await state()
   assert.ok(done.state.done&&done.state.proof&&!done.state.tray.length)
   if(j.id===1)assert.deepEqual(done.state.strip,['0098','0099','0100','0101','0102'])
   if(j.id===4)assert.equal(done.album[4].trace.length,73)
   if(j.id===20){
    assert.equal(done.end,0)
    assert.deepEqual(done.state.strip,['14:06','14:18'])
    assert.ok(!done.album[20])
    for(const [i,key] of ['pull','stamp','tuck'].entries()){
     at='final-'+key
     await stroke({key},at)
     await waitFor('end','',i+1)
     stats.ending++
    }
    assert.equal((await state()).album[20].stamp,'0020')
    await save('20-ending')
    assert.equal(await page.locator('dialog[open]').count(),0,'Final strip opened a dialog')
   }
   await reload()
   assert.equal(await page.locator('dialog[open]').count(),0,'Reload opened a dialog')
   assert.equal(await page.locator('#card button:visible').count(),j.id===20?0:1,'Only the next repair belongs on the card')
   if(j.id<20)assert.ok(await page.locator('#card [data-do=next]').isVisible())
   const saved=await state()
   assert.equal(Object.keys(saved.album).length,j.id-first+1)
   assert.equal(saved.album[j.id].proof,done.state.proof)
   ledger.push([j.id,j.name,done.state.proof])
   console.log('PASS',j.id,j.name,done.state.proof,stats.steps+' steps',stats.strokes+' drags')
   if(j.id!==last){
    await cdp.send('HeapProfiler.collectGarbage')
    await tap('next')
    await waitFor('job','',j.id+1)
   }
  }
  await tap('extras')
  await tap('album')
  assert.equal(await page.locator('dialog[open] .grid button').count(),last-first+1)
  await tap('cabinet')
  assert.equal(await page.locator('dialog[open] .drawers button:not(:disabled)').count(),last-first+1)
  assert.equal(await page.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  if(first===1&&last===20){
   assert.equal(stats.steps,287)
   assert.equal(stats.reversed,8)
   assert.equal(stats.strokes,365)
   assert.equal(stats.swipe,206)
   assert.equal(stats.wrongFits,41)
   assert.equal(stats.wrongTrials,40)
   assert.equal(stats.cleanPasses,60)
   assert.equal(stats.siteComparisons,20)
   assert.equal(stats.ending,3)
  }
  const result={stats,ledger,layout,errors,network,viewport:{width,height},natural,touch}
  if(directory)fs.writeFileSync(path.join(directory,'journey-result.json'),JSON.stringify(result,null,2))
  console.log(JSON.stringify({stats,layout,errors,network,touch,gestures:[...tested]}))
  assert.deepEqual(layout,[])
 }catch(error){
  console.error('FAILED at',at,stats,layout)
  try{
   console.error((await state())?.state)
   console.error(await page.locator('#work').innerText())
   if(await page.locator('#guide:not([hidden])').count())console.error('guide',await page.locator('#guide').evaluate(el=>({...el.dataset,box:el.getBoundingClientRect().toJSON()})))
   await save('failure')
  }catch{}
  throw error
 }
}

;(async()=>{
 const server=localServer()
 let browser
 try{
  let base=process.env.JOURNEY_URL
  if(!base){
   await new Promise(r=>server.listen(0,'127.0.0.1',r))
   base='http://127.0.0.1:'+server.address().port+'/'
  }
  assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname))
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']})
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'no-preference',isMobile:touch,hasTouch:touch,serviceWorkers:'block'})
  await journey(page,base)
 }finally{
  await browser?.close()
  server.closeAllConnections()
  server.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
