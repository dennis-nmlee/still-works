import {layout,prompt,sweeping,strokes} from './strokes.js?v=18'
export const lap=(o,p)=>sweeping(o)?Math.min(strokes-1,Math.floor((p+1e-7)*strokes)):0
// A frame can land a fraction short of its goal. Deliver the exact
// endpoint so a completed gesture always latches. The brush must also
// visit each reversal, even after the player has lifted their finger.
export function advanceTravel(position,goal,limit,brush){
 const delta=goal-position
 const next=Math.abs(delta)<=limit+1e-9?goal:position+Math.sign(delta)*limit
 return brush?Math.min(next,(Math.floor(position*strokes)+1)/strokes):next
}
export function makeGuide(pad){
 const label=pad.querySelector('.motionName'),status=pad.querySelector('.motionStatus')
 const thumb=pad.querySelector('.thumb')
 const start=matchMedia('(pointer: coarse)').matches?'Use your thumb':'Click and drag'
 let current,cache,preview,settings
 function show(p){
  const {id,o,slot,settling}=settings,pass=lap(o,p),count=sweeping(o)?strokes:1
  const key=[id,o.key,slot,pass,pad.clientWidth,pad.clientHeight].join('/')
  if(cache!==key){
   cache=key
   current=layout(id,o,slot,pad.clientWidth,pad.clientHeight,pass)
   const {task,span,round,vertical,sign}=current
   Object.assign(pad.dataset,{task,pass,count,span})
   pad.classList.toggle('orbit',round)
   pad.classList.toggle('vertical',vertical)
   pad.style.setProperty('--travel',round?Math.round(Math.min(48,pad.clientHeight*.22,pad.clientWidth*.27))+'px':sign*span/2+'px')
   pad.style.setProperty('--spin',sign+'turn')
   label.textContent=prompt(task,count)
   pad.setAttribute('aria-label',o.label+'. '+label.textContent+' in the dotted area.'+(count===3?' Pass '+(pass+1)+' of 3.':''))
   thumb.getAnimations().forEach(a=>a.currentTime=0)
  }
  const progress=Math.max(0,Math.min(1,p*count-pass))
  pad.dataset.progress=progress
  pad.style.setProperty('--pressure',p)
  pad.classList.toggle('settling',!!settling)
  const text=settling?settling:p>=1?'Release':count===3?'Pass '+(pass+1)+' of 3':p>0?Math.round(100*p)+'%':start
  if(status.textContent!==text)status.textContent=text
 }
 function display(id,o,slot,p,settling){
  settings={id,o,slot,settling}
  pad.hidden=false
  show(preview??p)
 }
 function drag(p,x,y){
  preview=p
  pad.classList.toggle('engaged',p!=null)
  if(!current||p==null)return
  pad.style.setProperty('--x',x+'px')
  pad.style.setProperty('--y',y+'px')
  show(p)
 }
 function hide(){
  current=cache=preview=settings=null
  pad.hidden=true
  pad.classList.remove('engaged','settling')
 }
 return {display,hide,drag,get track(){return current}}
}
