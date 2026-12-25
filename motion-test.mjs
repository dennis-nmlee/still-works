// Exercise the same transforms submitted to the two rasterizers.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Assembly} from './lathe.js'
import {build,repairTool} from './workshop.js'
import {stampPose} from './stamp.js'
import {sprite} from './frames.js'
import {create,view,act,step,clone} from './engine.js'
import {BenchAudio} from './audio.js'
const R=new Assembly({cell:t=>[String(t).split('').reduce((a,b)=>a+b.charCodeAt(0),0),0,0,0]})
let total=0,staticOps=[],max=0
for(const id of Object.keys(sprite)){
 const [file,x,y,w,h]=sprite[id]
 assert(fs.statSync('sw-'+file+'.webp').size>0);assert(w*h>0&&x>=0&&y>=0)
}
for(let id=1;id<=20;id++){
 const state=create(id)
 while(!state.done){
  const op=step(state)
  for(const choice of (op.options?op.options.map((_,i)=>i):[null])){
   const wrong=!!op.wrong&&choice!==op.right, seen=new Set()
   const before=JSON.stringify(state)
   for(let t=0;t<=20;t++){
    const p=t/20
    const info={...view(state,op,p,state.phase+p),key:op.key,state,moving:true,choice,wrong,latched:p===1}
    if(id===1){
      for(const detail of [true,false])for(const latched of [false,true]){
        const pose=stampPose({...info,detail,latched})
        for(const [key] of pose)assert(sprite[key],key)
        seen.add(JSON.stringify(pose))
      }
    }else{
      const {target}=build(R,info);repairTool(R,info,target)
      let sum=0
      for(const b of R.batches.values()){
       const len=b.n*32
       for(let i=0;i<len;i++)sum+=b.data[i]*(i%53+1)
      }
      assert(Number.isFinite(sum)&&R.count>0,id+' '+op.key);max=Math.max(max,R.count)
      seen.add(sum.toFixed(4))
    }
    total++
   }
   if(seen.size<=1&&!wrong)staticOps.push(id+'-'+op.key)
   assert.equal(JSON.stringify(state),before)
   if(wrong){const off=clone(state);assert.equal(act(off,op.key,choice),'miss');assert.equal(act(off,op.key,op.right),true)}
  }
  assert.equal(act(state,op.key,op.right),true)
 }
}
for(let wheels of [1,2,3]){
 const a=new BenchAudio(),e={kind:'press',id:1,p:0,x:.5,staged:true,wheels}
 let clicks=[]
 a._hit=(v,b,name)=>{if(e.latched&&['pin','brass','steel'].includes(name)&&b==='drive')clicks.push(name)}
 a.touch(e);a.move({...e,p:1});e.p=1;a.strike(e);e.latched=true
 for(let i=100;i>=0;i--){e.p=i/100;a.move(e);a.move(e)}
 assert.deepEqual(clicks,['steel','pin','brass'].slice(0,wheels))
}
assert.deepEqual(staticOps,[])
console.log({total,staticOps,max,stampRegions:Object.keys(sprite).length})
