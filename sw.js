const name='still-works-23', files='./ index.html listen.html audio13-prompts.json audio14-prompts.json audio16-prompts.json listen.js?v=21 guide.js?v=21 decisions.js?v=14 strokes.js?v=18 inspect.js?v=21 probes.js?v=14 anchors.js?v=14 field-a.js field-b.js Lora-OFL.txt OFL.txt title.webp chapters.webp game.js?v=23 offline.js?v=23 hands.js?v=14 album.js?v=21 story.js?v=22 score.js?v=20 listening.js?v=14 travel.js?v=8 story.css?v=22 bench.css?v=23 ui.js?v=21 engine.js?v=14 jobs.js?v=14 output.js?v=14 record.js?v=5 mechanism.js?v=14 audio.js?v=19 tool-motion.js?v=19 ceiling.js?v=19 cover.webp stamp.js?v=21 frames.js workshop.js?v=19 tools17.js?v=19 lathe.js?v=8 lighting.js?v=8 modelsA.js?v=14 modelsB.js?v=14 modelsC.js?v=14 software.js?v=19 radiance.js?v=14 volumes.js?v=14 sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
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
    // The ten replacement photo sheets already shipped in v10. The v14
    // through v22 photos and original audio packs are identical.
    if(!['still-works-14','still-works-15','still-works-16','still-works-17','still-works-18','still-works-19','still-works-20','still-works-21','still-works-22'].includes(old)&&/\/(m(2|5|6|7|8|9|11|12|18|19|20)|lamp19)[.]webp$/.test(req.url))continue
    if(/\/sw-(?:track-(?:reset|setting)0|pick0[01]|sweep0[0-3])[.]webp$/.test(req.url))continue
    if(/\/(?:workshop|near)[0-9]+[.]mp3$/.test(req.url))continue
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
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search&&!/^\?v=(?:[56789]|10|11|12|13|14|15|16|17|18|19|20|21|22|23)$/.test(u.search))return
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
