import {layout,sweeping,strokes} from './strokes.js?v=13'
const clamp=x=>Math.max(0,Math.min(1,x))
export const lap=(o,p)=>sweeping(o)?Math.min(strokes-1,Math.floor((p+1e-7)*strokes)):0
export function makeGuide(element){
 element.insertAdjacentHTML('beforeend','<svg id="guide" aria-hidden="true" hidden><path id="rail"/><path id="routeInk"/><path id="tip"/><g id="peg"><circle id="knob" r="17"/><path id="arrow" d="M-5 -6L2 0L-5 6 M3 -6L9 0L3 6"/></g></svg>')
 const el=k=>document.getElementById(k),svg=el('guide'),line=el('rail'),ink=el('routeInk'),arrow=el('arrow'),knob=el('knob')
 let current,cache
 const put=(n,x,y,a)=>n.setAttribute('transform','translate('+x+' '+y+') rotate('+a+')')
 const angle=(pts,i)=>{let a=pts[Math.max(0,i-1)],b=pts[Math.min(60,i+1)];return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI}
 function point(track,p){
  const f=clamp(track.task==='sweep'?p*strokes-track.pass:p)
  const [x,y]=track.point(f)
  knob.setAttribute('cx',x);knob.setAttribute('cy',y)
  put(arrow,x,y,angle(track.pts,Math.round(f*60)))
  ink.style.strokeDashoffset=1-f
 }
 function display(id,o,slot,target,p,left,freeze){
  const w=element.clientWidth,h=element.clientHeight,pass=lap(o,p)
  const key=[id,o.key,slot,w,h,pass,left,...target.map(x=>Math.round(x*500))].join('/')
  if(key!==cache&&(!freeze||!current||current.pass!==pass)){
   cache=key;current=layout(id,o,slot,w,h,target,pass,left)
   const {task,pts}=current
   const path='M'+pts.map(pair=>pair.map(v=>v.toFixed(1)).join(',')).join('L')
   line.setAttribute('d',path);ink.setAttribute('d',path);ink.setAttribute('pathLength',1)
   svg.dataset.pass=pass;svg.dataset.count=sweeping(o)?strokes:1;svg.dataset.task=task
   const tip=el('tip')
   tip.setAttribute('d','M-8 -7L0 0L-8 7')
   put(tip,...pts[60],angle(pts,60))
  }
  svg.removeAttribute('hidden')
  svg.classList.toggle('engaged',!!freeze)
  point(current,p)
 }
 function hide(){current=null;cache=null;svg.setAttribute('hidden','')}
 return {display,hide,point,get track(){return current}}
}
