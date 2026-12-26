import {jobs} from './jobs.js?v=14'
import {create,pilot,pad,clone,operations,step,act,dial,view,commit,increment,calibrated,coupled,hints,colors} from './engine.js?v=14'
import {BenchAudio} from './audio.js?v=19'
import {draw} from './mechanism.js?v=14'
import {$,btn,icon,esc,tile,modal,photograph,load} from './ui.js?v=5'
import {record} from './record.js?v=5'

import {createStory,after} from './story.js?v=20'
import {panBench,snapshot} from './travel.js?v=8'
import {turns as rotate,phaseAt,regrip,fitting,lineTo,flourish} from './hands.js?v=14'
import {offlineCard,inspectCache,saveAll} from './offline.js?v=20'
import {Score} from './score.js?v=20'
import {listeningLayers,listeningParts,runKey,listeningState} from './listening.js?v=14'
import {inspection,notes} from './inspect.js?v=19'
import {probes} from './probes.js?v=14'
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
 const prefs=db.opt
 prefs.volume??=.55
 // v19 stored music=false even when nobody touched the switch. Migrate
 // only that exact default. New choices, mute and zero volume take priority.
 if(prefs.music===undefined||(!prefs.musicChosen&&!prefs.mute&&prefs.volume===.55))prefs.music=true
 prefs.musicChosen=true
}
if(db.opt.volume===0)db.opt.music=false
db.opt.intimate??=true
let s=db.state,opt=db.opt,listen=null,practice=false,past=db.past,historyPoint=db.last,saving=true
let audio=new BenchAudio(), panel=$('panel'),cv=$('mechanism'),ctx=cv.getContext('2d'),field=$('object')
import {decisions,needsDecision,chooseRepair} from './decisions.js?v=14'
import {direction,prompt,cleanTime,sweeping,strokes,grip,follow} from './strokes.js?v=18'
import {sweepPoint,toolMotion,toolTime} from './tool-motion.js?v=19'
import {contact} from './tools17.js?v=19'
import {makeGuide,lap} from './guide.js?v=18'
const padArea=$('guide'),guide=makeGuide(padArea)
const trial=()=>!listen&&!ending()&&needsDecision(s)
const slot=()=>s.pick?.key===current()?.key?s.pick?.slot:undefined
const byButtons=()=>!!opt.buttons||!!listen
const canTrace=o=>o&&!byButtons()&&!trial()&&!survey.on()&&!turning&&s.angle==null&&(!o.options||byHand(o)&&slot()!=null)
const cue=(o,p=s.travel)=>s.id===16?['Sweep up · 1 of 3','Sweep down · 2 of 3','Sweep up · 3 of 3'][lap(o,p)]:
 ['Sweep right · 1 of 3','Sweep left · 2 of 3','Sweep right · 3 of 3'][lap(o,p)]
function showPad(o,p){
 if(!canTrace(o)||motion?.repeat||motion?.auto||returning()){guide.hide();return}
 guide.display(s.id,o,slot(),p,motion?.settling)
}
function experiment(j){
 const d=decisions[j.id],pick=s.decision
 $('notes').className=pick?'problem':''
 $('note').textContent=pick?.feedback||d.evidence
 return '<div class="trialQuestion">'+esc(d.question)+'</div>'+d.options.map((a,i)=>btn('trial'+i,esc(a),'trial choice',pick?.attempts.includes(i)?'disabled':'')).join('')
}
function tryTrial(i){
 if(!trial()||motion)return
 const old=clone(s),out=chooseRepair(s,i)
 if(!out)return
 past.push(old)
 s.feedback=s.decision.feedback;s.hint=0
 if(out==='miss')s.misses++
 else s.misses=0
 render()
}
const helpMove=()=>btn('how','<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17h.01"/></svg>','helpMove','aria-label="How to move"')
function manual(o){
 let line='<div class="opline"><strong id="action">'+esc(o.label)+'</strong>'+helpMove()+'</div>'
 const second=operations(s).find(x=>x.key!==o.key)
 if(second)line+=btn('alt','Instead, '+second.label[0].toLowerCase()+esc(second.label.slice(1)),'secondary compact',s.travel?'disabled':'')
 return line
}
function instructions(o){
 const sweep=sweeping(o),task=direction(s.id,o,slot(),lap(o,s.travel))
 const words=sweep?'Rub across the dotted area '+(s.id===16?'up, down, then up again.':'right, left, then right again.')+' Reverse with the brush or lift between passes.':
   byHand(o)?'Choose where to fit the part. Follow the hand in the dotted area to seat it. Undo lets you try another position.':
   task==='cw'||task==='ccw'?'Draw a small circle anywhere in the dotted area. Turn '+(task==='cw'?'clockwise.':'anticlockwise.')+' Follow the moving hand.':
   'Touch the dotted area and move with the hand. '+prompt(task,1)+', then lift.'+(guidedLine(o)?' Move up or down as you draw to shape the ink.':'')
 modal(o.label,'<p id="helper">'+words+'</p><p>For precise movements you can switch to large buttons. You still choose which parts to test and fit. Change back in Sound & comfort.</p>'+btn('dismiss','Work by hand','primary')+btn('buttonMode','Use large buttons','secondary'))
}

