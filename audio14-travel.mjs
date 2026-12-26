// Run node audio14-travel.mjs . from this folder.
// Tests the production event stream on the listening page's eased strokes.
// Keep this separate from dry linear travel tests and offline spectral QA.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {deepStrictEqual,strictEqual} from 'node:assert'
const code=path=>import(pathToFileURL(resolve(process.argv[2]||'.',path)))
const {BenchAudio}=await code('audio.js')
const {dial,view}=await code('engine.js')
const {runKey,listeningState}=await code('listening.js')
const expected=(id,bad)=>({
 1:{'drive/brass':+!bad,'drive/pin':1},
 2:{'drive/needle':32},
 3:{'drive/iris':1},
 4:{'result/drop':bad?0:2},
 5:{'drive/pin':bad?47:48},
 8:{'drive/snip':bad?0:1,'result/steel':bad?0:2},
 9:{'result/brass':bad?0:1},
 10:{'drive/detent':bad?0:6},
 11:{'drive/bearing':13},
 13:{'result/pluck':6},
 14:{'result/flap':bad?0:1},
 15:{'result/crimp':bad?0:1},
 18:{'result/flag':bad?0:1},
 20:{'result/type':bad?0:1}
})[id]||{}
function events(id,bad,Hz,rate=1){
 const key=runKey(id),s=listeningState(id,key,bad),o=dial(s,key),kind=o.kind
 const length=(({1:2920,2:5160,5:4450,6:6300,13:3870})[id]||(kind==='press'?2180:2800))/1000/rate
 const frame=Math.ceil(length*Hz)
 let t=.12
 const a=new BenchAudio({clock:()=>t}),counts={}
 a.setup({intimate:true,haptics:0})
 const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.25,dir:1}
 if(id===1&&kind==='press'){e.wheels=bad?2:3;e.staged=true}
 a._hit=(_,bus,name)=>{const k=bus+'/'+name;counts[k]=(counts[k]||0)+1}
 const spring=kind==='press',down=id===1?.46:.65,up=id===1?.54:.65
 function move(v){
  const d=v-e.p
  e.dir=d<0?-1:1;e.speed=Math.min(1,Math.abs(d)*.3*frame/length);e.force=.28+.65*v;e.p=v
  a.move(e)
  if(!e.latched&&v>=1){a.strike(e);e.latched=true}
 }
 a.touch(e)
 for(let j=1;j<=frame;j++){
  const u=j/frame,z=!spring?u:u<=down?u/down:u<=up?1:(1-u)/(1-up)
  t=.12+u*length
  if(spring&&u>=down&&!e.latched)move(1)
  move(.5-.5*Math.cos(Math.PI*z))
  if(j%13===0||j===frame){const saved={...counts};a.move(e);deepStrictEqual(counts,saved,'stationary contact repeated')}
 }
 a.release(e)
 return counts
}
let N=0,errors=0
for(let id=1;id<=20;id++)for(const bad of [false,true]){
 const ref=events(id,bad,24,1.35)
 if(!process.env.COUNTS_ONLY)for(const [k,n] of Object.entries(expected(id,bad)))strictEqual(ref[k]||0,n,id+' '+(bad?'bad':'good')+' '+k)
 for(const Hz of [24,30,60,90,120,144])for(const rate of [1,.5,1.35]){
  N++
  const made=events(id,bad,Hz,rate)
  const different=Object.keys({...ref,...made}).filter(k=>ref[k]!==made[k])
  if(different.length){
   if(Hz===60&&rate===1)console.error({id,bad,Hz,rate,changed:different.map(k=>k+' '+(ref[k]||0)+' → '+(made[k]||0))})
   errors++
  }
 }
}
console.log({tested:N,differentCounts:errors})
if(errors)process.exitCode=1
