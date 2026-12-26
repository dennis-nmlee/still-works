// Node, local files only. Run audio11-check.cjs for the corresponding PCM tests.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {jobs} from './jobs.js'
import {BenchAudio} from './audio.js'
import {listeningState} from './listening.js'
import {dial,view} from './engine.js'
const read=p=>readFileSync(new URL(p,import.meta.url))
const doc=JSON.parse(read('audio14-prompts.json')),old=JSON.parse(read(doc.previous))
const prompts=new Set(),packs=new Set(),fitPaths=new Set(),plans=new Set()
let count=0
assert.equal(doc.edition,14)
assert.equal(doc.jobs.length,20)
for(const [index,row] of doc.jobs.entries()){
 const {id,order,pack,tool,prompts:s}=row
 assert.equal(id,index+1)
 assert.deepEqual(order,jobs[id].steps.map(o=>o.key))
 assert.equal(pack,'close'+id+'.mp3')
 assert.ok(read(pack).length>100000)
 assert.ok(!read(pack).equals(read(old.jobs[index].pack)))
 packs.add(read(pack).toString('base64'))
 assert.ok(s.surface.caption.description.includes(tool))
 assert.ok(s.fit)
 assert.equal(!!s.drive,[12,14,18,20].includes(id))
 for(const item of Object.values(s)){
  const text=item.caption.description
  for(const match of [/\bASMR\b/,/ultra crisp/i,/condenser microphone/i,/unsaturated/i])assert.match(text,match)
  prompts.add(text);count++
 }
 const play=bad=>{
  const bench=new BenchAudio(),history=[]
  const state=listeningState(id,'fixed',bad)
  const op=dial(state,'fixed')
  const e={...view(state,op),key:'fixed',good:!bad,part:op.label,x:.5,force:.55,speed:.4,p:0}
  bench._case=bench._vib=()=>{}
  bench._listen=()=>false
  bench.unlock=()=>true
  bench._hit=(e,bus,key)=>history.push([e.p,bus,key])
  bench.touch(e)
  for(let n=1;n<=100;n++){
   e.p=n/100;bench.move(e)
   const size=history.length
   bench.move(e)
   assert.equal(history.length,size)
  }
  bench.strike(e)
  const size=history.length
  bench.strike(e)
  assert.equal(history.length,size)
  bench.release(e)
  return history
 }
 const good=play(false),bad=play(true)
 assert.ok(good.some(e=>e[2]==='detent')&&!good.some(e=>e[2]==='snag'))
 assert.ok(bad.some(e=>e[2]==='snag')&&!bad.some(e=>e[2]==='detent'))
 fitPaths.add(JSON.stringify(good))
 plans.add(JSON.stringify(good.filter(e=>e[0]>0&&e[0]<1)))
}
assert.equal(count,44);assert.equal(prompts.size,count)
assert.equal(packs.size,20);assert.equal(fitPaths.size,20);assert.equal(plans.size,20)
console.log('PASS · 44 prompts, 20 new packs, 20 distinct fitting motions and 40 end states')
