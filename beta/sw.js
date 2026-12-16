/* Офлайн-режим ТЕСТОВОЙ версии (папка beta). Свой кэш с приставкой beta:
   этот файл не читает и не удаляет кэш рабочей версии (put-discipliny-v1). */
const CACHE='put-discipliny-beta-v1';
const FILES=['./','./index.html','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
/* Удаляем только свои старые кэши беты, рабочие не трогаем */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('put-discipliny-beta')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u0=new URL(req.url);
  /* Только свои файлы из папки beta: остальное (иконки рабочей версии и т.п.) идёт напрямую */
  if(req.method!=='GET'||u0.origin!==location.origin||!u0.pathname.startsWith(new URL('./',location).pathname))return;
  e.respondWith(fetch(req).then(res=>{
    if(res&&res.ok){const copy=res.clone();const u=new URL(req.url);u.search='';caches.open(CACHE).then(c=>c.put(u.pathname.endsWith('/')?'./':u.toString(),copy)).catch(()=>{})}
    return res;
  }).catch(()=>{const u=new URL(req.url);u.search='';return caches.match(u.toString(),{cacheName:CACHE}).then(r=>r||caches.match('./',{cacheName:CACHE})).then(r=>r||caches.match('./index.html',{cacheName:CACHE}))}));
});
