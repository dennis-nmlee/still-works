import assert from 'node:assert/strict'
import {Assembly} from './lathe.js'
import {create,step,act,view} from './engine.js'
import {build,repairTool,WorkshopCamera} from './workshop.js'
const R=new Assembly({cell:()=>[0,0,0,0]})
let braced=0,articulated=0,samples=0,visible=0,active=0,repairs=0,mid=0,maxN=0
// Intercept the outer tool frames to distinguish a brace from the working
// implement. Compare jaws in their own frame so wrist rotation cannot count
// as closure. Reversing a drag must revisit the same pose, even after lifting.
function checkMotion(q){
 const scene=new Assembly({cell:()=>[0,0,0,0]})
 const group=scene.group
 let frames,depth=0
 scene.group=(...args)=>{
  if(!depth++)frames.push(scene.m.slice())
  group(...args)
  depth--
 }
 function pose(p){
  scene.reset()
  frames=[]
  repairTool(scene,{...q,p},[0,0,0,1])
  const box=scene.batches.get('box')
  return {frames,jaw:box?.n?box.data.slice(12,15):null}
 }
 const first=pose(.105),working=pose(.46),last=pose(.895)
 const count=working.frames.length
 assert(count===1||count===2)
 if(count===2)braced++
 for(const frame of working.frames){
  const scale=Math.hypot(...frame.slice(0,3))
  assert(scale>=.5&&scale<=.76)
 }
 const frame=working.frames.at(-1)
 if(working.jaw){
  const opening=({jaw,frames})=>{
   const m=frames.at(-1)
   return Math.abs(jaw.reduce((sum,v,i)=>sum+(v-m[12+i])*m[i],0))
  }
  assert(opening(first)>opening(working)+.02,q.id+' close')
  assert(opening(last)>opening(working)+.02,q.id+' release')
  articulated++
 }
 assert.notDeepEqual(first.frames.at(-1),frame)
 assert.notDeepEqual(last.frames.at(-1),frame)
 assert.deepEqual(pose(.46),working)
}
for(let id=2;id<=20;id++){
 const state=create(id)
 while(!state.done){
  const o=step(state),key=o.key
  const label=id+' '+key
  const q={...view(state,o,.5),key,state,moving:true,choice:o.right,wrong:false,fast:true}
  const b=build(R,q),prev=R.count
  repairTool(R,q,b.target)
  if(R.count===prev){
   assert(!['fixed','clean'].includes(key),label)
  }else{
   active++
   if(key==='fixed'){repairs++;checkMotion(q)}
   for(const aspect of [.74,1.08,1.7])for(const peek of [false,true])for(const left of [false,true]){
    const cam=new WorkshopCamera(()=>{})
    const samples2=new Set()
    for(const p of [0,.01,.08,.12,.23,.35,.5,.74,.84,.89,.98,1]){
     const s={...q,p,left,peek}
     const b=build(R,s)
     cam.sample(s,b,aspect,1000)
     const base=R.count,orig=R.m,min=R.min.slice(),max=R.max.slice(),pt=R.target?.slice(),before=JSON.stringify(state)
     const ns=new Map([...R.batches.values()].map(x=>[x,x.n]))
     repairTool(R,s,b.target)
     const n=R.count-base
     maxN=Math.max(maxN,n)
     assert.equal(JSON.stringify(state),before)
     assert.equal(R.m,orig)
     assert.deepEqual(min,R.min)
     assert.deepEqual(max,R.max)
     assert.deepEqual(pt,R.target)
     assert.equal(n>0,p>0&&(p<1||s.kind==='press'),label)
     samples++
     if(!n)continue
     let inFrame=false
     let sum=0
     for(const b of R.batches.values()){
      for(let j=ns.get(b)||0;j<b.n;j++){
       const a=b.data.subarray(j*32,j*32+32)
       for(let l=0;l<32;l++)sum+=a[l]*(l+1)
       const d=cam.project([a[12],a[13],a[14]])
       if(d.every(x=>x>=0&&x<=1))inFrame=true
      }
     }
     assert(Number.isFinite(sum),label)
     samples2.add(sum.toFixed(4))
     if(p>=.23&&p<=.84){
      mid++
      if(inFrame)visible++
      else console.warn('offscreen',id,key,p,peek,left,aspect)
     }
    }
    assert(samples2.size>3,label)
   }
  }
  assert.equal(act(state,key,o.right),true,label)
 }
}
assert.equal(active,72)
assert.equal(repairs,19)
assert.equal(visible,mid)
assert.equal(braced,11)
assert.equal(articulated,15)
console.log({active,repairs,braced,articulated,samples,mid,visible,maxN})
