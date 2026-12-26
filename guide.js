import {layout,sweeping,strokes} from './strokes.js?v=16'
const clamp=x=>Math.max(0,Math.min(1,x))
export const lap=(o,p)=>sweeping(o)?Math.min(strokes-1,Math.floor((p+1e-7)*strokes)):0
export function makeGuide(element){
 element.insertAdjacentHTML('beforeend','<svg id="guide" aria-hidden="true" hidden><path id="rail"/><path id="routeInk"/><path id="tip"/><g id="peg"><circle id="knob" r="17"/><path id="arrow" d="M-5 -6L2 0L-5 6 M3 -6L9 0L3 6"/></g></svg>')
 const el=k=>document.getElementById(k),svg=el('guide'),line=el('rail'),ink=el('routeInk'),arrow=el('arrow'),knob=el('knob')
 let current,cache,grip,fixed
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
  // During a drag, the rail stays where it was grabbed even as the
  // mechanism and camera move. A return sweep uses the same endpoints.
  if(!freeze||!fixed){
   const tell=el('tell')
   fixed={id,o,slot,target,left,w:element.clientWidth,h:element.clientHeight,
    bottom:(tell.classList.contains('above')?64:12)+tell.offsetHeight+20}
  }
  if(grip!=null)p=grip
  const {w,h,bottom}=fixed,pass=lap(o,p)
  target=fixed.target
  const key=[id,o.key,slot,w,h,pass,left,bottom,...target.map(x=>Math.round(x*500))].join('/')
  if(key!==cache&&(!freeze||!current||current.pass!==pass)){
   cache=key;current=layout(id,o,slot,w,h,target,pass,left,bottom)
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
 // A validated finger can move faster than the part under load.
 function drag(p){
  grip=p
  if(!current||p==null)return
  const {id,o,slot,target,left}=fixed
  if(current.pass!==lap(o,p))display(id,o,slot,target,p,left,true)
  else point(current,p)
 }
 function hide(){current=cache=grip=fixed=null;svg.setAttribute('hidden','')}
 return {display,hide,drag,get track(){return current}}
}
