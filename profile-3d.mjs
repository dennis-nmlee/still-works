import {createRequire} from 'node:module'
import fs from 'node:fs'
const req=createRequire(import.meta.url)
const {createCanvas}=req('@napi-rs/canvas')
const mod=process.argv[2]||'.'
const {create,view,act,step}=await import(mod+'/engine.js')
const {Software}=await import(mod+'/software.js')
const c=createCanvas(390,432),bench=new Software(c)
const stat={};let ts=0
Object.defineProperty(globalThis,'performance',{value:{now:()=>ts},configurable:true})
function test(id,n=10){
 const state=create(id),o=step(state)
 const v={...view(state,o),state,key:o.key,moving:false}
 const next=()=>{ts+=40;bench.draw(v,390,432)}
 next();bench.slow=true
 for(let mode of ['orbit','work','zoom']){
  const ms=[]
  for(let i=0;i<n;i++){
   v.peek=mode==='zoom';if(mode==='orbit')v.orbit=(i+1)/n*.8;v.moving=mode==='work';v.p=v.moving?i/n:0;v.phase=v.p
   const t=process.hrtime.bigint();next();ms.push(Number(process.hrtime.bigint()-t)*1e-6)
  }
  const dict=stat[mode]??=[]
  if(n>7)dict.push(...ms)
  const mean=ms.reduce((a,b)=>a+b)/n
  console.log(id,mode,'ms',mean.toFixed(1),Math.min(...ms).toFixed(1),Math.max(...ms).toFixed(1),'tri',bench.reuseDepth,bench.count)
 }
}
test(5,5)
for(let id of [5,9,13,17,20,4])test(id,15)
for(let [mode,d]of Object.entries(stat)){d.sort((a,b)=>a-b);console.log(mode,'p25',d[22].toFixed(2),'p50',d[45].toFixed(2),'p90',d[81].toFixed(2),'mean',(d.reduce((a,b)=>a+b)/d.length).toFixed(2))}
