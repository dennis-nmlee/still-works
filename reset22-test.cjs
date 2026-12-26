// Serve this folder on loopback. Run node reset22-test.cjs, then repeat with ENGINE=webkit.
// Each case uses a disposable browser profile. Never seed a public game's storage.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.ROUTE_URL||'http://127.0.0.1:8822/')
assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname),'Loopback only')
const engine=process.env.ENGINE==='webkit'?webkit:chromium

async function check(browser,width,height,complete,retain,qa){
 const mobile=width<1000
 const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(7000)
 const key=qa?'still.test.4.story':'still.workshop.4'
 const other=qa?'still.workshop.4':'still.test.4.story'
 const url=new URL(qa?'?qa=story&software&lite':'?software&lite',base).href
 const read=()=>page.evaluate(k=>JSON.parse(localStorage[k]),key)
 const button=k=>page.locator('[data-do="'+k+'"]').first()
 const press=async(...keys)=>{
  for(const k of keys)await (mobile?button(k).tap():button(k).click())
 }
 const cover=()=>page.locator('#story[data-page=cover]').waitFor()
 const keep=page.locator('#keepSettings')
 const start=async()=>{
  if(!await button('newGame').isVisible())await press('extras')
  await press('newGame')
  await keep.waitFor()
  assert(await keep.isChecked(),'Settings must be kept by default')
  assert(await page.locator('#panel').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'Dialog overflow')
 }
 try{
  await page.goto(url)
  await cover()
  const fresh=await read()
  await page.goto(new URL('OFL.txt',base).href)
  await page.evaluate(async({key,other,complete,fresh})=>{
   const {create,act,step,pilot,commit}=await import('./engine.js')
   const state=create(complete?20:8)
   act(state,step(state).key)
   const album={}
   for(let i=1;i<=(complete?20:7);i++)album[i]=commit(pilot(i))
   if(complete)album[20].stamp='0020'
   const db={album,state:complete?pilot(20):state,end:complete?3:0,
    past:[create(state.id)],last:{depth:1,state},
    story:{enabled:true,started:true,pending:false,place:'window',featured:2},
    opt:{...fresh.opt,music:false,musicChosen:true,volume:.55,left:true,captions:true,size:145,buttons:true,pace:'extra'}}
   localStorage[key]=JSON.stringify(db)
   localStorage[other]='untouched'
  },{key,other,complete,fresh})
  await page.goto(url)
  await cover()
  assert(await button('newGame').isVisible(),'No restart on returning cover')
  if(!qa)await press(complete?'begin':'direct')
  const saved=await read()
  assert.equal(Object.keys(saved.album).length,complete?20:7)
  // Simulate a second tap landing on Erase as the confirmation opens.
  if(!qa)await press('extras')
  assert(await button('newGame').evaluate(b=>{
   b.click()
   const erase=document.querySelector('#panel [data-do=confirmNew]')
   erase.click()
   return erase.disabled&&document.querySelector('#panel').open
  }),'A rapid double tap could erase progress')
  await press('cancelNew')
  assert.deepEqual(await read(),saved)
  await start()
  await keep.uncheck()
  await press('cancelNew')
  assert.deepEqual(await read(),saved,'Cancel changed the save')
  await start()
  await page.keyboard.press('Escape')
  await keep.waitFor({state:'hidden'})
  assert.deepEqual(await read(),saved,'Escape changed the save')
  await start()
  if(!retain)await keep.uncheck()
  // A failed write must leave the current save and confirmation intact.
  if(qa&&!complete){
   await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}})
   await press('confirmNew')
   assert.match(await page.locator('#resetWarning').innerText(),/unchanged/i)
   assert.deepEqual(await read(),saved)
   await page.reload()
   await cover()
   await start()
   await keep.uncheck()
  }
  // Closing an older tab after a restart must not restore its previous album.
  let stale
  if(!qa&&retain){
   stale=await context.newPage()
   await stale.goto(url)
   await stale.locator('#story [data-do=newGame]').waitFor()
   await page.bringToFront()
  }
  await press('confirmNew')
  await cover()
  if(stale){
   await stale.close()
  }
  const expected={...fresh,opt:retain?saved.opt:fresh.opt}
  for(const reload of [false,true]){
   if(reload)await page.reload()
   await cover()
   assert(!await button('newGame').isVisible(),'Returning menu stayed on the fresh cover')
   assert.equal(await button('begin').innerText(),'Begin story')
   assert.equal(await button('direct').innerText(),'Just the repairs')
   const actual=await read()
   for(const k of Object.keys(expected))assert.deepEqual(actual[k],expected[k],k+' after reset, reload='+reload)
   assert.equal(await page.evaluate(k=>localStorage[k],other),'untouched')
  }
  if(complete)await press('begin','enter')
  else await press('direct')
  assert.equal(await page.locator('#job').innerText(),'Numbering stamp')
  assert(await button('undo').isDisabled())
  assert(await page.locator(retain?'[data-do=act]':'#guide').isVisible())
  assert.deepEqual(errors,[])
  console.log('PASS',engine.name(),width,height,key,complete?'finished':'mid-repair',retain?'settings kept':'defaults restored')
 }finally{await context.close()}
}

;(async()=>{
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM}:{})
 try{
  await check(browser,390,844,false,true,false)
  await check(browser,667,375,true,false,false)
  await check(browser,320,568,true,true,true)
  await check(browser,1280,800,false,false,true)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
