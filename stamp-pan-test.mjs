// Exercise the real atlas selection, cache and camera with a controllable
// frame clock and intentionally late WebP decodes. No browser timing claims.
import assert from 'node:assert/strict'
import {Stamp} from './stamp.js'
import {create,dial,view} from './engine.js'
let t=1000,frames=0,draws=0,next,hold='',angle
globalThis.performance={now:()=>t}
globalThis.requestAnimationFrame=f=>{assert(!next);next=f}
globalThis.Image=class{
 set src(url){this.url=url}
}
function canvas(){
 return {getContext(){return {drawImage(im){if(im.url){assert(im.decoded);draws++}},clearRect(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}},canvas:this}}}
}
globalThis.document={createElement:canvas}
const state=create(1)
state.n=1
let frame
const stamp=new Stamp(canvas(),()=>{
 const before=stamp.angle
 stamp.draw(frame,390,490)
 if(before!=null&&!frame.reduced)assert(Math.abs(stamp.angle-before)<=.0441,'camera skipped positions')
 frames++
})
function paint(key,p=0,opt={}){
 const op=dial(state,key)
 frame={...view(state,op,p),state,p,key,...opt}
 t+=17
 stamp.refresh()
}
function flush(){
 let n=0
 do{
  for(const [id,page] of stamp.pages)if(!page.ok&&id!==hold){page.img.decoded=true;page.img.onload()}
  const f=next;next=null
  t+=n%4===0?178:17
  f?.()
  assert(++n<150,'idle camera continually rescheduled')
 }while(next)
}
hold='track-in2'
paint('open');flush()
assert.equal(stamp.angle,0)
paint('open',1);flush()
angle=stamp.angle
assert(angle>.42&&angle<=.5&&stamp.waiting.has(hold))
assert(!next)
hold='';flush()
assert.equal(stamp.angle,1)
paint('clean');flush()
paint('open');flush()
assert.equal(stamp.angle,0)
paint('open',.21);flush()
assert.equal(stamp.angle,.21)
const held=draws
for(let i=0;i<30;i++)paint('open',.21)
assert.equal(draws,held)
paint('open',.85)
paint('open',.1);flush()
assert.equal(stamp.angle,.1)
paint('clean');flush()
assert.equal(stamp.angle,1)
paint('close',1);flush()
assert.equal(stamp.angle,0)
paint('close',0);flush()
assert.equal(stamp.angle,1)
for(const key of ['finish','clean','finish']){
 state.n=99
 paint(key,0,{listening:true});flush()
 assert.equal(stamp.angle,Number(key==='clean'))
}
paint('open',1,{reduced:true});flush()
assert.equal(stamp.angle,1)
stamp.clear()
assert.equal(stamp.pages.size+stamp.waiting.size,0)
console.log({frames,draws,interruptedAt:angle,heldFrames:30})
