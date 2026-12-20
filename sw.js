const CACHE='bylo-shell-a8e73bd6007f';
const files=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','mask.png','icon.svg','landscape.webp','sky.webp','world.svg','manrope400.woff','manrope700.woff','lora400.woff','lora700.woff','caveat700.woff','app.css','icons.js','vault.js','app.js','motion.js','album.js','extras.js','profile.js'];
const urls=files.map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(urls.map(async url=>{
   let r=await fetch(url,{cache:'reload',credentials:'same-origin'});
   if(!r.ok||!r.url.startsWith(self.registration.scope))throw Error('Unavailable app asset');
   await cache.put(url,r)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let item of await caches.keys())if(item.startsWith('bylo-shell-')&&item!==CACHE)await caches.delete(item);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);u.search='';u.hash='';
 if(e.request.method!=='GET'||!urls.includes(u.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(u.href)||fetch(e.request)))
});
