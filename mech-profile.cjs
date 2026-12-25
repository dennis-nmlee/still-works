// Run with Node 22+ and @napi-rs/canvas. Measures drawing and synchronous
// pixel readback only. It doesn't approximate browser or device frame rate.
const {createCanvas,Path2D,Canvas}=require('@napi-rs/canvas')
globalThis.Path2D=Path2D
globalThis.OffscreenCanvas=Canvas
const {draw}=require('./mechanism.js')
const {jobs}=require('./jobs.js')
const {create,view,step,act}=require('./engine.js')
const c=createCanvas(900,600).getContext('2d')
c.scale(1.5,1.5)
const ids=process.argv.slice(2).map(Number)
if(!ids.length)ids.push(1,4,5,11,12,13)
for(let id of ids){
 const s=create(id),timings=[]
 while(step(s)){
  const op=step(s)
  for(let k=0;k<6;k++){
   const data=view(s,op,k*.20,op.index*.79+k*.17)
   const t=performance.now()
   draw(c,data)
   c.getImageData(449,299,1,1)
   if(k)timings.push(performance.now()-t)
  }
  if(act(s,op.key,op.right)!==true)throw Error('Blocked '+op.key)
 }
 timings.sort((a,b)=>a-b)
 const ms=p=>timings[Math.floor(p*timings.length)].toFixed(2)
 console.log(jobs[id].name,timings.length+' frames · median '+ms(.5)+' ms · p95 '+ms(.95)+' ms')
}
