// Optional authoring check. Use Node with sharp. No browser dependencies.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {loadField,readProbe,ground,access} from './radiance.js'
import {volumes} from './volumes.js'
const sharp=createRequire(import.meta.url)('sharp')
assert.equal(Object.keys(volumes).length,19)
let placements=0
for(let id=2;id<=20;id++){
 const {info,data}=await sharp('lamp'+id+(id===19?'b':'')+'.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true})
 assert.deepEqual([info.width,info.height,info.channels],[768,4224,4])
 const field=loadField(data,id),b=field.box
 assert(b.every(Number.isFinite)&&b.slice(3).every(x=>x>0))
 const lo=[1,1],hi=[0,0]
 let diff=0,shadow=0
 for(let z=0;z<16;z++)for(let y=0;y<20;y++)for(let x=0;x<24;x++){
  const pt=[x,y,z].map((v,i)=>b[i]+b[3+i]*(v+.5)/[24,20,16][i])
  const samples=[0,.5,1].map(a=>{
   const out=[]
   readProbe(field,...pt,a,out)
   out.push(ground(field,pt[0],pt[2],a))
   assert(out.every(v=>v>=0&&v<=1))
   return out
  })
  for(let i=0;i<4;i++){
    const [start,half,end]=samples.map(q=>q[i])
    assert(Math.abs(half-(start+end)*.5)<1e-6)
    if(i===0)diff+=Math.abs(end-start)
    if(i===3)shadow=Math.max(start,end,shadow)
  }
  for(let j=0;j<2;j++){
    const value=samples[j*2][0]
    lo[j]=Math.min(lo[j],value);hi[j]=Math.max(hi[j],value)
  }
  placements++
 }
 assert(hi.every((v,i)=>v-lo[i]>.15)&&shadow>.08&&diff>.3,'missing field or pose '+id)
}
for(let n=0;n<=100;n++){
 const p=n/100
 assert(Math.abs(access({key:'open',p})-access({key:'close',p:1-p}))<1e-6)
}
console.log('PASS 19 closed and open fields, floor shadows and midpoints at',placements,'positions')
