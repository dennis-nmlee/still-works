import {jobs} from './jobs.js?v=11'
import {BenchAudio} from './audio.js?v=11'
import {runKey,listeningState} from './listening.js?v=11'
import {view,dial} from './engine.js?v=11'
import {cleanTime} from './strokes.js?v=11'
import {$,tile} from './ui.js?v=5'

const sound=new BenchAudio(),bar=document.querySelector('progress'),selector=$('jobs')
const settings=()=>sound.setup({haptics:0,smooth:$('soft').checked,profile:$('soft').checked?'soft':'balanced'})
let generation=0,frame,last
for(const job of jobs.slice(1))selector.add(new Option(String(job.id).padStart(2,'0')+'   '+job.name,job.id))
function stop(){
 generation++
 cancelAnimationFrame(frame)
 if(last){sound.release(last);last=null}
 if(sound.output){sound.setup({mute:true});sound.setup({mute:false})}
 $('stop').disabled=true
 bar.value=0
 document.querySelectorAll('#rack button').forEach(b=>b.setAttribute('aria-pressed','false'))
 $('read').textContent=jobs[+selector.value].clue
}
function choose(){
 stop()
 const id=+selector.value,job=jobs[id],brush=dial({id},'clean')
 sound.prepare(id)
 $('label').textContent=job.name
 $('photoArea').innerHTML=tile(id,0)
 $('rack').replaceChildren()
 for(const [key,title,bad] of [['clean',brush.kind==='cloth'?'Cloth':'Brush',true],['fixed','Fit the part',false],[runKey(id),'Original fault',true],[runKey(id),'After repair',false]]){
  const b=document.createElement('button')
  b.textContent=title;b.className='secondary';b.setAttribute('aria-pressed','false')
  b.onclick=()=>play(id,key,bad,b).catch(()=>{stop();$('read').textContent='Could not play this sound. Check the connection and try again.'})
  $('rack').append(b)
 }
}
async function play(id,key,bad,b){
 stop()
 const token=generation
 settings()
 if(!sound.unlock())throw Error('No audio')
 $('stop').disabled=false;b.setAttribute('aria-pressed','true')
 $('read').textContent='Getting the sound ready…'
 await sound.prepare(id)
 if(token!==generation)return
 const s=listeningState(id,key,bad),o=dial(s,key),sweep=key==='clean'
 const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.2,dir:1}
 if(id===1&&o.kind==='press'){e.wheels=bad?2:3;e.staged=true}
 const spring=['press','snap'].includes(o.kind),ms=sweep?cleanTime:key==='fixed'?2340:({1:2920,2:5160,5:4450,6:6300,10:5500,13:3870})[id]||3200
 $('read').textContent=sweep||key==='fixed'?o.label+'. '+o.note:bad?jobs[id].clue:jobs[id].sounds[2]+'.'
 $('photoArea').innerHTML=tile(id,o.photo)
 last=e;sound.touch(e)
 let t=performance.now(),total=0
 function tick(now){
  if(token!==generation)return
  const dt=Math.max(0,Math.min(now-t,75));t=now;total+=dt
  const u=Math.min(total/ms,1),z=!spring?u:u<.60?u/.60:u<.63?1:(1-u)/.37
  const p=sweep?u:.5-.5*Math.cos(Math.PI*z),d=p-e.p
  e.dir=d<0?-1:1;e.speed=Math.min(1,Math.abs(d)*300/Math.max(6,dt));e.p=p;e.force=.28+.65*p
  if(sweep)e.x=.5-.23*Math.cos(p*3*Math.PI)
  sound.move(e)
  if(!e.latched&&p>=1){sound.strike(e);e.latched=true}
  bar.value=u
  if(u<1){frame=requestAnimationFrame(tick);return}
  sound.release(e);last=null;b.setAttribute('aria-pressed','false');$('stop').disabled=true
 }
 frame=requestAnimationFrame(tick)
}
selector.onchange=choose
$('stop').onclick=stop;$('soft').onchange=settings
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();sound.suspend()}})
window.addEventListener('pagehide',stop)
choose()
