// Download stays opt-in. Assets are immutable within one release.
// Missing entries can be retried after a network interruption.
const cacheName='still-works-20'
const media='brush16-1.mp3 brush16-2.mp3 brush16-3.mp3 brush16-5.mp3 brush16-8.mp3 brush16-9.mp3 brush16-10.mp3 brush16-12.mp3 brush16-13.mp3 brush16-14.mp3 brush16-15.mp3 brush16-17.mp3 brush16-18.mp3 brush16-19.mp3 close1.mp3 close2.mp3 close3.mp3 close4.mp3 close5.mp3 close6.mp3 close7.mp3 close8.mp3 close9.mp3 close10.mp3 close11.mp3 close12.mp3 close13.mp3 close14.mp3 close15.mp3 close16.mp3 close17.mp3 close18.mp3 close19.mp3 close20.mp3 detail1.mp3 detail2.mp3 detail3.mp3 detail4.mp3 detail5.mp3 detail6.mp3 detail7.mp3 detail8.mp3 detail9.mp3 detail10.mp3 detail11.mp3 detail12.mp3 detail13.mp3 detail14.mp3 detail15.mp3 detail16.mp3 detail17.mp3 detail18.mp3 detail19.mp3 detail20.mp3 lamp2.webp lamp3.webp lamp4.webp lamp5.webp lamp6.webp lamp7.webp lamp8.webp lamp9.webp lamp10.webp lamp11.webp lamp12.webp lamp13.webp lamp14.webp lamp15.webp lamp16.webp lamp17.webp lamp18.webp lamp19b.webp lamp20.webp bench.mp3 chapters.webp cover.webp keepsakes.webp m1.webp m10.webp m11.webp m12.webp m13.webp m14.webp m15.webp m16.webp m17.webp m18.webp m19.webp m2.webp m20.webp m3.webp m4.webp m5.webp m6.webp m7.webp m8.webp m9.webp note.woff2 paper.webp sunday.mp3 sw-bench.webp sw-carriage00.webp sw-carriage01.webp sw-fix00.webp sw-head00.webp sw-initial00.webp sw-light.webp sw-miss00.webp sw-miss01.webp sw-miss02.webp sw-miss03.webp sw-n0-00.webp sw-n0-01.webp sw-n1-00.webp sw-n1-01.webp sw-n100-00.webp sw-n100-01.webp sw-n101-00.webp sw-n101-01.webp sw-n102-00.webp sw-n102-01.webp sw-n103-00.webp sw-n2-00.webp sw-n2-01.webp sw-n20-00.webp sw-n20-01.webp sw-n21-00.webp sw-n3-00.webp sw-n98-00.webp sw-n98-01.webp sw-fine-seat0.webp sw-fine-seat1.webp sw-plunge00.webp sw-plunge01.webp sw-plunge02.webp sw-select00.webp sw-step00.webp sw-step01.webp sw-step02.webp sw-step03.webp sw-step04.webp sw-step05.webp sw-fine-dust0.webp sw-fine-dust1.webp sw-fine-dust2.webp sw-fine-dial0.webp sw-tip00.webp sw-track-in0.webp sw-track-in1.webp sw-track-in2.webp sw-track-in3.webp sw-track-out0.webp sw-track-out1.webp sw-fine-set0.webp sw-track-side0.webp title.webp type.woff2'.split(' ')
const enabled='serviceWorker' in navigator&&'caches' in window&&window.isSecureContext
let busy=false,count=0,ready=false,error=''
export function offlineCard(){
 if(!enabled)return ''
 return '<div id="offline"><button class="secondary" data-do="cacheGame"></button><p class="soft" role="status"></p></div>'
}
function update(){
 const card=document.getElementById('offline')
 if(!card)return
 const b=card.querySelector('button')
 b.disabled=busy||ready
 b.textContent=busy?'Saving '+count+' of '+media.length:ready?'All 20 repairs saved offline':error?'Retry missing files':'Save all 20 repairs offline'
 card.querySelector('p').textContent=error||(ready?'Reopen this address in the same browser. Clearing site data removes the files and your progress.':'About 49 MB, including the sounds, music and illustrated views. Keep this tab open while it saves.')
}
export async function inspectCache(){
 if(!enabled)return
 update()
 try{
  if(!await caches.has(cacheName))return
  const cache=await caches.open(cacheName)
  const urls=new Set((await cache.keys()).map(req=>req.url))
  ready=media.every(path=>urls.has(new URL(path,location.href).href))
  if(ready)error=''
 }catch{error='This browser has restricted offline storage.'}
 update()
}
export async function saveAll(){
 if(busy||ready||!enabled)return
 busy=true;error='';count=0;update()
 try{
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>setTimeout(()=>resolve(null),18000))])
  if(!reg||!await caches.has(cacheName))throw Error('offline')
  const cache=await caches.open(cacheName)
  let next=0,missing=0
  async function lane(){
   while(next<media.length){
    const path=media[next++]
    try{
     if(!await cache.match(path)){
      const r=await fetch(path)
      if(!r.ok||!r.headers.get('Content-Type')?.match(/^(image|audio|font|application)/))throw Error('bad file')
      if(!await cache.match(path))await cache.put(path,r)
      else r.body?.cancel().catch(()=>{})
     }
     count++;update()
    }catch{missing++}
   }
  }
  await Promise.all([lane(),lane(),lane()])
  if(missing)throw Error('missing')
  await inspectCache()
  if(!ready)throw Error('incomplete')
 }catch{error='Some files are missing. Check the connection and available space, then try again.'}
 finally{busy=false;update()}
}
