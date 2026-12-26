import {jobs} from './jobs.js?v=14'
import {BenchAudio} from './audio.js?v=19'
import {runKey,listeningState} from './listening.js?v=14'
import {view,dial} from './engine.js?v=14'
import {toolMotion} from './tool-motion.js?v=19'
import {cleanTime,strokes} from './strokes.js?v=18'
import {$,tile} from './ui.js?v=21'

// Each pair uses the identical input path on a disposable machine. No
// campaign state, service worker or game preferences are touched here.
const studies=[null,
// Overview image, running image, cleaning, fitting, faulty and working sounds.
 [0,4,'Bristles catch in the grooves between the digits.','The little catch drops into the deep notch.','Two wheels click over. Listen for the gap.','The third wheel joins the other two on the return.'],
 [0,2,'The brush lifts lint from the curved slot.','The template slips under its spring.','The teeth slip as the guide rounds the bend.','The needle keeps stitching through the turn.'],
 [0,3,'A few loose grains come away from the pivot.','The pin settles between the arms of the fork.','A scrape follows the shutter snap.','The leaves come together with a short, clean snap.'],
 [0,7,'A cotton fold follows the seal groove.','The rubber ring slips into the groove.','Listen for air escaping past the seal.','One soft puff, then ink enters the tube.'],
 [0,2,'The brush slides under a tiny needle latch.','The latch swings back on its little hinge.','One needle misses a tick on every turn.','Each needle ticks as the wool draws tight.'],
 [0,9,'Damp flannel circles the pivot.','The spring settles into the arm.','The cut breaks where the arm sticks.','The blade follows the curve as peel falls onto wood.'],
 [0,2,'Soft cloth rolls over the rubber feed wheel.','The feed pawl rests against the next tooth.','The feed slips between letters.','Each squeeze ends with a small ratchet click.'],
 [0,3,'Split bristles catch at the rim of each hole.','Fine wire feeds through the guide.','The handle lands on paper. No snip follows.','One snip. Two wire ends fold under the paper.'],
 [0,2,'The bristles follow the slot under the third lever.','The carry lever drops into position.','The chain of clicks stops one column short.','Listen as the carry travels across three columns.'],
 [0,2,'Bristles clear the grip around the pencil.','The turning arm slips into place.','The arm slips while the cutter keeps moving.','The pencil turns as the shavings fall.'],
 [0,5,'Cotton twill glides along the brass slide.','The pin slips into the slot.','The gears turn, but the slide catches.','The line glides over the guide as the spool travels.'],
 [0,4,'The brush passes over both pawl pockets.','The short spring takes up the slack.','The gear turns without the final clutch click.','The clutch takes up the drive in third.'],
 [3,8,'The fan brush sweeps the brass ledge.','A loose thread comes away from the regulator.','The third pluck comes late.','Listen to six even plucks through the wooden case.'],
 [0,2,'Bristles sweep beneath the retaining lip.','The flap slips under the edge of the retainer.','The last flap catches on its way down.','The minute flap falls with a dry tap.'],
 [0,1,'The brush follows the narrow feed channel.','A brass eyelet settles into the guide.','The dies close on empty paper.','The dies fold the brass with a muted crunch.'],
 [1,2,'Soft cloth follows the helical groove up and down.','The pawl settles against the ratchet.','The shaft moves, but the bit slips.','A long zip ends as the screw sits flush in wood.'],
 [0,8,'Bristles sweep the lip of the chute.','The trapped card slides out.','The handle stops. Nothing lands in the tray.','One gumball drops and bounces in the tray.'],
 [0,4,'Bristles lift dust from the flag pivot.','A thin washer slips onto the pivot.','The clockwork stops without a flick of the flag.','The flag springs up as the last second passes.'],
 [0,2,'The brush lifts short fibres from the guard.','The drive finger meets the cross-pin.','The buzz breaks as the rotor misses two turns.','The cutter runs evenly through the test fibres.'],
 [0,5,'Damp muslin moves across the rubber platen.','Paper slides beneath the printing pad.','The pad closes without pressing the type cleanly.','The drum clicks home and the type meets the strip.']
]
// The dimensions describe the tools used for the simulated sounds.
const notes={
 1:{tool:"6 mm flat sable brush, 13 mm free tips",
  clean:"The tapered hairs fan over four steel type wheels. Dry ink flakes out as the tips catch between raised numerals.",
  fit:"A hooked spring-steel carry catch settles into the deep notch in a steel type wheel.",
  run:"An oval wooden grip drives a round steel plunger. The ink pad swings clear. Metal type compresses cotton paper and the carry teeth click on release."},
 2:{tool:"8 mm oval goat-hair mop, 16 mm pile",
  clean:"The tuft bends into the U-shaped track of a flat steel template and lifts lint from beneath the curved lip.",
  fit:"A flat oval steel template slips beneath a bent brass leaf spring.",
  run:"A small brass gear follows the teeth of the curved steel template as the needle pierces woven cotton."},
 3:{tool:"3 mm round squirrel-hair brush, 9 mm taper",
  clean:"A round tuft skims the brass shutter pin and loosens dust around the steel pivot. The shutter leaves stay still.",
  fit:"A round steel pin nests in the U-shaped brass return fork.",
  run:"The coiled return spring draws a fan of overlapping thin metal shutter leaves shut."},
 4:{tool:"20 × 25 mm lint-free cotton batiste, folded to a 3 mm edge",
  clean:"Damp cotton slides around the circular seal groove in the hard plastic barrel and lifts a stray fibre.",
  fit:"A soft round rubber O-ring rolls off the lip into an annular groove.",
  run:"A cylindrical metal plunger slides through the rubber seal. Trapped air compresses a soft rubber ink sac, then vents near the end of travel."},
 5:{tool:"4 mm filbert goat-hair brush, 10 mm pile",
  clean:"Rounded tips tease wool from beneath the hinged steel tongue of a hooked needle.",
  fit:"A narrow hinged steel tongue opens under the curved hook of a latch needle.",
  run:"Steel needles follow the cam around the circular bed. Wool slips over hinged latches, forming new loops."},
 6:{tool:"28 × 32 mm damp cotton flannel, 7 mm folded corner",
  clean:"The damp corner wipes dried apple juice from a round steel pin and the curved cast-iron shoulder of the arm.",
  fit:"The short curved tail of a steel spring seats around the pivot peg on a cast-iron arm.",
  run:"A fork turns the round apple against a curved steel peeling knife. Skin slips off in a long thin spiral."},
 7:{tool:"22 × 24 mm cotton jersey cloth, folded to 5 mm",
  clean:"Knitted cotton rolls over a curved rubber feed wheel. The tack eases as tape wax lifts.",
  fit:"A narrow steel feed pawl drops behind the flat face of the next brass tooth.",
  run:"A plastic lever compresses a pair of raised and recessed letter dies onto a flat strip of stiff vinyl. The rubber roller advances it on release."},
 8:{tool:"5 mm flat soft white boar-bristle brush, 12 mm tips",
  clean:"Split tips follow the channel in a nickel-plated steel guide. Listen for the two rims of the wire holes.",
  fit:"Round steel wire slides through two small guide holes from a circular spool.",
  run:"The feed advances wire into the block. A steel shear cuts the wire. The former bends it into a U and the anvil folds both legs beneath three paper sheets."},
 9:{tool:"4 mm chisel-cut pony-hair brush, 11 mm long",
  clean:"A fine edge passes beneath the third steel lever. Grains of dry oil loosen along the narrow register slot.",
  fit:"A flat carry lever drops over the rounded pin of a steel register wheel.",
  run:"A hand crank turns nested pinwheels. Three linked steel levers carry across the decimal wheels in succession."},
 10:{tool:"7 mm rounded horsehair brush, 14 mm tips",
  clean:"The bristles sweep curled cedar chips from between the steel fingers of the pencil holder into the metal tray.",
  fit:"The bent lug on a steel cutter arm slips between two brass fingers on the sleeve.",
  run:"A steel cutter shaves a wooden pencil. A small follower indexes its round holder between cuts, turning the wood."},
 11:{tool:"25 × 30 mm oiled cotton twill, folded to a 4 mm wick",
  clean:"The twill passes along a narrow slot in the brass slide and draws old oil from its rounded end.",
  fit:"A round steel eccentric pin on a gear enters the straight slot of a brass slide.",
  run:"The rotating gear drives the brass slide up and down. Fine nylon line runs through the round bail guide onto the spool."},
 12:{tool:"5 mm domed horsehair brush, 12 mm pile",
  clean:"The tuft flexes inside two crescent pockets under the steel freewheel pawls, lifting dust from the rounded seats.",
  fit:"The bent end of a fine steel return spring slips under the heel of a wedge-shaped pawl.",
  run:"A sliding steel clutch couples the planetary gear carrier. Pawls seat against the inner teeth of the circular ratchet."},
 13:{tool:"9 mm fan brush of fine blue squirrel hair, 18 mm tips",
  clean:"The fan spreads out over a flat brass ledge beside the cylinder and catches a cotton fibre. The steel comb stays still.",
  fit:"Slender steel tweezers lift a short cotton thread from the frame beside the speed governor.",
  run:"The spring turns a brass cylinder. Pins lift the steel comb teeth, one by one, and the walnut case resonates as each tooth springs free."},
 14:{tool:"6 mm antistatic goat-hair brush, 15 mm flat tips",
  clean:"The dry tips slip beneath the brass retaining lip and lift lint from the edge of a square plastic flap.",
  fit:"The thin square corner of a black plastic flap slips under the tip of a polished brass retaining lip.",
  run:"A notched drum advances, bending one stiff plastic split flap past a stop. The lower half falls against the other leaves."},
 15:{tool:"7 mm bevelled pony-hair brush, 12 mm free length",
  clean:"Angled tips follow two brass rails in the brass guide, pushing punched paper dots out from under the lip.",
  fit:"A hollow brass eyelet turns over, its flared rim resting across two narrow brass rails.",
  run:"A brass eyelet slides down a groove between two steel dies which roll its hollow barrel into a paper tag."},
 16:{tool:"30 × 35 mm cotton chamois cloth, 5 mm rolled edge",
  clean:"The rolled edge lifts grease from a deep spiral groove in the hardened steel shaft as it travels back towards the chuck.",
  fit:"A pivoting steel pawl settles between the brass teeth of the ratchet inside the handle.",
  run:"The grooved steel spindle slides into the wooden handle and turns a slotted brass screw into hardwood under spring load."},
 17:{tool:"12 mm soft flat goat-hair brush, 20 mm pile",
  clean:"The tuft fans out around a bend in the aluminium chute. Dry grains of sugar roll free.",
  fit:"A thin curved strip of card slips free of the metal chute tongue.",
  run:"A coin engages the clutch. One turn of the handle brings a steel pocket over the chute. A single hard sugar-coated ball rolls down the chute and bounces in the cup."},
 18:{tool:"4 mm pointed sable spotter brush, 9 mm tips",
  clean:"Tapered tips circle the brass flag pivot and lift dust from the painted metal bracket. The flag stays still.",
  fit:"A thin flat brass washer settles around the short pivot pin beside the painted flag.",
  run:"The escapement ticks down to zero. A brass follower drops into a gap in the cam and a spring lifts the flag against its stop."},
 19:{tool:"8 mm fine soft nylon cleaning brush, 8 mm split tips",
  clean:"Split tips flex along the narrow radial slots of the round steel guard. Clipped fibres lift out with the drive disengaged.",
  fit:"The steel drive finger on the three-arm rotor settles beside a brass cross-pin on the shaft.",
  run:"The clockwork spins three steel cutters beneath the guard. Short clippings from the synthetic swatch fall onto felt."},
 20:{tool:"26 × 30 mm barely damp cotton muslin, 6 mm folded pad",
  clean:"The damp pad wipes dried ink from the flat rubber face of the platen and its square metal rim.",
  fit:"A thin cream paper strip bends over a smooth guide roller and slides between the fabric ink ribbon and flat platen.",
  run:"A metal ring drops into the circular chamber. A stop locates the drum and a rubber-faced platen presses the paper against ribbon and metal type."}
}
const sound=new BenchAudio(),bar=document.querySelector('progress'),selector=$('jobs')
const settings=()=>sound.setup({intimate,haptics:0,smooth:$('soft').checked,profile:$('soft').checked?'soft':'balanced'})
const paths={play:'M6 3L21 12L6 21Z',stop:'M4 4H20V20H4Z'}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let intimate=true,generation=0,frame,last,selected=null,id,items,photo,take
for(const job of jobs.slice(1))selector.add(new Option(String(job.id).padStart(2,'0')+'   '+job.name,job.id))

