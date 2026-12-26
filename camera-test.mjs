import assert from 'node:assert/strict'
import {WorkshopCamera,build,panMs} from './workshop.js'
import {Assembly,aim,point} from './lathe.js'
import {create,act,step,view} from './engine.js'
let queue=new Map(),lastId=0,t=0,checks=0,pans=0,maxJump=0
globalThis.requestAnimationFrame=fn=>{queue.set(++lastId,fn);return lastId}
globalThis.cancelAnimationFrame=id=>queue.delete(id)
const R=new Assembly({cell:()=>[0,0,0,0]})
const project=(q,w,h,loc)=>{const [x,y,z]=point(aim(q.eye,q.origin),...loc);return [w*.5-h*.5*x/(z*q.tan),h*.5*(1+q.offset+y/(z*q.tan))]}
const equal=(a,b,why)=>a.forEach((val,i)=>assert(Math.abs(val-b[i])<1e-5,why+' '+JSON.stringify({a,b})))
for(let id=2;id<=20;id++){
 let s=create(id),q,prevHeight=510
 const cam=new WorkshopCamera(()=>{})
 const frame=(v,b,t,h=prevHeight)=>{
  const result=cam.sample(v,b,390/h,t);checks++
  assert([...result.origin,...result.eye,...result.size,...result.center,result.tan,result.offset].every(Number.isFinite))
  assert.equal(queue.size,Number(result.active));return result
 }
 let n=0
 while(!s.done){
  const o=step(s),v={...view(s,o),state:s,key:o.key,moving:false,peek:!!(n%2)}
  const b=build(R,v)
  const h=n%2?467:510
  const first=frame(v,b,t,h)
  if(q){
   equal(first.origin,q.origin,id+' follows '+o.key)
   equal(first.eye,q.eye,'eye')
   for(let pt of [b.center,b.target,[0,0,0]])equal(project(q,390,prevHeight,pt),project(first,390,h,pt),id+' resize '+o.key)
   assert(first.active);pans++
  }
  prevHeight=h
  for(let j=1;j<=84;j++){
    q=frame(v,b,t+j*panMs/84)
    assert.equal(q.active,n>0&&j<84)
  }
  assert.equal(q.active,false)
  for(let p of [0,.4,.76,1]){
   const moving={...v,moving:true,p}
   const l=frame(moving,build(R,moving),t+panMs+150+850*p)
   equal(l.eye,q.eye,id+' jitter '+o.key)
  }
  t+=panMs+1100
  act(s,o.key,o.right)
  n++
 }
}
const b={size:[3,3,3],center:[0,1,0],target:[1,1,0,1.4]},v={id:5},cam=new WorkshopCamera(()=>{})
let a=cam.sample(v,b,.75,0)
const zoom=cam.sample({...v,peek:true},b,.75,0)
assert(zoom.active)
for(let ms=50;ms<panMs/2;ms+=50)cam.sample({...v,peek:true},b,.75,ms)
const half=cam.sample({...v,peek:true},b,.75,panMs/2)
assert.equal(half.origin[0],.5)
const undone=cam.sample(v,b,.75,panMs/2+10)
equal(half.eye,undone.eye,'interruption')
for(let ms=panMs/2+60;ms<panMs*1.5+10;ms+=50)cam.sample(v,b,.75,ms)
const end=cam.sample(v,b,.75,panMs*1.5+10)
equal(a.eye,end.eye,'undo result')
assert(!end.active&&queue.size===0)
const turn={...v,orbit:2.2,tilt:.45}
let first=cam.sample(turn,b,.75,6200)
assert(first.active&&cam.yaw>0&&cam.yaw<.2)
for(let k=1;k<190;k++)cam.sample(turn,b,.75,6200+17*k)
assert(!cam.active&&queue.size===0)
for(let key of ['reduced','fast']){
 const exposed=cam.sample({...v,peek:true,[key]:true},b,.75,9999)
 equal(exposed.origin,b.target.slice(0,3),key);assert(!exposed.active&&queue.size===0)
}
// A return starts from the displayed frame, including after multiple full
// turns. Interrupt at mid-arc and verify no jump, overshoot or guide drift.
let returns=0
for(let id=2;id<=20;id++)for(const aspect of [.72,1.85])for(const peek of [false,true]){
 const lens=new WorkshopCamera(()=>{}),base={id,peek,workView:true}
 const work=lens.sample(base,b,aspect,0),anchor=lens.project(b.target)
 for(const yaw of [-2.99,Math.PI*4+.66]){
  const moved=lens.sample({id,peek,orbit:yaw,tilt:.3,fast:true},b,aspect,1)
  const first=lens.sample(base,b,aspect,2)
  equal(first.eye,moved.eye,'return begins from current angle')
  assert(first.active&&queue.size===1)
  lens.sample(base,b,aspect,2010)
  assert(lens.returning&&Math.abs(lens.yaw)>.5,'a paused tab must not skip the return')
  const current=lens.sample(base,b,aspect,2040)
  const resumed=lens.sample({id,peek,orbit:lens.yaw,tilt:lens.pitch},b,aspect,2050)
  equal(current.eye,resumed.eye,'interrupted return')
  assert(!lens.returning&&!resumed.active)
  let angle=Math.abs(lens.yaw),end
  for(let stamp=2060;stamp<3000;stamp+=17){
   end=lens.sample(base,b,aspect,stamp)
   assert(Math.abs(lens.yaw)<=angle+1e-8&&lens.pitch>=0)
   angle=Math.abs(lens.yaw)
  }
  assert(!end.active&&queue.size===0)
  equal(work.eye,end.eye,'work view')
  equal(anchor,lens.project(b.target),'work target')
  returns++
 }
}
// At the vertical stops the camera should move as soon as it turns back.
for(const tilt of [-.46,.94]){
 const lens=new WorkshopCamera(()=>{}),base={id:3,key:'target',peek:tilt>0}
 const start=lens.sample({...base,tilt},b,.7,0)
 const work={...base,workView:true}
 equal(lens.sample(work,b,.7,16).eye,start.eye,'tilt handover')
 const next=lens.sample(work,b,.7,32)
 assert((start.eye[1]-next.eye[1])*tilt>0)
 lens.sample({...work,reduced:true},b,.7,48)
 assert(!lens.active&&queue.size===0)
}
console.log({checks,pans,returns,lastId})
