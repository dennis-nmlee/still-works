import {jobs} from './jobs.js?v=10'
import {create,pilot,pad,clone,operations,step,act,dial,view,commit,increment,calibrated,coupled,hints,colors} from './engine.js?v=10'
import {BenchAudio} from './audio.js?v=10'
import {draw} from './mechanism.js?v=10'
import {$,btn,icon,esc,tile,modal,photograph,load} from './ui.js?v=5'
import {record} from './record.js?v=5'

import {createStory,after} from './story.js?v=10'
import {panBench,snapshot} from './travel.js?v=8'
import {turns as rotate,phaseAt,regrip,fitting,lineTo,flourish} from './hands.js'
import {offlineCard,inspectCache,saveAll} from './offline.js?v=10'
import {Score} from './score.js?v=9'
import {listeningLayers,listeningParts,runKey,listeningState} from './listening.js?v=10'
import {inspection,notes} from './inspect.js'
import {probes} from './probes.js'
const hosted=window.self!==window.top||document.documentElement.hasAttribute('data-embedded')
const params=new URLSearchParams(location.search)
const test=Number(params.get('job')),sandbox=!!jobs[test]||params.has('qa')||params.has('record')
const store=sandbox?'still.test.4.'+(params.get('qa')||test||1):'still.workshop.4'
const fresh=()=>({state:create(jobs[test]?test:1),album:{},past:[],last:null,end:0,opt:{closeup:true,mute:false,contact:.8,mechanism:.85,ambience:0,haptics:.4,profile:'balanced',smooth:false,left:false,captions:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,size:100}})
let db=fresh()
try{if(!params.has('fresh'))db=JSON.parse(localStorage.getItem(store))||db}catch{}
const withStory=!sandbox||params.get('qa')==='story'
const fast=params.has('qa')&&!params.has('natural')
if(withStory){
 db.story??={enabled:true,started:false,pending:false}
 db.opt.music??=false;db.opt.volume??=.55
}
if(db.opt.volume===0)db.opt.music=false
let s=db.state,opt=db.opt,listen=null,practice=false,past=db.past,historyPoint=db.last,saving=true
let audio=new BenchAudio(), panel=$('panel'),cv=$('mechanism'),ctx=cv.getContext('2d'),field=$('object')
const score=new Score(audio,notice)
let story
const survey=inspection({field,audio,score,state:()=>s,options:()=>({...opt,fast}),save,render,
 available:()=>!listen&&!opt.guided&&!s.survey?.bypass,
 unlock:()=>{score.allow();audio.unlock();setScore()},
 finish:i=>{
  const prev=clone(s);prev.survey.solved=false;past.push(prev)
  s.feedback=probes[s.id].sites[i].reading
  s.angle=null;render()
 },
 paint:(p,i,load)=>{
  const tests=[null,'probe','trace','probe','probe','probe','probe','testfeed','spool','probe','probe','trace','probe','probe','probe','probe','probe','probe','probe','probe','probe']
  const op=dial(s,tests[s.id])||current()
  const u=s.id===1?p*.16:Math.min(p*.71,load*.4+p*.37)
  paint(u,s.phase+u,op)
 }
})
function setScore(){
 const page=story?.page
 const silent=listen||page==='ending'||!page&&(s.id===13||ending()||s.id===20&&s.done)
 score.sync(silent?'':page?'sunday':'bench',opt)
}
let held=null,motion=null,raf,delay,reportId,alt=0,shown=0,batch=false
let slowFrames=0,prior=0
const find=k=>document.querySelector('[data-do="'+k+'"]')
function save(){
 if(!practice&&!listen){db.state=s;db.past=past;db.last=historyPoint}
 try{localStorage.setItem(store,JSON.stringify(db))}catch{if(saving){saving=false;notice('This browser could not save. Keep the tab open.')}}
}
function notice(t){clearTimeout(reportId);$('status').textContent=t;reportId=setTimeout(()=>$('status').textContent='',2800)}
function setup(){

 audio.setup(opt);setScore()
 document.body.className=[opt.reduced?'reduced':'',opt.left?'left':''].join(' ')
 document.documentElement.style.fontSize=opt.size+'%'
 find('sound').innerHTML=icon(opt.mute?'muted':'sound')
}
for(let b of document.querySelectorAll('button[title]')){b.setAttribute('aria-label',b.title);b.innerHTML=icon(b.dataset.do)}
const endSteps=[
 {key:'pull',kind:'paper',label:'Draw out the strip',note:'Two arrivals, two legible times. Ease the strip past the roller.',photo:11},
 {key:'stamp',kind:'press',label:'Stamp 0020',note:'The first stamp is back. Give this last job its number.',photo:0},
 {key:'tuck',kind:'paper',label:'Tuck it into the album',note:'Slide the strip beneath the two paper corners.',photo:11}
]
const ending=()=>!practice&&!listen&&s.done&&s.id===20&&db.end<3
const current=()=>listen?listen.op:ending()?endSteps[db.end]:operations(s)[alt]||step(s)
function visibleState(op=current()){
 if(op?.key==='stamp')return {...db.album[1]?pilot(1):create(1),value:'0020',n:20,strip:[],parts:{preset:true,clean:true,close:true},settings:{fixed:1,aligned:0},phase:0}
 return s
}
function setButton(k,name,disabled=false,i=k){let b=find(k);b.innerHTML=icon(i)+name;b.disabled=disabled}
function progress(){
 let n=Object.keys(s.parts).length, j=jobs[s.id]
 return (listen?'Listening':practice?'Replay':sandbox?'Practice':s.done?'Restored':'Job')+' '+pad(s.id)+' / 20 <b aria-label="'+n+' of '+j.steps.length+'">'+j.steps.map((o,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</b>'
}
import {Stamp} from './stamp.js?v=10'
import {Bench} from './workshop.js?v=10'
import {Software} from './software.js?v=10'
let stage,soft,turning=false,orbitTouch=null,rendererId=0
const strip=$('print'),live=$('live'),fallback=$('soft'),press=$('press')
function refresh(){const m=motion;if(!m)paint();else if(finger)paint(m.p,m.phase,m.o,m.v)}
const stampView=new Stamp(press,refresh)
let forceSoft=params.has('software')||params.get('qa')==='rapid'
live.addEventListener('webglcontextlost',ev=>{ev.preventDefault();forceSoft=true;refresh()})
live.addEventListener('webglcontextrestored',()=>{stage=null;forceSoft=false;refresh()})
let studyKey=''
function surface(name){
 if(field.dataset.surface===name)return
 if(field.dataset.surface==='photo'&&!fast&&!opt.reduced)panBench(field,-1)
 field.dataset.surface=name
 if(name!=='photo')studyKey=''
}
async function showStudy(v,ix){
 const key=v.id+'-'+ix
 const glide=!fast&&!opt.reduced&&field.dataset.surface&&studyKey!==key
 const card=glide&&field.dataset.surface==='photo'?snapshot(field):undefined
 const ok=await photograph(v.id,ix,v,true)
 if(s.angle!==ix||s.id!==v.id||ok===undefined)return
 if(!ok){s.angle=null;render();notice('That reference image is not cached yet.');return}
 if(glide)panBench(field,1,card)
 studyKey=key
 field.dataset.surface='photo'
}
function setSlip(state,op,p){
 let items=null
 if(state.id===1&&!listen){
   if(op?.key==='stamp') items=[...s.strip,...(motion?.latched?['0020']:[])]
   else{
    items=state.strip.slice()
    if(op?.key==='retry')items=motion?.latched?['0000','0001']:['0000']
    else if(motion?.latched&&op?.kind==='press')items.push(op.key==='failure'?'0000':op.key==='again'?'0001':pad(state.n,4))
    if(!state.parts.preset&& !['again','open','failure','retry'].includes(op?.key))items=null
    if(state.error&&op?.key==='aligned')items=['0098','0098']
    if(state.error&&op?.key==='fixed')items=['0000']
   }
 }else if(state.id===20&&state.strip?.length)items=[...state.strip,...(db.end>=2?['0020']:[])]
 const str=items?.join('  ')||''
 if(strip.textContent!==str)strip.textContent=str
 strip.className=state.id===20||op?.key==='stamp'?'arrival':''
 strip.style.transform=op?.key==='tuck'?'translate(-50%,'+(p*135)+'%)':op?.key==='pull'?'translate(-50%,'+(-100+100*p)+'%)':'translateX(-50%)'
 $('tell').classList.toggle('above',!!str)
}
function physical(state,op,p,phase){
 const k=op?.key||''
 if(!motion&&p&&op)phase=phaseAt(state.phase,op.kind,p,calibrated(state))
 const data=view(state,op,p,phase)
 if(state.id===4&&k==='finish'&&motion)state={...state,trace:motion.trace}
 if(k==='style'&&motion&&op?.options){
   const preview=motion.name||op.options[motion.choice]
   data.color=colors[preview]||data.color;state={...state,choice:preview}
 }
 const wrong=listen?listen.bad:motion&&op?.wrong?motion.choice!==op.right:!!state.error
 if(state.id===1&&['again','open','retry'].includes(k))state={...state,n:k==='open'?1:0}
 const d={...data,key:k,state,latched:!!motion?.latched,moving:!!motion,wrong,choice:motion?.choice??state.settings[k]??null,
  fast,pace:opt.pace,reduced:opt.reduced,left:opt.left,peek:!!state.peek,detail:opt.closeup!==false,orbit:state.orbit||0,tilt:state.tilt||0,listening:!!listen,done:state.done&&!listen&&!ending()}
 if(state.id===1&&k==='fixed'&&!motion&&wrong)d.p=1
 if(rendererId!==state.id){if(rendererId&&!fast&&!opt.reduced&&(!story?.page||story.page==='ending'))panBench(field,state.id===1?-1:1);if(rendererId===1)stampView.clear();rendererId=state.id}
 setSlip(state,op,p)
 if(state.angle!=null&&!motion&&!ending()&&!state.peek&&field.dataset.surface)return true
 let low=params.has('lite')||!!motion&&slowFrames>=5
 const cssW=field.clientWidth||360,cssH=field.clientHeight||440
 const ratio=Math.min(state.id===1?devicePixelRatio||1:Math.max(1.78,devicePixelRatio||1),(state.id===1?740:low?520:880)/Math.max(cssW,cssH))
 const w=Math.max(10,Math.round(cssW*ratio)),h=Math.max(10,Math.round(cssH*ratio))
 if(state.id===1){surface('press');const ok=stampView.draw(d,w,h);if(survey.on()){
  const ready=stampView.angle>.98&&!stampView.waiting.size
  $('probes').style.opacity=ready?'1':'0'
  if(ready)survey.position(stampView.project)
 }
 return ok}
 d.low=low
 if(!forceSoft){
  try{
   if(!stage){
     stage=new Bench(live,refresh)
     // A CPU emulating a GPU can block the compositor for seconds per frame.
     // Use the native software rasterizer on those platforms.
     const g=stage.g,info=g.getExtension('WEBGL_debug_renderer_info')
     if(!params.has('webgl')&&info&&/SwiftShader|llvmpipe|softpipe|Software Rasterizer/i.test(g.getParameter(info.UNMASKED_RENDERER_WEBGL))){
       forceSoft=true;stage=null;return physical(state,op,p,phase)
     }
   }
   stage.draw(d,w,h);survey.position(stage.cam.project)
   surface('live');return true
  }catch(err){console.warn('Using CPU rendering',err);forceSoft=true}
 }
 try{
  soft ||= new Software(fallback,refresh)
  soft.draw(d,w,h);survey.position(soft.cam.project)
  surface('soft');return true
 }catch(err){console.error(err);return false}
}

function paint(p=s.travel,phase=s.phase,op=current(),state=visibleState(op)){
 const now=performance.now()
 if(motion){
   if(now-prior>24&&now-prior<110)slowFrames++
   else slowFrames=Math.max(0,slowFrames-.3)
   if(slowFrames>=4&&cv.width>600){cv.width=600;cv.height=400}
 }
 prior=now
 if(physical(state,op,p,phase)){$('cut').classList.remove('show');return}
 surface('photo');$('cut').classList.add('show')
 const w=cv.width/600
 ctx.setTransform(w,0,0,w,0,0)
 const data=view(state,op,p,phase)
 if(state.id===1&&['verify','probe'].includes(op?.key))data.value=p>.62?(state.parts.fixed?'0100':'0000'):'0099'
 if(state.id===1&&op?.kind==='press'&&motion?.latched&&p<.72)data.value=pad(increment(state.n,coupled(state)).n,4)
 draw(ctx,{...data,reduced:opt.reduced,time:now})
 if(ending()&&op){
   ctx.save()
   const t=op.key==='pull'?118*p:op.key==='tuck'?-85*p:0
   ctx.translate(300,op.key==='pull'?190+t:300+t)
   ctx.rotate(op.key==='tuck'?-.08*p:.02)
   ctx.shadowColor='#100d0977';ctx.shadowBlur=9
   ctx.fillStyle='#f6e8c6';ctx.fillRect(-205,-36,410,72)
   ctx.shadowBlur=0;ctx.fillStyle='#30433f';ctx.font='bold 26px monospace'
   ctx.textAlign='left';ctx.fillText(s.strip.join('  ·  '),-186,9)
   if(op.key==='tuck'||op.key==='stamp'&&motion?.latched){
    ctx.fillStyle='#80392c';ctx.fillText('0020',110,9)
   }
   ctx.restore()
 }
}
function tell(op){
 let t=s.error?'Check the fit':s.feedback||''
 if(s.id===1&&s.strip.length&&!s.error&&!s.feedback&&(s.parts.preset||!s.parts.open))t=(s.parts.preset?'Test strip  ':'Impression  ')+s.strip.join('  ')
 if(s.id===20&&s.strip.length)t=s.strip.join('  ·  ')+(db.end>=2?'    № 0020':'')
 if(s.id===14&&s.faces)t=s.faces.join(' → ')
 if(s.id===12&&s.degrees)t=s.degrees.map(n=>n+'°').join('  ·  ')
 if(s.id===9&&s.value)t=s.value
 if(op?.key==='stamp')t=s.strip.join('  ·  ')
 if(op?.key==='open'&&s.id===1&&s.strip.length>1)t='Last impressions  '+s.strip.join('  ')
 if(listen)t=(listen.bad?'Original fault':'Restored')+(listen.mode==='all'?'':' · '+listen.mode)
 if(!t&&s.choice)t=s.choice
 return t
}
function render(){
 if(s.survey&&!s.survey.solved)s.survey.bypass=!!opt.guided
 setScore()
 clearTimeout(delay)
 const j=jobs[s.id],o=current(),v=visibleState(o),first=!listen&&!s.done&&o?.index===0
 const end=ending(),done=s.done&&!end&&!listen
 $('meta').innerHTML=progress()
 $('job').textContent=listen?j.name:end&&db.end===1?'The last impression':j.name
 $('notes').className=first||done?'personal':s.error?'problem':''
 $('note').textContent=listen?(listen.bad?j.clue:o.key===runKey(s.id)?j.sounds[2]:o.note):done?j.reply:s.error||(first?j.owner:s.id===1&&o.key==='open'?'Watch the last wheel turn back to zero. Which brass catch sits at an angle?':o.note)
 let controls=''
 if(done){
  controls=btn(practice?'home':s.id===20?'album':'next',practice?'Back to workshop':s.id===20?'Open the album':jobs[s.id+1].name+icon('next'),'primary','id="action"')
 }else if(o.options){
  controls='<div class="optTitle">'+esc(o.label)+'</div>'+o.options.map((v,i)=>btn('opt'+i,esc(v),'choice'+(i===s.settings[o.key]?' selected':''),i===0?'id="action"':'')).join('')
 }else{
  controls=btn('act',icon(['wind','dial'].includes(o.kind)?'turn':o.kind)+esc(o.label),'primary','id="action"')
  if(!listen&&operations(s).length>1)controls+=btn('alt',operations(s)[1].label,'secondary')
  if(!listen&&s.id===1&&o.key==='open')controls+=btn('retry','Replay second print','secondary')
  if(!listen&&s.id===1&&o.key==='print2')controls+=btn('batch','Finish strip','secondary')
 }
 if(!listen&&!done&&!end&&!o.options&&o.index>0&&['brush','cloth','turn','wind','pluck','write','thread'].includes(o.kind)&&!o.parallel&&!o.key.startsWith('print')&&o.key!=='finish'){
   controls+=btn('againHere',icon('turn'),'try','title="Try without advancing" aria-label="Try without advancing"')
 }
 if(survey.on())controls=survey.controls()
 $('controls').innerHTML=controls
 setButton('undo',listen||practice&&done?'Return':'Undo',!listen&&(!practice||!done)&&(done||end||!past.length&&!s.travel),listen?'back':'undo')
 setButton('tray',done?'Result':listen?'Mix':'Tray'+(s.tray.length?' · 1':''),false,done?'album':listen?'sound':'tray')
 setButton('hint',done?'Listen':listen?'Compare':'Hint',false,done?'listen':listen?'turn':'hint')
 find('hint').className=s.misses>=2?'nudge':''
 find('zoom').innerHTML=icon(s.peek||s.angle!=null?'back':'zoom')
 find('orbit').hidden=survey.on()||v.id===1||s.angle!=null
 if(find('orbit').hidden)turning=false
 find('orbit').setAttribute('aria-pressed',String(turning))
 field.classList.toggle('turning',turning)
 find('zoom').setAttribute('aria-label',s.peek||s.angle!=null?'Return to work view':'Magnify mechanism')
 if(practice&&!s.done&&!listen)$('controls').insertAdjacentHTML('beforeend',btn('home','Leave replay','minor'))
 let ix=s.angle??(done?10:o?.photo||0)
 if(end)ix=o.photo
 if(!listen&&!done&&s.id===1&&s.angle==null&&o.key==='open')ix=0
 shown=ix
 if(s.angle!=null)showStudy(v,ix)
 field.setAttribute('aria-label',o?.label||'See result')
 $('tell').textContent=turning?'Drag to turn · Tap the arrow to work':s.angle!=null?'Reference view · Tap the back arrow to work':done&&s.id!==1?s.proof:tell(o)
 $('cut').classList.toggle('show',!!(s.peek||listen||s.travel))
 if(!turning&&s.angle==null&&byHand(o)&&!s.error&&!s.feedback&&!listen)showChoice(o)
 if(!turning&&s.angle==null&&guidedLine(o)&&!listen)$('tell').textContent=s.travel?'Continue your line':'Draw across the paper · Move up or down'
 if(s.id===1&&first&&!s.peek&&s.angle==null)$('tell').textContent='Drag the handle down, then lift'
 survey.set()
 positionBar(s.travel)
 paint()
 if(v.id===1&&!s.error&&!listen&&s.strip.length&&(!o||['press','lift'].includes(o?.kind))&&!opt.captions&&s.angle==null)$('tell').textContent=''
 save()
}

const bound=n=>Math.max(0,Math.min(1,n))
const positionBar=n=>{$('track').style.transform='scaleX('+n+')'}
const byHand=o=>!!o?.options&&o.key!=='style'&&!!o.wrong
const guidedLine=o=>s.id===4&&o?.key==='finish'
function showChoice(o,index=-1,ready=false){
 for(const [i,b] of Array.from($('controls').querySelectorAll('.choice')).entries()){
  b.classList.toggle('trying',index===i)
 }
 $('tell').textContent=index<0?o.options.length===3?'Slide left, down or right to try a fit':'Slide left or right to try a fit':o.options[index]+(ready?' · Release to fit':' · Keep sliding')
}
const quiet=o=>o.key==='tuck'
function start(o,choice,x=.5,name=''){
 if(motion||!o||survey.on())return
 if(turning||s.angle!=null){turning=false;s.angle=null;render()}
 score.allow();audio.unlock();setScore();score.touch(true)
 const v=visibleState(o),e={...view(v,o,s.travel),part:o.label,mode:listen?.mode||'all',x,force:.35,dir:1,speed:.25}
 if(o.options&&o.wrong)e.good=choice===o.right
 if(o.key==='verify')e.good=coupled(s)
 if(o.kind==='turn'&&s.id===1&&['probe','verify'].includes(o.key)){e.value='0099';e.staged=true;e.wheels=o.key==='verify'?3:2}
 if(v.id===1&&o.kind==='press'){
  e.wheels=increment(v.n,coupled(v)).wheels; if(listen){e.wheels=listen.bad?2:3}
  if(o.key==='failure')e.wheels=2
  if(o.key==='again'||o.key==='retry')e.wheels=1
  e.staged=true
 }
 motion={o,v,e,name,choice,p:s.travel,at:performance.now(),phase:v.phase,trace:guidedLine(o)&&s.travel?clone(s.trace||[]):[],latched:false}
 if(!quiet(o))audio.touch(e)
 $('cut').classList.add('show')
 if(opt.captions)$('tell').textContent=jobs[v.id].sounds[e.good?2:o.index?1:0]
 paint(motion.p,v.phase,o,v)
 return motion
}
function move(p,x,inkY){
 const m=motion;if(!m)return
 let {o,e,v}=m,t=performance.now()
 if(o.kind==='press'&&m.latched)p=Math.min(p,m.p)
 let dp=p-m.p
 if(Math.abs(dp)<.0001)return
 e.latched=m.latched;e.p=p;e.dir=dp>0?1:-1;e.force=.28+.65*p;e.x=x??e.x
 e.speed=bound(Math.abs(dp)*300/Math.max(6,t-m.at))
 m.at=t;m.p=p
 if(guidedLine(o)){
   if(!m.trace.length)lineTo(m.trace,0,inkY==null?flourish(0):.5)
   lineTo(m.trace,p,inkY??flourish(p))
 }
 m.phase=phaseAt(v.phase,o.kind,p,e.good)
 if(!quiet(o))audio.move(e)
 if(!m.latched&&p>=.965){
  m.latched=true
  if(!quiet(o))audio.strike(e)
 }
 positionBar(p)
 paint(opt.reduced?Math.round(p*3)/3:p,m.phase,o,v)
}
function stop(cancel=false){
 const m=motion;if(!m)return
 cancelAnimationFrame(raf);motion=null;held=null
 const {e,o,v,choice}=m
 if(!quiet(o))audio.release(e)
 score.touch(false)
 if(!m.latched||cancel){
   if(!cancel&&regrip(o.kind)&&!o.options&&!m.repeat){
     s.travel=m.p
     if(guidedLine(o))s.trace=m.trace
   }
   render();return
 }
 if(m.repeat){render();return}
 if(listen){
  s.travel=0
  s.phase=m.phase
  if(s.id===1){s.n=99;s.value='0099'}
  render();return
 }
 if(ending()){
   db.end++
   if(db.end===3){db.album[20]={...commit(s),stamp:'0020'};save();render();if(story&&db.story.enabled)story.finish();else album();return}
   render();return
 }
 const old=clone(s)
 let changed
 if(o.key==='retry'){
  render();return
 }else changed=act(s,o.key,choice,m.name)
 if(!changed){batch=false;notice('The test caught a problem. Check the last setting in the tray.');render();return}
 if(o.key==='open'&&changed===true&&!opt.guided){
  s.survey={seen:[],excluded:[]}
  turning=false
 }
 past.push(old)
 if(past.length>30)past.shift()
 s.phase=v.phase+(rotate(o.kind)?1:.19)
 if(guidedLine(o)){
   lineTo(m.trace,1,m.trace.at(-1)?.[1]??.5)
   s.trace=m.trace
 }else if(o.kind==='write')s.trace=[]
 if(changed===true&&s.tests.at(-1)===o.key)historyPoint={state:clone(s),depth:past.length}
 if(s.done&&!practice&&s.id!==20)db.album[s.id]=commit(s)
 if(!s.error&&o.wrong)s.peek=false
 alt=0;render()
 if(batch&&s.id===1&&!s.done&&['print3','finish'].includes(step(s).key))auto(current())
 else batch=false
}
function animate(m){
 if(!m)return
 if(fast&&["rapid","story"].includes(params.get("qa"))){move(1);stop();return}
 const {o}=m,slow=listen?.slow||o.key==='slow'
 const special=m.v.id===1&&o.kind==='press'
 const scale=opt.pace==='extra'?1.55:opt.pace==='brisk'?.74:1
 const camera=m.v.id===1&&['open','close'].includes(o.key)
 const duration=fast?20:opt.reduced?330:Math.round(scale*(slow?2:1)*Math.max(.26,1-m.p)*(
   camera?2350:special?(m.e.wheels>1?2920:2180):m.v.id===1&&o.kind==='turn'?2700:
   m.v.id===6&&['turn','rock','finish'].includes(o.key)?6300:m.v.id===2&&['sew','sample'].includes(o.key)?5160:
   m.v.id===5&&o.kind==='turn'?4450:m.v.id===13&&o.kind==='pluck'?3870:m.v.id!==1&&['open','close'].includes(o.key)?2980:m.v.id===10&&o.key==='finish'?5500:
   m.v.id!==1&&rotate(o.kind)?2800:m.v.id!==1?({brush:2660,cloth:2590,write:3120,press:2180,snap:2050,look:2100,paper:2600,thread:2800,fit:2380})[o.kind]||2360:rotate(o.kind)?1860:({brush:1940,cloth:1890,write:2180,press:1500,snap:1280,look:1210,paper:1880,thread:1840,fit:1590})[o.kind]||1530))
 let elapsed=0,previous=performance.now()
 const base=m.p,spring=['press','snap'].includes(o.kind)
 function tick(t){
  if(m!==motion)return
  if(held!=null)return
  // Bound catch-up after a missed frame while keeping the whole return visible.
  elapsed+=Math.min(fast||opt.reduced?1000:Math.min(76,duration/27),Math.max(0,t-previous));previous=t
  const u=bound(elapsed/duration)
  if(special){
   if(u>=.46&&!m.latched)move(1)
   move(u<.46?.5-.5*Math.cos(Math.PI*u/.46):u<.54?1:.5+.5*Math.cos(Math.PI*(u-.54)/.46))
   if(u>=1)stop();else raf=requestAnimationFrame(tick)
   return
  }
  const q=spring?Math.min(u/.65,1):u
  const p=spring&&u>.65?(.5+.5*Math.cos(Math.PI*(u-.65)/.35)):base+(1-base)*(.5-.5*Math.cos(Math.PI*q))
  if(spring&&u>.65&&!m.latched)move(1)
  move(bound(p))
  if(u>=1)stop();else raf=requestAnimationFrame(tick)
 }
 m.resume=()=>{previous=performance.now();raf=requestAnimationFrame(tick)}
 raf=requestAnimationFrame(tick)
}
function auto(o,choice,name){if(!motion)animate(start(o,choice,.5,name))}
let finger,consumedPointer=false
field.addEventListener('pointerdown',ev=>{
 if(finger||orbitTouch||held!=null||ev.button>0||ev.isPrimary===false)return
 consumedPointer=!!(motion||turning||s.angle!=null||current())
 if(motion){
   if(motion.resume){
     ev.preventDefault();field.setPointerCapture(ev.pointerId)
     held=ev.pointerId;cancelAnimationFrame(raf)
     motion.caption=$('tell').textContent;$('tell').textContent='Paused · Lift to continue'
   }
   return
 }
 if(turning){ev.preventDefault();field.setPointerCapture(ev.pointerId);orbitTouch={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ori:s.orbit||0,tilt:s.tilt||0};return}
 if(s.angle!=null){s.angle=null;render();return}
 const o=current();if(!o||o.options&&!byHand(o))return
 ev.preventDefault()
 const a=field.getBoundingClientRect(),x=ev.clientX-a.x,y=ev.clientY-a.y
 if(byHand(o)){
  field.setPointerCapture(ev.pointerId)
  finger={id:ev.pointerId,x,y,a,fit:o,slot:-1}
  showChoice(o);return
 }
 let m=start(o,undefined,x/a.width)
 field.setPointerCapture(ev.pointerId)
 finger={id:ev.pointerId,x,y,dx:x,dy:y,a,t:performance.now(),p:m.p,ink:m.trace.at(-1)?.[1]??.5,dist:0,angle:Math.atan2(y-a.height/2,x-a.width/2),sweep:0}
})
field.addEventListener('pointermove',ev=>{
 if(orbitTouch?.id===ev.pointerId){s.orbit=orbitTouch.ori+(ev.clientX-orbitTouch.x)*.006;s.tilt=Math.min(.94,Math.max(-.46,orbitTouch.tilt+(ev.clientY-orbitTouch.y)*.004));paint();return}
 const f=finger;if(ev.pointerId!==f?.id)return
 if(f.fit){
  const {slot,amount}=fitting(ev.clientX-f.a.x-f.x,ev.clientY-f.a.y-f.y,f.fit.options.length,!!opt.left,f.a.width)
  if(slot!==f.slot||!amount){
   if(motion){move(0);stop(true)}
   f.slot=amount?slot:-1
   if(amount)start(f.fit,slot,bound((ev.clientX-f.a.x)/f.a.width))
  }
  f.amount=amount
  if(motion)move(amount*.9)
  showChoice(f.fit,f.slot,amount>=.66);return
 }
 if(!motion)return
 const {a}=f,x=ev.clientX-a.x,y=ev.clientY-a.y,k=motion.o.kind
 const dx=x-f.dx,dy=y-f.dy
 f.dist+=Math.hypot(dx,dy)
 if(f.dist<5)return
 const ang=Math.atan2(y-a.height/2,x-a.width/2),diff=ang-f.angle
 f.sweep+=Math.atan2(Math.sin(diff),Math.cos(diff));f.angle=ang
 let p
 if(k==='press')p=(y-f.y)/Math.min(a.height*.41,155)
 else if(k==='brush'||k==='cloth')p=f.p+f.dist/Math.min(288,a.width*.76)
 else if(guidedLine(motion.o))p=f.p+f.dist/Math.min(315,a.width*.64)
 else if(rotate(k))p=f.p+Math.max(Math.abs(f.sweep)/5.2,Math.abs(x-f.x)/(.55*a.width),Math.abs(y-f.y)/204)
 else p=Math.hypot(x-f.x,y-f.y)/Math.min(160,a.width*.36)
 f.dx=x;f.dy=y;move(bound(p),bound(x/a.width),bound(f.ink+(y-f.y)/Math.min(195,a.height*.52)))
})
function unhold(){
 held=null
 if(motion?.resume){$('tell').textContent=motion.caption;motion.resume()}
}
function withdrawPart(m){
 const from=m.p,t0=performance.now(),duration=fast||opt.reduced?1:m.o.options?460:420+from*620
 function withdraw(now){
   if(motion!==m)return
   const u=bound((now-t0)/duration)
   move(from*(1-u*u*(3-2*u)))
   if(u===1)stop(true);else raf=requestAnimationFrame(withdraw)
 }
 raf=requestAnimationFrame(withdraw)
}
field.addEventListener('pointerup',ev=>{
 if(ev.pointerId===held){unhold();return}
 if(ev.pointerId===orbitTouch?.id){orbitTouch=null;save();return}
 if(ev.pointerId!==finger?.id)return
 const f=finger;finger=null
 if(f.fit){
   if(!motion){render();return}
   const m=motion
   if(f.amount>=.66){$('tell').textContent=f.fit.options[m.choice];animate(m)}
   else withdrawPart(m)
   return
 }
 if(f.dist<5&&performance.now()-f.t<820)animate(motion)
 else if(motion?.o.kind==='press'&&motion.p>0){
   const m=motion,from=m.p,t0=performance.now(),duration=opt.reduced?115:Math.max(225,(m.latched?(m.e.wheels>1?1110:825):610)*from)
   function springBack(t){
    if(m!==motion)return
    const u=bound((t-t0)/duration)
    move(from*(.5+.5*Math.cos(Math.PI*u)))
    if(u===1)stop();else raf=requestAnimationFrame(springBack)
   }raf=requestAnimationFrame(springBack)
 }else if(motion&&!motion.latched&&motion.p>0&&!regrip(motion.o.kind))withdrawPart(motion)
 else stop()
})
function interrupt(ev){
 if(ev.pointerId===held)unhold()
 if(ev.pointerId===orbitTouch?.id){orbitTouch=null;save()}
 if(ev.pointerId===finger?.id){
  finger=null
  if(motion&&!motion.latched&&motion.p>0&&!regrip(motion.o.kind))withdrawPart(motion)
  else if(motion)stop(!motion.latched)
  else render()
 }
}
field.addEventListener('pointercancel',interrupt)
field.addEventListener('lostpointercapture',interrupt)
field.addEventListener('click',ev=>{
 if(turning||motion||story?.page||panel.open||ev.detail>0&&consumedPointer)return
 const o=current()
 if(!o)showPiece(s.id,practice)
 else if(o.options)notice('Choose a position below the machine.')
 else if(ev.detail===0&&!motion)auto(o)
})
field.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)field.click()}})
function sleep(){
 if(survey.busy()){survey.stop(true);render()}
 batch=false;score.suspend();orbitTouch=null;finger=null
 if(motion)stop(!motion.latched)
 held=null;audio.suspend();save()
}
function wake(){if(!document.hidden){audio.resume();score.resume();setScore()}}
document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake())
window.addEventListener('pagehide',sleep)
window.addEventListener('pageshow',wake)
new ResizeObserver(()=>{if(!motion){if(s.angle!=null)showStudy(visibleState(),shown);paint()}}).observe(field)

