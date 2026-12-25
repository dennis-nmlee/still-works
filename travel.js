// Story pages and the bench are independent. When another view is requested
// mid-pan, carry the visible panels forward from their actual screen positions.
const tracks=new Map()
export function glide(previous,next,dir=1,ms=1450,source=next){
 if(!next.animate){previous?.remove();return}
 const layer=next.id==='object'?'bench':'book'
 const prior=tracks.get(layer),outgoing=[]
 let at=0
 if(prior){
  const resume=previous&&prior.node===source
  const progress=prior.animation.effect.getComputedTiming().progress??1
  const offset=prior.start*(1-progress)
  if(resume){
   at=offset
   if(Math.abs(at)>.001)dir=prior.dir
  }
  prior.animation.onfinish=null
  prior.animation.cancel()
  for(const item of prior.outgoing){
   item.animation.cancel()
   const x=item.start+offset-prior.start
   if(resume&&Math.abs(x)<.9999)outgoing.push({node:item.node,start:x})
   else item.node.remove()
  }
 }
 if(previous&&Math.abs(at)>=1){previous.remove();at-=dir}
 else if(previous)outgoing.push({node:previous,start:at})
 const start=at+dir
 const opts={duration:Math.round(ms*Math.abs(start)),easing:'cubic-bezier(.42,0,.4,1)',fill:'both'}
 const from=x=>({transform:'translateX('+(100*x)+'%)'})
 for(const item of outgoing)item.animation=item.node.animate([from(item.start),from(item.start-start)],opts)
 const animation=next.animate([from(start),from(0)],opts)
 const track={node:next,start,dir,animation,outgoing}
 tracks.set(layer,track)
 animation.onfinish=()=>{
  if(tracks.get(layer)!==track)return
  tracks.delete(layer)
  for(const item of outgoing){item.animation.cancel();item.node.remove()}
  animation.cancel()
 }
}
export function pageTurn(el,place,dir=1){
 if(!el.firstElementChild)return
 const stub=document.createElement('div')
 stub.setAttribute('aria-hidden','true');stub.inert=true;stub.className='pageStub'
 const scroll=el.scrollTop
 stub.appendChild(el.firstElementChild)
 stub.querySelectorAll('[data-do]').forEach(b=>b.removeAttribute('data-do'))
 document.body.append(stub)
 stub.scrollTop=scroll
 return ()=>glide(stub,place,dir,1910,el)
}
export function snapshot(field){
 const src=field.querySelector('canvas#'+field.dataset.surface)
 if(!src||!src.width||!src.height)return
 const box=document.createElement('div'),still=document.createElement('canvas')
 box.className='railCopy';box.setAttribute('aria-hidden','true')
 still.width=src.width;still.height=src.height
 still.getContext('2d').drawImage(src,0,0)
 if(['soft','live'].includes(field.dataset.surface)){
  box.classList.add('withBench')
  box.style.setProperty('--bench-pan',field.style.getPropertyValue('--bench-pan'))
 }
 box.append(still)
 const strip=field.querySelector('#print')
 if(strip.textContent){
   const text=strip.cloneNode(true);text.removeAttribute('id')
   const style=getComputedStyle(strip)
   for(const name of ['position','color','letter-spacing','font','left','transform','bottom','background','white-space','padding','box-shadow'])text.style[name]=style[name]
   box.append(text)
 }
 return box
}
export function panBench(field,dir=1,box=snapshot(field)){
 if(!box)return
 field.parentElement.append(box)
 glide(box,field,dir,2250)
}
