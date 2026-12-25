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

// Camera travel was sampled in Cycles with changing parallax, focus and
// lens distance. The corrected return replaces the dog and dies only.
for(const [k,n,frames,cols,w,h] of [['in',47,12,4,480,600],['out',47,24,6,266,348],['side',19,20,5,156,348],['reset',23,24,6,213,166]]){
 for(let i=0;i<n;i++){
  const j=i%frames
  sprite[key(k,i+1)]=['track-'+k+Math.floor(i/frames),j%cols*w,Math.floor(j/cols)*h,w,h]
 }
}
const sat=t=>Math.max(0,Math.min(1,t))
function ease(t){t=sat(t);return t*t*(3-2*t)}
const rollKey=s=>s.key==='failure'||s.listening&&s.kind==='press'?99:s.key==='stamp'?20:s.key==='retry'?0:s.state.n
function camera(i,back){
 if(i===0)return back?front(100,0,false,true):front(1)
 if(i===48)return [[back?'F00':'E00',0,0]]
 const planes=[[key('in',i),0,0]]
 if(back){
  planes.push([key('out',i),44,184])
  if(i<20)planes.push([key('side',i),310,184])
 }
 return planes
}
// A pose may span neighbouring physical samples. Retain the fractional
// position so that holding, reversing and a slow thumb return stay smooth.
function sample(x,at){
 const i=Math.floor(x),u=x-i
 return {a:at(i),b:u>0.001?at(i+1):null,u}
}
function pose(s){
 const k=s.key,t=sat(s.p),st=s.state,n=rollKey(s)
 if(s.kind==='press'&&k)return sample(t*26,i=>front(n,i/26,s.latched,s.fixed,false))
 if(s.done||!k)return {a:front(st.n,0,false,s.fixed)}
 if(k==='open')return sample(t*48,i=>camera(i,false))
 if(k==='close'){
  if(t<.09)return {a:[['F00',0,0],['dial00',0,8,1-ease(t/.09)]]}
  return sample(48*sat((1-t)/.91),i=>camera(i,true))
 }
 if(k==='clean')return sample(24*t,i=>[['E00',0,0],...(s.moving?[[key('brush',i),0,0,ease(t*9)*ease((1-t)*9)]]:[])])
 if(k==='probe'||k==='verify'){
  const checking=k==='verify',push=t<.32
  const travel=push?ease(t/.32):sat((1-t)/.68)
  const result=sample(travel*26,i=>front(99,i/26,true,checking,true))
  if(checking&&push){
   // Start with the newly seated carry pawl on the same zero as the last test.
   const cover=i=>i?[key('G',i),187,154,1,187,154,82,261]:['E30',0,0]
   result.a.push(cover(Math.floor(travel*26)))
   if(result.b)result.b.push(cover(Math.ceil(travel*26)))
   if(travel*26>12)return sample(travel*26,i=>front(99,i/26,true,true,true))
  }
  if(checking&&t>.89)for(const plane of [result.a,result.b])plane?.push(['dial07',0,8,ease((t-.89)/.11)])
  return result
 }
 if(k==='fixed'){
  const from=st.settings.fixed===0?.41:0
  const a=s.wrong?.41:1
  return sample(30*(from+(a-from)*t),i=>i===30?[['E30',0,0]]:[['E00',0,0],...(i?[[key('E',i),0,110]]:[])])
 }
 if(k==='aligned'){
  const prev=st.settings.aligned===1?1:.5
  return sample(14*(s.moving?prev+(Number(s.wrong)-prev)*t:prev),i=>[['F00',0,0],[key('dial',i),0,8]])
 }
 if(k==='preset')return sample(24*t,i=>i===0?front(100):i===24?front(98):[['A00',0,0],[key('reset',i),126,373]])
 return {a:front(n,0,false,s.fixed)}
}
export function stampPose(s){
 const f=pose(s)
 return f.u>=.5?f.b:f.a
}
export class Stamp{
 constructor(canvas,refresh){
  this.canvas=canvas;this.g=canvas.getContext('2d');this.refresh=refresh;this.pages=new Map()
  this.buffers=[0,1].map(()=>{
   const b=document.createElement('canvas')
   b.width=480;b.height=600
   return b.getContext('2d')
  })
  this.last='';this.failed=false
 }
 clear(){
  this.pages.clear();this.last='';this.failed=false;this.hasFrame=false
  this.flight=null;this.focus=null
  this.g.clearRect(0,0,this.canvas.width,this.canvas.height)
 }
 redraw(){
  if(!this.queued){this.queued=true;requestAnimationFrame(()=>{this.queued=false;this.refresh()})}
 }
 request(page){
  const loaded=this.pages.get(page);if(loaded)return loaded
  const img=new Image(),entry={img,ok:false}
  this.pages.set(page,entry)
  img.onload=()=>{entry.ok=true;this.redraw()}
  img.onerror=()=>{if(this.pages.get(page)===entry){this.failed=true;this.redraw()}}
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
  for(const latched of [false,true])for(let i=0;i<=60;i++){
   const f=pose({...s,p:i/60,moving:true,latched,wrong:false})
   plan(f.a);if(f.b)plan(f.b)
  }
  if(s.key==='aligned')for(let i=0;i<=14;i++)plan([[key('dial',i)]])
  if(s.key==='failure')plan(front(0))
  if(s.key==='again')plan(front(1))
  if(['open','clean','probe','fixed'].includes(s.key))used.add('head00')
  // Begin decoding while the previous task is under way. Keep the angle
  // atlases through a partial or interrupted pan until the camera settles.
  if(['again','aligned','close','open'].includes(s.key)||this.flight)for(let i=1;i<=47;i++)plan(camera(i,s.key==='aligned'||s.key==='close'||!!this.flight?.back))
  for(const name of this.pages.keys())if(!used.has(name))this.pages.delete(name)
  for(const name of used)this.request(name)
 }
 // A rapid drag can reach the stop before the camera. Finish a short
 // follow-through or retrace the same path after an interrupted inspection.
 travel(s,dt,fast){
  const k=s.key,travel=k==='open'||k==='close'
  if(fast||s.listening){this.flight=null;return s}
  if(!this.flight&&!travel)return s
  const back=travel?k==='close':this.flight.back
  let p=this.flight?.back===back?this.flight.p:0
  const goal=travel?s.p:back?Number(!!s.state.parts.close):Number(!!s.state.parts.open)
  const d=goal-p,step=Math.min(dt,72)*(s.moving?.00095:.001)
  if(Math.abs(d)<=step+.00001){this.flight=travel?{back,p:goal}:null;return s}
  p+=Math.sign(d)*step
  this.flight={back,p}
  this.redraw()
  return {...s,key:back?'close':'open',kind:'fit',p}
 }
 focusAt(s,now,fast){
  const want=s.peek&&s.key!=='stamp'&&!s.listening?1:0
  const high=want&&['aligned','close'].includes(s.key)?1:0
  let a=this.focus
  if(!a||fast)a=this.focus={from:want,up:high,to:want,high,time:now}
  const u=ease((now-a.time)/990)
  const zoom=a.from+(a.to-a.from)*u,shift=a.up+(a.high-a.up)*u
  if(want!==a.to||high!==a.high)this.focus={from:zoom,up:shift,to:want,high,time:now}
  if(Math.abs(zoom-want)+Math.abs(shift-high)>.0001)this.redraw()
  return [zoom,shift]
 }
 draw(input,w,h){
  const now=performance.now(),dt=Math.min(140,now-(this.time||now)),fast=input.fast||input.reduced
  this.time=now
  this.warm(input)
  const previous=this.flight,s=this.travel(input,dt,fast)
  let {a,b,u}=pose(s)
  const valid=rows=>rows.every(([id])=>sprite[id]&&this.request(sprite[id][0]).ok)
  if(!valid(a)||b&&!valid(b)){
   if(previous)this.flight=previous
   if(this.hasFrame||!this.request('initial00').ok)return !this.failed
   a=[['A00',0,0]];b=null
  }
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  const [c,e]=this.buffers,g=this.g
  const compose=(cx,layers)=>{
   for(let [id,x,y,opacity=1,dx=0,dy=0,W,H] of layers){
    const [name,u,v,a,b]=sprite[id]
    cx.globalAlpha=opacity
    cx.drawImage(this.request(name).img,u+dx,v+dy,W??a,H??b,x,y,W??a,H??b)
   }
   cx.globalAlpha=1
  }
  compose(c,a)
  if(b){
   compose(e,b)
   c.globalAlpha=u;c.drawImage(e.canvas,0,0);c.globalAlpha=1
  }
  const [lens,shift]=this.focusAt(s,now,fast)
  const macro=s.key==='open'?s.p:s.key==='close'?sat((1-s.p)/.91):a[0][0]==='A00'?0:1
  const follow=!fast&&s.detail!==false&&s.kind==='press'&&rollKey(s)===99&&s.moving&&!s.listening
  const zoom=lens+(1-lens)*(follow?.25*ease(s.p):0)
  const base=Math.min(Math.max(w/480,h/600),Math.min(w/480,h/600)*1.064)
  const end=Math.max(w/(344-20*macro),h/(364+23*macro))
  const scale=base+zoom*(end-base),W=480*scale,H=600*scale
  const x=(w-W)/2+zoom*(4+16*macro)*scale
  const mid=409-109*macro-125*shift
  const y=(h-H)/2+zoom*(Math.min(0,Math.max(h-end*600,h/2-mid*end))-(h-600*end)/2)
  const bg=c.canvas
  g.drawImage(bg,x,y,W,H)
  if(x>.01)g.drawImage(bg,0,0,19,600,0,y,x+1,H)
  if(W+x<w)g.drawImage(bg,461,0,19,600,x+W-1,y,w-W-x+1,H)
  if(y>.01)g.drawImage(bg,0,0,480,1,0,0,w,y+1)
  if(H+y<h)g.drawImage(bg,0,599,480,1,0,y+H-1,w,h-H-y+1)
  this.hasFrame=true
  return true
 }
}
