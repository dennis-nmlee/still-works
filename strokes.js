// Each tool follows its own path in the plane of the work surface. Points
// are in CSS pixels. Both renderers project the part into this plane.
const {min,max,hypot,sin,cos,PI}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const sweeping=o=>o?.kind==='cloth'||o?.kind==='brush'
export const strokes=3,cleanTime=7440
const moves=[null,
 {probe:'rock',verify:'rock',open:'lift',close:'lower'},
 {trace:'loop',sample:'round',follow:'loop',sew:'round',cloth:'slide',slit:'cut',finish:'thread'},
 {slow:'arc',trace:'arc',probe:'swing',hood:'lift',verify:'push',focus:'arc'},
 {draw:'pull',dip:'lower',extend:'arc',retract:'back',probe:'press'},
 {verify:'swing',mark:'check',ladder:'hook',feed:'thread'},
 {lift:'lift',wood:'lower',probe:'rock',centre:'lower',feed:'slide'},
 {testfeed:'rock',space:'short',thread:'thread',trim:'cut',finish:'cut'},
 {spool:'round',straight:'slide',clutch:'pull',grip:'push',stack:'paper',finish:'flip'},
 {reset:'back',clear:'back',probe:'lift'},
 {point:'arc',mark:'write',probe:'rock',seat:'slide',finish:'shade'},
 {bail:'swing',snap:'arc',unwind:'hook',shaft:'pull'},
 {coast:'round',stand:'lower',open:'slide',close:'pull',free:'round',second:'slide'},
 {hear:'pull',test:'pull',bare:'pull',finish:'pull',track:'arc',probe:'check'},
 {edge:'slide',probe:'rock',reference:'check'},
 {tilt:'swing',probe:'check',feed:'lower',tag:'paper',finish:'thread'},
 {return:'lift',reverse:'back',probe:'rock',verify:'arc',draw:'back',again:'arc'},
 {small:'lower',token:'lower',probe:'arc',drop:'round',load:'lower'},
 {coin:'lower',probe:'arc',verify:'swing',load:'lower'},
 {run:'slide',lock:'pull',probe:'slide',verify:'round',swatch:'paper',finish:'slide'},
 {listen:'arc',probe:'push',proof2:'pull',ring1:'lower',ring2:'lower',finish:'check',pull:'pull',stamp:'press',tuck:'paper'}]
