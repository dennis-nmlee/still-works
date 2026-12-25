const name='still-works-20261225-5', files='./ index.html game.js bench.css ui.js engine.js jobs.js output.js record.js mechanism.js audio.js cover.webp type.woff2 note.woff2 paper.webp'.split(' ')
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==name&&k.startsWith('still-works-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search)return
 e.respondWith((async()=>{
   const c=await caches.open(name)
   if(u.pathname.endsWith('.webp')){let old=await c.match(e.request);if(old)return old}
   try{let r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}
   catch{return await c.match(e.request)||Response.error()}
 })())
})
