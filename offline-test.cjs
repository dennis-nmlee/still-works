// Run with Playwright's Chromium on a local HTTP server. The browser context
// is temporary. Keep the public site's save out of this simulation.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.OFFLINE_URL||'http://127.0.0.1:8137/'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname))
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
 const errors=[]
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>errors.push(e.message))
 const tap=k=>p.locator('[data-do='+k+']').first().tap()
 // Start on a static file so the game cannot install its worker before the migration fixture.
 await p.goto(base+'OFL.txt')
 await p.evaluate(async()=>{
   const old=await caches.open('still-works-22')
   const sample=await fetch('detail1.mp3')
   if(!sample.ok)throw Error('Missing migration fixture')
   await old.put('detail1.mp3',sample.clone())
   for(const f of ['sw-track-reset0.webp','sw-track-setting0.webp','sw-pick00.webp','sw-sweep03.webp'])await old.put(f,await fetch(f))
   await old.put('m2.webp',await fetch('m2.webp'))
   await old.put('near1.mp3',sample.clone())
   await old.put('workshop1.mp3',sample)
 })
 await p.goto(base+'?v=23')
 await p.waitForFunction(()=>navigator.serviceWorker.controller!=null)
 const migrated=await p.evaluate(async()=>{
   const cache=await caches.open('still-works-23')
   return [await caches.has('still-works-22'),!!await cache.match('detail1.mp3'),!!await cache.match('workshop1.mp3'),!!await cache.match('near1.mp3'),!!await cache.match('m2.webp'),!!await cache.match('tool-motion.js?v=19'),!!await cache.match('ceiling.js?v=19')]
 })
 assert.deepEqual(migrated,[false,true,false,false,true,true,true])
 await tap('direct')
 await tap('sound')
 await p.locator('[data-pref=buttons]').check()
 await tap('cacheGame')
 await p.waitForFunction(()=>!document.querySelector('[data-do=cacheGame]').textContent.startsWith('Saving'))
 console.log('Offline setting',await p.locator('#offline').innerText())
 assert(await p.locator('[data-do=cacheGame]').isDisabled())
 await tap('dismiss')
 await tap('act')
 await p.waitForFunction(()=>JSON.parse(localStorage['still.workshop.4']).state.parts.failure)
 await ctx.setOffline(true)
 await p.reload()
 await tap('direct')
 await p.waitForSelector('#press')
 assert.match(await p.locator('#note').innerText(),/0000/)
 await tap('gallery')
 await tap('photo3')
 await p.waitForSelector('#photo',{state:'visible'})
 await tap('zoom')
 await tap('act')
 await p.waitForFunction(()=>JSON.parse(localStorage['still.workshop.4']).state.parts.again)
 // A cache hit alone does not prove that a worklet can start offline.
 const offlineMix=await p.evaluate(async()=>{
  const {BenchAudio}=await import('./audio.js?v=19')
  const context=new OfflineAudioContext(2,48000,48000)
  let t=.08
  const a=new BenchAudio({context,clock:()=>t})
  a.setup({haptics:0,ambience:0})
  if(!a.unlock()||!await a.ceilingReady)throw Error('Offline peak processor unavailable')
  const pack=await a.prepare(1)
  if(!pack?.dry||!pack.handling)throw Error('Offline stamp recordings unavailable')
  const e={id:1,key:'fixed',kind:'fit',p:0,good:true,x:.5,force:.42,speed:.5,mode:'all'}
  a.touch(e)
  for(let i=1;i<=36;i++){t+=1/60;e.p=i/36;a.move(e)}
  a.strike(e);a.release(e)
  const signal=await context.startRendering()
  let peak=0
  for(let ch=0;ch<2;ch++)for(const sample of signal.getChannelData(ch))peak=Math.max(peak,Math.abs(sample))
  return peak
 })
 assert(offlineMix>.001&&offlineMix<=.9,'Offline audio silent or above ceiling')
 console.log('PASS offline sound, peak',offlineMix)
 const stats=await p.evaluate(async()=>{
  const keys=await (await caches.open('still-works-23')).keys()
  const files=keys.filter(r=>/\.(webp|mp3|woff2)$/.test(r.url))
  const paths=new Set(files.map(req=>new URL(req.url).pathname.split('/').pop()))
  if([...paths].filter(f=>f.startsWith('sw-fine-')).length!==7||[...paths].some(f=>/^sw-(pick|sweep|track-(reset|setting))/.test(f)))throw Error('Incorrect precision atlases')
  for(const id of [1,2,3,5,8,9,10,12,13,14,15,17,18,19]){
    if(!paths.has('brush16-'+id+'.mp3'))throw Error('Missing dry brush '+id)
  }
  for(const family of ['close','detail']){
    for(let id=1;id<=20;id++){
      const path=family+id+'.mp3'
      if(!paths.has(path))throw Error('Missing material sound '+path)
    }
  }
  if(files.some(f=>/\/workshop[0-9]+[.]mp3$/.test(f.url)))throw Error('Obsolete material sounds cached')
  const missing=[]
  for(const f of files){
    const res=await fetch(f)
    if(!res.ok||(await res.blob()).size<100)missing.push(f.url)
  }
  return {count:files.length,missing}
 })
 assert.equal(stats.count,157)
 assert.deepEqual(stats.missing,[])
 await tap('extras')
 await tap('newGame')
 await tap('confirmNew')
 await p.reload()
 await p.getByRole('button',{name:'Begin story'}).waitFor()
 await tap('direct')
 await p.waitForSelector('[data-do=act]')
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage['still.workshop.4']).state.parts),{})
 assert.equal(await p.evaluate(async()=> (await (await caches.open('still-works-23')).keys()).filter(r=>/\.(webp|mp3|woff2)$/.test(r.url)).length),157)
 console.log('PASS offline restart with retained controls and media')
 await tap('handMode')
 await p.waitForSelector('#guide:not([hidden])')
 await p.reload()
 await tap('direct')
 await p.waitForSelector('#guide:not([hidden])')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['still.workshop.4']).opt.buttons),false)
 console.log('PASS tap and swipe retained after an offline reload')
 assert.deepEqual(errors,[])
 console.log('PASS offline reload, persisted stamp, reference photo, second strike and',stats.count,'media files')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
