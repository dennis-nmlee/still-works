const name='still-works-story-6', files='./ index.html title.webp chapters.webp game.js?v=6 story.js?v=6 score.js?v=6 travel.js?v=6 story.css?v=6 bench.css?v=5 ui.js?v=5 engine.js jobs.js output.js record.js?v=5 mechanism.js audio.js?v=6 cover.webp stamp.js?v=6 frames.js workshop.js?v=6 lathe.js lighting.js modelsA.js modelsB.js modelsC.js software.js?v=6 sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==name&&k.startsWith('still-works-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||(u.search&&!['?v=5','?v=6'].includes(u.search)))return
 e.respondWith((async()=>{
   const c=await caches.open(name)
   const key=e.request.mode==='navigate'&&u.search?u.pathname:e.request
   if(/\.(webp|mp3)$/.test(u.pathname)){const old=await c.match(e.request);if(old)return old}
   try{const r=await fetch(e.request);if(r.status===200)await c.put(key,r.clone()).catch(()=>{});return r}
   catch{return await c.match(key)||Response.error()}
 })())
})
