// Run against a local copy. No save data, user settings or network services are used.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.LISTEN_URL||'http://127.0.0.1:8789/'
assert(['localhost','127.0.0.1'].includes(new URL(url).hostname))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  const page=await browser.newPage()
  await page.goto(url+'README.md')
  page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
  const result=await page.evaluate(async()=>{
   const {checkListening}=await import('./listening-check.js')
   return checkListening()
  })
  console.log('PASS all available listening options',result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