import {piece} from './album.js?v=10'
function album(){
 const arr=Object.values(db.album),featured=db.story?.featured
 if(featured)arr.sort((a,b)=>Number(b.id===featured)-Number(a.id===featured))
 modal(arr.length===20?'Twenty small things':'The paper album','<p class="soft">'+arr.length+' of 20 pieces'+(arr.length===20?' · The last slip is safe between the pages.':'')+'</p>'+
 (story&&arr.length===20?btn('storyEnd','Read the ending','secondary'):'')+(story?btn('toBook','The workshop story','secondary'):'')+
 (arr.length?'<div class="grid">'+arr.map(r=>btn('piece'+r.id,piece(r,true)+'<small>'+pad(r.id)+(featured===r.id?' · First page':'')+'</small>'+jobs[r.id].sample,featured===r.id?'featured':'')).join('')+'</div>':'<p>The first space is for a strip of five consecutive numbers.</p>')+btn('cabinet','Open the cabinet','primary'),'wide')
}
function showPiece(id,temporary=false){
 const r=temporary?commit(s):db.album[id]||commit(s),j=jobs[id]
 modal(j.sample,(temporary?'<p class="soft">Replay sample · Your first piece stays in the album.</p>':'')+'<div class="paper">'+piece(r)+'<div class="piece">'+(id===1||id===20?'':esc(r.proof))+'</div>'+esc(id!==7?r.choice:'')+'</div><p class="hand">'+esc(j.reply)+'</p><p>'+j.relation+'</p>'+(story&&!temporary&&db.album[id]?'<p class="anecdote">'+after[id]+'</p>'+btn('feature'+id,db.story.featured===id?'Restore page order':'Put on the first page','secondary'):'')+'<div class="row">'+btn('album','Album','secondary')+btn('listen'+id,'Listen','primary')+'</div>')
}
function cabinet(){
 const name=esc(db.album[7]?.choice||'Workshop')
 modal('The cabinet','<div class="drawer inside"><p class="piece">'+name+'</p><div class="drawers">'+jobs.slice(1).map(j=>{
   const played=db.album[j.id],here=j.id===db.state.id
   return btn('box'+j.id,(played||here?tile(j.id,0):'')+pad(j.id)+'  '+j.name+(played?' ✓':here?' · On the bench':''),'',!played&&!here?'disabled':'')
 }).join('')+'</div></div>'+btn('home','Return to the bench','primary'),'wide')
}
function home(){
 listen=null;practice=false;s=db.state;past=db.past;historyPoint=db.last
 panel.close();render()
}
function replay(id){
 practice=true;listen=null;s=create(id);past=[];historyPoint=null;panel.close();render()
}
function rehearsal(){
 const o=current()
 if(!o||motion)return
 const m=start({...o,options:undefined},undefined,.5)
 if(m){m.repeat=true;animate(m)}
}
function mix(){
 const key=listen.op.key,labels={all:'All',contact:'Contact',drive:'Drive',result:'Result'}
 const layers=listeningLayers(s.id,key,listen.bad)
 const text=s.id===17&&listen.bad&&key==='finish'?'The jammed wheel turns without dropping a sweet.':layers.length===2?'This movement only makes contact sounds.':'Choose a sound, then tap the machine to hear it.'
 modal('Listening bench','<h3>'+jobs[s.id].name+'</h3><p>'+text+'</p>'+
 '<div class="row">'+layers.map(k=>btn('layer'+k,labels[k],listen.mode===k?'selected':'','aria-pressed="'+(listen.mode===k)+'"')).join('')+'</div>'+
 listeningParts(s.id).map(([k,title])=>btn('part'+k,title+' · '+dial(s,k).label,key===k?'primary':'secondary','aria-pressed="'+(key===k)+'"')).join('')+
 btn('slow',listen.slow?'Half speed ✓':'Half speed','secondary')+
 '<div class="ear"><small>Listen to one part</small><div class="sites">'+probes[s.id].sites.map((v,i)=>btn('hear'+i,esc(v.label),'site')).join('')+
 '<p id="earRead" aria-live="polite" class="soft">Tap a part to hear it. Compare the repaired part with its original fault.</p>'+
 btn('comparePart',listen.bad?'Hear it restored':'Hear the fault','secondary')+'</div>'+
 btn('dismiss','Back to listening','primary'))
}
function selectSound(id,key,first=false){
 const prev=s
 s=listeningState(id,key,listen.bad,db.album[id])
 s.peek=first||prev.peek
 if(!first){s.orbit=prev.orbit;s.tilt=prev.tilt}
 listen.op={...dial(s,key),options:null,wrong:null}
 if(!listeningLayers(id,key,listen.bad).includes(listen.mode))listen.mode='all'
 hide();render()
}
function audition(id){
 listen={bad:false,slow:false,mode:'all'}
 selectSound(id,runKey(id),true)
 mix()
}
function switchSound(){
 listen.bad=!listen.bad
 selectSound(s.id,listen.op.key)
}
function preferences(){
 const label=(n,t,html)=>'<label class="line">'+t+html+'</label>'
 const check=(n,t)=>label(n,t,'<input data-pref="'+n+'" type="checkbox" '+((n==='closeup'?opt[n]!==false:opt[n])?'checked':'')+'>')
 const range=(n,t,min=0,max=100)=>label(n,t,'<input type="range" data-pref="'+n+'" min="'+min+'" max="'+max+'" value="'+(n==='size'?opt.size:(opt[n]??.55)*100)+'">')
 modal('Sound & comfort',check('mute','Mute all sounds')+check('music','Background music')+range('volume','Music volume')+label('profile','Listening','<select data-pref="profile">'+['balanced','soft','close'].map((n,i)=>'<option value="'+n+'" '+(opt.profile===n?'selected':'')+'>'+['Balanced','Softer impacts','Close-up'][i]+'</option>').join('')+'</select>')+range('contact','Surface contact')+range('mechanism','Mechanism')+range('ambience','Room tone')+range('haptics','Vibration')+
 (!navigator.vibrate?'<p class="soft">Vibration is unavailable in this browser.</p>':'')+check('smooth','Soften scratches')+check('captions','Sound captions')+check('left','Left-handed tools')+check('guided','Skip fault finding')+check('closeup','Follow the wheels on stamp return')+label('pace','Movement','<select data-pref="pace">'+[['slow','Slow'],['extra','Extra slow'],['brisk','Moderate']].map(([k,t])=>'<option value="'+k+'" '+((opt.pace||'slow')===k?'selected':'')+'>'+t+'</option>').join('')+'</select>')+check('reduced','Reduce motion')+range('size','Text size',100,145)+
 '<p class="soft">Drag on the machine or use a large button. Hold the machine to pause a button stroke. Lift to resume. Slide left or right to try a fit, then lift to seat it. You can regrip a crank, cloth, brush or pen. Progress stays in this browser.</p>'+(sandbox||hosted?'':offlineCard())+btn('dismiss','Done','primary'))
 if(!sandbox&&!hosted)inspectCache()
}
panel.addEventListener('input',ev=>{
 const b=ev.target,n=b.dataset.pref;if(!n)return
 const wasZero=opt.volume===0
 opt[n]=b.type==='checkbox'?b.checked:b.type==='range'?Number(b.value)/(n==='size'?1:100):b.value
 if(n==='guided'&&s.survey&&!s.survey.solved){s.survey.bypass=opt.guided;render()}
 if(n==='volume'&&(wasZero||opt.volume===0)){
   opt.music=opt.volume>0
   panel.querySelector('[data-pref=music]').checked=opt.music
 }
 if(n==='music'&&opt.music&&!opt.volume){opt.volume=.55;panel.querySelector('[data-pref=volume]').value=55}
 score.allow();setup();if(!opt.mute)audio.unlock();save()
})
panel.addEventListener('click',ev=>{if(ev.target===panel&&ev.clientX<panel.getBoundingClientRect().left)panel.close()})
function hint(level){
 if(survey.on())return survey.hint(level)
 const o=current(),j=jobs[s.id]
 if(ending()){modal('One last step','<p>'+o.note+'</p>'+btn('dismiss',o.label,'primary'));return}
 s.hint=level;save()
 let text=hints(s,o)[level-1]
 if(s.id===1&&level===3&&!s.parts.fixed)text='Brush the digits, then lift the little catch and seat its tip in the deep notch. '+(o.key==='fixed'?'Choose “In the notch”.':'First, '+o.label.toLowerCase()+'.')
 modal('Hint '+level+' of 3','<p>'+esc(text)+'</p>'+(level>=2?'<canvas id="slowview" width="600" height="400"></canvas>':'')+
 (level<3?btn('more',level===1?'Show the mechanism':'Guide my hand','primary'):!o.options&&['finish','failure'].includes(o.key)?'':btn('assist','Do this operation','primary'))+btn('dismiss','Try it myself','secondary'))
 if(level>=2){
   const canvas=$('slowview'),t=performance.now()
   function show(now){
    if(!canvas.isConnected||!panel.open)return
    let v=view(s,o,(1-Math.cos((now-t)/1050))/2,(now-t)/6500)
    if(s.id===1){v.value='0099';v.kind='turn';v.fixed=level===3}
    if(opt.reduced)v.p=.68
    draw(canvas.getContext('2d'),v)
    if(!opt.reduced)requestAnimationFrame(show)
   }show(t)
 }
}

