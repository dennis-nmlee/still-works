import {probes,response,testPart,isolate,compared} from './probes.js?v=14'
import {anchors} from './anchors.js?v=14'
import {btn,esc,modal} from './ui.js?v=21'
import {fieldA} from './field-a.js'
import {fieldB} from './field-b.js'
export const fieldNotes={...fieldA,...fieldB}
export function notes(id){
 const n=fieldNotes[id]
 if(!n)return ''
 return '<div class="fieldNote"><small>Machine study · '+String(id).padStart(2,'0')+'</small><h3>'+esc(n.model)+'</h3><p>'+esc(n.detail)+'</p><p class="soft"><b>On our bench</b> · '+esc(n.adaptation)+'</p><a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer">View the historical source ↗</a></div>'
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
// Each test draws its own input / response curve. The graph remains
// visible after release so a player can compare the travel in silence.
const trialPath=(id,i,extent)=>{
 const n=40,last=Math.round(n*extent)
 if(!last)return ''
 return Array.from({length:last+1},(_,j)=>(j?'L':'M')+(2+j*1.5)+' '+(14-12*response(id,i,j/n)).toFixed(2)).join('')
}
const slotOrder=[0,1,2]
export function inspection({field,audio,score,tool,state,options,save,render,paint,available,finish,unlock}){
 let order=slotOrder,layoutFor=null
 const label=i=>'ABC'[order.indexOf(i)]
 const plate=document.createElement('div')
 plate.id='probes';plate.hidden=true;plate.setAttribute('aria-hidden','true')
 plate.innerHTML='<svg><g></g></svg>'+[0,1,2].map(i=>'<i>'+label(i)+'</i>').join('')
 field.appendChild(plate)
 const tags=Array.from(plate.querySelectorAll('i')),lines=plate.querySelector('g')
 let points=[],marks=[],gesture=null,frame,active=false,keep
 const on=()=>available()&&state().parts.open&&state().survey&&!state().survey.solved&&!state().survey.bypass&&!state().parts.fixed&&!state().done
 function hint(level){
  const s=state(),j=probes[s.id],part=j.sites[j.fault]
  s.hint=level;save()
  const tips=[s.id===1?'Watch the next wheel when the nines roll over.':j.question,'Compare the travel lines under the part names. Look for this result. '+part.reading,'Choose '+label(j.fault)+' · '+part.label+'. '+part.reading]
  modal('Hint '+level+' of 3','<p>'+esc(tips[level-1])+'</p>'+(level<3?btn('more',level===1?'What should I compare?':'Show the part','primary'):btn('guidePart','Locate it for me','primary'))+btn('dismiss','Back to work','secondary'))
 }
 function sites(){
  const s=state(),a=s.survey,j=probes[s.id]
  return order.map(k=>{
   const tested=a.seen.includes(k),ruled=a.excluded.includes(k),chosen=k===a.selected
   const title=esc(j.sites[k].label)
   const text='<b>'+label(k)+(ruled?' ×':'')+'</b>'+title
   const plot='<svg aria-hidden="true" style="width:64px;height:16px;margin-top:auto;max-width:92%;stroke:#6c5128" viewBox="0 0 64 16"><path opacity=".24" d="M2 2V14H62"/><path data-trace="'+k+'" d="'+trialPath(s.id,k,tested?1:0)+'"/></svg>'
   const accessible=label(k)+' '+title+(ruled?', ruled out':tested?', tested':', untested')
   return btn('testSite'+k,text+plot,'site'+(chosen?' chosen':''),'aria-pressed="'+chosen+'" aria-label="'+accessible+'"')
  }).join('')
 }
 function controls(){
  const s=state(),a=s.survey,j=probes[s.id],i=a.selected
  if(layoutFor!==a)order=slotOrder
  let info=j.question
  if(i!=null)info=(a.rejected?'Ruled out. ':'')+j.sites[i].reading
  document.getElementById('note').textContent=info
  document.getElementById('notes').className=a.rejected?'problem':''
  const next=i==null?'Test two parts':!compared(s)?'Test a different part':a.excluded.includes(i)?'Try another part':'Work on '+esc(j.sites[i].label.toLowerCase())
  const blocked=i==null||!compared(s)||a.excluded.includes(i)
  const history=btn('fieldNotes','i','secondary reference','aria-label="How it works"')
  const row='<div class="sites" role="group" aria-label="Compare part movement">'+sites()+'</div>'
  return row+(i==null?btn('fieldNotes','How it works','secondary'):btn('locate',next,'primary',blocked?'disabled':'')+history)
 }
 function set(){
  active=!!on()&&state().angle==null
  if(!active&&gesture)stop(true)
  plate.hidden=!active;plate.style.opacity=active&&state().id===1?0:1
  field.classList.toggle('testing',active)
  if(active){
   const i=state().survey.selected
   field.setAttribute('aria-label','Compare two parts. Tap a letter, drag it gently, or use the part buttons below.')
   tags.forEach((t,k)=>t.className=i===k?'selectedSite':'')
   document.getElementById('tell').textContent=i==null?'Tap two letters to compare':!compared(state())?'Try another letter':'Which part needs work?'
  }
 }
 function position(project){
  if(!active||!project)return
  const w=field.clientWidth,h=field.clientHeight
  if(!w||!h)return
  points=anchors[state().id].map(p=>project(p)).map(([x,y])=>[x*w,y*h])
  // Lock the letters to their sites throughout a test, including camera
  // movement. Use the same left-to-right order on the bench and keypad.
  if(layoutFor!==state().survey){
   layoutFor=state().survey
   order=slotOrder.slice().sort((a,b)=>points[a][0]-points[b][0])
   tags.forEach((t,k)=>{t.textContent=label(k)})
   const row=document.querySelector('#controls .sites')
   if(row)row.innerHTML=sites()
  }
  const above=[1,16,17].includes(state().id)
  const yRow=h-Math.min(96,Math.max(68,h*.2))

  const chosen=gesture?.i??state().survey.selected
  let text=''
  for(const [rank,i] of order.entries()){
   const [x,y]=points[i],t=tags[i],hot=i===chosen
   const X=clamp(w*(.16667+.33333*rank),29,w-29),Y=above?Math.max(.185*h,rank===1?42:80):yRow
   marks[i]=[X,Y]
   t.style.left=X+'px';t.style.top=Y+'px'
   const out=x<0||x>w||y<0||y>h
   const u=clamp(x,6,w-6),v=clamp(y,6,h-6)
   // The screwdriver's bit, spiral and pawl lie on one axis. Carry
   // the line beside the shaft so it never appears to connect all three.
   const guide=state().id===16&&i===1?' Q'+(X+w*.27)+' '+((Y+v)*.5)+' ':' L'
   text+='<g class="'+(hot?'chosen':'')+'"><path d="M'+X+' '+Y+guide+u.toFixed(2)+' '+v.toFixed(2)+'"/><circle cx="'+u.toFixed(2)+'" cy="'+v.toFixed(2)+'" r="'+(out?2:hot?5:3.5)+'"/></g>'
  }
  if(keep!==text){lines.innerHTML=text;keep=text}
 }
 function pick(x,y){
  const dist=([u,v])=>Math.hypot(x-u,y-v)
  // Bound the hit areas. A tap on the bench must never test a part.
  let best=1,k=-1
  for(let i=0;i<3;i++){
   if(!marks[i])continue
   const d=Math.min(dist(points[i])/25,dist(marks[i])/31)
   if(d<=best){best=d;k=i}
  }
  return k
 }
 // A quick second tap should not discard the first comparison while the
 // mechanism is returning. Keep only the latest requested follow-up.
 function queueSite(i){
  if(!gesture||gesture.id!=null||!probes[state().id].sites[i])return false
  if(i!==gesture.i){
   gesture.next=i
   document.getElementById('tell').textContent=label(gesture.i)+' · Testing, then '+label(i)
  }
  return true
 }
 function begin(i,ev){
  if(gesture||!active)return
  if(!Number.isInteger(i)||!probes[state().id].sites[i]){
   document.getElementById('tell').textContent='Tap a letter or the matching part below'
   return
  }
  // Do not accept the preceding reading while a new probe is moving.
  const locate=document.querySelector('[data-do=locate]')
  if(locate)locate.disabled=true
  unlock();score.touch(true)
  const s=state(),j=probes[s.id],p=j.sites[i]
  gesture={i,trace:document.querySelector('[data-trace="'+i+'"]'),id:ev?.pointerId,x:ev?.clientX,y:ev?.clientY,t:0,max:0,spoken:false,pan:clamp(((points[i]?.[0]??0)/field.clientWidth-.5)*1.6,-.8,.8)}
  if(ev)field.setPointerCapture(ev.pointerId)
  tags.forEach((tag,k)=>tag.className=i===k?'selectedSite':'')
  document.getElementById('tell').textContent=label(i)+' · '+p.label
  document.getElementById('note').textContent=j.question
  update(.012)
 }
 function update(t){
  const g=gesture
  if(!g)return
  const s=state(),j=probes[s.id],i=g.i,site=j.sites[i],bad=i===j.fault
  g.t=t;g.max=Math.max(g.max,t)
  const load=response(s.id,i,t)
  if(t>=.36&&!g.spoken){
    g.spoken=true
    audio.probe(s.id,site.label,bad,clamp(.74+g.max*.35),g.pan,i)
  }
  if(!g.shown&&t>=.7){
   g.shown=true
   document.getElementById('note').textContent=site.reading
  }
  if(!options().reduced&&g.trace)g.trace.setAttribute('d',trialPath(s.id,i,g.max))
  const line=document.getElementById('track')
  line.style.transform='scaleX('+load+')'
  plate.style.setProperty('--push',(load*4).toFixed(2)+'px')
  if(!options().reduced)paint(t,i,load)
 }
 function stop(abort=false){
  const g=gesture;if(!g)return
  cancelAnimationFrame(frame);gesture=null;score.touch(false)
  const completed=!abort&&testPart(state(),g.i,g.max)
  if(completed)save()
  plate.style.setProperty('--push','0px')
  if(!abort){
   render()
   if(g.next!=null&&active){
    begin(g.next)
    run()
    return
   }
   if(!completed)document.getElementById('tell').textContent='Tap the letter or drag it a little farther'
   if(g.keyboard)document.querySelector('[data-do=testSite'+g.i+']')?.focus({preventScroll:true})
  }
 }
 function run(release=false){
  const g=gesture
  if(!g)return
  const start=performance.now(),from=g.t,ms=options().fast?0:options().reduced?235:tool?.()?(release?600:1950):release?400:1320
  g.id=null
  const tick=t=>{
   if(g!==gesture)return
   const u=ms?clamp((t-start)/ms):1
   const p=release?from*(.5+.5*Math.cos(Math.PI*u)):Math.sin(Math.PI*u)**2
   if(!release&&u>.5&&g.max<.7)update(1)
   update(p)
   if(u===1)stop();else frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 function action(k){
  if(!on())return false
  const s=state(),j=probes[s.id]
  if(k==='fieldNotes'){
   modal('How it works',notes(s.id)+btn('dismiss','Back to the bench','primary'));return true
  }
  const assist=k==='guidePart'&&s.hint===3
  if(assist){document.getElementById('panel').close();testPart(s,j.fault,1);k='locate'}
  if(k==='locate'){
   const i=s.survey.selected
   if(i==null)return true
   if(!isolate(s,i,assist)){render();return true}
   finish(i);return true
  }
  if(k.startsWith('testSite')){
   if(s.angle!=null){s.angle=null;render()}
   begin(+k.slice(-1));if(gesture)gesture.keyboard=document.activeElement?.dataset.do===k
   run();return true
  }
  return false
 }
 field.addEventListener('pointerdown',ev=>{
  if(!active||ev.button>0)return
  ev.stopImmediatePropagation();ev.preventDefault()
  const r=field.getBoundingClientRect()
  if(plate.style.opacity==='0')return
  if(!ev.isPrimary)return
  const i=pick(ev.clientX-r.x,ev.clientY-r.y)
  if(gesture)queueSite(i)
  else begin(i,ev)
 },true)
 field.addEventListener('pointermove',ev=>{
  if(gesture?.id!==ev.pointerId)return
  update(clamp(Math.hypot(ev.clientX-gesture.x,ev.clientY-gesture.y)/Math.min(field.clientWidth*.25,100)))
 },true)
 field.addEventListener('pointerup',ev=>{
  if(gesture?.id===ev.pointerId)run(gesture.max>.12)
 },true)
 for(const name of ['lostpointercapture','pointercancel'])field.addEventListener(name,ev=>{if(gesture?.id===ev.pointerId){stop(true);render()}},true)
 field.addEventListener('click',e=>{
  if(!active)return
  e.stopImmediatePropagation()
  if(!e.detail&&!e.pointerType&&!gesture){
   const target=order.find(i=>!state().survey.seen.includes(i))??state().survey.selected
   document.querySelector('[data-do=testSite'+target+']')?.focus({preventScroll:true})
  }
 },true)
 return {on,controls,set,position,hint,action,stop,queueSite,busy:()=>!!gesture}
}
