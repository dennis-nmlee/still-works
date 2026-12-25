// node decisions-test.mjs --integrated also checks the live gate in engine.js.
import assert from 'node:assert/strict'
import {decisions,needsDecision,chooseRepair,refineChoices} from './decisions.js'
import {jobs} from './jobs.js'
import {act,operations,step,pilot,create,clone,result,increment} from './engine.js'
import {testPart,probes,isolate} from './probes.js'
const integrated=process.argv.includes('--integrated')
const refined=clone(jobs)
refineChoices(refined)
if(integrated) assert.deepEqual(refined,clone(jobs),'Mount refineChoices(jobs) after all jobs are defined.')
const positions=[0,0,0]
let wrong=0,success=0,limits=0,misses=0
assert.equal(decisions.length,21)
assert.equal(new Set(decisions.slice(1).map(d=>d.question)).size,20)
assert.equal(new Set(decisions.slice(1).flatMap(d=>d.results)).size,60)
for(const j of jobs.slice(1)){
 const id=j.id,d=decisions[id]
 positions[d.right]++
 assert.equal(new Set(d.options).size,3)
 assert.equal(new Set(d.results).size,3)
 assert.equal(new Set(d.hints).size,3)
 assert(d.hints[2].includes(d.options[d.right]))
 assert(d.evidence.length<=95&&d.question.length<=75)
 assert(d.options.every(v=>v.length<=20&&v.trim().length>0))
 assert(d.results.every(v=>v.length<=110))
 for(const key of ['fixed','aligned']){
  const fit=refined[id].steps.find(o=>o.key===key)
  const old=j.steps.find(o=>o.key===key)
  assert.equal(fit.options.length-1,fit.wrong.length)
  assert.equal(fit.options.length,old.options.length)
  assert.equal(fit.right,old.right)
  assert.equal(new Set(fit.options).size,fit.options.length)
 }
 // Trials are reversible in either legal order and must not alter any ordinary part.
 for(const reverse of [true,false]){
  let s=create(id)
  while(step(s)?.key!=='fixed'){
   assert.equal(needsDecision(s),false,'Early decision '+id)
   const early=clone(s)
   assert.equal(chooseRepair(s,d.right),false)
   assert.deepEqual(s,early)
   const o=operations(s).at(reverse?-1:0)
   assert.equal(act(s,o.key,o.right),true,id+' '+o.key)
   if(o.key==='open'){
    const i=probes[id].fault
    assert(testPart(s,(i+1)%3,1))
    assert(testPart(s,i,1))
    assert(isolate(s,i))
   }
  }
  assert.equal(needsDecision(s),true,'Missing trial '+id)
  const original=clone(s)
  assert(!needsDecision({...s,survey:null}))
  assert(!needsDecision({...s,survey:{solved:false}}))
  assert(!needsDecision({...s,survey:{solved:true,bypass:true}}))
  assert(!needsDecision({...s,parts:{...s.parts,fixed:true}}))
  for(const key of ['open','clean',...d.required])assert(!needsDecision({...s,parts:{...s.parts,[key]:false}}))
  if(integrated){
   assert.equal(act(s,'fixed',step(s).right),false,'Ungated fit '+id)
   assert.deepEqual(s,original)
  }
  for(const bad of [-1,3,NaN,null,undefined,'1',.5,{},true]){
   assert.equal(chooseRepair(s,bad),false)
   assert.deepEqual(s,original)
   limits++
  }
  for(const i of [0,1,2])if(i!==d.right){
   assert.equal(chooseRepair(s,i),'miss')
   assert.equal(s.decision.feedback,d.results[i])
   assert(!s.decision.solved)
   const retry=clone(s)
   assert.equal(chooseRepair(s,i),false)
   assert.deepEqual(s,retry)
   s=clone(s)
   assert(needsDecision(s))
   assert.deepEqual({...s,decision:undefined},{...original,decision:undefined})
   if(integrated)assert.equal(act(s,'fixed',step(s).right),false)
   wrong++
  }
  assert.equal(chooseRepair(s,d.right),true)
  s=clone(s)
  assert.equal(s.decision.attempts.length,3)
  assert.equal(s.decision.feedback,d.results[d.right])
  assert(!needsDecision(s))
  assert(!chooseRepair(s,d.right))
  while(step(s)){
   const o=step(s)
   if(o.wrong)for(let i=0;i<o.options.length;i++)if(i!==o.right){
    const previous=clone(s)
    assert.equal(act(s,o.key,i),'miss')
    assert.deepEqual(previous.parts,s.parts)
    assert.deepEqual(previous.decision,s.decision)
    assert(!needsDecision(s))
    misses++
    s=clone(s)
   }
   assert.equal(act(s,o.key,o.right),true,id+' '+o.key)
   assert(!needsDecision(s))
  }
  assert.equal(result(s),result(pilot(id)))
  assert(s.done&&!s.tray.length)
  success++
 }
}
assert.deepEqual(positions,[7,7,6])
// Trial settings for the stamp must agree with the real carry function.
const stamp=decisions[1]
assert.deepEqual(stamp.options.map(v=>increment(Number(v),true).wheels),[2,1,3])
assert.equal(increment(Number(stamp.options[stamp.right]),false).wheels,2)
console.log('PASS 20 trial cards · '+success+' full routes · '+wrong+' wrong trials · '+misses+' wrong fits · '+limits+' invalid requests · '+(integrated?'integrated':'unit'))
