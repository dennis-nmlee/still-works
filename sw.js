const name='still-works-11', files='./ index.html guide.js?v=11 decisions.js?v=11 strokes.js?v=11 inspect.js?v=11 probes.js?v=11 anchors.js?v=11 field-a.js field-b.js Lora-OFL.txt OFL.txt title.webp chapters.webp game.js?v=11 offline.js?v=11 hands.js?v=11 album.js?v=11 story.js?v=11 score.js?v=9 listening.js?v=11 travel.js?v=8 story.css?v=11 bench.css?v=11 ui.js?v=5 engine.js?v=11 jobs.js?v=11 output.js?v=11 record.js?v=5 mechanism.js?v=11 audio.js?v=11 cover.webp stamp.js?v=11 frames.js workshop.js?v=11 lathe.js?v=8 lighting.js?v=8 modelsA.js?v=11 modelsB.js?v=11 modelsC.js?v=11 software.js?v=11 radiance.js?v=11 volumes.js?v=11 sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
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
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search&&!/^\?v=(?:[56789]|10|11)$/.test(u.search))return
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