// The workshop opens its comparison in a separate tab. Keep the original
// save and camera intact by returning to that tab, not starting another game.
const source=new URLSearchParams(location.hash.slice(1))
const machine=Number(source.get('machine'))
if(Number.isInteger(machine)&&jobs[machine])selector.value=String(machine)
if(source.get('from')==='workshop'&&document.referrer&&
   ['./','./index.html'].some(path=>new URL(path,location.href).href===document.referrer.split(/[?#]/)[0])){
 const link=$('game'),back=document.createElement('button')
 back.id='game'
 back.className='back'
 back.append('Back to game',link.querySelector('svg'))
 link.replaceWith(back)
 back.onclick=()=>{
  stop(true)
  // Some in-app browsers keep all links in a single tab.
  if(history.length>1)history.back()
  else window.close()
  $('returnHint').hidden=false
 }
}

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
const instructions='Choose a sound. Start at low volume.'
const compareHint='Switch mixes to replay the same sound.'
function showNotes(){
 const card=$('notes')
 $('instrument').textContent=$('number').textContent+' · '+jobs[id].name
 for(const key of ['tool','clean','fit','run'])$(key).textContent=notes[id][key]
 const current=selected===null?-1:Math.min(2,selected)
 $('repair').textContent=items[1][1]
 $('example').hidden=current!==2
 if(current===2)$('example').textContent=items[selected][1]+' · '+studies[id][2+selected]
 card.querySelectorAll('dl div').forEach((row,i)=>{
  if(i===current)row.setAttribute('aria-current','true')
  else row.removeAttribute('aria-current')
 })
 card.querySelector('details').open=false
 card.showModal()
 card.scrollTop=0
}
// Reproduce the three passes in game.js on a virtual work surface. At a
// reversal the bristles unload, then bend again in the opposite direction.
function sweepContact(e,p,dt){
 const phase=p*strokes*Math.PI,touch=Math.sin(phase)
 const rate=Math.min(1,Math.abs(p-e.p)*cleanTime/Math.max(6,dt))
 const speed=rate*Math.abs(Math.sin((p+e.p)*.5*strokes*Math.PI))
 e.speed=dt?e.speed+(speed-e.speed)*(1-Math.exp(-dt/54)):0
 e.force=.21+.56*Math.abs(touch)
 e.dir=touch<0?-1:1
 e.x=e.id===16 ? .5 : .5-.225*Math.cos(phase)
}
// Match the workshop's standard-paced automatic gestures. The stamp
// compresses the paper briefly before its return. Other springs release
// immediately. Every pass crosses the physical stop, even on a slow frame.
function duration(id,o){
 const sequence=toolMotion(id,o.key)
 if(sequence)return sequence.assisted
 return ({1:2920,2:5160,5:4450,6:6300,13:3870})[id]||(o.kind==='press'?2180:2800)
}
function stop(clear=false){
 generation++
 cancelAnimationFrame(frame)
 fadeOut()
 last=null
 tailUntil=0
 selected=null
 $('compare').textContent='Classic uses earlier recordings.'
 $('stop').disabled=true
 $('now').textContent='0.0'
 if(clear){
  $('duration').textContent='0.0'
  $('read').textContent=instructions
  picture(studies[id][0])
 }
 bar.value=0
 for(const b of document.querySelectorAll('#rack button')){
  selectButton(b,false)
  b.removeAttribute('aria-current')
 }
}
// Switching the mix discards the old sources. Let the downstream fader
// finish first even if the user picks another machine during the fade.
async function prepareSelection(){
 const token=generation
 await quiet
 if(token!==generation)return
 settings()
 sound.prepare(id)
}
function choose(){
 stop()
 id=+selector.value
 selected=null
 const brush=dial({id},'clean')
 const fit=({12:'Seat the spring',18:'Seat the washer',19:'Fit the head'})[id]||dial({id},'fixed').label
 items=[['clean',brush.kind==='cloth'?'Cloth':'Brush',true],['fixed',fit,false],[runKey(id),'Original fault',true],[runKey(id),'After repair',false]]
 prepareSelection()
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
 const spring=o.kind==='press',ms=duration(id,o),down=id===1 ? .46 : .65,up=id===1 ? .54 : .65
 $('duration').textContent=(ms/1000).toFixed(1)
 $('stop').disabled=false
 selectButton(b,true)
 b.setAttribute('aria-current','true')
 $('compare').textContent=compareHint
 $('read').textContent='Getting the sound ready…'
 picture(i<2?o.photo:studies[id][1])
 try{
  // Keep first unlock and resumption in the user gesture on mobile.
  if(sound.context?.state==='running'){
   await quiet
   if(token!==generation)return
  }
  settings()
  if(!sound.unlock())throw Error('No audio')
  // Network delays must not strand the listening bench in its loading state.
  // After a short wait the same motion can use the local resonators.
  let timer
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1250)})
  const [pack]=await Promise.all([Promise.race([sound.prepare(id),timeout]),quiet])
  clearTimeout(timer)
  if(token!==generation)return
  const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.25,dir:1}
  if(sweep)sweepContact(e,0,0)
  if(id===1&&o.kind==='press'){e.wheels=bad?2:3;e.staged=true}
  const loaded=sound._pack(id)
  $('read').textContent=pack||loaded?.handling||(sweep&&loaded?.dry)?studies[id][2+i]:'Recording unavailable. Playing the simulated sound.'
  if(compare)Object.assign(sound,take,{takes:{...take.takes}})
  sound.lastTap=-1
  last=e
  fadeIn()
  sound.touch(e)
  monitor()
  let t=performance.now(),total=0
  function move(p,dt){
   const d=p-e.p
   if(!d)return
   if(sweep)sweepContact(e,p,dt)
   else{e.dir=d<0?-1:1;e.speed=Math.min(1,Math.abs(d)*300/Math.max(6,dt));e.force=.28+.65*p}
   e.p=p
   sound.move(e)
   if(!e.latched&&p>=1){sound.strike(e);e.latched=true}
  }
  function tick(now){
   if(token!==generation)return
   const dt=Math.max(0,Math.min(now-t,76,ms/27));t=now;total+=dt
   const u=Math.min(total/ms,1),z=!spring?u:u<=down?u/down:u<=up?1:(1-u)/(1-up)
   if(spring&&u>=down&&!e.latched)move(1,dt)
   move(sweep?u:.5-.5*Math.cos(Math.PI*z),dt)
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
  stop(true)
  $('read').textContent=sound.fail?'Sound unavailable. Reload to try again.':'Sound unavailable. Tap a sound to try again.'
 }
}
function switchMix(enabled){
 if(intimate===enabled)return
 intimate=enabled
 $('new').setAttribute('aria-pressed',String(enabled))
 $('old').setAttribute('aria-pressed',String(!enabled))
 if(selected!=null)play(selected,true)
 else prepareSelection()
}
$('new').onclick=()=>switchMix(true)
$('old').onclick=()=>switchMix(false)
$('prev').onclick=()=>{selector.selectedIndex=(selector.selectedIndex+selector.length-1)%selector.length;choose()}
$('next').onclick=()=>{selector.selectedIndex=(selector.selectedIndex+1)%selector.length;choose()}
selector.onchange=choose
$('stop').onclick=()=>stop(true)
$('soft').onchange=prepareSelection
$('materials').onclick=showNotes
$('notes').onclick=e=>{
 if(e.target!==$('notes'))return
 const r=e.target.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
}
function suspend(){stop(true);sound.suspend()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('pagehide',suspend)
choose()
