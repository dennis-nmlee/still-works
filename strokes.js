// One input vocabulary for both renderers. Travel is in CSS pixels or radians.
const {min,max,hypot,PI}=Math
const clamp=x=>max(0,min(1,x))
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
export function direction(id,o,slot,pass=0){
 const k=shape(id,o)
 if(k==='sweep')return id===16?(pass===1?'down':'up'):(pass===1?'left':'right')
 if(['index','seat','route'].includes(k)){
   if(slot===1&&o.options.length===3)return 'down'
   return k==='index'?(slot===0?'ccw':'cw'):(slot===0?'left':'right')
 }
 if(['arc','rock','round','loop'].includes(k))return 'cw'
 if(['swing','back'].includes(k))return 'ccw'
 if(['lower','short','press','push'].includes(k))return 'down'
 if(['lift','hook'].includes(k))return 'up'
 if(['flip','pull','paper'].includes(k))return 'left'
 return k==='write'||k==='shade'?k:'right'
}
export function prompt(task,count){
 if(count===3)return 'Rub '+task
 return {up:'Slide up',down:'Slide down',left:'Slide left',right:'Slide right',
  cw:'Circle clockwise',ccw:'Circle anticlockwise',write:'Draw to the right',shade:'Shade to the right'}[task]
}
export function layout(id,o,slot,w,h,pass){
 const task=direction(id,o,slot,pass),k=shape(id,o)
 const round=task==='cw'||task==='ccw',vertical=task==='up'||task==='down'
 const sign=['left','up','ccw'].includes(task)?-1:1
 const span=round?PI*({round:1.45,loop:1.45,back:1,arc:.85,swing:.8,rock:.64,index:.68}[k]):
   vertical?min(60,h*.48):min(140,w*(task==='write'?.44:.32))
 return {task,pass,round,vertical,sign,span,cx:w/2,cy:h/2}
}
// A fresh grip can start anywhere. Project a single displacement instead of
// accumulating tiny positive deltas. Jitter or repeated taps do no work.
export function grip(track,x,y,base=0){
 return {track,x,y,base,lastX:x,lastY:y,angle:0,length:0,area:0,bends:0,prevX:0,prevY:0}
}
function arc(g,x,y){
 const ax=x-g.lastX,ay=y-g.lastY,step=hypot(ax,ay)
 if(step<3)return null
 // Require two changes of heading so a single corner is not a turn.
 if(g.track.sign*(g.prevX*ay-g.prevY*ax)>.05)g.bends++
 g.prevX=ax;g.prevY=ay
 // Twice the signed area enclosed by the arc and its closing chord.
 // Starting at the first touch makes this independent of the pad centre.
 const dx=x-g.x,dy=y-g.y
 g.area+=g.track.sign*((g.lastX-g.x)*dy-(g.lastY-g.y)*dx)
 g.length+=step;g.lastX=x;g.lastY=y
 // Reject opposite turns, jitter and nearly straight strokes before
 // advancing. The length term also rejects repeated backtracking.
 if(g.bends<2||g.area<max(150,g.length*g.length*.12))return null
 // A circular segment of angle a has area r²(a-sin a)/2 and chord²
 // 2r²(1-cos a). Their ratio cancels the radius and grows with a.
 const chord2=dx*dx+dy*dy
 let lo=0,hi=2*PI
 for(let i=0;i<12;i++){
   const a=(lo+hi)*.5
   if((a-Math.sin(a))*chord2<2*g.area*(1-Math.cos(a)))lo=a
   else hi=a
 }
 // Allow sparse samples while requiring enough actual finger travel.
 g.angle=max(g.angle,min(g.length/13,lo*1.12))
 return g.angle
}
export function follow(g,x,y){
 const {track:t,base}=g
 const {task,sign,vertical,span}=t
 let distance
 if(t.round){
   distance=arc(g,x,y)
   if(distance==null)return null
 }else{
   const dx=x-g.x,dy=y-g.y
   distance=sign*(vertical?dy:dx)
   const cross=Math.abs(vertical?dx:dy)
   if(task!=='write'&&task!=='shade'&&cross>Math.abs(distance)*1.22+14)return null
   // Ignore overshoot as a brush switches direction. The return stroke
   // begins where the thumb actually reverses.
   if(distance<0&&base===0){
     g.x=x;g.y=y
     return 0
   }
 }
 const p=clamp(base+distance/span)
 return p>=(task==='write'?.968:.93)?1:p
}
