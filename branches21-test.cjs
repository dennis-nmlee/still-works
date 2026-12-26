// Start a loopback server in the game directory with python -m http.server 8822 --bind 127.0.0.1
// Run ROUTE_URL=http://127.0.0.1:8822/ node branches21-test.cjs
// Optionally set CHROMIUM to a local executable, or ENGINE=webkit.
// The fast story test mode isolates its save and shortens animations. This suite
// uses the on-screen controls for branching. See journey11.cjs for real swipes.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.ROUTE_URL||'http://127.0.0.1:8822/')
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw Error('Loopback only')
const browser=process.env.ENGINE==='webkit'?webkit:chromium

async function explore(){
 const {jobs}=await import('./jobs.js')
 const {decisions}=await import('./decisions.js')
 const {probes}=await import('./probes.js')
 const data=()=>JSON.parse(localStorage.getItem('still.test.4.story'))
 const state=()=>data().state
 const tally={},errors=[]
 const hit=k=>tally[k]=(tally[k]||0)+1
 const check=(ok,msg)=>{if(!ok)errors.push('Job '+state().id+' · '+msg)}
 const scope=()=>document.querySelector('dialog[open]')||document.querySelector('#story:not([hidden])')||document.querySelector('#work')
 const find=k=>scope().querySelector('[data-do="'+k+'"]')
 function click(...keys){
  for(const k of keys){
   const el=find(k)
   if(!el||el.disabled||!el.getClientRects().length||el.closest('[inert]'))
    throw Error('Job '+state().id+' cannot click '+k+' on '+scope().innerText.slice(-240))
   el.click()
  }
 }
 function toggle(...keys){
  click('sound')
  for(const k of keys){
   const el=scope().querySelector('[data-pref="'+k+'"]')
   if(!el?.getClientRects().length||el.disabled)throw Error('Cannot change '+k)
   el.click()
  }
  click('dismiss')
 }
 function hints(){
  click('hint')
  for(let i=0;i<2&&find('more');i++)click('more')
 }
 async function settle(){
  for(let i=0;i<60&&document.querySelector('#controls.busy');i++)await new Promise(requestAnimationFrame)
  if(document.querySelector('#controls.busy'))throw Error('Job '+state().id+' failed to settle')
 }
 async function diagnosis(j,open){
  const fault=probes[j.id].fault
  check(state().tray.length===1,'empty tray on opening')
  hit('tray')
  click('fieldNotes','dismiss')
  click('testSite'+(fault+1)%3)
  check(find('locate')?.disabled,'a single test unlocked diagnosis')
  click('testSite'+(fault+2)%3,'locate')
  check(state().survey?.rejected,'failed to rule out a healthy part')
  hit('faultRejected')
  hints()
  click('guidePart')
  check(state().survey.solved,'assisted diagnosis')
  hit('assistFault')
  click('undo')
  check(!state().survey.solved,'undo assisted diagnosis')
  hit('undoFault')

  // v20 could lock every job if the player disabled the skip setting
  // after fitting the part. A second undo must reopen the diagnosis.
  toggle('guided')
  const fit=j.steps.find(op=>op.key==='fixed')
  for(let i=0;i<j.steps.length&&!state().parts.fixed;i++){
   click(find('opt0')?'opt'+fit.right:'act')
   await settle()
  }
  check(state().parts.fixed,'skip did not reach the first fit')
  toggle('guided')
  const next=j.steps[fit.index+1]
  click('act')
  await settle()
  if(state().parts[next.key])hit('postSkip')
  else hit('guidanceDeadEnd')
  for(let i=0;i<j.steps.length&&Object.keys(state().parts).length>open.index+1;i++)click('undo')
  if(!find('testSite'+fault))throw Error('Job '+j.id+' did not reopen diagnosis after undo')
  click('testSite'+fault,'locate')
  check(state().survey.solved,'failed to recover from skipped diagnosis')
  hit('recovered')
 }
 function trial(j){
  const d=decisions[j.id]
  for(let i=0;i<d.options.length;i++)if(i!==d.right){
   click('trial'+i)
   check(find('trial'+i)?.disabled&&!state().decision.solved&&!find('opt0'),'wrong trial accepted')
   hit('trialRejected')
  }
  click('undo')
  check(state().decision?.attempts.length===1,'undo wrong trial')
  hit('undoTrial')
  hints()
  click('assistTrial')
  check(state().decision?.solved,'assist trial')
  hit('assistTrial')
 }
 async function fitting(o){
  for(let i=0;i<o.options.length;i++)if(i!==o.right){
   click('opt'+i)
   await settle()
   check(state().error&&!state().parts[o.key],'incorrect '+o.key+' accepted')
   hit('badFit')
   click('tray')
   const text=scope().innerText
   if(/dotted area/i.test(text))hit('buttonDottedHint')
   check(/try again/i.test(text),'tray shows rejected fit without retry feedback')
   if(o.key==='aligned'){
    click('restore')
    check(!state().error&&!state().parts.aligned&&state().parts.fixed,'restore after wrong alignment')
    hit('restore')
    for(let i=0;i<6&&!find('opt'+o.right);i++){
     click('act')
     await settle()
    }
    check(!!find('opt'+o.right),'did not recover after restore')
   }else{
    click('dismiss','undo')
    check(!state().error&&!state().parts.fixed,'undo wrong seat')
    hit('undoBadFit')
   }
  }
  hints()
  click('assist')
  hit('assistedFit')
 }
 async function style(o){
  hints()
  check(!find('assist'),'hint would choose a personal detail')
  click('dismiss')
  check(!state().parts.style,'hint accepted a style')
  hit('styleHint')
  for(let i=0;i<o.options.length;i++){
   const custom=o.options[i]==='Custom'
   click('opt'+i)
   if(custom){
    document.getElementById('labelText').value='A1'
    click('custom')
   }
   await settle()
   check(state().choice===(custom?'A1':o.options[i]),'style choice was lost')
   hit('style')
   click('undo')
   check(!state().parts.style,'undo style')
  }
  click('opt0')
 }
 toggle('buttons','mute')
 for(const j of jobs.slice(1)){
  if(state().id!==j.id)throw Error('Expected job '+j.id)
  const ops=j.steps.slice(),z=ops.findIndex(op=>op.parallel)
  if(z!==-1)[ops[z],ops[z+1]]=[ops[z+1],ops[z]]
  for(const o of ops){
   if(o.key==='fixed')trial(j)
   if(o.wrong)await fitting(o)
   else if(o.key==='style')await style(o)
   else if(z!==-1&&ops[z]===o){
    click('alt')
    hit('alternateFirst')
   }else click('act')
   await settle()
   if(!state().parts[o.key])throw Error('Job '+j.id+' failed '+o.key+' '+scope().innerText)
   hit('operation')
   if(o.key==='open')await diagnosis(j,o)
   if(o.key==='close'){
    check(!state().tray.length,'part stayed in the tray')
    hit('trayClosed')
   }
  }
  check(state().done&&state().proof,'missing proof of repair')
  hit('job')
  if(j.id!==20)click('next')
 }
 for(let step=0;step<3;step++){
  check(data().end===step,'wrong final gesture')
  check(!find('tray').getClientRects().length&&!find('undo').getClientRects().length,'unavailable tools on the final strip')
  click('hint','dismiss','gallery','photo1','zoom','act')
  await settle()
 }
 check(data().album[20]?.stamp==='0020','final strip missing')
 return {tally,errors}
}

async function run(){
 const b=await browser.launch(browser===chromium?{executablePath:process.env.CHROMIUM,args:["--disable-gpu"]}:{})
 const failures=[]
 try{
  const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
  page.on('pageerror',e=>failures.push(String(e)))
  await page.goto(new URL('?qa=story&software&lite&fresh',base).href)
  await page.locator('button[data-do=direct]').click()
  await page.evaluate(()=>document.fonts.ready)
  const {tally,errors}=await page.evaluate(explore)
  console.log(tally)
  const expected={job:20,operation:287,tray:20,trayClosed:20,faultRejected:20,assistFault:20,undoFault:20,
   postSkip:20,recovered:20,alternateFirst:19,trialRejected:40,undoTrial:20,assistTrial:20,badFit:41,
   undoBadFit:20,assistedFit:40,restore:21,style:19,styleHint:7,buttonDottedHint:0,guidanceDeadEnd:0}
  for(const [k,v] of Object.entries(expected)){
   if((tally[k]||0)!==v)errors.push(k+' expected '+v+', saw '+(tally[k]||0))
  }
  assert.deepEqual([...failures,...errors],[])
  console.log('PASS branching, recovery and saved progress on all 20 machines')
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
