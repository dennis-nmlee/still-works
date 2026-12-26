// Playwright helper for page and full-screen iframe tests. Read only the
// visible pad and its public gesture metadata. Never call a game method.
const assert=require('node:assert/strict')
async function gesture(page,positions){
 const guide=page.locator('#card #guide:not([hidden])')
 const {task,pass,count,from,span,x,y,w,h,hit,cue}=await guide.evaluate(el=>{
   const r=el.getBoundingClientRect(),object=document.querySelector('#object').getBoundingClientRect()
   if(Math.min(r.right,object.right)>Math.max(r.left,object.left)&&
      Math.min(r.bottom,object.bottom)>Math.max(r.top,object.top))throw Error('Pad obscures the repair')
   if(r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1)throw Error('Pad outside viewport '+JSON.stringify(r))
   const thumb=el.querySelector('.thumb svg')
   if(!thumb?.getClientRects().length)throw Error('Missing thumb cue')
   const cue=el.querySelector('.motionName').innerText
   if(el.matches('button,[role=button]')||el.querySelector('button,#rail,#knob,#arrow'))throw Error('Unexpected action control on pad')
   const x=r.left+r.width/2,y=r.top+r.height/2,d=el.dataset
   return {x,y,cue,w:r.width,h:r.height,task:d.task,pass:+d.pass,count:+d.count,span:+d.span,from:+d.progress,hit:el.contains(document.elementFromPoint(x,y))}
 })
 assert(hit,'Pad is covered')
 const label={left:'left',right:'right',up:'up',down:'down',cw:'clockwise',ccw:'anticlockwise',shade:'right',write:'right'}
 assert(label[task]&&cue.toLowerCase().endsWith(' '+label[task]),'Direction mismatch for '+task+': '+cue)
 assert([1,3].includes(count)&&Number.isInteger(pass)&&pass>=0&&pass<count&&from>=0&&from<=1,'Invalid pass information')
 const round=task==='cw'||task==='ccw',vertical=task==='up'||task==='down'
 const sign=['left','up','ccw'].includes(task)?-1:1
 const radius=Math.min(48,Math.min(w,h)*.35),length=span*(round?radius:1)
 assert(length>20&&Number.isFinite(length),'Invalid '+task+' travel '+length)
 const n=round?Math.max(5,Math.ceil(span/.6)):3
 if(!positions)positions=Array.from({length:n+1},(_,i)=>i/n)
 const points=positions.map(t=>{
   const u=(t-.5)*span*sign
   if(round)return [x+radius*Math.sin(t*span*sign),y-radius*Math.cos(t*span*sign)]
   return vertical?[x,y+u]:[x+u,y]
 })
 for(const [a,b] of points)assert(Math.abs(a-x)<w/2&&Math.abs(b-y)<h/2,task+' leaves the pad '+[w,h,span])
 return {task,pass,count,from,span,points,length}
}
module.exports={gesture}
