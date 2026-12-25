// Challenge the mechanical evidence separately from the sequence of actions.
import assert from 'node:assert/strict'
import {create, act, step, result, clone, pilot, hints} from './engine.js'
import {advance} from './output.js'
const damage=[
 null, {n:102}, {seam:21}, {gap:18}, {ink:0}, {loop:'crossed'},
 {clearance:4}, {pitch:0}, {legs:[5,2]}, {addend:998}, {facets:1},
 {wrap:[]}, {pawls:1}, {beats:[1,1,0,1,1,1]}, {minute:60},
 {hole:false}, {height:6}, {cup:['wrong colour']}, {remaining:60},
 {stroke:0}, {margin:0}
]
let early=0, faults=0, wrong=0
for(let id=1;id<=20;id++){
 const s=create(id)
 while(!s.done){
  const op=step(s)
  assert.ok(!result(s),'Premature result '+id+' before '+op.key)
  early++
  if(op.options){
   const before=clone(s)
   for(const c of [-1,undefined,'length',1.25,99]){
    assert.equal(act(s,op.key,c),false)
    assert.deepEqual(s,before)
   }
  }
  if(op.wrong)for(const [i] of op.options.entries()){
   if(i===op.right)continue
   const stable=clone(s)
   assert.equal(act(s,op.key,i),'miss')
   assert.ok(!result(s))
   assert.deepEqual(s.parts,stable.parts)
   assert.deepEqual(s.tray,stable.tray)
   assert.ok(hints(s).every(Boolean))
   if(id===9&&op.key==='aligned')assert.equal(s.value,'1009')
   if(id===14&&op.key==='aligned')assert.equal(s.value,'1:59')
   if(id===8&&op.key==='aligned')assert.deepEqual(s.legs,[5,2])
   if(id===6&&op.key==='aligned')assert.equal(s.clearance,i===0?4:0)
   wrong++
  }
  assert.equal(act(s,op.key,op.key==='style'&&id===7?2:op.right,'   '),true)
 }
 assert.equal(result(s),s.proof)
 if(id===7)assert.equal(s.tape,'BENCH')
 for(const part of ['clean','fixed','aligned','close']){
  const broken=clone(s)
  delete broken.parts[part]
  assert.ok(!result(broken),id+' missing '+part)
  faults++
 }
 const broken=Object.assign(clone(s),damage[id])
 assert.ok(!result(broken),id+' stale proof')
 faults++
}
const meter=pilot(18)
delete meter.parts.load
advance(meter,'start',true,true)
assert.equal(meter.remaining,0,'The first coin can only buy one turn')
const clock=pilot(20)
clock.strip=[]
clock.slot=0
advance(clock,'ring2',true,true)
assert.equal(clock.ring,false,'A later ring cannot occupy a skipped chamber')
console.log({early,faults,wrong,spentCoin:true,outOfOrderRing:true})
