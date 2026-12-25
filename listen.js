import {jobs} from './jobs.js?v=12'
import {BenchAudio} from './audio.js?v=12'
import {runKey,listeningState} from './listening.js?v=12'
import {view,dial} from './engine.js?v=12'
import {cleanTime} from './strokes.js?v=12'
import {$,tile} from './ui.js?v=5'

// Each pair uses the identical input path on a disposable machine. No
// campaign state, service worker or game preferences are touched here.
const studies=[null,
// Overview image, running image, cleaning, fitting, faulty and working sounds.
 [0,4,'Bristles catch in the grooves between the digits.','The little catch drops into the deep notch.','Two wheels click over. Listen for the gap.','The third wheel joins the other two on the return.'],
 [0,2,'The brush lifts lint from the curved slot.','The template slips under its spring.','The teeth slip as the guide rounds the bend.','The needle keeps stitching through the turn.'],
 [0,3,'A few loose grains come away from the pivot.','The pin settles between the arms of the fork.','A scrape follows the shutter snap.','The leaves come together with a short, clean snap.'],
 [0,7,'The cloth follows the groove behind the seal.','The rubber ring slips into the groove.','Listen for air escaping past the seal.','One soft puff, then ink enters the tube.'],
 [0,2,'The brush slides under a tiny needle latch.','The latch swings back on its little hinge.','One needle misses a tick on every turn.','Each needle ticks as the wool draws tight.'],
 [0,9,'The cloth circles the base of the pivot.','The spring settles into the arm.','The cut breaks where the arm sticks.','The blade follows the curve. Peel falls onto wood.'],
 [0,2,'Soft cloth rolls over the rubber feed wheel.','The feed pawl rests against the next tooth.','The feed slips between letters.','Each squeeze ends with a small ratchet click.'],
 [0,3,'The bristles catch at the edge of each hole.','Fine wire feeds through the guide.','The handle lands on paper. No snip follows.','One snip. Two wire ends fold under the paper.'],
 [0,2,'The bristles follow the slot under the third lever.','The carry lever drops into position.','The chain of clicks stops one column short.','Listen as the carry travels across three columns.'],
 [0,2,'Bristles clear the grip around the pencil.','The turning arm slips into place.','The arm slips while the cutter keeps moving.','The pencil turns as the shavings fall.'],
 [0,5,'The cloth moves along the spool slide.','The pin slips into the slot.','The gears turn, but the slide catches.','The line glides over the guide as the spool travels.'],
 [0,4,'The brush passes over both pawl pockets.','The short spring takes up the slack.','The gear turns without the final clutch click.','The clutch takes up the drive in third.'],
 [3,8,'The brush follows the edge of the metal frame.','A loose thread comes away from the regulator.','The third pluck comes late.','Listen to six even plucks through the wooden case.'],
 [0,2,'Bristles sweep beneath the retaining lip.','The flap slips under the edge of the retainer.','The last flap catches on its way down.','The minute flap falls with a dry tap.'],
 [0,1,'The brush follows the narrow feed channel.','A brass eyelet settles into the guide.','The dies close on empty paper.','The dies fold the brass with a muted crunch.'],
 [1,2,'Soft cloth follows the helical groove up and down.','The pawl settles against the ratchet.','The shaft moves, but the bit slips.','A long zip ends as the screw sits flush in wood.'],
 [0,8,'Bristles sweep the lip of the chute.','The trapped card slides out.','The handle stops. Nothing lands in the tray.','One gumball drops and bounces in the tray.'],
 [0,4,'Bristles lift dust from the flag pivot.','A thin washer slips onto the pivot.','The clockwork stops without a flick of the flag.','The flag springs up as the last second passes.'],
 [0,2,'The brush lifts short fibres from the guard.','The drive pin meets the coupling.','The cutter buzz breaks halfway through the stroke.','The cutter runs evenly through the test fibres.'],
 [0,5,'The cloth works across the face of the platen.','Paper slides beneath the printing pad.','The pad closes without pressing the type cleanly.','The drum clicks home and the type meets the strip.']
]
const sound=new BenchAudio(),bar=document.querySelector('progress'),selector=$('jobs')
const settings=()=>sound.setup({intimate,haptics:0,smooth:$('soft').checked,profile:$('soft').checked?'soft':'balanced'})
const paths={play:'M6 3L21 12L6 21Z',stop:'M4 4H20V20H4Z'}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let intimate=true,generation=0,frame,last,selected=null,id,items,photo,take
for(const job of jobs.slice(1))selector.add(new Option(String(job.id).padStart(2,'0')+'   '+job.name,job.id))

