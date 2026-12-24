/* Офлайн-режим V3 (папка v3). Свой кэш с приставкой pd-v3-: кэши рабочей версии и беты не читает и не удаляет.
   Шрифты и иконки общие (лежат в корне сайта), копия хранится в своём кэше, чтобы вид не зависел от сети */
const CACHE='pd-v3-1';
const SHARED=['../fonts/manrope-cyrillic.woff2','../fonts/manrope-latin.woff2','../fonts/unbounded-cyrillic.woff2','../fonts/unbounded-latin.woff2','../fonts/scheherazade-arabic.woff2','../icon-180.png','../icon-192.png','../icon-512.png'];
const FILES=['./','./index.html','./manifest.json',...SHARED];
const OWN=new URL('./',location).pathname,SH=SHARED.map(f=>new URL(f,location).pathname);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
/* Удаляем только свои старые кэши */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pd-v3-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin||!(u.pathname.startsWith(OWN)||SH.includes(u.pathname)))return;
  u.search='';
  const key=u.pathname===OWN?'./':u.toString();
  e.respondWith(fetch(req).then(res=>{
    if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{})}
    return res;
  }).catch(()=>{
    const o={cacheName:CACHE};
    return caches.match(key,o).then(r=>{
      if(r)return r;
      /* Страницу без сети заменяем последней сохранённой; для остального просто «нет сети» */
      if(req.mode==='navigate')return caches.match('./',o).then(x=>x||caches.match('./index.html',o)).then(x=>x||Response.error());
      return Response.error();
    });
  }));
});
