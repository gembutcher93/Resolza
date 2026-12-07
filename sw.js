const C='resolza-v0.29.1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','assets/logo/furo-stemma.webp','assets/logo/furo-simbolo.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const keep=res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||e.request.url.includes('fonts.g'))){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));}return res;};
  // la pagina sempre prima dalla rete (cache solo offline); icone e font prima dalla cache
  const p=new URL(e.request.url).pathname;
  if(e.request.mode==='navigate'||p.endsWith('/')||p.endsWith('index.html')){e.respondWith(fetch(e.request,{cache:'no-store'}).then(keep).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return;}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(keep)));});