function tray(){
 const j=jobs[s.id],o=current(),fit=dial(s,'fixed'),position=dial(s,'aligned')
 modal('Parts tray','<p class="hand">'+j.owner+'</p><div class="row"><div>'+tile(s.id,4)+'</div><div><small>'+esc(s.tray.length?'In the lined tray':'On the machine')+'</small><h3>'+j.part+'</h3></div></div>'+
 '<div class="line">Surface <b>'+(s.parts.clean?'Clean':'Untreated')+'</b></div>'+
 [fit,position].map(d=>'<div class="line">'+d.label+' <b>'+esc(d.options[s.settings[d.key]]||'Unchecked')+'</b></div>').join('')+
 (o?'<p>'+esc(o.note)+'</p>':'')+
 '<p class="soft">Touch the object, turn in a circle or drag across it. You can also tap the action button once. The magnifier keeps the moving parts in view.</p>'+
 (s.tray.length?btn('inspectPart','Inspect '+j.part,'secondary'):'')+
 (historyPoint&&!s.done?btn('restore','Return to last good test','secondary'):'')+
 (practice?btn('home','Exit replay','primary'):btn('dismiss','Back to work','primary')))
}
function hide(){if(panel.open)panel.close()}
function choose(i,name){
 const o=current()
 if(o?.options?.[i]==='Custom'&&!name){
  modal('Drawer label','<p>Up to nine letters or numbers.</p><input type="text" id="labelText" maxlength="9" value="BENCH">'+btn('custom','Use this name','primary'))
  return
 }
 hide();auto(o,i,name)
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-do]');if(!el||motion||el.disabled)return
 if(survey.busy()){survey.stop(true);render()}
 let k=el.dataset.do,j=jobs[s.id],o=current()
 score.allow()
 if(story?.handle(k)){
   if(k==='score')setup()
   return
 }
 audio.unlock()
 if(survey.action(k))return
 if(k==='act')auto(o)
 if(k==='alt')auto(operations(s)[1])
 if(k==='againHere')rehearsal()
 if(k==='batch'){batch=true;auto(o)}
 if(k==='retry')auto({...j.steps[1],key:'retry'})
 if(k.startsWith('opt'))choose(+k.slice(3))
 if(k==='custom')choose(2,$('labelText').value.replace(/[^a-z0-9 -]/gi,'').trim()||'BENCH')
 if(k==='sound')preferences()
 if(k==='cacheGame')saveAll()
 if(k==='album')album()
 if(k==='cabinet')cabinet()
 if(k==='dismiss'){hide();render()}
 if(k==='home')home()
 if(k==='zoom'){if(s.angle!=null){s.angle=null;s.peek=false}else s.peek=!s.peek;render()}
 if(k==='orbit'){turning=!turning;render()}
 if(k==='gallery')modal('Study the machine',notes(s.id)+'<p class="soft">Workshop illustrations · Choose a view. Details can vary from the working model.</p><div class="gallery">'+Array.from({length:12},(_,i)=>btn('photo'+i,tile(s.id,i),'','aria-label="View '+(i+1)+'"')).join('')+'</div>'+btn('resetAngle','Return to work view','primary'),'wide')
 if(k.startsWith('photo')||k==='resetAngle'||k==='inspectPart'){
  s.angle=k==='inspectPart'?4:k==='resetAngle'?null:+k.slice(5);s.peek=false;hide();render()
 }
 if(k==='hint'){
  if(listen)switchSound()
  else if(s.done&&!ending())audition(s.id)
  else hint(s.hint||1)
 }
 if(k==='more')hint(Math.min(s.hint+1,3))
 if(k==='assist'){hide();auto(o,o.right)}
 if(k==='tray')listen?mix():s.done&&!ending()?showPiece(s.id,practice):tray()
 if(k==='restore'&&historyPoint){s=clone(historyPoint.state);past=past.slice(0,historyPoint.depth);hide();render()}
 if(k==='undo'){
   if(listen||practice&&s.done)home()
   else{
    if(s.travel){s.travel=0;if(guidedLine(o))s.trace=[]}
    else if(past.length){s=past.pop();if(historyPoint?.depth>past.length)historyPoint=null}
    render()
   }
 }
 if(k==='next'&&s.done&&s.id<20&&!practice&&!listen){
  s=create(s.id+1);past=[];historyPoint=null;db.state=s;if(!story?.next())render();window.scrollTo(0,0)
 }
 if(k.startsWith('box')){
   const id=+k.slice(3)
   if(db.album[id])modal(jobs[id].name,tile(id,0)+btn('listen'+id,'Listening bench','primary')+btn('replay'+id,'Replay repair','secondary')+btn('piece'+id,'Album piece','secondary'))
   else home()
 }
 if(k.startsWith('listen'))audition(+k.slice(6))
 if(k.startsWith('feature')&&story){const id=+k.slice(7);if(db.album[id]){db.story.featured=db.story.featured===id?null:id;save();album()}}
 if(k.startsWith('piece'))showPiece(+k.slice(5))
 if(k.startsWith('replay'))replay(+k.slice(6))
 if(listen&&(k==='comparePart'||/^hear[0-2]$/.test(k))){
   const j=probes[s.id],i=k==='comparePart'?j.fault:+k.slice(-1)
   if(k==='comparePart'){listen.bad=!listen.bad;selectSound(s.id,listen.op.key);mix()}
   const faulty=listen.bad&&i===j.fault
   audio.probe(s.id,j.sites[i].label,faulty,.94,(i-1)*.36,i)
   $('earRead').textContent=faulty?j.sites[i].reading:j.sites[i].label+' · '+(i===j.fault?'Restored':'Working normally')
   if(k==='comparePart'){find('comparePart').focus()}
 }
 if(k==='slow'){listen.slow=!listen.slow;mix()}
 if(k.startsWith('layer')){listen.mode=k.slice(5);mix()}
 if(k.startsWith('part'))selectSound(s.id,k.slice(4))
 if(k==='record')el.textContent=record(audio,$('work'),cv)?'Stop capture':'Record'
})
if(params.has('record'))document.body.insertAdjacentHTML('beforeend',btn('record','Record','','style="position:fixed;bottom:0;left:0;background:#112820;color:white"'))
if(withStory)story=createStory({db,fast,showAlbum:album,home,save,render,setScore,unlocked:()=>!!score.gesture})
setup();render()
if(story)story.cover()
else if(db.end===3&&s.id===20&&s.done)album()
document.documentElement.classList.remove('starting')
if(!hosted&&'serviceWorker'in navigator&&window.isSecureContext&&!sandbox)navigator.serviceWorker.register('sw.js').catch(()=>{})

if(['rapid','run'].includes(params.get('qa')))import('./qa.js?v=10').then(({campaign})=>campaign({snapshot:()=>JSON.parse(localStorage.getItem(store)),jobs,busy:()=>!!motion}))
// Run an ordinary first repair and capture the game's own frames and master bus.
if(params.has('record')&&params.has('fresh')&&s.id===1){
 let d=document.createElement('button');d.textContent='Capture stamp trial';d.style='position:fixed;bottom:0;right:0;background:#102924;color:#fff';document.body.append(d)
 d.onclick=async()=>{
  d.remove()
  if(!record(audio,$('work'),cv))return
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  await wait(1300)
  while(!s.done&&s.id===1){
    const o=current()
    if(survey.on()){find('testSite'+probes[1].fault).click();while(survey.busy())await wait(50);find('locate').click()}
    if(o.key==='fixed'&&!s.error){find('opt0').click();while(motion)await wait(50);await wait(950)}
    find(o.options?'opt'+o.right:'act').click()
    while(motion)await wait(50)
    await wait(o.kind==='press'?480:800)
  }
  await wait(1000);record(audio,$('work'),cv)
 }
}
