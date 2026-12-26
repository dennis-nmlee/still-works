// Compare the timing table with the actual repair rig. Run with Node from
// this directory. The real-time browser checks also cover fast reversals.
import assert from 'node:assert/strict'
import {create,act,view} from './engine.js'
import {jobs} from './jobs.js'
import {turns} from './hands.js'
import {contact} from './tools17.js'
import {cleanTime,sweeping} from './strokes.js'
import {sweepPoint,toolMotion,toolTime} from './tool-motion.js'

// Tools baked into the stamp plates or constructed inside the model itself.
const plates={fixed:'pick',aligned:'fork',preset:'stylus'}
const builtIn={2:{slit:'blade'},5:{ladder:'hook',aligned:'hook'},10:{finish:'pencil'},
 16:{push:'driver',return:'driver',verify:'driver',seat:'driver',drive:'driver',back:'driver',finish:'driver'}}

// The old baseline for actions with moving tools, in milliseconds.
function v18(id,{kind,key}){
 if(key==='clean')return [2280,7440]
 const manual=key==='fixed'?930:key==='aligned'?790:kind==='press'?380:key==='open'||key==='close'?720:
  kind==='turn'||kind==='wind'?960:kind==='write'?810:530
 const assisted=id===1?kind==='fit'?1590:1860:key==='open'||key==='close'?2980:
  id===10&&key==='finish'?5500:turns(kind)?2800:
  ({press:2180,look:2100,thread:2800,fit:2380})[kind]||2360
 return [manual,assisted]
}
const counts={sweeps:0,rig:0,stamp:0,builtIn:0,braces:0}
for(const job of jobs.slice(1)){
 const id=job.id,state=create(id)
 for(const o of job.steps){
  const key=o.key,label=id+' '+key
  const tool=toolMotion(id,key)
  const q={...view(state,o,.45),state,key,choice:o.right}
  const rig=contact(q)
  const expected=sweeping(o)?o.kind:rig?.tool||(id===1?plates[key]:builtIn[id]?.[key])
  assert.equal(tool?.tool,expected,label)
  if(tool){
   const category=sweeping(o)?'sweeps':id===1?'stamp':rig?'rig':'builtIn'
   counts[category]++
   if(tool.brace)counts.braces++
   const [manual,assisted]=v18(id,o)
   assert(tool.manual>=manual*1.4,label+' manual time')
   assert(sweeping(o)?tool.assisted===cleanTime:tool.assisted>=assisted*1.2,label+' assisted time')
   for(const assisted of [false,true]){
    const ms=toolTime(tool,assisted,'slow')
    assert.equal(ms,assisted?tool.assisted:tool.manual)
    assert(toolTime(tool,assisted,'extra')>ms)
    const moderate=toolTime(tool,assisted,'brisk')
    assert(sweeping(o)?moderate===ms:moderate<ms)
   }
   if(key==='clean'&&id!==1){
    const low=sweepPoint(id,0,[0,0,0,1]),high=sweepPoint(id,1/3,[0,0,0,1])
    const axis=id===16?1:0
    assert(high[axis]-low[axis]>.25,label+' sweep')
    assert(Math.abs(sweepPoint(id,2/3,[0,0,0,1])[axis]-low[axis])<1e-6,label+' reversal')
   }
  }
  assert.equal(act(state,key,o.right),true,label+' progression')
 }
}
assert.deepEqual(counts,{sweeps:20,rig:53,stamp:3,builtIn:11,braces:12})
console.log('PASS 87 tool sequences',counts)