export function shape(id,o){
 if(sweeping(o))return 'sweep'
 if(o.options&&o.wrong)return o.kind==='dial'?'index':o.kind==='thread'?'route':'seat'
 return moves[id]?.[o.key]||({press:'press',look:'check',thread:'thread',lift:'lift',fit:'lower',snap:'push',test:'arc',turn:'round',wind:'round',dial:'arc'})[o.kind]||o.kind
}
const instructions={lift:'Lift the ring along the arrow',lower:'Lower the ring into place',press:'Press from the ring down to the stop',short:'Pull down to the first stop',round:'Turn the ring clockwise',arc:'Turn the ring along the arc',back:'Turn the ring anticlockwise',slide:'Slide the ring to the right',pull:'Draw the ring to the left',check:'Trace the mark with the ring',swing:'Swing the ring along the arc',hook:'Hook under and lift along the curve',rock:'Rock the ring through the arc',loop:'Follow the rim with the ring',thread:'Feed the ring through the bend',paper:'Slide the ring diagonally',cut:'Draw the ring along the cut',write:'Draw from the ring across the page',flip:'Lift the corner and turn it over',push:'Push the ring down',index:'Turn to the selected stop',seat:'Slide to the selected seat',route:'Guide the ring along the chosen path',shade:'Shade the leaf along the curve'}
export function prompt(kind,pass=0){
 if(kind==='sweep')return ['Sweep right slowly','Sweep back to the left','Finish with a soft sweep right'][pass]+' · '+(pass+1)+' of 3'
 return instructions[kind]||'Trace the path from the ring'
}
export function layout(id,o,slot,w,h,target,pass=0,left=false,bottom=64){
 const task=shape(id,o),u=min(w,h*1.17,535),x=clamp(target[0],.15,.85)*w,y=clamp(target[1],.13,.81)*h
 const s=clamp(u*.35,86,175),d=slot===0?-1:slot===2?1:o.options?.length===3?0:1
 let raw
 const arcs={round:[-PI*.5,1.82],arc:[-PI,.94],back:[.08,-1.24],rock:[PI*1.18,.66],swing:[.47,-.84],index:[-PI*.5,d*.68],loop:[-PI*.5,1.9]}
 if(arcs[task]&&!(task==='index'&&!d)){
   const [a,b]=arcs[task]
   const R=min(u*.20,h*.27,99)
   raw=t=>[R*cos(a+b*PI*t),R*sin(a+b*PI*t)*(task==='loop'?.55:1)]
 }else{
   const f=t=>Math.sin(t*PI)
   const func={
    press:t=>[0,t*.92],short:t=>[0,t*.62],push:t=>[0,t*.69],lift:t=>[-.14*f(t),-t*.84],
    lower:t=>[.08*f(t),.81*t],paper:t=>[-.75*t,.55*t],flip:t=>[-.99*t,-.53*f(t)],
    slide:t=>[.95*t,0],pull:t=>[-.93*t,0],check:t=>[.86*t,-.26*f(t)],
    sweep:t=>id===16?[.035*f(t),(pass===1?t:1-t)*.94]:[(pass===1?1-t:t)*1.14,-.053*f(t)],
    write:t=>[1.38*t,0],shade:t=>[1.12*t,.11*sin(t*4*PI)],
    hook:t=>[.33*cos(PI*t),-.84*t+.39*f(t)],thread:t=>[t,.21*sin(t*2*PI)],
    route:t=>[d*.83*t,.46*t+.155*sin(t*2*PI)],seat:t=>[d*.62*t,.58*t-.1*f(t)],
    cut:t=>[t,-t*.22],index:t=>[0,t*.77]}
   raw=t=>(func[task]||func.slide)(t).map(v=>v*s)
 }
 const samples=Array.from({length:61},(_,i)=>raw(i/60))
 const [X,Y]=[0,1].map(i=>samples.map(p=>p[i]))
 const cx=(min(...X)+max(...X))/2,cy=(min(...Y)+max(...Y))/2
 const rx=(max(...X)-min(...X))/2,ry=(max(...Y)-min(...Y))/2
 // Keep a thumb-width of space past the stop, above the live hint and
 // clear of the side tools. Shrink tall paths only on very short screens.
 const H=h-min(bottom,max(34,h*.44)),anchor=['lift','press','short','push','lower','hook','seat','route'].includes(task)
 const scale=min(1,max(32,H-32)/max(1,ry*2),max(40,w-120)/max(1,rx*2))
 const dy=ry*scale,dx=rx*scale
 const b=clamp(y+(anchor?(task==='lift'||task==='hook'?-dy:dy):0),dy+32,H-dy)
 const side=b-dy<184?80:40
 const a=clamp(x,dx+(left?side:40),w-dx-(left?40:side))
 const pts=samples.map(([xx,yy])=>[a+(xx-cx)*scale,b+(yy-cy)*scale])
 function point(t){
   const n=clamp(t)*60,i=min(59,Math.floor(n)),f=n-i
   return pts[i].map((v,k)=>v+(pts[i+1][k]-v)*f)
 }
 return {task,pts,pass,point}
}
// Project onto nearby segments, including between samples. Subdivide long
// events so a straight shortcut cannot jump to the far side of a crank.
export function follow(track,from,xx,yy,x,y,allowance=34){
 const {pts,task}=track,steps=min(80,max(1,Math.ceil(hypot(x-xx,y-yy)/7)))
 let n=from*60
 for(let j=1;j<=steps;j++){
  const u=xx+(x-xx)*j/steps,v=yy+(y-yy)*j/steps
  let dist=Infinity,best=n
  for(let i=max(0,Math.floor(n)-8);i<=min(59,Math.floor(n)+8);i++){
    const [a,b]=pts[i],dx=pts[i+1][0]-a,dy=pts[i+1][1]-b
    const t=clamp(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy||1))
    const e=hypot(a+t*dx-u,b+t*dy-v)
    if(e<dist){best=i+t;dist=e}
  }
  if(dist>(task==='write'?76:allowance)){
    // A sparse last event can land beyond a valid stop. Keep that stroke
    // only if earlier input established the path and this ran past its tip.
    const [a,b]=pts[60],[c,d]=pts[59]
    const over=from>.2&&n>59&&hypot(x-a,y-b)<=54&&(x-a)*(a-c)+(y-b)*(b-d)>0
    return over?{p:1,lost:false}:{p:n/60,lost:true}
  }
  n=best
 }
 return {p:n/60,lost:false}
}
// Help with the final thumb-width. Keep the whole bend of a crank, and
// leave the last few samples available for the player's handwriting.
export function atStop(track,p){
 const long=track.task==='round'||track.task==='loop'||track.task==='back'
 if(p<(track.task==='write'?.94:long?.87:.81))return false
 const [x,y]=track.point(p),[a,b]=track.pts[60]
 return hypot(x-a,y-b)<=(long?46:36)
}