const score=new Score(audio,notice,()=>story?.refreshMusic())
let story
const testOp=()=>dial(s,({2:'trace',7:'testfeed',8:'spool',11:'trace'})[s.id]||'probe')||current()
const survey=inspection({field,audio,score,tool:()=>toolMotion(s.id,testOp()?.key),state:()=>s,options:()=>({...opt,fast}),save,render,
 available:()=>!listen&&!opt.guided&&!s.survey?.bypass,
 unlock:()=>{score.allow();audio.unlock();setScore()},
 finish:i=>{
  const prev=clone(s);prev.survey.solved=false;past.push(prev)
  s.feedback=probes[s.id].sites[i].reading
  s.angle=null;render()
 },
 paint:(p,i,load)=>{
  const op=testOp()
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
const current=()=>listen?listen.op:ending()?endSteps[db.end]:operations(s)[s.alt||0]||step(s)
function visibleState(op=current()){
 if(op?.key==='stamp')return {...db.album[1]?pilot(1):create(1),value:'0020',n:20,strip:[],parts:{preset:true,clean:true,close:true},settings:{fixed:1,aligned:0},phase:0}
 return s
}
function setButton(k,name,disabled=false,i=k){let b=find(k);b.innerHTML=icon(i)+'<span>'+esc(name)+'</span>';b.setAttribute('aria-label',name);b.title=name;b.disabled=disabled}
function progress(){
 let n=Object.keys(s.parts).length, j=jobs[s.id]
 return (listen?'Listening':practice?'Replay':sandbox?'Practice':s.done?'Restored':'Job')+' '+pad(s.id)+' / 20 <b aria-label="'+n+' of '+j.steps.length+'">'+j.steps.map((o,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</b>'
}
import {Stamp} from './stamp.js?v=18'
import {Bench} from './workshop.js?v=19'
import {Software} from './software.js?v=19'
let stage,soft,turning=false,orbitTouch=null,rendererId=0,queuedAction
const strip=$('print'),live=$('live'),fallback=$('soft'),press=$('press')
function refresh(){const m=motion;if(!m)paint();else if(finger)paint(m.p,m.phase,m.o,m.v)}
const stampView=new Stamp(press,refresh)
let forceSoft=params.has('software')||params.get('qa')==='rapid'
const lens=()=>(forceSoft?soft:stage)?.cam
const returning=()=>rendererId!==1&&s.angle==null&&lens()?.returning
// Keep the first movement visible even when a large button is tapped
// directly from inspection. A later choice or leaving the game cancels it.
function whenFramed(run){
 cancelAnimationFrame(queuedAction)
 function ready(){
  if(returning())queuedAction=requestAnimationFrame(ready)
  else{queuedAction=null;run()}
 }
 ready()
}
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
  fast,pace:opt.pace,reduced:opt.reduced,left:opt.left,peek:!!state.peek,detail:opt.closeup!==false,
  orbit:turning?turning.orbit:0,tilt:turning?turning.tilt:0,workView:!turning,listening:!!listen,done:state.done&&!listen&&!ending()}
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
 const rendered=physical(state,op,p,phase)
 showPad(op,p)
 if(rendered){$('cut').classList.remove('show');return}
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
 if(s.travel>=1)s.travel=.982
 guide.hide();$('controls').classList.remove('busy')
 audio.prepare?.(visibleState()?.id||s.id)
 if(s.survey&&!s.survey.solved)s.survey.bypass=!!opt.guided
 setScore()
 clearTimeout(delay)
 const j=jobs[s.id],o=current(),v=visibleState(o),first=!listen&&!s.done&&o?.index===0
 const end=ending(),done=s.done&&!end&&!listen
 // Determine layout before sampling the camera. Keep the working area
 // in place while the lens returns and the cue is temporarily hidden.
 const work=$('work')
 work.classList.toggle('manual',!!o&&!byButtons()&&!trial()&&!survey.on()&&(!o.options||byHand(o)&&slot()!=null))
 work.classList.toggle('fitting',!!o?.options&&byHand(o)&&slot()!=null&&!trial()&&!survey.on())
 work.classList.toggle('finished',done)
 work.classList.toggle('upright',[16,17,18].includes(v.id))
 work.classList.toggle('replay',!!practice&&!done&&!listen)
 $('meta').innerHTML=progress()
 $('job').textContent=listen?j.name:end&&db.end===1?'The last impression':j.name
 $('notes').className=first||done?'personal':s.error&&slot()==null?'problem':''
 $('note').textContent=listen?(listen.bad?j.clue:o.key===runKey(s.id)?j.sounds[2]:o.note):done?j.reply:(slot()==null&&s.error)||(first?j.owner:s.id===1&&o.key==='open'?'Watch the last wheel turn back to zero. Which brass catch sits at an angle?':o.note)
 if(o?.key==='fixed'&&!listen&&!s.error&&s.decision?.solved&&slot()==null)
    $('note').textContent=s.decision.feedback+' '+o.note
 let controls=''
 if(done){
  if(practice)controls=btn('home','Back to workshop','primary','id="action"')
  else if(s.id<20)controls=btn('next','Next repair · '+esc(jobs[s.id+1].name)+icon('next'),'primary','id="action"')
  else controls='<p class="soft">'+(Object.keys(db.album).length===20?'All 20 repairs complete.':'Last repair complete.')+' Find your pieces in More options (•••).</p>'
 }else if(trial()){
  controls=experiment(j)
 }else if(o.options){
  controls='<div class="optTitle">'+esc(o.label)+(!byButtons()&&byHand(o)?helpMove():'')+'</div>'+o.options.map((v,i)=>btn('opt'+i,esc(v),'choice'+(i===s.settings[o.key]&&slot()==null?' selected':''),(i===0?'id="action" ':'')+(byHand(o)&&!byButtons()?'aria-pressed="'+(i===slot())+'"':''))).join('')
 }else if(!byButtons()){
  controls=manual(o)
 }else{
  controls=btn('act',icon(['wind','dial'].includes(o.kind)?'turn':o.kind)+esc(o.label),'primary','id="action"')
  if(!listen&&operations(s).length>1)controls+=btn('alt',operations(s)[1-(s.alt||0)].label,'secondary')
  if(!listen&&s.id===1&&o.key==='print2')controls+=btn('batch','Finish strip','secondary')
 }
 if(survey.on())controls=survey.controls()
 $('controls').innerHTML=controls
 $('sub').hidden=done
 setButton('undo',listen?'Return':'Undo',!listen&&(done||end||!past.length&&!s.travel&&!s.pick),listen?'back':'undo')
 setButton('tray',listen?'Mix':'Tray'+(s.tray.length?' · 1':''),done,listen?'sound':'tray')
 setButton('hint',listen?'Compare':'Hint',done,listen?'turn':'hint')
 find('hint').className=s.misses>=2?'nudge':''
 find('zoom').innerHTML=icon(s.peek||s.angle!=null?'back':'zoom')
 const rotateButton=find('orbit')
 rotateButton.hidden=survey.on()||v.id===1||s.angle!=null
 // Orbit is an inspection preview. Older saves and undo snapshots stored
 // angles in the repair itself, which could leave the next part out of view.
 delete s.orbit;delete s.tilt
 if(rotateButton.hidden||turning&&turning.state!==s)turning=false
 if(!turning)orbitTouch=null
 work.classList.toggle('inspecting',!!turning||s.angle!=null)
 rotateButton.setAttribute('aria-pressed',String(!!turning))
 rotateButton.title=turning?'Return to work view':'Rotate the machine'
 rotateButton.setAttribute('aria-label',rotateButton.title)
 field.classList.toggle('turning',!!turning)
 const zoom=find('zoom')
 zoom.title=s.angle!=null?'Close reference':s.peek?'Zoom out':'Magnify mechanism'
 zoom.setAttribute('aria-label',zoom.title)
 zoom.setAttribute('aria-pressed',String(!!s.peek||s.angle!=null))
 if(practice&&!s.done&&!listen)$('controls').insertAdjacentHTML('beforeend',btn('home','Leave replay','minor'))
 let ix=s.angle??(done?10:o?.photo||0)
 if(end)ix=o.photo
 if(!listen&&!done&&s.id===1&&s.angle==null&&o.key==='open')ix=0
 shown=ix
 if(s.angle!=null)showStudy(v,ix)
 const still=!turning&&s.angle==null&&(done||!listen&&!byButtons())
 field.setAttribute('role',still?'img':'button')
 field.tabIndex=still?-1:0
 field.setAttribute('aria-label',o?.label||j.name+' · Restored')
 const printed=done&&!opt.captions&&(s.id===1||s.id===20)&&s.strip.length
 $('tell').textContent=turning?'Drag to turn · Tap rotate to return':s.angle!=null?'Reference view · Tap the picture to return':printed?'':done&&s.id!==1?s.proof:tell(o)
 $('cut').classList.toggle('show',!!(s.peek||listen||s.travel))
 
 if(!turning&&s.angle==null&&!done&&!listen&&!survey.on()){
   if(trial())$('tell').textContent='Test your idea'
   else if(!byButtons()&&byHand(o)&&slot()==null)$('tell').textContent=s.error?'Choose a different position':'Choose a position, then fit it'
   else if(canTrace(o))$('tell').textContent=''
   else if(byButtons()&&o?.options&&!s.error)$('tell').textContent=o.label
 }
 survey.set()
 positionBar(s.travel)
 paint()
 if(byButtons()&&!trial()&&!survey.on()&&v.id===1&&!s.error&&!listen&&s.strip.length&&(!o||['press','lift'].includes(o?.kind))&&!opt.captions&&s.angle==null)$('tell').textContent=''
 save()
}

const bound=n=>Math.max(0,Math.min(1,n))
const positionBar=n=>{$('track').style.transform='scaleX('+n+')'}
const byHand=o=>!!o?.options&&o.key!=='style'&&!!o.wrong
const guidedLine=o=>s.id===4&&o?.key==='finish'
// The stereo position follows the working end on the bench, even with
// an off-centre grip. The stamp camera projects points on its 480×600 plate.
function toolPan(m,p){
 const {v,o,e,choice}=m
 if(v.id===1){
  const a=v.settings.aligned===1?302:236,b=e.good?170:302
  const u=bound((p-.2)/.6)
  const xy=o.key==='fixed'?[150,343]:o.key==='preset'?[318,450]:[a+(b-a)*u*u*(3-2*u),120]
  return stampView.project?.(xy)?.[0]??.5
 }
 const cam=lens()
 const pose=contact({...e,state:v,p,choice,left:opt.left,wrong:o.key==='fixed'||o.key==='aligned'?!e.good:false})
 const pos=pose?.tip||cam?.target
 return pos&&cam?.project?cam.project(pos)[0]:.5
}
function sweepContact(m,p,elapsed){
 const {e}=m,theta=p*strokes*Math.PI,touch=Math.sin(theta),weight=Math.abs(touch)
 const travel=-.5*Math.cos(theta),vertical=e.id===16,cam=lens()
 let point
 if(e.id===1){
   // The bristles in the stamp atlas run from x=118 to 434 at native size.
   point=stampView.project?.([276+316*travel,313])
 }else if(cam?.target){
   point=cam.project(sweepPoint(e.id,p,cam.target))
 }
 e.x=Number.isFinite(point?.[0])?bound(point[0]):.5+(vertical?0:.45*travel)
 // Unload at each reversal. Smooth velocity over a few frames so uneven
 // input delivery does not modulate the friction noise on a steady drag.
 const rate=bound(Math.abs(p-m.p)*cleanTime/Math.max(6,elapsed))
 const speed=rate*Math.abs(Math.sin((p+m.p)*.5*strokes*Math.PI))
 e.speed=elapsed?e.speed+(speed-e.speed)*(1-Math.exp(-elapsed/54)):0
 e.force=.21+.56*weight
 e.dir=touch<0?-1:1
}
function start(o,choice,x=.5,name=''){
 if(motion||!o||survey.on()||trial())return
 if(turning||s.angle!=null){turning=false;s.angle=null;render()}
 score.allow();audio.unlock();setScore();score.touch(true)
 const v=visibleState(o),e={...view(v,o,s.travel),key:o.key,part:o.label,mode:o.key==='tuck'?'contact':listen?.mode||'all',x,force:.35,dir:1,speed:.25}
 if(o.options&&o.wrong)e.good=choice===o.right
 // The replay starts with the part still in the tray. Let the selected
 // comparison determine how it lands, just as a campaign choice does.
 if(listen&&o.key==='fixed'){
  e.good=!listen.bad
  // The replay uses the same physical settings as a real fit. In particular
  // the mechanisms on jobs 8–13 only move when a slot has been selected.
  choice=e.good?o.right:(o.right===0?1:0)
 }
 if(o.key==='verify')e.good=coupled(s)
 if(o.kind==='turn'&&s.id===1&&['probe','verify'].includes(o.key)){e.value='0099';e.staged=true;e.wheels=o.key==='verify'?3:2}
 if(v.id===1&&o.kind==='press'){
  e.wheels=increment(v.n,coupled(v)).wheels; if(listen){e.wheels=listen.bad?2:3}
  if(o.key==='failure')e.wheels=2
  if(o.key==='again'||o.key==='retry')e.wheels=1
  e.staged=true
 }
 motion={o,v,e,name,choice,tool:toolMotion(v.id,o.key),p:s.travel,at:performance.now(),phase:v.phase,trace:guidedLine(o)&&s.travel?clone(s.trace||[]):[],latched:false}
 if(sweeping(o))sweepContact(motion,s.travel,0)
 else if(motion.tool)e.x=bound(toolPan(motion,s.travel))
 $('controls').classList.add('busy')
 audio.touch(e)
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
 if(!dp)return
 e.latched=m.latched;e.p=p
 if(sweeping(o))sweepContact(m,p,t-m.at)
 else{
   e.dir=dp>0?1:-1;e.force=.28+.65*p;e.x=m.tool?bound(toolPan(m,p)):x??e.x
   e.speed=bound(Math.abs(dp)*300/Math.max(6,t-m.at))
 }
 m.at=t;m.p=p
 if(guidedLine(o)){
   if(!m.trace.length)lineTo(m.trace,0,inkY==null?flourish(0):.5)
   lineTo(m.trace,p,inkY??flourish(p))
 }
 m.phase=phaseAt(v.phase,o.kind,p,e.good)
 audio.move(e)
 if(!m.latched&&p>=1){
  m.latched=true
  audio.strike(e)
 }
 positionBar(p)
 paint(p,m.phase,o,v)
}
function stop(cancel=false){
 const m=motion;if(!m)return
 cancelAnimationFrame(raf);motion=null;held=null
 const {e,o,v,choice}=m
 audio.release(e)
 score.touch(false)
 if(!m.latched||cancel){
   if((!cancel||sweeping(o))&&regrip(o.kind)&&!o.options&&!m.repeat){
     s.travel=Math.min(m.p,.982)
     if(guidedLine(o))s.trace=m.trace
   }
   render();return
 }
 if(m.repeat){render();$('tell').textContent='Practice complete · '+o.label;return}
 if(listen){
  s.travel=0
  s.phase=m.phase
  if(s.id===1){s.n=99;s.value='0099'}
  render();return
 }
 if(ending()){
   db.end++
   if(db.end===3){db.album[20]={...commit(s),stamp:'0020'};save();render();if(story&&db.story.enabled)story.finish();return}
   render();return
 }
 const old=clone(s);delete old.pick
 let changed
 if(o.key==='retry'){
  render();return
 }else changed=act(s,o.key,choice,m.name)
 if(!changed){batch=false;notice('The test caught a problem. Check the last setting in the tray.');render();return}
 if(o.key==='open'&&changed===true&&!opt.guided){
  s.survey={seen:[],excluded:[]}
  turning=false
 }
 delete s.pick;delete s.alt
 past.push(old)
 if(past.length>50)past.shift()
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
 m.auto=true;guide.hide()
 if(fast&&["rapid","story"].includes(params.get("qa"))){move(1);stop();return}
 const {o}=m,slow=listen?.slow||o.key==='slow'
 const special=m.v.id===1&&o.kind==='press'
 const scale=opt.pace==='extra'?1.55:opt.pace==='brisk'?.74:1
 const camera=m.v.id===1&&['open','close'].includes(o.key)
 // Reduced motion suppresses camera travel and decorative transitions.
 // Keep the mechanism's timing so individual teeth and notes stay distinct.
 const automatic=m.tool?toolTime(m.tool,true,opt.pace):scale*(
   camera?2350:special?(m.e.wheels>1?2920:2180):m.v.id===1&&o.kind==='turn'?2700:
   m.v.id===6&&['turn','rock','finish'].includes(o.key)?6300:m.v.id===2&&['sew','sample'].includes(o.key)?5160:
   m.v.id===5&&o.kind==='turn'?4450:m.v.id===13&&o.kind==='pluck'?3870:m.v.id!==1&&['open','close'].includes(o.key)?2980:
   m.v.id!==1&&rotate(o.kind)?2800:m.v.id!==1?({write:3120,press:2180,snap:2050,look:2100,paper:2600,thread:2800,fit:2380})[o.kind]||2360:rotate(o.kind)?1860:({write:2180,press:1500,snap:1280,look:1210,paper:1880,thread:1840,fit:1590})[o.kind]||1530)
 const remaining=sweeping(o)?1-m.p:Math.max(.26,1-m.p)
 const duration=fast?20:Math.round(automatic*(slow?2:1)*remaining)
 let elapsed=0,previous=performance.now()
 const base=m.p,spring=['press','snap'].includes(o.kind)
 function tick(t){
  if(m!==motion)return
  if(held!=null)return
  // Bound catch-up after a missed frame while keeping the whole return visible.
  elapsed+=Math.min(fast?1000:Math.min(76,duration/27),Math.max(0,t-previous));previous=t
  const u=bound(elapsed/duration)
  if(special){
   if(u>=.46&&!m.latched)move(1)
   move(u<.46?.5-.5*Math.cos(Math.PI*u/.46):u<.54?1:.5+.5*Math.cos(Math.PI*(u-.54)/.46))
   if(u>=1)stop();else raf=requestAnimationFrame(tick)
   return
  }
  if(sweeping(o)){
   const v=base+(1-base)*u
   if(!opt.captions)$('tell').textContent=(m.repeat?'Practice · ':'')+cue(o,v)
   move(v)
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
function auto(o,choice,name){if(!motion)whenFramed(()=>animate(start(o,choice,.5,name)))}
let finger,consumedPointer=false
function durationOf(m){
 const {o,v}=m
 if(fast)return 0
 // A hand sets its own pace. These are only minimum times for the part
 // under load, so even a quick gesture plays its teeth, contacts and return.
 if(m.tool)return toolTime(m.tool,false,opt.pace)
 // Leave time to see the tool take hold and seat a small part. The
 // thumb still tracks immediately and the same single gesture completes it.
 const time= o.key==='fixed'?930:o.key==='aligned'?790:o.kind==='press'?380:o.key==='open'||o.key==='close'?720:
   v.id===6&&o.key==='finish'?2100:v.id===10&&o.key==='sharpen'?1850:
   v.id===2&&['sample','sew'].includes(o.key)?1900:v.id===5&&rotate(o.kind)?1650:
   o.kind==='pluck'?1830:o.kind==='turn'||o.kind==='wind'?960:o.kind==='write'?810:
   o.options?510:o.kind==='snap'?340:530
 return time*(opt.pace==='extra'?1.45:opt.pace==='brisk'?.79:1)
}
// The pad has already tracked the finger. Move the actual part toward the
// accepted position, visiting every reversal even after three quick passes.
function followFinger(f,t){
 const m=motion
 if(!m||m!==f.m)return
 const {o}=m,brush=sweeping(o)
 const dt=Math.max(0,Math.min(72,t-f.last));f.last=t
 if(o.kind==='press'&&m.latched)f.goal=Math.min(f.goal,m.p)
 const delta=f.goal-m.p,limit=f.duration?dt/f.duration:1
 let next=Math.abs(delta)<=limit?f.goal:m.p+Math.sign(delta)*limit
 if(brush)next=Math.min(next,(Math.floor(m.p*strokes)+1)/strokes)
 if(next!==m.p){
   const y=f.inkY??.5
   move(bound(next),f.pan,y)
 }
 if(Math.abs(f.goal-m.p)>1e-9){
  raf=requestAnimationFrame(t=>followFinger(f,t));return
 }
 f.running=false
 if(!f.up)return
 guide.drag(null)
 if(['press','snap'].includes(o.kind)&&m.p>0){
  m.settling='Returning…'
  showPad(o,m.p)
  const from=m.p,t0=performance.now()
  const release=m.tool?f.duration*.72:m.latched?(m.e.wheels>1?1110:825):610
  const duration=fast?1:Math.max(275,release*from)
  function springBack(t){
    if(m!==motion)return
    const u=bound((t-t0)/duration)
    move(from*(.5+.5*Math.cos(Math.PI*u)))
    if(u===1)stop();else raf=requestAnimationFrame(springBack)
  }
  raf=requestAnimationFrame(springBack)
 }else if(!m.latched&&m.p>0&&(!regrip(o.kind)||o.options))withdrawPart(m)
 else stop()
}
padArea.addEventListener('pointerdown',ev=>{
 if(finger||orbitTouch||held!=null||ev.button>0||ev.isPrimary===false||story?.page||panel.open)return
 const queued=motion?.queued,o=current(),track=guide.track
 if(motion&&!queued||!track||!canTrace(o))return
 ev.preventDefault()
 const a=padArea.getBoundingClientRect(),x=ev.clientX-a.x,y=ev.clientY-a.y
 const progress=queued?.goal??s.travel
 const base=sweeping(o)?progress*strokes-track.pass:progress
 const m=queued?.m||start(o,slot(),x/a.width)
 if(!m)return
 padArea.setPointerCapture(ev.pointerId)
 // A quick regrip keeps the same loaded brush and pending frame.
 finger=queued||{m,inkY:m.trace.at(-1)?.[1]??.5,goal:m.p,last:performance.now(),duration:durationOf(m)}
 Object.assign(finger,{id:ev.pointerId,a,grip:grip(track,x,y,base),x,y,pan:x/a.width,up:false})
 if(queued)m.queued=null
 guide.drag(progress,x,y)
})
field.addEventListener('pointerdown',ev=>{
 if(finger||orbitTouch||held!=null||ev.button>0||ev.isPrimary===false||story?.page||panel.open)return
 consumedPointer=!!(motion||turning||s.angle!=null||current())
 if(motion){
   if(motion.resume){
     ev.preventDefault();field.setPointerCapture(ev.pointerId)
     held=ev.pointerId;cancelAnimationFrame(raf)
     motion.caption=$('tell').textContent;$('tell').textContent='Paused · Lift to continue'
   }
   return
 }
 if(turning){ev.preventDefault();field.setPointerCapture(ev.pointerId);orbitTouch={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ori:turning.orbit,tilt:turning.tilt};return}
 if(s.angle!=null){s.angle=null;render();return}
 const o=current();if(!o||survey.on())return
 ev.preventDefault()
 if(listen){auto(o);return}
 if(byButtons()){notice('Use the repair controls.');return}

})
field.addEventListener('pointermove',ev=>{
 if(orbitTouch?.id===ev.pointerId){turning.orbit=orbitTouch.ori+(ev.clientX-orbitTouch.x)*.006;turning.tilt=Math.min(.94,Math.max(-.46,orbitTouch.tilt+(ev.clientY-orbitTouch.y)*.004));paint();return}
})
padArea.addEventListener('pointermove',dragTrace)
function dragTrace(ev){
 const f=finger;if(!f||ev.pointerId!==f.id||!motion||f.isEnd)return
 const {a,m,grip:g}=f,x=ev.clientX-a.x,y=ev.clientY-a.y
 if(!f.started&&Math.hypot(x-f.x,y-f.y)<4)return
 const p=follow(g,x,y)
 if(p==null||(!f.started&&!p))return
 const sweep=sweeping(m.o),pass=g.track.pass
 f.started=true
 f.goal=sweep?Math.max(f.goal,(pass+p)/strokes):p
 guide.drag(f.goal,x,y)
 if(sweep&&p===1){
   if(pass===strokes-1)f.isEnd=true
   else f.grip=grip(guide.track,x,y)
 }
 f.pan=bound(x/a.width)
 if(guidedLine(m.o)){
   f.inkY=bound(.5+(y-a.height/2)/a.height)
   if(!m.trace.length)lineTo(m.trace,0,.5)
   lineTo(m.trace,f.goal,f.inkY)
 }

 if(!f.running){
   f.running=true
   followFinger(f,performance.now())
 }
}
function unhold(){
 held=null
 if(motion?.resume){$('tell').textContent=motion.caption;motion.resume()}
}
function withdrawPart(m){
 guide.drag(null)
 m.settling='Returning…'
 showPad(m.o,m.p)
 const from=m.p,t0=performance.now()
 const duration=fast||opt.reduced?1:m.tool?Math.max(320,toolTime(m.tool,false,opt.pace)*.67*from):
  m.o.options?460:420+from*620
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
 if(ev.pointerId===orbitTouch?.id)orbitTouch=null
})
padArea.addEventListener('pointerup',ev=>{
 const f=finger
 if(!f||ev.pointerId!==f.id)return
 // Some touchscreens deliver the final part of a stroke only at lift.
 dragTrace(ev)
 finger=null;f.up=true
 if(f.started&&motion&&f.goal===1){
   motion.settling='Finishing…'
   showPad(f.m.o,1)
 }
 if(motion&&!f.started){
   stop(true);return
 }
 if(f.running&&f.goal<1&&sweeping(f.m.o))f.m.queued=f
 if(!f.running)followFinger(f,performance.now())
})
function interrupt(ev){
 if(ev.pointerId===held)unhold()
 if(ev.pointerId===orbitTouch?.id)orbitTouch=null
 if(ev.pointerId===finger?.id){
   finger=null;cancelAnimationFrame(raf)
   if(motion&&!motion.latched&&motion.p>0&&(!regrip(motion.o.kind)||motion.o.options))withdrawPart(motion)
   else if(motion)stop(false)
   else render()
 }
}
padArea.addEventListener('pointercancel',interrupt)
padArea.addEventListener('lostpointercapture',interrupt)
field.addEventListener('pointercancel',interrupt)
field.addEventListener('lostpointercapture',interrupt)
field.addEventListener('click',ev=>{
 if(turning||motion||story?.page||panel.open||(ev.pointerType||ev.detail>0)&&consumedPointer||survey.on()||trial())return
 const o=current()
 if(!o)return
 if(ev.detail===0&&!byButtons())instructions(o)
 else if(ev.detail===0&&listen)auto(o)
})
field.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)field.click()}})
function sleep(){
 cancelAnimationFrame(queuedAction)
 if(turning){turning=false;render()}
 if(survey.busy()){survey.stop(true);render()}
 batch=false;score.suspend();orbitTouch=null;finger=null
 if(motion)stop(!motion.latched&&!regrip(motion.o.kind))
 held=null;audio.suspend();save()
}
function wake(){if(!document.hidden){audio.resume();score.resume();setScore()}}
document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake())
window.addEventListener('pagehide',sleep)
window.addEventListener('pageshow',wake)
new ResizeObserver(()=>{if(!motion){if(s.angle!=null)showStudy(visibleState(),shown);paint()}}).observe(field)

