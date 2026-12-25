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
 await p.goto(base+'?v=12')
 await p.waitForFunction(()=>navigator.serviceWorker.controller!=null)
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
 await tap('begin')
 await p.waitForSelector('#press')
 assert.match(await p.locator('#note').innerText(),/0000/)
 await tap('gallery')
 await tap('photo3')
 await p.waitForSelector('#photo',{state:'visible'})
 await tap('zoom')
 await tap('act')
 await p.waitForFunction(()=>JSON.parse(localStorage['still.workshop.4']).state.parts.again)
 const stats=await p.evaluate(async()=>{
  const keys=await (await caches.open('still-works-12')).keys()
  const files=keys.filter(r=>/\.(webp|mp3|woff2)$/.test(r.url))
  const packs=files.filter(f=>/workshop[0-9]+[.]mp3$/.test(f.url))
  if(packs.length!==20||files.filter(f=>/near[0-9]+[.]mp3$/.test(f.url)).length!==20)throw Error('Missing material sounds')
  const missing=[]
  for(const f of files){
    const res=await fetch(f)
    if(!res.ok||(await res.blob()).size<100)missing.push(f.url)
  }
  return {count:files.length,missing}
 })
 assert.equal(stats.count,143)
 assert.deepEqual(stats.missing,[])
 assert.deepEqual(errors,[])
 console.log('PASS offline reload, persisted stamp, reference photo, second strike and',stats.count,'media files')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
