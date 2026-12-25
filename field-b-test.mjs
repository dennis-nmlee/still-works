// Test the locations of real vertices and drive timing, in addition to game state.
import assert from 'node:assert/strict'
import {Assembly} from './lathe.js'
import {create,step,act,view,result} from './engine.js'
import {modelsC} from './modelsC.js'
import {fieldB} from './field-b.js'

for(let id=11;id<=20;id++){
 const ref=fieldB[id]
 assert(/^https:/.test(ref.url))
 assert(ref.detail.split(/\s+/).length<42)
 assert(ref.adaptation.length>20)
}
function before(id,key){
 const state=create(id)
 while(step(state)&&step(state).key!==key){
  const o=step(state)
  assert.equal(act(state,o.key,o.right),true)
 }
 assert.equal(step(state).key,key)
 return state
}
const close=(a,b)=>Math.abs(a-b)<.00001
function geometry(id,key,p){
 const R=new Assembly({cell:()=>[0,0,0,0]})
 const state=before(id,key)
 R.reset()
 modelsC(R,{...view(state,step(state),p),key,state,moving:true})
 const batch=name=>{
   const b=R.batches.get(name)
   return Array.from({length:b.n},(_,i)=>b.data.slice(i*32,i*32+32))
 }
 if(id===19){
   const rotor=batch('pin').find(v=>close(v[16],.035)&&close(v[17],.007))
   const shaft=batch('pin').find(v=>close(v[16],.039)&&close(v[17],.3415))
   assert(rotor&&shaft)
   assert.equal(batch('box').filter(v=>close(v[16],.074)&&close(v[18],.265)).length,3)
   return {rotor:Math.atan2(rotor[12]-.32,rotor[14]),pin:shaft[6]}
 }
 if(id===18){
   const pointer=batch('box').find(v=>close(v[16],.024)&&close(v[17],.3965))
   return pointer[12]
 }
 if(id===17){
   const crank=batch('box').find(v=>close(v[16],.4595)&&close(v[17],.0795))
   return {crank:crank[0],gear:batch('gear20')[0][0]}
 }
}
const start=geometry(19,'run',.413),slip=geometry(19,'run',.48)
assert(close(start.rotor,slip.rotor))
assert(!close(start.pin,slip.pin))
const a=geometry(19,'verify',0),b=geometry(19,'verify',.125),c=geometry(19,'verify',.5)
assert(close(a.rotor,c.rotor)&&close(b.rotor-a.rotor,Math.PI/2))
assert(close(geometry(18,'wind',0),geometry(18,'wind',.79)))
assert(geometry(18,'wind',1)>0)
const token=geometry(17,'small',.8)
assert(close(token.crank,-1)&&close(token.gear,1))
const reserve={hear:3,test:2,bare:1,rewind:0,finish:1}
for(const [key,n] of Object.entries(reserve))assert.equal(before(13,key).tension,n)
const empty=before(13,'finish')
empty.tension=0
assert.equal(act(empty,'finish'),false)
assert(!result(empty))
const old=before(13,'test')
delete old.reserveVersion
old.tension=0
assert(act(old,'test'))
assert.equal(old.tension,1)
console.log('PASS • 10 field references, rotor and slip, meter return, token clutch, music box reserve and v9 migration')
