/* Офлайн-режим «Путь Дисциплины».
   Сначала сеть, кэш только запасной: обновления приходят сразу, без интернета открывается последняя версия. */
const CACHE='put-discipliny-v1';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(fetch(req).then(res=>{
    if(res&&res.ok){const copy=res.clone();const u=new URL(req.url);u.search='';caches.open(CACHE).then(c=>c.put(u.pathname.endsWith('/')?'./':u.toString(),copy)).catch(()=>{})}
    return res;
  }).catch(()=>{const u=new URL(req.url);u.search='';return caches.match(u.toString()).then(r=>r||caches.match('./')).then(r=>r||caches.match('./index.html'))}));
});
