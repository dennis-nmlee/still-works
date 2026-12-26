// Share the bench's master mute and safety limiter. Decode one piece at a time.
export class Score {
 constructor(bench,notify,changed=()=>{}){
  this.bench=bench;this.notify=notify;this.changed=changed;this.pending=new Map()
  this.mode='';this.request=0;this.level=0;this.ducked=false;this.voices=new Set()
 }
 allow(){this.gesture=true}
 status(){
  if(this.failed)return 'error'
  if(this.voice)return this.bench.context.state==='running'?'playing':'ready'
  return this.mode?'loading':'ready'
 }
 // Fetch compressed bytes on the cover. No playback or decoding before
 // the first gesture. Share an in-flight request with the chosen route.
 prime(mode){
  if(this.pending.has(mode))return this.pending.get(mode)
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  const data=fetch(mode+'.mp3',{signal:controller.signal})
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).finally(()=>clearTimeout(timer))
  this.pending.set(mode,data)
  return data
 }
 async load(ctx,mode){
  for(let n=0;n<2;n++){
   const pending=this.prime(mode)
   this.pending.delete(mode)
   const bytes=await pending
   if(bytes)try{return await ctx.decodeAudioData(bytes)}catch{}
   if(this.mode!==mode)break
  }
  throw Error('Score unavailable')
 }
 dispose(v){
  if(!this.voices.delete(v))return
  v.player.onended=null
  v.player.disconnect();v.bus.disconnect()
 }
 stopNow(v){
  // Scheduled fades do not advance while audio is suspended.
  // Remove the signal path even if the browser defers the ended event.
  v.player.stop()
  this.dispose(v)
 }
 suspend(){
  if(this.asleep)return
  this.asleep=true
  const v=this.voice
  if(v)this.bookmark={mode:v.mode,offset:(this.bench.context.currentTime-v.started+v.offset)%v.player.buffer.duration}
  this.request++;this.mode='';this.voice=null;this.ducked=false
  for(const sound of this.voices)this.stopNow(sound)
 }
 resume(){this.asleep=false}
 silence(span=.05){
  this.request++;this.mode=''
  const v=this.voice;if(!v)return
  const at=this.bench.context.currentTime
  v.bus.gain.cancelScheduledValues(at)
  v.bus.gain.setTargetAtTime(0,at,span)
  v.player.stop(at+span*6)
  this.voice=null
 }
 mix(time=.24){
  const v=this.voice;if(!v)return
  const t=this.bench.context.currentTime
  let gain=(this.mode==='sunday'?.86:.52)*this.level
  if(this.ducked)gain*=.19
  v.bus.gain.cancelScheduledValues(t)
  v.bus.gain.setTargetAtTime(gain,t,time)
 }
 touch(down){
  if(down===this.ducked)return
  this.ducked=down
  this.mix(down?.045:.78)
 }
 async sync(mode,opt){
  const sound=this.bench
  if(this.asleep)return
  if(!this.gesture||!mode||document.hidden||opt.mute||!opt.music||opt.volume===0){
   if(this.mode)this.silence()
   return
  }
  if(!sound.output&&!sound.unlock()){this.failed=true;this.changed();return}
  if(!this.watching){
   this.watching=true
   sound.context.addEventListener('statechange',()=>this.changed())
  }
  const level=opt.volume??.55
  if(this.mode===mode){if(level!==this.level){this.level=level;this.mix(.13)}return}
  this.silence(.32)
  this.mode=mode;this.level=level;this.failed=false;this.changed()
  const id=++this.request,ctx=sound.context
  try{
   const name=mode+'.mp3'
   if(this.file!==name){
    this.file=name
    const loading=this.data=this.load(ctx,mode)
    this.data.catch(()=>{if(this.file===name&&this.data===loading)this.file=''})
   }
   const buffer=await this.data
   if(id!==this.request||this.mode!==mode||document.hidden||opt.mute||!opt.music)return
   // Rapid return through a chapter, or an off/on, must not double a loop.
   for(const old of this.voices)if(old.mode===mode)this.stopNow(old)
   const player=ctx.createBufferSource(),bus=ctx.createGain()
   player.buffer=buffer;player.loop=true;bus.gain.value=0
   player.connect(bus).connect(sound.soundtrack)
   // Enter just ahead of a clear workshop phrase. The loop still plays
   // the entire recording and interruptions keep their exact position.
   const entry=mode==='bench'?30.65:0
   const offset=this.bookmark?.mode===mode?Math.max(0,this.bookmark.offset):entry
   this.bookmark=null
   const v={player,bus,mode,offset,started:ctx.currentTime}
   player.onended=()=>this.dispose(v)
   this.voices.add(v);this.voice=v
   this.mix(.32);player.start(0,offset);this.changed()
  }catch{
   if(id!==this.request)return
   this.mode=this.file='';this.data=null;this.failed=true;this.changed()
   this.notify('Music is unavailable. Repairs still work.')
  }
 }
}
