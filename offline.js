// Download stays opt-in. Assets are immutable within one release.
// Missing entries can be retried after a network interruption.
const cacheName='still-works-12'
const media='near1.mp3 near2.mp3 near3.mp3 near4.mp3 near5.mp3 near6.mp3 near7.mp3 near8.mp3 near9.mp3 near10.mp3 near11.mp3 near12.mp3 near13.mp3 near14.mp3 near15.mp3 near16.mp3 near17.mp3 near18.mp3 near19.mp3 near20.mp3 workshop1.mp3 workshop2.mp3 workshop3.mp3 workshop4.mp3 workshop5.mp3 workshop6.mp3 workshop7.mp3 workshop8.mp3 workshop9.mp3 workshop10.mp3 workshop11.mp3 workshop12.mp3 workshop13.mp3 workshop14.mp3 workshop15.mp3 workshop16.mp3 workshop17.mp3 workshop18.mp3 workshop19.mp3 workshop20.mp3 lamp2.webp lamp3.webp lamp4.webp lamp5.webp lamp6.webp lamp7.webp lamp8.webp lamp9.webp lamp10.webp lamp11.webp lamp12.webp lamp13.webp lamp14.webp lamp15.webp lamp16.webp lamp17.webp lamp18.webp lamp19b.webp lamp20.webp bench.mp3 chapters.webp cover.webp keepsakes.webp m1.webp m10.webp m11.webp m12.webp m13.webp m14.webp m15.webp m16.webp m17.webp m18.webp m19.webp m2.webp m20.webp m3.webp m4.webp m5.webp m6.webp m7.webp m8.webp m9.webp note.woff2 paper.webp sunday.mp3 sw-bench.webp sw-carriage00.webp sw-carriage01.webp sw-fix00.webp sw-head00.webp sw-initial00.webp sw-light.webp sw-miss00.webp sw-miss01.webp sw-miss02.webp sw-miss03.webp sw-n0-00.webp sw-n0-01.webp sw-n1-00.webp sw-n1-01.webp sw-n100-00.webp sw-n100-01.webp sw-n101-00.webp sw-n101-01.webp sw-n102-00.webp sw-n102-01.webp sw-n103-00.webp sw-n2-00.webp sw-n2-01.webp sw-n20-00.webp sw-n20-01.webp sw-n21-00.webp sw-n3-00.webp sw-n98-00.webp sw-n98-01.webp sw-pick00.webp sw-pick01.webp sw-plunge00.webp sw-plunge01.webp sw-plunge02.webp sw-select00.webp sw-step00.webp sw-step01.webp sw-step02.webp sw-step03.webp sw-step04.webp sw-step05.webp sw-sweep00.webp sw-sweep01.webp sw-sweep02.webp sw-sweep03.webp sw-tip00.webp sw-track-in0.webp sw-track-in1.webp sw-track-in2.webp sw-track-in3.webp sw-track-out0.webp sw-track-out1.webp sw-track-reset0.webp sw-track-side0.webp title.webp type.woff2'.split(' ')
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
 card.querySelector('p').textContent=error||(ready?'Reopen this address in the same browser. Clearing site data removes the files and your progress.':'About 36 MB, including the sounds, music and illustrated views. Keep this tab open while it saves.')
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
