const name='still-works-10', files='./ index.html inspect.js probes.js anchors.js field-a.js field-b.js Lora-OFL.txt OFL.txt title.webp chapters.webp game.js?v=10 offline.js?v=10 hands.js album.js?v=10 story.js?v=10 score.js?v=9 listening.js?v=10 travel.js?v=8 story.css?v=10 bench.css?v=10 ui.js?v=5 engine.js?v=10 jobs.js?v=10 output.js?v=10 record.js?v=5 mechanism.js?v=10 audio.js?v=10 cover.webp stamp.js?v=10 frames.js workshop.js?v=10 lathe.js?v=8 lighting.js?v=8 modelsA.js?v=10 modelsB.js?v=10 modelsC.js?v=10 software.js?v=10 radiance.js?v=10 volumes.js?v=10 sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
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
    if(/\/(m(2|5|6|7|8|9|11|12|18|19)|lamp19)[.]webp$/.test(req.url))continue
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
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search&&!/^\?v=(?:[56789]|10)$/.test(u.search))return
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
