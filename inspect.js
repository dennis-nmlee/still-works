import {probes,response,testPart,isolate} from './probes.js'
import {anchors} from './anchors.js'
import {btn,esc,modal} from './ui.js?v=5'
import {fieldA} from './field-a.js'
import {fieldB} from './field-b.js'
export const fieldNotes={...fieldA,...fieldB}
export function notes(id){
 const n=fieldNotes[id]
 if(!n)return ''
 return '<div class="fieldNote"><small>Machine study · '+String(id).padStart(2,'0')+'</small><h3>'+esc(n.model)+'</h3><p>'+esc(n.detail)+'</p><p class="soft"><b>On our bench</b> · '+esc(n.adaptation)+'</p><a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer">View the historical source ↗</a></div>'
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const label=i=>'ABC'[i]
export function inspection({field,audio,score,state,options,save,render,paint,available,finish,unlock}){
 const plate=document.createElement('div')
 plate.id='probes';plate.hidden=true;plate.setAttribute('aria-hidden','true')
 plate.innerHTML='<svg><g></g></svg>'+[0,1,2].map(i=>'<i>'+label(i)+'</i>').join('')
 field.appendChild(plate)
 const tags=Array.from(plate.querySelectorAll('i')),lines=plate.querySelector('g')
 let points=[],marks=[],gesture=null,frame,active=false,keep
 const on=()=>available()&&state().survey&&!state().survey.solved&&!state().survey.bypass&&!state().parts.fixed&&!state().done
 function hint(level){
  const s=state(),j=probes[s.id],part=j.sites[j.fault]
  s.hint=level;save()
  const tips=[s.id===1?'Watch the next wheel when the nines roll over.':j.question,'Touch the letters. Compare how each part follows the stroke. '+part.reading,'Choose '+label(j.fault)+' · '+part.label+'. '+part.reading]
  modal('Hint '+level+' of 3','<p>'+esc(tips[level-1])+'</p>'+(level<3?btn('more',level===1?'What should I compare?':'Show the part','primary'):btn('guidePart','Locate it for me','primary'))+btn('dismiss','Back to work','secondary'))
 }
 function controls(){
  const s=state(),a=s.survey,j=probes[s.id],i=a.selected
  let info=j.question+' Touch a letter to test it.'
  if(i!=null)info=(a.rejected?'Ruled out. ':'')+j.sites[i].reading
  document.getElementById('note').textContent=info
  document.getElementById('notes').className=a.rejected?'problem':''
  return '<div class="sites">'+j.sites.map((p,k)=>btn('testSite'+k,'<b>'+label(k)+'</b>'+esc(p.label),'site'+(i===k?' chosen':''),'aria-pressed="'+(i===k)+'"')).join('')+'</div>'+
   (i==null?btn('fieldNotes','How it works','secondary'):btn('locate',a.excluded.includes(i)?'Try another part':'Work on '+esc(j.sites[i].label.toLowerCase()),'primary',a.excluded.includes(i)?'disabled':''))+
   (i==null?'':btn('fieldNotes','i','secondary reference','aria-label="Machine history"'))
 }
 function set(){
  active=!!on()&&state().angle==null
  if(!active&&gesture)stop(true)
  plate.hidden=!active;plate.style.opacity=active&&state().id===1?0:1
  field.classList.toggle('testing',active)
  if(active){
   const i=state().survey.selected
   field.setAttribute('aria-label','Touch a letter to test a part, or use the three buttons below')
   tags.forEach((t,k)=>t.className=i===k?'selectedSite':'')
   document.getElementById('tell').textContent=i==null?'Tap a part or drag to test slowly':probes[state().id].question
  }
 }
 function position(project){
  if(!active||!project)return
  const w=field.clientWidth,h=field.clientHeight
  if(!w||!h)return
  points=anchors[state().id].map(p=>project(p)).map(([x,y])=>[x*w,y*h])
  const order=[0,1,2].sort((a,b)=>points[a][0]-points[b][0])
  const chosen=gesture?.i??state().survey.selected
  let text=''
  for(const [rank,i] of order.entries()){
   const [x,y]=points[i],t=tags[i],hot=i===chosen
   const below=state().id!==1
   const X=clamp(w*(.16667+.33333*rank),29,w-29),Y=below?Math.max(h*.62,h-90):clamp(h*.21,79,Math.max(79,h-105))
   marks[i]=[X,Y]
   t.style.left=X+'px';t.style.top=Y+'px'
   const out=x<0||x>w||y<0||y>h
   const u=clamp(x,6,w-6),v=clamp(y,6,h-6)
   text+='<g class="'+(hot?'chosen':'')+'"><path d="M'+X+' '+Y+' L'+u.toFixed(2)+' '+v.toFixed(2)+'"/><circle cx="'+u.toFixed(2)+'" cy="'+v.toFixed(2)+'" r="'+(out?2:hot?5:3.5)+'"/></g>'
  }
  if(keep!==text){lines.innerHTML=text;keep=text}
 }
 function pick(x,y){
  const dist=([u,v])=>Math.hypot(x-u,y-v)
  let best=Infinity,k=-1
  for(let i=0;i<3;i++){
   if(!marks[i])continue
   const d=Math.min(dist(points[i]),dist(marks[i])*.7)
   if(d<best){best=d;k=i}
  }
  return k
 }
 function begin(i,ev){
  if(i<0||gesture||!active)return
  unlock();score.touch(true)
  const s=state(),j=probes[s.id],p=j.sites[i]
  gesture={i,id:ev?.pointerId,x:ev?.clientX,y:ev?.clientY,t:0,max:0,spoken:false,pan:clamp(((points[i]?.[0]??0)/field.clientWidth-.5)*1.6,-.8,.8)}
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
  if(t<.13)g.spoken=false
  if(t>=.5)document.getElementById('note').textContent=site.reading
  const line=document.getElementById('track')
  line.style.transform='scaleX('+load+')'
  plate.style.setProperty('--push',(load*4).toFixed(2)+'px')
  if(!options().reduced)paint(t,i,load)
 }
 function stop(abort=false){
  const g=gesture;if(!g)return
  cancelAnimationFrame(frame);gesture=null;score.touch(false)
  if(!abort&&testPart(state(),g.i,g.max))save()
  plate.style.setProperty('--push','0px')
  if(!abort){render();if(g.keyboard)document.querySelector('[data-do=testSite'+g.i+']')?.focus({preventScroll:true})}
 }
 function run(release=false){
  const g=gesture
  if(!g)return
  const start=performance.now(),from=g.t,ms=options().fast?0:options().reduced?235:release?400:1320
  g.id=null
  const tick=t=>{
   if(g!==gesture)return
   const u=ms?clamp((t-start)/ms):1
   const p=release?from*(.5+.5*Math.cos(Math.PI*u)):Math.sin(Math.PI*u)**2
   if(!release&&u>.5&&g.max<.5)update(1)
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
  if(k==='guidePart'){document.getElementById('panel').close();testPart(s,j.fault,1);k='locate'}
  if(k==='locate'){
   const i=s.survey.selected
   if(i==null)return true
   if(!isolate(s,i)){render();return true}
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
  if(!gesture&&ev.isPrimary)begin(pick(ev.clientX-r.x,ev.clientY-r.y),ev)
 },true)
 field.addEventListener('pointermove',ev=>{
  if(gesture?.id!==ev.pointerId)return
  update(clamp(Math.hypot(ev.clientX-gesture.x,ev.clientY-gesture.y)/Math.min(field.clientWidth*.25,100)))
 },true)
 field.addEventListener('pointerup',ev=>{
  if(gesture?.id===ev.pointerId)run(gesture.max>.05)
 },true)
 for(const name of ['lostpointercapture','pointercancel'])field.addEventListener(name,ev=>{if(gesture?.id===ev.pointerId){stop(true);render()}},true)
 field.addEventListener('click',e=>{
  if(!active)return
  e.stopImmediatePropagation()
  if(!e.detail&&!gesture){begin(state().survey.selected??0);run()}
 },true)
 return {on,controls,set,position,hint,action,stop,busy:()=>!!gesture}
}
