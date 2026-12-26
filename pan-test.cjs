// Run against a local server. This exercises actual CSS transforms in Chromium
// as well as the camera math tested separately in camera-test.mjs.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.PAN_URL||'http://127.0.0.1:8218/'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname))
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'?job=3&fresh&software')
 await p.waitForSelector('#soft',{state:'visible'})
 const report=await p.evaluate(async()=>{
  const {panBench,snapshot}=await import('./travel.js?v=8')
  const field=document.querySelector('#object'),copies=()=>[...document.querySelectorAll('.railCopy')]
  const left=el=>el.getBoundingClientRect().left
  const drift=[]
  for(const direction of [1,-1,1,-1]){
   const prior=copies(),positions=prior.map(left),before=left(field),box=snapshot(field)
   panBench(field,direction,box)
   if(box.isConnected)drift.push(Math.abs(left(box)-before))
   prior.forEach((el,i)=>{if(el.isConnected)drift.push(Math.abs(left(el)-positions[i]))})
   const nodes=[...copies(),field]
   for(const node of nodes){
    const a=node.getAnimations()[0];a.pause();a.currentTime=a.effect.getTiming().duration*.6
   }
   const points=nodes.map(left).sort((a,b)=>a-b)
   for(let n=1;n<points.length;n++)drift.push(Math.abs(points[n]-points[n-1]-field.clientWidth))
  }
  field.getAnimations()[0].finish()
  return Math.max(...drift)
 })
 assert(report<.1,'unexpected interruption displacement '+report)
 await p.waitForFunction(()=>!document.querySelector('.railCopy'))
 console.log('Interrupted page pans. Maximum discrepancy',report,'CSS px')
 const zoom=()=>p.locator('[data-do=zoom]').first().tap()
 const rail=()=>p.locator('#object').evaluate(el=>el.style.getPropertyValue('--bench-pan'))
 const wide=await rail()
 assert(wide&&await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('lamp3.webp'))))
 await zoom()
 await p.waitForFunction(a=>document.querySelector('#object').style.getPropertyValue('--bench-pan')!==a,wide)
 await p.waitForTimeout(730)
 const mid=await rail()
 await zoom()
 await p.waitForFunction(a=>document.querySelector('#object').style.getPropertyValue('--bench-pan')===a,wide,{timeout:20000})
 assert.notEqual(mid,wide)
 await p.locator('[data-do=how]').first().tap()
 await p.locator('[data-do=buttonMode]').first().tap()
 await p.locator('[data-do=act]').first().tap()
 await p.waitForFunction(()=>Object.keys(JSON.parse(localStorage['still.test.4.3']).state.parts).length>0)
 assert.deepEqual(errors,[])
 console.log('PASS normal speed, camera light map, reverse magnification and first action')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
