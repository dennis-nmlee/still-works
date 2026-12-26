// Run against a local copy of this tree. Intercept only the test tab's
// game module to visit success, failed fit, survey and completion UI quickly.
// The separate journey suite exercises the real renderers and interactions.
const {chromium}=require('playwright')
const buttons=process.env.LARGE_BUTTONS==='1'
const root=new URL(process.env.LAYOUT_URL||'http://127.0.0.1:8080/')
if(!['localhost','127.0.0.1','[::1]'].includes(root.hostname))throw Error('Use a local server for layout tests')
const sizes=[[390,844],[844,390],[1366,900],[320,568],[768,1024],[568,320],[375,667],[393,680],[740,360],[1024,768],[710,700],[700,740]]
const phones=[[390,844],[844,390],[390,664],[375,812],[812,375],[375,628],[430,932],[932,430],[852,360]]
;(async()=>{
 const {jobs}=await import('./jobs.js')
 const {create,act,clone}=await import('./engine.js')
 const {decisions}=await import('./decisions.js')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage']})
 const states=[]
 for(const j of jobs.slice(1)){
  const s=create(j.id)
  for(const step of j.steps){
   const id=s.id
   if(step.key==='fixed'){
    const open={...clone(s),survey:{seen:[],excluded:[]},parts:{open:true}}
    const decision={...clone(s),survey:{seen:[0,1],excluded:[],solved:true}}
    states.push({id,k:'survey',s:open},{id,k:'tested',s:{...open,survey:{seen:[1,2],excluded:[],selected:2}}},{id,k:'trial',s:decision},{id,k:'trialwrong',s:{...decision,decision:{attempts:[0],feedback:decisions[id].results[0],selected:0}}})
   }
   if(step.options&&step.wrong){
    const wrong=clone(s)
    act(wrong,step.key,(step.right+1)%step.options.length)
    states.push({id,k:step.key,s:clone(s)},{id,k:step.key+'-wrong',s:wrong},{id,k:step.key+'-pick',s:{...clone(s),pick:{key:step.key,slot:step.right}}})
   } else if(!step.index||step.key==='clean'||step.key==='style')states.push({id,k:step.key,s:clone(s)})
   act(s,step.key,step.right)
  }
  states.push({id:s.id,k:'done',s})
 }
 const errors=[]
 let checks=0
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route(url=>url.origin===root.origin&&url.pathname===new URL('game.js',root).pathname,async route=>{
    const response=await route.fetch()
    const body=(await response.text()).replace('const rendered=physical(state,op,p,phase)','const rendered=window.skipRender||physical(state,op,p,phase)')+`
     window.qaState=(state,size,left)=>{
      window.skipRender=true;db.state=s=state; db.opt.mute=true; db.opt.reduced=true;db.opt.size=size; db.opt.left=left; db.opt.buttons=${buttons}; setup(); render()
     }
    `
    await route.fulfill({response,body})
  })
  await page.goto(root+'?qa=bugscan&fresh&software&lite')
  await page.waitForFunction(()=>window.qaState&&document.getElementById('press').height>160)
  await page.evaluate(()=>document.fonts.ready)
  const base=await page.evaluate(async()=>(await fetch('bench.css')).text())
  const safe=await page.addStyleTag({content:' '})
  for(const left of [false,true])for(const [width,height] of left?phones:sizes){
   await page.setViewportSize({width,height})
   if(left){
    const inset=width>height?{top:0,bottom:21,left:47,right:47}:{top:47,left:0,right:0,bottom:34}
    await safe.evaluate((tag,css)=>tag.textContent=css,base.replace(/env\(safe-area-inset-(top|bottom|left|right)\)/g,(_,name)=>inset[name]+'px'))
   }
   for(const size of [100,145]){
    const key=width+'x'+height+'-'+size+(left?'-left':'')
    const obs=await page.evaluate(({states,size,left})=>{
     const output=[]
     const box=el=>el.getBoundingClientRect(), rect=id=>box(document.getElementById(id))
     const overlaps=(a,b)=>Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1
     for(const {id,k,s} of states){
      window.qaState(s,size,left)
      const flags=[]
      const w=rect('work')
      if(Math.abs(w.width-innerWidth)>1||Math.abs(w.height-innerHeight)>1)flags.push('workshopSize')
      if(document.documentElement.scrollWidth>innerWidth+1) flags.push('scrollX')
      if(document.documentElement.scrollHeight>innerHeight+1) flags.push('scrollY')
      const o=rect('object'),p=rect('guide'),card=rect('card')
      if(p.width&&(p.bottom>innerHeight+.5||p.right>innerWidth+.5||p.top<0||p.left<0))flags.push('padOff')
      if(p.height&&p.bottom>card.bottom+2)flags.push('padCut')
      if(overlaps(o,p))flags.push('overlap')
      if(p.width){
       const pad=document.querySelector('#guide')
       if(getComputedStyle(pad).borderTopStyle!=='dotted')flags.push('padBorder')
       if([.10,.50,.90].some(x=>[.2,.5,.8].some(y=>!pad.contains(document.elementFromPoint(p.x+p.width*x,p.y+p.height*y)))))flags.push('padBlocked')
       if(p.height<95)flags.push('padShort')
      }
      if(o.height<148)flags.push('machineShort')
      for(const button of document.querySelectorAll('#work button')){
       const r=box(button)
       if(!r.width)continue
       const name=button.dataset.do||button.id
       if(r.width<42||r.height<42)flags.push('small:'+name)
       const center=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
       if(r.bottom>innerHeight+.5||r.top<0||r.right>innerWidth+.5||r.left<0)flags.push('off:'+name)
       else if(!button.disabled&&(!center||!button.contains(center)))flags.push('blocked:'+name)
       if((button.scrollWidth>button.clientWidth+2||button.scrollHeight>button.clientHeight+2)&&getComputedStyle(button).overflow!=='hidden')flags.push('clip:'+name)
      }
      for(const el of document.querySelectorAll('#job,.motionCopy,.motionName,.motionStatus,#note,#tell,#action,#controls>.optTitle,#controls>.trialQuestion')){
       const t=box(el)
       if(!t.width)continue
       const name=el.id||el.className
       if(name==='job'&&[...document.querySelectorAll('header button')].some(el=>overlaps(box(el),t)))flags.push('jobOverlap')
       if(t.top<0||t.left<0||t.right>innerWidth+1||t.bottom>innerHeight+1)flags.push('textOff:'+name)
       if((el.clientWidth&&el.scrollWidth>el.clientWidth+2||el.clientHeight&&el.scrollHeight>el.clientHeight+2)&&getComputedStyle(el).overflow!=='visible')flags.push('textClip:'+name)
       if(t.width&&el.matches('.motionName,.motionStatus')&&(t.top<p.top||t.bottom>p.bottom||t.right>p.right||t.left<p.left))flags.push('padClip:'+name)
      }
      if(flags.length)output.push({id,k,flags})
     }
     return output
    },{states,size,left})
    checks+=states.length
    if(obs.length)errors.push([key,obs.length,obs.slice(0,4)])
   }
  }
  if(errors.length)throw Error(JSON.stringify(errors))
  console.log('PASS',checks,buttons?'large button':'gesture','layout checks across',states.length,'states, two text sizes and both hands')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
