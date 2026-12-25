// node audio13-test.mjs — validate prompt fidelity and per-action sound routing.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jobs} from './jobs.js'
import {BenchAudio} from './audio.js'
const read=name=>readFileSync(new URL(name,import.meta.url))
const doc=JSON.parse(read('audio13-prompts.json'))
const prompts=new Set(),sizes=new Set(),clips=new Set()
let steps=0,probes=0
assert.equal(doc.edition,13)
assert.equal(doc.jobs.length,20)
for(const row of doc.jobs){
 const {id,order,contactOrder,pack,tool,prompts:p}=row
 const spec=jobs[id].steps
 assert.deepEqual(order,spec.map(o=>o.key))
 assert.deepEqual(contactOrder,['fixed','site1','site2','site3',...order.filter(k=>!['clean','fixed'].includes(k))])
 assert.equal(pack,'detail'+id+'.mp3')
 const buf=read(pack)
 assert.ok(buf.length>100000)
 clips.add(buf.toString('base64'))
 assert.match(tool,/\d+ mm/)
 assert.ok(p.surface.caption.description.includes(tool))
 sizes.add(tool)
 steps+=order.length
 probes+=3
 for(const src of Object.values(p)){
  const t=src.caption.description
  for(const re of [/\bASMR\b/,/ultra[- ]crisp/i,/condenser microphone/i,/unsaturated/i,/no clipping/i])assert.match(t,re)
  prompts.add(t)
 }
 const sheet=p.contacts.sections
 assert.equal(sheet.length,contactOrder.length)
 sheet.forEach((s,i)=>{
  assert.match(s.description,/^ASMR\./)
  assert.equal(s.start,i?sheet[i-1].end:0)
  assert.ok(s.end>s.start)
 })
 assert.equal(sheet.at(-1).end,p.contacts.seconds)
 // Simulate a real touch, motion, a second move and full travel with the
 // DSP disconnected. Check routing, including brush, guide and inspection.
 const a=new BenchAudio(),played=[]
 a._pack=()=>({contacts:new Map(contactOrder.map(k=>[k,true]))})
 a._seat=e=>played.push(e.inspect?'site'+(e.inspectIndex+1):e.key)
 a._hit=a._case=a._vib=()=>{}
 a._listen=()=>false
 a.unlock=()=>true
 for(const o of spec){
  const e={id,kind:o.kind,stage:o.index,part:o.label,key:o.key,good:true,force:.6,speed:.5,x:.5}
  played.length=0
  a.touch({...e,p:0})
  for(const p of [.2,.5,1])a.move({...e,p})
  a.strike({...e,p:1})
  a.release({...e,p:1})
  if(o.key==='clean')assert.ok(['brush','cloth'].includes(o.kind))
  else assert.deepEqual(played,[o.key],id+' '+o.key)
 }
 played.length=0
 for(let n=0;n<3;n++)a.probe(id,'',false,.7,0,n)
 assert.deepEqual(played,['site1','site2','site3'])
}
assert.equal(sizes.size,20)
assert.equal(clips.size,20)
assert.equal(prompts.size,64)
assert.equal(steps,287)
assert.equal(probes,60)
console.log('PASS · 20 tools, 20 packs, 64 generation prompts, 287 actions and 60 probes')