// The indicators use the two actual audio channels, without a second
// connection to the playback destination. They go to rest after each tail.
const meters=['L','R'].map(side=>{
 const div=document.createElement('div')
 div.className='gauge'
 let marks=''
 for(let i=0;i<=40;i++){
   const major=i%5===0,a=-49+i*2.45
   marks+='<path transform="rotate('+a+' 100 112)" d="M100 12v'+(major?8:4)+'" stroke="'+(i>=35?'#a13920':'#4b3b28')+'" stroke-width="'+(major?1.3:.78)+'"/>'
 }
 div.innerHTML='<svg viewBox="0 0 200 70"><path d="M24.53 46.39A100 100 0 0 1 159.84 31.88" stroke="#453326" stroke-width="1.2" fill="none"/><path d="M159.84 31.88A100 100 0 0 1 175.47 46.39" stroke="#aa4528" stroke-width="3.3" fill="none"/>'+marks+
  '<g font-size="11" text-anchor="middle"><text x="43" y="57">−60</text><text x="65" y="39">−45</text><text x="100" y="31">−30</text><text x="135" y="39">−15</text><text x="157" y="57" fill="#902a15">0</text><text x="100" y="56" font-size="14" font-weight="bold">'+side+'</text></g><path class="needle" stroke="#7b2410" stroke-width="1.65" d="M100 9L100 112"/></svg>'
 $('meters').append(div)
 return {needle:div.querySelector('.needle'),level:0}
})
// Keep this fader downstream of the game mixer. Changing a mix, a job or
// an operation can interrupt a stroke at any sample. Wind down before
// discarding the old sources, including any that haven't started yet.
let fader,audible=false,quiet=Promise.resolve()
function fadeIn(){
 const c=sound.context
 if(!fader){
  fader=c.createGain()
  sound.output.disconnect(c.destination)
  sound.output.connect(fader).connect(c.destination)
 }
 fader.gain.setValueAtTime(0,c.currentTime)
 fader.gain.linearRampToValueAtTime(1,c.currentTime+.009)
 audible=true
}
function fadeOut(){
 if(!audible)return
 audible=false
 const c=sound.context,gain=fader.gain,t=c.currentTime
 if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t)
 else{
  const v=gain.value
  gain.cancelScheduledValues(t)
  gain.setValueAtTime(v,t)
 }
 gain.linearRampToValueAtTime(0,t+.018)
 quiet=new Promise(resolve=>{
  function drain(){
   if(c.state==='running'&&c.currentTime<t+.024){setTimeout(drain,8);return}
   sound._hush()
   resolve()
  }
  drain()
 })
}
let splitter,meterFrame,tailUntil=0
function monitor(){
 if(reduced.matches)return
 if(!splitter){
  splitter=sound.context.createChannelSplitter(2)
  fader.connect(splitter)
  meters.forEach((m,i)=>{
   m.analyser=sound.context.createAnalyser()
   m.analyser.fftSize=2048
   m.data=new Float32Array(m.analyser.fftSize)
   splitter.connect(m.analyser,i)
  })
 }
 cancelAnimationFrame(meterFrame)
 function read(){
  if(reduced.matches)return
  for(const m of meters){
   m.analyser.getFloatTimeDomainData(m.data)
   let p=0
   for(const sample of m.data)p+=sample*sample
   const db=10*Math.log10(p/m.data.length||1e-10),v=Math.max(0,Math.min(1,(60+db)/60))
   m.level+= (v-m.level)*(v>m.level ? .69 : .14)
   m.needle.style.transform='rotate('+(m.level*98-49)+'deg)'
  }
  if(last||performance.now()<tailUntil||meters.some(m=>m.level>.001))meterFrame=requestAnimationFrame(read)
 }
 read()
}
function picture(i){
 const key=id+'-'+i
 if(photo===key)return
 photo=key
 const box=$('picture'),prev=box.lastElementChild
 for(const node of [...box.children])if(node!==prev)node.remove()
 box.insertAdjacentHTML('beforeend',tile(id,i))
 const next=box.lastElementChild
 if(!prev||reduced.matches)next.classList.add('shown')
 else requestAnimationFrame(()=>{if(next.isConnected)next.classList.add('shown')})
}
function selectButton(button,on){
 button.setAttribute('aria-pressed',String(on))
 button.querySelector('path').setAttribute('d',on?paths.stop:paths.play)
}
const instructions='Start at low volume. Tap a sound, then switch mixes.'
function stop(clear=false){
 generation++
 cancelAnimationFrame(frame)
 fadeOut()
 last=null
 tailUntil=0
 selected=null
 $('stop').disabled=true
 $('now').textContent='0.0'
 if(clear){
  $('duration').textContent='0.0'
  $('read').textContent=instructions
  picture(studies[id][0])
 }
 bar.value=0
 for(const b of document.querySelectorAll('#rack button'))selectButton(b,false)
}
function choose(){
 stop()
 id=+selector.value
 selected=null
 const brush=dial({id},'clean')
 items=[['clean',brush.kind==='cloth'?'Cloth':'Brush',true],['fixed','Fit the part',false],[runKey(id),'Original fault',true],[runKey(id),'After repair',false]]
 settings()
 sound.prepare(id)
 $('name').textContent=jobs[id].name
 $('number').textContent=String(id).padStart(2,'0')
 picture(studies[id][0])
 $('read').textContent=instructions
 $('duration').textContent='0.0'
 $('rack').replaceChildren()
 items.forEach(([,title],i)=>{
  const b=document.createElement('button')
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>'
  b.append(title)
  selectButton(b,false)
  b.onclick=()=>b.getAttribute('aria-pressed')==='true'?stop(true):play(i)
  $('rack').append(b)
 })
}
async function play(i,compare=false){
 stop()
 const token=generation
 selected=i
 // The engine varies each contact. A/B starts at the same take of the
 // same gesture. Starting a fresh gesture keeps the usual variation.
 if(!compare)take={takes:{...sound.takes},transports:sound.transports,
                    lastSample:sound.lastSample,seatCount:sound.seatCount}
 const [key,,bad]=items[i],b=$('rack').children[i]
 const s=listeningState(id,key,bad),o=dial(s,key),sweep=key==='clean'
 const spring=['press','snap'].includes(o.kind),ms=sweep?cleanTime:key==='fixed'?2340:({1:2920,2:5160,5:4450,6:6300,10:5500,13:3870})[id]||3200
 $('duration').textContent=(ms/1000).toFixed(1)
 $('stop').disabled=false
 selectButton(b,true)
 $('read').textContent='Getting the sound ready…'
 picture(i<2?o.photo:studies[id][1])
 try{
  settings()
  if(!sound.unlock())throw Error('No audio')
  const [pack]=await Promise.all([sound.prepare(id),quiet])
  if(token!==generation)return
  if(!pack)throw Error('No material sounds')
  const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.2,dir:1}
  if(id===1&&o.kind==='press'){e.wheels=bad?2:3;e.staged=true}
  $('read').textContent=studies[id][2+i]
  if(compare)Object.assign(sound,take,{takes:{...take.takes}})
  sound.lastTap=-1
  last=e
  fadeIn()
  sound.touch(e)
  monitor()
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
   $('now').textContent=(u*ms/1000).toFixed(1)
   if(u<1){frame=requestAnimationFrame(tick);return}
   sound.release(e);last=null;tailUntil=performance.now()+620
   selectButton(b,false)
   setTimeout(()=>{if(generation===token)$('stop').disabled=true},620)
  }
  frame=requestAnimationFrame(tick)
 }catch{
  if(token!==generation)return
  stop()
  $('read').textContent='Could not load this sound. Check your connection and reload.'
 }
}
function switchMix(enabled){
 if(intimate===enabled)return
 intimate=enabled
 $('new').setAttribute('aria-pressed',String(enabled))
 $('old').setAttribute('aria-pressed',String(!enabled))
 if(selected!=null)play(selected,true)
 else{settings();sound.prepare(id)}
}
$('new').onclick=()=>switchMix(true)
$('old').onclick=()=>switchMix(false)
$('prev').onclick=()=>{selector.selectedIndex=(selector.selectedIndex+selector.length-1)%selector.length;choose()}
$('next').onclick=()=>{selector.selectedIndex=(selector.selectedIndex+1)%selector.length;choose()}
selector.onchange=choose
$('stop').onclick=()=>stop(true)
$('soft').onchange=settings
function suspend(){stop(true);sound.suspend()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('pagehide',suspend)
choose()