import {piece} from './album.js?v=14'
function extras(){
 const o=current()
 let actions=''
 if(!listen&&s.done&&!ending())actions=btn('sampleResult','View this result','secondary')
 else if(o&&!listen&&!ending()&&!survey.on()&&!trial()){
  if(!byButtons()&&s.id===1&&o.key==='print2')actions=btn('batch','Finish the last three prints','secondary')
  if(s.id===1&&o.key==='open')actions=btn('retry','Replay second print','secondary')
  const practise=!o.options&&o.index>0&&(sweeping(o)||!o.parallel&&['turn','wind','pluck','write','thread'].includes(o.kind))&&!o.key.startsWith('print')&&o.key!=='finish'
  if(byButtons()?practise:o.key==='clean')actions+=btn('againHere','Practise without advancing','secondary',s.travel?'disabled':'')
 }
 const back=listen?'Back to listening':practice?'Back to replay':'Back to the bench'
 modal('More options',actions+btn('album',icon('album')+'Paper album','secondary')+btn('cabinet',icon('cabinet')+'Replay or listen','secondary')+btn('dismiss',back,'primary'))
}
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
 whenFramed(()=>{
  const m=start({...o,options:undefined},undefined,.5)
  if(m){m.repeat=true;animate(m)}
 })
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
 modal('Sound & comfort',check('mute','Mute all sounds')+check('intimate','ASMR detail')+'<p class="soft">Hear the brush lift and the catch settle. For quiet between movements, turn off music and set room tone to zero. Switch off ASMR detail for the earlier recordings. <a href="listen.html?v=19" target="_blank" rel="noopener" style="color:inherit">Compare sounds</a></p>'+check('music','Background music')+range('volume','Music volume')+label('profile','Listening','<select data-pref="profile">'+['balanced','soft','close'].map((n,i)=>'<option value="'+n+'" '+(opt.profile===n?'selected':'')+'>'+['Balanced','Softer impacts','More detail'][i]+'</option>').join('')+'</select>')+range('contact','Surface contact')+range('mechanism','Mechanism')+range('ambience','Room tone')+range('haptics','Vibration')+
 (!navigator.vibrate?'<p class="soft">Vibration is unavailable in this browser.</p>':'')+check('smooth','Soften scratches')+check('captions','Sound captions')+check('left','Left-handed tools')+check('buttons','Use large buttons for gestures')+check('guided','Skip fault finding')+check('closeup','Follow the wheels on stamp return')+label('pace','Movement','<select data-pref="pace">'+[['slow','Slow'],['extra','Extra slow'],['brisk','Moderate']].map(([k,t])=>'<option value="'+k+'" '+((opt.pace||'slow')===k?'selected':'')+'>'+t+'</option>').join('')+'</select>')+check('reduced','Reduce motion')+range('size','Text size',100,145)+
 '<p class="soft">Move your thumb in the dotted area. Follow the hand and lift when the movement is complete. For fittings, choose a position first, then guide the part into place. With large buttons enabled, hold the machine to pause a stroke. Progress stays in this browser.</p>'+(sandbox||hosted?'':offlineCard())+btn('dismiss','Done','primary'))
 if(!sandbox&&!hosted)inspectCache()
}
panel.addEventListener('input',ev=>{
 const b=ev.target,n=b.dataset.pref;if(!n)return
 if(n==='music'||n==='volume')opt.musicChosen=true
 const wasZero=opt.volume===0
 opt[n]=b.type==='checkbox'?b.checked:b.type==='range'?Number(b.value)/(n==='size'?1:100):b.value
 if(n==='guided'&&s.survey&&!s.survey.solved){s.survey.bypass=opt.guided;render()}
 if(n==='buttons'){delete s.pick;render()}
 if(n==='volume'&&(wasZero||opt.volume===0)){
   opt.music=opt.volume>0
   panel.querySelector('[data-pref=music]').checked=opt.music
 }
 if(n==='music'&&opt.music&&!opt.volume){opt.volume=.55;panel.querySelector('[data-pref=volume]').value=55}
 score.allow();setup();if(!opt.mute)audio.unlock()
 if(n==='intimate')audio.prepare?.(visibleState().id)
 save()
})
panel.addEventListener('cancel',ev=>{ev.preventDefault();hide();render()})
panel.addEventListener('click',ev=>{
 if(ev.target!==panel)return
 const r=panel.getBoundingClientRect()
 if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom){hide();render()}
})
function hint(level){
 if(survey.on())return survey.hint(level)
 if(trial()){
  s.hint=level;save()
  modal('Trial · Hint '+level+' of 3','<p>'+esc(decisions[s.id].hints[level-1])+'</p>'+(level<3?btn('more',level===1?'Compare the evidence':'Show the answer','primary'):btn('assistTrial','Run this trial','primary'))+btn('dismiss','Try it myself','secondary'))
  return
 }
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
 '<p class="soft">Move with the hand in the dotted area. You can use large buttons instead in Sound &amp; comfort.</p>'+
 (s.tray.length?btn('inspectPart','Inspect '+j.part,'secondary'):'')+
 (historyPoint&&!s.done?btn('restore','Return to last good test','secondary'):'')+
 (practice?btn('home','Exit replay','primary'):btn('dismiss','Back to work','primary')))
}
function hide(){if(panel.open)panel.close()}
// Some touch browsers drop the synthetic click just after a fast drag.
// Resolve a stationary one-finger tap on the same choice at touchend.
// Cancelling that event suppresses the delayed compatibility mouse click.
// Keyboard, stylus, scrolling and ordinary mouse clicks use the native path.
let choiceTap
const cards=$('controls')
cards.addEventListener('touchstart',ev=>{
 const b=ev.target.closest('button.choice'),p=ev.touches[0]
 choiceTap=!motion&&b&&!b.disabled&&ev.touches.length===1?{b,x:p.clientX,y:p.clientY}:null
},{passive:true})
cards.addEventListener('touchmove',ev=>{
 const p=ev.touches[0]
 if(choiceTap&&(ev.touches.length!==1||Math.hypot(choiceTap.x-p.clientX,choiceTap.y-p.clientY)>13))choiceTap=null
},{passive:true})
cards.addEventListener('touchcancel',()=>{choiceTap=null},{passive:true})
cards.addEventListener('touchend',ev=>{
 const tap=choiceTap,p=ev.changedTouches[0];choiceTap=null
 if(!tap||!ev.cancelable||ev.touches.length||motion||!tap.b.isConnected||tap.b.disabled)return
 if(!tap.b.contains(document.elementFromPoint(p.clientX,p.clientY))||Math.hypot(tap.x-p.clientX,tap.y-p.clientY)>13)return
 ev.preventDefault()
 tap.b.click()
},{passive:false})
function choose(i,name){
 const o=current()
 if(!o?.options?.[i]||trial()||survey.on())return
 if(byHand(o)&&!byButtons()){
    s.pick={key:o.key,slot:i}
    s.angle=null;turning=false;render();return
 }
 if(o?.options?.[i]==='Custom'&&!name){
  modal('Drawer label','<p>Up to nine letters or numbers.</p><input type="text" id="labelText" maxlength="9" value="BENCH">'+btn('custom','Use this name','primary'))
  return
 }
 hide();auto(o,i,name)
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-do]')
 // A tap on the cover artwork can start the title track without continuing.
 if(!el&&story?.page==='cover'&&ev.target.closest('.jacket')&&opt.music&&!opt.mute){
  score.allow();audio.unlock();setScore()
 }
 if(!el||el.disabled)return
 if(motion){
   if(!['undo','sound'].includes(el.dataset.do))return
   finger=null;batch=false;stop(true)
   if(el.dataset.do==='undo'){notice('Movement stopped');return}
 }
 if(survey.busy()){survey.stop(true);render()}
 let k=el.dataset.do,j=jobs[s.id],o=current()
 cancelAnimationFrame(queuedAction)
 if(turning&&k!=='orbit'&&(k!=='zoom'||s.peek)){turning=false;render()}
 score.allow()
 if(story?.handle(k)){
   if(k==='score')setup()
   // The OS can pause audio without a pagehide event. The title page
   // handles its own taps before the general workshop unlock below.
   if(audio.output&&!opt.mute&&['suspended','interrupted'].includes(audio.context.state))audio.unlock()
   return
 }
 audio.unlock()
 if(survey.action(k))return
 if(k==='how'&&o)instructions(o)
 if(k==='buttonMode'){opt.buttons=true;delete s.pick;hide();render()}
 if(/^trial[012]$/.test(k))tryTrial(+k.slice(-1))
 if(k==='assistTrial'&&trial()&&s.hint===3){hide();tryTrial(decisions[s.id].right)}
 if(k==='act'&&byButtons())auto(o)
 if(k==='alt'&&!s.travel&&operations(s).length>1){
  if(byButtons())auto(operations(s)[1-(s.alt||0)])
  else{s.alt=1-(s.alt||0);s.angle=null;turning=false;render()}
 }
 if(k==='againHere'){hide();rehearsal()}
 if(k==='batch'&&o.key==='print2'){hide();batch=true;auto(o)}
 if(k==='retry'){hide();auto({...j.steps[1],key:'retry'})}
 if(k.startsWith('opt'))choose(+k.slice(3))
 if(k==='custom')choose(2,$('labelText').value.replace(/[^a-z0-9 -]/gi,'').trim()||'BENCH')
 if(k==='sound')preferences()
 if(k==='cacheGame')saveAll()
 if(k==='extras')extras()
 if(k==='sampleResult')showPiece(s.id,practice)
 if(k==='album')album()
 if(k==='cabinet')cabinet()
 if(k==='dismiss'){hide();render()}
 if(k==='home')home()
 if(k==='zoom'){if(s.angle!=null){s.angle=null;s.peek=false}else s.peek=!s.peek;render()}
 if(k==='orbit'){
  const cam=lens()
  turning=turning?false:{state:s,orbit:cam?.yaw||0,tilt:cam?.pitch||0}
  render()
 }
 if(k==='gallery')modal('Study the machine',notes(s.id)+'<p class="soft">Workshop illustrations · Choose a view. Details can vary from the working model.</p><div class="gallery">'+Array.from({length:12},(_,i)=>btn('photo'+i,tile(s.id,i),'','aria-label="View '+(i+1)+'"')).join('')+'</div>'+btn('resetAngle','Return to work view','primary'),'wide')
 if(k.startsWith('photo')||k==='resetAngle'||k==='inspectPart'){
  s.angle=k==='inspectPart'?4:k==='resetAngle'?null:+k.slice(5);s.peek=false;hide();render()
 }
 if(k==='hint'){
  if(listen)switchSound()
  else hint(s.hint||1)
 }
 if(k==='more')hint(Math.min(s.hint+1,3))
 if(k==='assist'&&s.hint===3&&!trial()){hide();auto(o,o.right)}
 if(k==='tray')listen?mix():tray()
 if(k==='restore'&&historyPoint){s=clone(historyPoint.state);past=past.slice(0,historyPoint.depth);hide();render()}
 if(k==='undo'){
   if(listen||practice&&s.done)home()
   else{
    if(s.travel){s.travel=0;if(guidedLine(o))s.trace=[]}
    else if(s.pick){delete s.pick}
    else if(past.length){s=past.pop();if(historyPoint?.depth>past.length)historyPoint=null}
    render()
   }
 }
 if(k==='next'&&s.done&&s.id<20&&!practice&&!listen){
  s=create(s.id+1);past=[];historyPoint=null;db.state=s
  if(!story?.next()){render();$('job').focus({preventScroll:true})}
  window.scrollTo(0,0)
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
if(withStory){
 story=createStory({db,fast,home,save,render,setScore,scoreState:()=>score.status()})
 if(opt.music&&!opt.mute&&opt.volume>0){
  score.prime('sunday')
  score.prime('bench')
 }
}
setup();render()
if(story)story.cover()
document.documentElement.classList.remove('starting')
if(!hosted&&'serviceWorker'in navigator&&window.isSecureContext&&!sandbox)navigator.serviceWorker.register('sw.js').catch(()=>{})

if(['rapid','run'].includes(params.get('qa')))import('./qa.js?v=16').then(({campaign})=>campaign({snapshot:()=>JSON.parse(localStorage.getItem(store)),jobs,busy:()=>!!motion}))
// Run an ordinary first repair and capture the game's own frames and master bus.
if(params.has('record')&&params.has('fresh')&&s.id===1){
 let d=document.createElement('button');d.textContent='Capture stamp trial';d.style='position:fixed;bottom:0;right:0;background:#102924;color:#fff';document.body.append(d)
 d.onclick=async()=>{
  d.remove();opt.buttons=true;render()
  if(!record(audio,$('work'),cv))return
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  await wait(1300)
  while(!s.done&&s.id===1){
    const o=current()
    if(survey.on()){for(let i of [1,0]){find('testSite'+i).click();while(survey.busy())await wait(50)}find('locate').click()}
    if(trial())tryTrial(decisions[s.id].right)
    if(o.key==='fixed'&&!s.error){find('opt0').click();while(motion)await wait(50);await wait(950)}
    find(o.options?'opt'+o.right:'act').click()
    while(motion)await wait(50)
    await wait(o.kind==='press'?480:800)
  }
  await wait(1000);record(audio,$('work'),cv)
 }
}
