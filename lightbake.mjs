// Prepare the same geometry for Embree and for both interactive views.
import {build} from './workshop.js'
import {Assembly,shape,point} from './lathe.js'
import {create,act,view,step} from './engine.js'
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const sharp=createRequire(import.meta.url)('sharp'),meshes=new Map()
function send(id,opened){
 const state=create(id),R=new Assembly({cell:()=>[0,0,0,0]})
 if(opened)while(!state.tray.length&&step(state)){let o=step(state);act(state,o.key,o.right)}
 const op=step(state)
 const {center,size}=build(R,{...view(state,op),state,key:op.key})
 const chunks=[]
 let total=0
 for(const b of R.batches.values()){
  if(b.glass||b.shape==='plate')continue
  if(!meshes.has(b.shape))meshes.set(b.shape,shape(b.shape))
  const {verts,indices}=meshes.get(b.shape)
  const buf=new Float32Array(indices.length*4*b.n),xyz=new Float32Array(verts.length/2)
  let k=0
  for(let j=0;j<b.n;j++){
   const a=b.data.subarray(j*32,j*32+32),r=a[19],kind=a[26]
   for(let i=0;i<verts.length;i+=6){
    const x=verts[i],y=verts[i+1],z=verts[i+2]
    let X=x*a[16],Y=y*a[17],Z=z*a[18]
    if(kind===0||kind===3){X+=r*(verts[i+3]-x);Y+=r*(verts[i+4]-y);Z+=r*(verts[i+5]-z)}
    if(kind===1){
     const rad=(y>0?a[18]:a[16])-r
     X=x*rad+r*verts[i+3];Y=y*(a[17]-r)+r*verts[i+4];Z=z*rad+r*verts[i+5]
    }
    xyz.set(point(a,X,Y,Z),i/2)
   }
   for(let i=0;i<indices.length;i+=3){
    for(let d=0;d<3;d++){
     let n=indices[i+d]*3
     buf[k++]=xyz[n];buf[k++]=xyz[n+1];buf[k++]=xyz[n+2]
    }
    for(let d=0;d<3;d++)buf[k++]=a[20+d]**2.2
   }
  }
  chunks.push(Buffer.from(buf.buffer));total+=buf.length/12
 }
 return {center,size,total,chunks}
}
async function bake(id){
 const t=Date.now(),poses=[send(id,false),send(id,true)]
 const lo=[0,1,2].map(i=>Math.min(...poses.map(q=>q.center[i]-q.size[i]/2)))
 const hi=[0,1,2].map(i=>Math.max(...poses.map(q=>q.center[i]+q.size[i]/2)))
 lo[1]=0
 const center=lo.map((v,i)=>(v+hi[i])/2)
 const size=lo.map((v,i)=>Math.max(hi[i]-v,2.3))
 const scale=Math.max(...size)
 const bounds=[...lo.map((v,i)=>i===1?0:center[i]-size[i]*.56),...size.map((v,i)=>i===1?v*1.06:v*1.12)]
 const a=[Buffer.from(new Float32Array([...bounds,scale]).buffer)]
 for(let q of poses)a.push(Buffer.from(new Uint32Array([q.total]).buffer),...q.chunks)
 const pixels=execFileSync(process.env.BAKER||'./baker',[],{input:Buffer.concat(a),maxBuffer:32e6})
 const width=768,height=pixels.length/width
 const file='lamp'+id+(id===19?'b':'')+'.webp'
 const out=await sharp(pixels,{raw:{width,height,channels:1}}).webp({quality:91,effort:4}).toFile(file)
 const grid=JSON.stringify([...bounds,scale].map(x=>+x.toFixed(6)))
 console.log(id,grid,out.size,(Date.now()-t)/1000)
 return grid
}
const ids=process.argv.slice(2).map(Number),all=Array.from({length:19},(_,i)=>i+2)
if(!ids.length)ids.push(...all)
if(!ids.every(id=>all.includes(id)))throw Error('Use job numbers from 2 to 20')
const results=new Map()
for(const id of ids)results.set(id,await bake(id))
if(results.size===19)writeFileSync('volumes.js','export const volumes={\n'+all.map(id=>' '+id+':'+results.get(id)+',\n').join('')+'}\n')
