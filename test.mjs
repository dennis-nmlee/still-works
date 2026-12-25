import assert from 'node:assert/strict'
import {act,result,create,step,operations,clone,hints,pilot,increment} from './engine.js'
import {jobs} from './jobs.js'
import {writeFileSync} from 'node:fs'
const table=['# Workshop test log','','Automated mechanics runs. The tests remove the primary connection after a good run and attempt an early finish. Every wrong option is tried before a local correction. The second route reverses independent tasks. See jobs.js for symptoms, hints, owner notes, tool motions, wording of recoveries and settings.','','|Job|Operations|Wrong fits|Output|Recovery and resume|','|---|---:|---:|---|---|']
let total=0,wrong=0
for(let id=1;id<=20;id++){
 let j=jobs[id],v=pilot(id),miss=0,steps=0
 for(let key of ['fixed','aligned']){
  let broken=clone(v);delete broken.settings[key];assert(!result(broken))
 }
 let s=create(id)
 while(!s.done){
  const o=operations(s).at(-1)
  let saved=clone(s)
  if(o.key!=='finish'){assert(!act(s,'finish'));assert.deepEqual(saved,s)}
  assert(hints(s,o).every(h=>!!h))
  if(o.wrong)for(let c=0;c<o.options.length;c++)if(c!==o.right){
   assert.equal(act(s,o.key,c),'miss')
   assert(s.error);assert(!result(s));assert.deepEqual(s.parts,saved.parts);assert.deepEqual(s.tray,saved.tray)
   s=clone(s);miss++
  }
  assert.equal(act(s,o.key,o.right),true)
  assert(!act(s,o.key,o.right))
  assert(s.tray.length<=1)
  const saved2=clone(s);assert.deepEqual(saved2,s);s=saved2;steps++
 }
 for(const [i] of (j.steps.find(t=>t.key==='style')?.options||[]).entries()){
  let z=create(id)
  while(!z.done){let p=step(z);assert.equal(act(z,p.key,p.key==='style'?i:p.right,'Oak'),true)}
  assert(z.choice);assert(result(z))
 }
 assert.equal(result(s),result(v));assert(s.tray.length===0)
 total+=steps;wrong+=miss
 table.push('|'+id+' '+j.name+'|'+steps+'|'+miss+'|'+s.proof+'|Pass|')
}
assert.equal(increment(99,false).n,0)
assert.equal(increment(99,true).n,100)
assert.equal(increment(98,true,false,0).n,98)
console.log(table.join('\n'),total,wrong)
writeFileSync('TESTS.md',table.join('\n')+'\n')
