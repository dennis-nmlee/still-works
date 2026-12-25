let pair=[],last,run=0
function halt(){
 for(const a of pair)a.cancel()
 pair=[];last?.remove();last=null
}
export function glide(previous,next,dir=1,ms=1450){
 if(!next.animate){previous?.remove();return}
 halt()
 const n=++run
 const opts={duration:ms,easing:'cubic-bezier(.36,0,.16,1)'}
 last=previous
 if(previous)pair.push(previous.animate([{transform:'translateX(0)'},{transform:'translateX('+(-100*dir)+'%)'}],opts))
 const a=next.animate([{transform:'translateX('+(100*dir)+'%)'},{transform:'translateX(0)'}],opts)
 pair.push(a)
 a.onfinish=()=>{if(n===run)halt()}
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
 return ()=>glide(stub,place,dir,1360)
}
export function snapshot(field){
 const src=field.querySelector('canvas#'+field.dataset.surface)
 if(!src||!src.width||!src.height)return
 const box=document.createElement('div'),still=document.createElement('canvas')
 box.className='railCopy';box.setAttribute('aria-hidden','true')
 still.width=src.width;still.height=src.height
 still.getContext('2d').drawImage(src,0,0)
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
 glide(box,field,dir,1680)
}
