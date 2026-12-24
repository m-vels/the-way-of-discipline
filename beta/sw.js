/* Офлайн-режим ТЕСТОВОЙ версии (папка beta). Свой кэш с приставкой beta:
   этот файл не читает и не удаляет кэш рабочей версии (put-discipliny-v1). */
const CACHE='put-discipliny-beta-v3';
/* beta.11: шрифты лежат рядом, чтобы вид не зависел от сети */
const FILES=['./','./index.html','./manifest.json','./fonts/manrope-cyrillic.woff2','./fonts/manrope-latin.woff2','./fonts/unbounded-cyrillic.woff2','./fonts/unbounded-latin.woff2','./fonts/scheherazade-arabic.woff2'];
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
  }).catch(()=>{
    const u=new URL(req.url);u.search='';const o={cacheName:CACHE};
    return caches.match(u.toString(),o).then(r=>{
      if(r)return r;
      /* Страницу без сети заменяем последней сохранённой; иконку или манифест нет: для них просто «нет сети» */
      if(req.mode==='navigate')return caches.match('./',o).then(x=>x||caches.match('./index.html',o)).then(x=>x||Response.error());
      return Response.error();
    });
  }));
});
