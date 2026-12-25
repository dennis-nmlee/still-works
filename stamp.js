// A position on the plunger selects the spring, dog, die faces and their shadows.
import {sprite} from './frames.js'
const key=(prefix,n)=>prefix+String(n).padStart(2,'0')
function front(n,t=0,latched=false,fixed=false,detail=false){
 const p=Math.round(Math.max(0,Math.min(1,t))*26),plates=[['A00',0,0]]
 if(n===99&&latched&&detail){
   if(!p)return [[fixed?'F00':'E00',0,0]]
   if(fixed)return [[key('H',p),0,0]]
   if(p>=20)return [[key('H',p),0,0],[key('G',p),115,365]]
   return [[key('G',p),0,0]]
 }
 if(p)plates.push([key('A',p),84,20])
 if(n===99){
  if(fixed){
   if(latched&&p<=20)plates.push([key('D',p),117,360])
   else plates.push([key('B',p),128,392])
  }else if(latched&&p<=19)plates.push([key('C',p),117,360])
 }else{
  const q=latched&&p===0?n+1:n
  if(q===99)return front(99,0,false,true)
  plates.push([key((latched&&p>0&&p<=18?'take':'wheel')+q+'-',p),126,373])
 }
 return plates
}
export function stampPose(s){
 const k=s.key,t=s.p,st=s.state,working=s.fixed,macro=!s.reduced&&s.detail!==false
 const num=k==='failure'||s.listening&&s.kind==='press'?99:k==='stamp'?20:k==='retry'?0:st.n
 if(s.kind==='press'&&k)return front(num,t,s.latched,working,macro)
 if(s.done||!k)return front(st.n,0,false,working)
 if(k==='open')return s.moving&&t>.5?[['E00',0,0]]:front(num,0,false,false)
 if(k==='clean')return [['E00',0,0],...(s.moving?[[key('brush',Math.round(t*24)),0,0]]:[])]
 if(k==='probe'||k==='verify')return front(99,1-t,true,k==='verify',true)
 if(k==='fixed'){
  const i=Math.round((s.wrong?.41:1)*t*30)
  if(i===30)return [['E30',0,0]]
  return [['E00',0,0],...(i>0?[[key('E',i),0,110]]:[])]
 }
 if(k==='aligned'||k==='close'){
  const prev=st.settings.aligned===1?1:.5
  const v=k==='close'?0:s.moving?prev+(Number(s.wrong)-prev)*t:prev
  if(k==='close'&&t>.45)return front(100,0,false,true)
  return [['F00',0,0],[key('dial',Math.round(v*14)),0,8]]
 }
 if(k==='preset')return t<.33?front(100):t<.68?front(99,0,false,true):front(98)
 return front(num,0,false,working)
}
export class Stamp{
 constructor(canvas,refresh){
  this.canvas=canvas;this.g=canvas.getContext('2d');this.refresh=refresh;this.pages=new Map()
  this.buffer=document.createElement('canvas');this.buffer.width=480;this.buffer.height=600;this.c=this.buffer.getContext('2d')
  this.last='';this.failed=false
 }
 clear(){this.pages.clear();this.last='';this.failed=false;this.hasFrame=false;this.g.clearRect(0,0,this.canvas.width,this.canvas.height)}
 request(page){
  const loaded=this.pages.get(page);if(loaded)return loaded
  const img=new Image(),entry={img,ok:false}
  this.pages.set(page,entry)
  entry.load=new Promise(resolve=>{
   img.onload=()=>{entry.ok=true;resolve(true);if(!this.queued){this.queued=true;requestAnimationFrame(()=>{this.queued=false;this.refresh()})}}
   img.onerror=()=>{this.failed=true;resolve(false);this.refresh()}
  })
  img.src='sw-'+page+'.webp'
  return entry
 }
 warm(s){
  const tag=[s.key,s.state.n,s.fixed,s.listening,s.detail,s.reduced].join('/')
  if(tag===this.last)return
  this.last=tag
  const used=new Set(['initial00'])
  const plan=parts=>{for(const [name] of parts)if(sprite[name])used.add(sprite[name][0])}
  plan(stampPose(s))
  for(const latch of [false,true])for(let i=0;i<=30;i++)plan(stampPose({...s,p:i/30,moving:true,latched:latch,wrong:false}))
  if(s.key==='aligned')for(let i=0;i<=14;i++)plan([[key('dial',i)]])
  if(s.key==='failure')plan(front(0))
  if(s.key==='again')plan(front(1))
  if(['open','clean','probe','fixed'].includes(s.key))used.add('head00')
  for(const name of this.pages.keys())if(!used.has(name))this.pages.delete(name)
  for(const name of used)this.request(name)
 }
 draw(s,w,h){
  this.warm(s)
  let parts=stampPose(s)
  const valid=parts.every(([id])=>sprite[id]&&this.request(sprite[id][0]).ok)
  if(!valid){
   if(s.moving&&this.hasFrame)return !this.failed
   parts=[['A00',0,0]]
   if(!this.request('initial00').ok)return !this.failed
  }
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  const c=this.c,g=this.g
  for(let [id,x,y] of parts){
    const [name,u,v,a,b]=sprite[id];c.drawImage(this.request(name).img,u,v,a,b,x,y,a,b)
  }
  const scale=Math.min(Math.max(w/480,h/600),Math.min(w/480,h/600)*1.064),wide=parts[0][0]==='A00'
  const zoom=s.peek&&wide&&s.key!=='stamp'&&!s.listening
  const W=480*scale,H=600*scale
  g.drawImage(this.buffer,0,0,480,600,(w-W)/2,(h-H)/2,W,H)
  let x=(w-W)/2,y=(h-H)/2
  if(x>.1){
   for(const left of [true,false])g.drawImage(this.buffer,left?0:461,0,19,600,left?0:x+W-.5,0,x+1,h)
  }else if(y>.1){
   g.drawImage(this.buffer,0,0,480,1,0,0,w,y+1)
   g.drawImage(this.buffer,0,599,480,1,0,y+H-.5,w,y+1)
  }
  if(s.peek&&!wide&&!s.listening){
    const ratio=Math.max(w/324,h/387)
    const mid=s.key==='aligned'||s.key==='close'?175:300
    g.drawImage(this.buffer,w/2-220*ratio,Math.min(0,Math.max(h-600*ratio,h/2-mid*ratio)),480*ratio,600*ratio)
  }
  if(zoom){
    const ratio=Math.max(w/344,h/364)
    g.drawImage(this.buffer,w/2-236*ratio,Math.max(h-600*ratio,h/2-409*ratio),480*ratio,600*ratio)
  }
  this.hasFrame=true
  return true
 }
}
