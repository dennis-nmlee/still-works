const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
// Exercise real menu controls in a separate QA save on a local HTTP server.
const engine=process.env.ENGINE||'chromium'
const base=new URL(process.env.ROUTE_URL||'http://127.0.0.1:8822/')
if(!['localhost','127.0.0.1','[::1]'].includes(base.hostname))throw Error('Loopback only')
const url=base.href
;(async()=>{
 const b=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{executablePath:process.env.CHROMIUM})
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7500)
 await p.goto(url+'OFL.txt')
 await p.evaluate(async()=>{
  const {pilot,commit}=await import('./engine.js?v=14'),album={}
  const state=pilot(20)
  for(let i=1;i<=20;i++)album[i]=commit(pilot(i))
  localStorage['still.test.4.menus']=JSON.stringify({state,album,past:[],last:null,end:3,opt:{closeup:true,mute:true,buttons:true,guided:true,contact:.8,mechanism:.85,ambience:0,haptics:0,left:false,captions:false,reduced:true,size:100}})
 })
 await p.goto(url+'?qa=menus&software&lite')
 await p.waitForSelector('[data-do=extras]')
 let total=0,probes=0,bad=[]
 for(let id=1;id<=20;id++){
  const result=await p.evaluate(async id=>{
   const {listeningParts,listeningLayers}=await import('./listening.js?v=14')
   const {jobs}=await import('./jobs.js?v=14')
   const $=q=>document.querySelector(q),btn=k=>$('[data-do='+k+']'),report={id,visits:0,probes:0,errors:[]}
   function click(k){
    const el=btn(k)
    if(!el||!el.offsetWidth||el.disabled)throw Error('Missing '+k+' job '+id+' body '+document.body.innerText.slice(-460))
    el.scrollIntoView({block:'center',behavior:'instant'})
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
    const hit=document.elementFromPoint(x,y)
    if(!el.contains(hit)||r.left<0||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)report.errors.push([k,'unreachable',Math.round(y),hit?.outerHTML.slice(0,95)])
    el.click()
   }
   const saved=localStorage['still.test.4.menus']
   if(id%2===0){click('extras');click('cabinet');click('box'+id)}
   else{click('extras');click('album');click('piece'+id)}
   click('listen'+id)
   click('slow')
   if(btn('slow').getAttribute('aria-pressed')!=='true')report.errors.push('Slow mode')
   click('slow')
   for(const wrong of [false,true]){
    if(wrong)click('comparePart')
    for(let i=0;i<3;i++){
     click('hear'+i)
     if(!$('#earRead').innerText.trim())report.errors.push('Missing probe label')
     report.probes++
    }
    for(const [key] of listeningParts(id)){
     click('part'+key)
     if($('#panel').open||!$('#action').textContent.includes(jobs[id].steps.find(s=>s.key===key).label))report.errors.push(['selection',key,$('#action').textContent])
     click('tray')
     if(btn('part'+key).getAttribute('aria-pressed')!=='true')report.errors.push('Part label')
     const modes=listeningLayers(id,key,wrong)
     if(document.querySelectorAll('#panel [data-do^=layer]').length!==modes.length)report.errors.push('Layer count')
     for(const mode of modes){
      click('layer'+mode)
      if(btn('layer'+mode).getAttribute('aria-pressed')!=='true')report.errors.push('Layer selection')
      if($('#panel .inside h3')&&!$('#panel .inside h3').innerText.includes(wrong?'Original fault':'Restored'))report.errors.push('Compare state')
      report.visits++
     }
    }
   }
   click('dismiss')
   if(!$('#tell').innerText.includes('Original fault'))report.errors.push('Fault switch')
   click('hint')
   if(!$('#tell').innerText.includes('Restored'))report.errors.push('Restore switch')
   if(id%2===0){click('tray');click('home')}else click('undo')
   if($('#panel').open||!$('#job').textContent.includes('Pigeon clock'))report.errors.push('Home')
   if(localStorage['still.test.4.menus']!==saved)report.errors.push('Save')
   return report
  },id)
  total+=result.visits;probes+=result.probes
  if(result.errors.length)bad.push(id)
  console.log(JSON.stringify(result))
 }
 console.log(engine,'visits',total,'probes',probes,'failed',bad,'js',errors)
 assert.deepEqual(errors,[]);assert.equal(total,395);assert.equal(probes,120);assert.deepEqual(bad,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
