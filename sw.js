const name='still-works-20261225-9', files='./ index.html game.js?v=5 bench.css?v=5 ui.js?v=5 engine.js jobs.js output.js record.js?v=5 mechanism.js audio.js cover.webp stamp.js frames.js workshop.js lathe.js lighting.js modelsA.js modelsB.js modelsC.js software.js sw-bench.webp sw-light.webp sw-initial00.webp type.woff2 note.woff2 paper.webp'.split(' ')
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==name&&k.startsWith('still-works-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||(u.search&&u.search!=='?v=5'))return
 e.respondWith((async()=>{
   const c=await caches.open(name)
   const key=e.request.mode==='navigate'&&u.search==='?v=5'?u.pathname:e.request
   if(u.pathname.endsWith('.webp')){let old=await c.match(e.request);if(old)return old}
   try{let r=await fetch(e.request);if(r.ok)await c.put(key,r.clone());return r}
   catch{return await c.match(key)||Response.error()}
 })())
})
