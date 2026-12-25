const name='still-works-9', files='./ index.html title.webp chapters.webp game.js?v=9 offline.js?v=9 hands.js album.js story.js?v=9 score.js?v=9 listening.js travel.js?v=8 story.css?v=6 bench.css?v=8 ui.js?v=5 engine.js jobs.js output.js record.js?v=5 mechanism.js audio.js?v=7 cover.webp stamp.js?v=7 frames.js workshop.js?v=8 lathe.js?v=8 lighting.js?v=8 modelsA.js?v=8 modelsB.js?v=8 modelsC.js?v=8 software.js?v=8 radiance.js volumes.js sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name)
 await c.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Retain already downloaded photographs and sound through the version upgrade.
 const dest=await caches.open(name)
 for(const old of await caches.keys()){
  if(old===name||!old.startsWith('still-works-'))continue
  const c=await caches.open(old)
  try{
   for(const req of await c.keys()){
    if(!req.url.startsWith(self.registration.scope)||!/[.](webp|mp3)$/.test(req.url)||await dest.match(req))continue
    const r=await c.match(req)
    if(r?.ok)await dest.put(req,r)
   }
   await caches.delete(old)
  }catch{}
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search&&!/^\?v=[56789]$/.test(u.search))return
 e.respondWith((async()=>{
   const c=await caches.open(name)
   const nav=e.request.mode==='navigate'
   const key=nav?u.pathname:e.request
   const old=await c.match(key)
   if(!nav&&old)return old
   try{
    const r=await fetch(e.request)
    if(r.status===200)await c.put(key,r.clone()).catch(()=>{})
    return r
   }catch{return old||Response.error()}
 })())
})
