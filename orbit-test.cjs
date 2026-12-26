// Serve this checkout locally, then run with CAMERA_URL=http://127.0.0.1:8218/.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.CAMERA_URL||'http://127.0.0.1:8218/'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname))
const renderer=process.env.WEBGL?'webgl':'software'
async function check(browser,touch){
 const viewport=touch?{width:390,height:844}:{width:1366,height:850}
 const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch})
 const cdp=await page.context().newCDPSession(page),errors=[]
 page.on('pageerror',error=>{console.error(page.url(),error.message);errors.push(error.message)})
 const button=k=>page.locator('[data-do="'+k+'"]').first()
 const tap=k=>touch?button(k).tap():button(k).click()
 const pose=()=>page.locator('#object').evaluate(el=>({
   rail:el.style.getPropertyValue('--bench-pan'),pad:{...document.querySelector('#guide').dataset}
 }))
 const guide='#guide:not([hidden])'
 const load=async (id,fresh=true)=>{
  await page.goto(base+'?job='+id+'&'+renderer+(fresh?'&fresh':''))
  await page.waitForSelector('[data-surface="'+(renderer==='webgl'?'live':'soft')+'"]')
 }
 async function inspect(){
  await tap('orbit')
  await page.waitForSelector('#object.turning')
  await page.waitForSelector(guide,{state:'hidden'})
  const a=await page.locator('#object').boundingBox()
  const x=a.x+a.width*.34,y=a.y+a.height*.38
  if(touch){
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   await send('touchStart',[{x,y}])
   await send('touchMove',[{x:x+126,y:y+72}])
   await send('touchEnd',[])
  }else{
   await page.mouse.move(x,y);await page.mouse.down()
   await page.mouse.move(x+126,y+72);await page.mouse.up()
  }
  await page.waitForFunction(()=>parseFloat(document.querySelector('#object').style.getPropertyValue('--bench-pan').split('(')[1])>1.6)
  await page.evaluate(()=>{
   const el=document.querySelector('#object')
   window.framesSeen=[]
   window.watch?.disconnect()
   window.watch=new MutationObserver(()=>{
    if(el.classList.contains('turning'))return
    framesSeen.push({rail:el.style.getPropertyValue('--bench-pan'),guide:!document.querySelector('#guide').hasAttribute('hidden'),busy:document.querySelector('#controls').classList.contains('busy')})
   })
   watch.observe(el,{attributes:true,attributeFilter:['style','class']})
   watch.observe(document.querySelector('#controls'),{attributes:true,attributeFilter:['class']})
  })
 }
 await page.goto(base+'?job=1&fresh')
 await page.waitForSelector(guide)
 assert(await button('orbit').isHidden(),'the stamp has a fixed camera')
 let minFrames=Infinity
 for(let id=2;id<=20;id++){
  if(process.env.VERBOSE)console.log({renderer,touch,id})
  await load(id)
  await page.waitForSelector(guide)
  const start=await pose()
  await inspect()
  await tap('orbit')
  await page.waitForSelector(guide)
  assert.deepEqual(await pose(),start,'job '+id+' should restore camera and guide exactly')
  const frames=await page.evaluate(()=>framesSeen)
  const moving=frames.filter(f=>f.rail!==start.rail)
  const distinct=new Set(moving.map(f=>f.rail)).size
  assert(distinct>1&&moving.every(f=>!f.guide&&!f.busy),'job '+id+' intermediate frames')
  minFrames=Math.min(minFrames,distinct)
  const state=await page.evaluate(id=>JSON.parse(localStorage['still.test.4.'+id]).state,id)
  assert(!('orbit' in state||'tilt' in state))
 }
 // A v15 save can contain a side view. Its progress survives the upgrade.
 const home=await pose()
 await page.addInitScript(()=>{
  if(new URLSearchParams(location.search).has('fresh'))return
  const save=JSON.parse(localStorage['still.test.4.20'])
  Object.assign(save.state,{orbit:2.9,tilt:-.37,hint:2});save.opt.buttons=true
  localStorage['still.test.4.20']=JSON.stringify(save)
 })
 await load(20,false)
 const start=await pose()
 assert.equal(start.rail,home.rail)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['still.test.4.20']).state.hint),2)
 assert(!await button('orbit').isHidden())
 assert.equal(await button('orbit').getAttribute('aria-pressed'),'false')
 // Simulate leaving and returning from the page while waiting to start.
 await inspect()
 await page.evaluate(()=>{
  document.querySelector('[data-do=act]').click()
  window.dispatchEvent(new Event('pagehide'))
  window.dispatchEvent(new Event('pageshow'))
 })
 await page.waitForFunction(rail=>document.querySelector('#object').style.getPropertyValue('--bench-pan')===rail,start.rail)
 assert(await page.evaluate(()=>!framesSeen.some(f=>f.busy)),'leaving cancels queued work')
 await inspect()
 await tap('act')
 await page.waitForSelector('#controls.busy')
 const frames=await page.evaluate(()=>framesSeen)
 assert(frames.some(f=>f.busy))
 assert(frames.filter(f=>f.busy).every(f=>f.rail===start.rail),'work starts after returning')
 await page.waitForFunction(()=>JSON.parse(localStorage['still.test.4.20']).past.length===1)
 await page.emulateMedia({reducedMotion:'reduce'})
 await load(3)
 await page.waitForSelector(guide)
 const fixed=await pose()
 await inspect()
 await tap('orbit')
 assert.deepEqual(await pose(),fixed)
 assert(await page.evaluate(rail=>framesSeen.every(f=>f.rail===rail),fixed.rail),'instant reduced motion')
 assert.deepEqual(errors,[])
 await page.close()
 console.log({renderer,touch,machines:20,minFrames,errors})
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  await Promise.all([false,true].map(touch=>check(browser,touch)))
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
