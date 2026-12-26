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
for(const [k,n,frames,cols,w,h] of [['in',47,12,4,480,600],['out',47,24,6,266,348],['side',19,20,5,156,348]]){
 for(let i=0;i<n;i++){
  const j=i%frames
  sprite[key(k,i+1)]=['track-'+k+Math.floor(i/frames),j%cols*w,Math.floor(j/cols)*h,w,h]
 }
}
// Slim tools in contact with the original machine. Index zero is reserved
// for a tool-free endpoint except on the fork, which follows dial00–14.
for(const [id,file,start,n,per,cols,w,h] of [
 ['seat','seat',1,30,15,5,234,460],['dust','dust',1,48,16,4,480,262],
 ['fork','dial',0,27,27,5,426,215],['set','set',1,23,24,6,320,156]
]){
 for(let i=0;i<n;i++){
  const j=i%per
  sprite[key(id,i+start)]=['fine-'+file+Math.floor(i/per),j%cols*w,Math.floor(j/cols)*h,w,h]
 }
}
for(let i=0;i<30;i++)sprite[key('heel',i+1)]=['fine-seat'+Math.floor(i/15),i%15*70,1380,70,30]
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
 if(k==='clean'){
  if(!t||t===1)return {a:[['E00',0,0]]}
  // The wrist rolls over at each return. The ferrule follows three arcs
  // while the fibres bend in opposite directions across the dies.
  const alpha=ease(t*20)*ease((1-t)*20)
  return sample(Math.max(1,48*t),i=>[['E00',0,0],[key('dust',i),0,118,alpha]])
 }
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
  // Stabilise the pivot, guide the shoulder, let the dog drop, withdraw.
  // A missed notch leaves the brass where it stopped, without a floating
  // tool at rest. On a retry, re-engage from that exact position.
  const missed=st.settings.fixed===0
  const from=missed?.41:0,to=s.wrong?.41:1
  const u=missed?Math.max(0,(t-.12)/.88):t
  const v=s.wrong?Math.min(1,u/.86):u
  const alpha=(missed?ease(t/.12):1)*(s.wrong?ease((1-u)/.14):1)
  return sample(30*(from+(to-from)*v),i=>{
   if(i===30)return [['E30',0,0]]
   const layers=[['E00',0,0]]
   if(alpha<1)layers.push(['seat30',0,110],['heel30',0,570])
   if(i&&alpha)layers.push([key('seat',i),0,110,alpha],[key('heel',i),0,570,alpha])
   return layers
  })
 }
 if(k==='aligned'){
  // Lower the fork over the selector, slide to the chosen stop, lift.
  const start=st.settings.aligned===1?14:7,end=s.wrong?14:0
  const still=i=>[['F00',0,0],[key('dial',i),0,8]]
  if(!s.moving||!t)return {a:still(start)}
  if(t===1)return {a:still(end)}
  const fork=i=>[['F00',0,0],[key('fork',i),0,0]]
  if(t<.2||t>.8){
   const pos=t<.2?start:end,lift=t<.2?1-t/.2:(t-.8)/.2
   return sample(5*sat(lift),i=>i===5?still(pos):fork(i?14+4*(pos/7)+i:pos))
  }
  return sample(start+(end-start)*ease((t-.2)/.6),fork)
 }
 if(k==='preset')return sample(24*t,i=>i===0?front(100):i===24?front(98):[['A00',0,0],[key('set',i),160,372]])
 return {a:front(n,0,false,s.fixed)}
}
export function stampPose(s){
 const f=pose(s)
 return f.u>=.5?f.b:f.a
}
export class Stamp{
 constructor(canvas,refresh){
  this.canvas=canvas;this.g=canvas.getContext('2d');this.refresh=refresh;this.pages=new Map()
  this.waiting=new Set()
  this.buffers=[0,1].map(()=>{
   const b=document.createElement('canvas')
   b.width=480;b.height=600
   return {g:b.getContext('2d',{alpha:false}),id:''}
  })
  this.last=''
 }
 clear(){
  this.pages.clear();this.last='';this.hasFrame=false;this.angle=null
  this.flight=null;this.focus=null;this.time=0;this.waiting.clear()
  for(const slot of this.buffers)slot.id=''
  this.g.clearRect(0,0,this.canvas.width,this.canvas.height)
 }
 redraw(){
  if(!this.queued){this.queued=true;requestAnimationFrame(()=>{this.queued=false;this.refresh()})}
 }
 request(page){
  const loaded=this.pages.get(page);if(loaded)return loaded
  const img=new Image(),entry={img,ok:false}
  this.pages.set(page,entry)
  // onload can fire while a large atlas still needs decoding. Do that work
  // before the first drag and wake the renderer only for visible plates.
  const ready=()=>{
   if(this.pages.get(page)!==entry)return
   entry.ok=true
   if(this.waiting.delete(page))this.redraw()
  }
  img.decoding='async'
  img.onerror=()=>{if(this.pages.get(page)===entry){entry.failed=true;if(this.waiting.has(page))this.redraw()}}
  img.onload=()=>img.decode?img.decode().then(ready,()=>img.naturalWidth?ready():img.onerror()):ready()
  img.src='sw-'+page+'.webp'
  return entry
 }
 warm(s){
  const tag=[s.key,s.state.n,s.fixed,s.listening,s.detail,s.reduced,this.flight?.back].join('/')
  if(tag===this.last)return
  this.last=tag
  const used=new Set(['initial00'])
  const plan=parts=>{for(const [name] of parts)if(sprite[name])used.add(sprite[name][0])}
  plan(stampPose(s))
  for(const latched of s.kind==='press'?[false,true]:[false])for(let i=0;i<=60;i++){
   const f=pose({...s,p:i/60,moving:true,latched,wrong:false})
   plan(f.a);if(f.b)plan(f.b)
  }
  if(s.key==='fixed')plan([['seat30']])
  if(s.key==='aligned')for(let i=0;i<=14;i++)plan([[key('dial',i)]])
  if(s.key==='failure'){plan(front(0));plan(front(0,1))}
  if(s.key==='again')plan(front(1))
  if(['open','clean','probe','fixed'].includes(s.key))used.add('head00')
  // Begin decoding while the previous task is under way. Keep the angle
  // atlases through a partial or interrupted pan until the camera settles.
  if(['again','aligned','close','open'].includes(s.key)||this.flight)for(let i=0;i<=48;i++)plan(camera(i,s.key==='aligned'||s.key==='close'||!!this.flight?.back))
  // The brush is a set of small layered renders. Decode these while the
  // lens approaches the digit wheels so a first stroke also moves freely.
  if(s.key==='open')for(let i=1;i<=48;i++)plan([[key('dust',i)]])
  for(const name of this.pages.keys())if(!used.has(name))this.pages.delete(name)
  for(const name of used)this.request(name)
 }
 // Keep two neighbouring, opaque poses alive between ticks. A slow stroke
 // or a stationary hold now changes only their blend, even when reversed.
 compose(layers,avoid){
  const id=layers.join('|'),pair=this.buffers
  const hit=pair.find(slot=>slot.id===id)
  if(hit)return hit
  const slot=pair.find(slot=>slot!==avoid),cx=slot.g
  for(const [part,x,y,opacity=1,dx=0,dy=0,W,H] of layers){
   const [name,u,v,w,h]=sprite[part]
   cx.globalAlpha=opacity
   cx.drawImage(this.pages.get(name).img,u+dx,v+dy,W??w,H??h,x,y,W??w,H??h)
  }
  cx.globalAlpha=1
  slot.id=id
  return slot
 }
 // A rapid drag can reach the stop before the camera. Continue from the
 // last visible sample on release, undo, or a switch of listening tools.
 travel(s,dt,fast){
  const k=s.key,travel=k==='open'||k==='close'
  if(fast||this.angle==null){this.flight=null;return s}
  const macro=['clean','probe','fixed','verify','aligned'].includes(k)
  const back=travel?k==='close':this.flight?.back??(!s.listening&&!!s.state.parts.close)
  const goal=travel?s.p:Number(macro!==back)
  let p=this.flight?.back===back?this.flight.p:back?(this.angle===1?0:1-this.angle*.91):this.angle
  const d=goal-p,step=Math.min(dt,40)*(s.moving?.00095:.001)
  if(Math.abs(d)<=step+.00001){this.flight=travel?{back,p:goal}:null;return s}
  p+=Math.sign(d)*step
  this.flight={back,p}
  return {...s,key:back?'close':'open',kind:'fit',done:false,p}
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
  const now=performance.now(),dt=Math.min(72,now-(this.time||now)),fast=input.fast||input.reduced
  this.time=now
  const previous=this.flight,s=this.travel(input,dt,fast)
  this.warm(input)
  let {a,b,u}=pose(s)
  this.waiting.clear()
  let failed=false
  const need=([id])=>{
   const name=sprite[id][0],page=this.request(name)
   if(!page.ok)this.waiting.add(name)
   if(page.failed)failed=true
  }
  a.forEach(need);b?.forEach(need)
  if(this.waiting.size){
   if(previous)this.flight=previous
   else this.flight=null
   if(!this.hasFrame)need(['A00'])
   if(this.hasFrame||!this.request('initial00').ok)return !failed
   a=[['A00',0,0]];b=null
  }
  if(input!==s)this.redraw()
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  const neighbour=b&&b.join('|')
  const c=this.compose(a,this.buffers.find(slot=>slot.id===neighbour)),e=b&&this.compose(b,c),g=this.g
  this.lensTime=(this.lensTime||0)+dt
  const [lens,shift]=this.focusAt(s,this.lensTime,fast)
  const macro=s.key==='open'?s.p:s.key==='close'?sat((1-s.p)/.91):a[0][0]==='A00'?0:1
  this.angle=macro
  const follow=!fast&&s.detail!==false&&s.kind==='press'&&rollKey(s)===99&&s.moving&&!s.listening
  const zoom=lens+(1-lens)*(follow?.25*ease(s.p):0)
  const base=Math.min(Math.max(w/480,h/600),Math.min(w/480,h/600)*1.064)
  // All three catches must remain available at magnification, including
  // on tall screens. Follow the same eased pan back up to the selector.
  const catches=macro*(1-shift)
  const full=Math.max(w/(344-20*macro),h/(364+23*macro))
  const end=full+catches*(Math.min(full,w/310)-full)
  const scale=base+zoom*(end-base),W=480*scale,H=600*scale
  const x=(w-W)/2+zoom*(4+16*macro-47*catches)*scale
  const mid=409-109*macro-125*shift
  const y=(h-H)/2+zoom*(Math.min(0,Math.max(h-end*600,h/2-mid*end))-(h-600*end)/2)
  this.project=([a,b])=>[(x+a*scale)/w,(y+b*scale)/h]
  const show=slot=>{
   const bg=slot.g.canvas
   if(x>.01||x+W<w-.01){
    // Carry the cabinet lighting into the margins of the portrait plate.
    // Feather only its outer rim. Cache both layers for the duration of
    // the pose, so a camera pan does not rebuild the alpha mask per frame.
    if(!slot.shade){
     const b=document.createElement('canvas'),rim=document.createElement('canvas')
     b.width=12;b.height=48;rim.width=480;rim.height=600
     slot.shade=b.getContext('2d',{alpha:false})
     slot.shade.imageSmoothingQuality='high'
     slot.rim=rim.getContext('2d')
     const mask=slot.mask=slot.rim.createLinearGradient(0,0,480,0)
     for(const [u,a] of [[0,0],[.09,1],[.91,1],[1,0]])mask.addColorStop(u,'rgba(0,0,0,'+a+')')
     const fade=slot.shade.createLinearGradient(0,0,12,0)
     for(const [u,a] of [[0,.62],[.39,.06],[.61,.06],[1,.62]])fade.addColorStop(u,'rgba(16,23,20,'+a+')')
     slot.shade.fillStyle=fade
    }
    const {shade,rim}=slot
    if(slot.shaded!==slot.id){
     shade.drawImage(bg,0,0,86,600,0,0,6,48)
     shade.drawImage(bg,394,0,86,600,6,0,6,48)
     shade.fillRect(0,0,12,48)
     rim.globalCompositeOperation='copy'
     rim.drawImage(bg,0,0)
     rim.globalCompositeOperation='destination-in'
     rim.fillStyle=slot.mask
     rim.fillRect(0,0,480,600)
     slot.shaded=slot.id
    }
    const inset=.093*W
    if(x+inset>0)g.drawImage(shade.canvas,0,0,5,48,0,y,x+inset,H)
    if(x+W-inset<w)g.drawImage(shade.canvas,7,0,5,48,x+W-inset,y,w-W-x+inset,H)
    g.drawImage(rim.canvas,x,y,W,H)
   }else g.drawImage(bg,x,y,W,H)
   // Feather the portrait margins into the bench instead of stretching a
   // single row of pixels across the space above and below the plate.
   if(y>.01||H+y<h){
    if(!slot.ambient){
     const canvas=document.createElement('canvas')
     canvas.width=12;canvas.height=24
     slot.ambient=canvas.getContext('2d',{alpha:false})
    }
    const ambient=slot.ambient
    if(slot.faded!==slot.id){
     ambient.imageSmoothingQuality='high'
     ambient.drawImage(bg,0,0,12,24)
     slot.faded=slot.id
    }
    const edge=(sy,origin,margin,sign)=>{
     if(margin<=0)return
     const depth=Math.min(22,H*.045),inside=origin+sign*depth
     const fade=g.createLinearGradient(0,origin-sign*margin,0,inside)
     fade.addColorStop(0,'rgba(13,22,18,.85)')
     fade.addColorStop(.74*margin/(margin+depth),'rgba(20,25,19,.4)')
     fade.addColorStop(1,'rgba(20,25,19,0)')
     g.drawImage(ambient.canvas,0,sy,12,3,0,sign>0?0:origin-1,w,margin+1)
     g.fillStyle=fade
     g.fillRect(0,sign>0?0:inside,w,margin+depth)
    }
    edge(0,y,y,1);edge(21,y+H,h-H-y,-1)
   }
  }
  show(c)
  if(e){g.globalAlpha=u;show(e);g.globalAlpha=1}
  this.hasFrame=true
  return true
 }
}
