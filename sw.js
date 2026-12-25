const name='still-works-13', files='./ index.html listen.html audio13-prompts.json listen.js?v=13 guide.js?v=13 decisions.js?v=13 strokes.js?v=13 inspect.js?v=13 probes.js?v=13 anchors.js?v=13 field-a.js field-b.js Lora-OFL.txt OFL.txt title.webp chapters.webp game.js?v=13 offline.js?v=13 hands.js?v=13 album.js?v=13 story.js?v=13 score.js?v=9 listening.js?v=13 travel.js?v=8 story.css?v=13 bench.css?v=13 ui.js?v=5 engine.js?v=13 jobs.js?v=13 output.js?v=13 record.js?v=5 mechanism.js?v=13 audio.js?v=13 cover.webp stamp.js?v=13 frames.js workshop.js?v=13 lathe.js?v=8 lighting.js?v=8 modelsA.js?v=13 modelsB.js?v=13 modelsC.js?v=13 software.js?v=13 radiance.js?v=13 volumes.js?v=13 sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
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
    if(/\/workshop[0-9]+[.]mp3$/.test(req.url))continue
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
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search&&!/^\?v=(?:[56789]|10|11|12|13)$/.test(u.search))return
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
