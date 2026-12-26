export const $=id=>document.getElementById(id)
export const esc=t=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const signs={book:'M3 4H10Q12 4 12 6Q12 4 14 4H21V19H14Q12 19 12 21Q12 19 10 19H3Z M12 6V20',minus:'M20 20L15 15 M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10 M7 10H13',
orbit:'M17 8l4 2-2 4 M19 10c-2-5-17-4-17 2 0 5 11 7 16 4 M12 2v5 M12 17v5',
sound:'M3 9H7L12 5V19L7 15H3Z M16 8 Q20 12 16 16 M19 5 Q26 12 19 19',
muted:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15',
album:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20',
cabinet:'M3 3H21V20H3Z M3 11H21 M9 7H15 M9 15.5H15 M5 20V22 M19 20V22',
gallery:'M4 8V20H17 M8 4H21V16H8Z M8 14L13 9L16 12L18 10L21 13 M17 7h.1',
zoom:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10 M15 15L22 22 M7 10H13 M10 7V13',
back:'M20 12H4L11 5 M4 12L11 19',
undo:'M4 10L10 4 M4 10L10 16 M4 10H14A5 5 0 0 1 14 20H12',
tray:'M3 14L6 5H18L21 14V20H3Z M3 14H9L10 16H14L15 14H21',
hint:'M9 17V16C9 14 5 13 5 9A7 7 0 0 1 19 9C19 13 15 14 15 16V17Z M10 21H14',
close:'M5 5L19 19 M19 5L5 19',
press:'M12 2V15L7 10 M12 15L17 10 M4 17V21H20V17',
lift:'M12 19V4L7 9 M12 4L17 9 M4 17V21H20V17',
turn:'M20 10A8 8 0 1 0 19 16 M20 4V10H14',
brush:'M9 13L18 3Q23 1 21 6L11 16 M9 13Q5 12 5 17Q5 19 2 20Q12 23 11 16Z',
look:'M2 12Q12 -2 22 12Q12 26 2 12Z M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
next:'M3 12H21L14 5 M21 12L14 19',
play:'M6 4L20 12L6 20Z',
tick:'M4 12L9 17L21 5',
listen:'M4 18V12A8 8 0 0 1 20 12V18 M4 13H8V20H4Z M20 13H16V20H20Z'}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(signs[k]||signs.next)+'"/></svg>'
export const btn=(key,text,cls='',extra='')=>'<button data-do="'+key+'" class="'+cls+'" '+extra+'>'+text+'</button>'
export function tile(id,n){
 let x=(n%3)*49.52+.5,y=Math.floor(n/3)*33.1+.35
 return '<span class="tile" style="background-image:url(m'+id+'.webp);background-position:'+x+'% '+y+'%"></span>'
}
export function modal(title,body,cls=''){
 const p=$('panel');p.className=cls
 p.innerHTML='<div class="top"><h2 id="title">'+esc(title)+'</h2>'+btn('dismiss',icon('close'),'','aria-label="Close"')+'</div><div class="inside">'+body+'</div>'
 if(!p.open)p.showModal()
 else p.querySelector('.top button').focus({preventScroll:true})
 p.scrollTop=0
}
const photos=new Map()
export function load(url){
 if(photos.has(url))return photos.get(url)
 let im=new Image();im.src=url
 const reply=im.decode().then(()=>im).catch(error=>{if(photos.get(url)===reply)photos.delete(url);throw error})
 photos.set(url,reply)
 if(photos.size>3)photos.delete(photos.keys().next().value)
 return reply
}
let request=0
export async function photograph(id,ix,state,full=false){
 const shot=++request,cv=$('photo'),container=$('object')
 const front=id===1&&(ix===0||ix===1||ix===10)&&state.angle==null
 let im
 try{im=await load(front?'cover.webp':'m'+id+'.webp')}catch{return false}
 if(shot!==request)return
 let aspect=container.clientWidth/container.clientHeight
 if(!Number.isFinite(aspect)||!aspect)return
 let w=cv.width=960,h=cv.height=Math.min(1800,Math.round(960/aspect)),c=cv.getContext('2d')
 let cw=im.width/(front?1:3),ch=im.height/(front?1:4),sx=front?0:cw*(ix%3),sy=front?0:ch*Math.floor(ix/3),edge=front?0:4
 const fill=Math.max(w/cw,h/ch),fit=Math.min(w/cw,h/ch)
 const scale=front?Math.min(fill,fit*1.078):full?fit:Math.min(fill,fit*(ix===0?1.14:1.27))
 const W=cw*scale,H=ch*scale,X=(w-W)/2,Y=(h-H)/2
 if(W<w-1||H<h-1){
   c.save()
   c.fillStyle='#1e3128';c.fillRect(0,0,w,h)
   c.filter='blur(16px) brightness(.71)'
   if(X>0){
     c.drawImage(im,sx+edge,sy+edge,cw*.12,ch-edge*2,-40,Y-40,X+70,H+80)
     c.drawImage(im,sx+cw*.88-edge,sy+edge,cw*.12,ch-edge*2,w-X-30,Y-40,X+70,H+80)
   }else{
     c.drawImage(im,sx+edge,sy+edge,cw-edge*2,ch*.12,X-40,-40,W+80,Y+70)
     c.drawImage(im,sx+edge,sy+ch*.88-edge,cw-edge*2,ch*.12,X-40,h-Y-30,W+80,Y+70)
   }
   c.restore()
 }
 c.drawImage(im,sx+edge,sy+edge,cw-2*edge,ch-2*edge,X,Y,W,H)
 if(front){
  c.save();c.translate(X+W*.5,Y+H*.9);c.rotate(.108);c.textAlign='center'
  const strip=state.parts.preset?state.strip:['0098','0099',...state.strip]
  const size=W*(strip.length>3?.046:.06)
  c.font='bold '+size+'px monospace'
  strip.forEach((n,i)=>{c.fillStyle=i<2&&!state.parts.preset?'#52332285':'#273331ed'
    c.fillText(n,(i-(strip.length-1)/2)*size*3.14,0)})
  c.restore()
 }
 return true
}
