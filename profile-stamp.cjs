const {chromium}=require('playwright')
const assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})
 let errors=[]
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 await p.goto('http://127.0.0.1:8813/?job=1&fresh')
 await p.waitForSelector('#press')
 await p.waitForTimeout(700)
 for(let step=0;step<15;step++){
  const out=await p.evaluate(k=>new Promise((resolve,reject)=>{
  const btn=k===5?document.querySelector('[data-do="opt1"]'):document.querySelector('#action'),what=btn.textContent,t=performance.now(),times=[];let prev=t
  btn.click()
  const f=stamp=>{if(stamp>prev)times.push(stamp-prev);prev=stamp
  const state=JSON.parse(localStorage.getItem('still.test.4.1')).state
  if(Object.keys(state.parts).length<=k){if(stamp-t>30000)return reject(Error(what));requestAnimationFrame(f);return}
  times.sort((a,b)=>a-b)
  resolve({what,ms:Math.round(stamp-t),fps:Math.round(1000*times.length/(stamp-t)),p95:Math.round(times[Math.round(times.length*.95)]),value:state.value,done:state.done})
  };requestAnimationFrame(f)}),step);console.log(out)
  if(step===14)assert(out.done)
 }
 console.log('errors',errors)
 assert.equal(errors.length,0)
 }finally{await b.close()}
})()
