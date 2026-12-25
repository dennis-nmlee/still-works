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
console.log({checks,pans,lastId})
