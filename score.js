// Share the bench's master mute and safety limiter. Decode one piece at a time.
export class Score {
 constructor(bench,notify){
  this.bench=bench;this.notify=notify
  this.mode='';this.request=0;this.level=0;this.ducked=false
 }
 allow(){this.gesture=true}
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
  if(!this.gesture||!mode||document.hidden||opt.mute||!opt.music||opt.volume===0){
   if(this.mode)this.silence()
   return
  }
  if(!sound.output&&!sound.unlock())return
  const level=opt.volume??.5
  if(this.mode===mode){if(level!==this.level){this.level=level;this.mix(.13)}return}
  this.silence(.32)
  this.mode=mode;this.level=level
  const id=++this.request,ctx=sound.context
  try{
   const name=mode+'.mp3'
   if(this.file!==name){
    this.file=name
    this.data=fetch(name).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
     .then(data=>ctx.decodeAudioData(data))
   }
   const buffer=await this.data
   if(id!==this.request||this.mode!==mode||document.hidden||opt.mute||!opt.music)return
   const player=ctx.createBufferSource(),bus=ctx.createGain()
   player.buffer=buffer;player.loop=true;bus.gain.value=0
   player.connect(bus).connect(sound.soundtrack)
   player.onended=()=>{player.disconnect();bus.disconnect()}
   this.voice={player,bus}
   this.mix(.32);player.start()
  }catch{
   if(id!==this.request)return
   this.mode=this.file='';this.data=null
   this.notify('Music is unavailable. Repairs still work.')
  }
 }
}
