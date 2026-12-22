/* Офлайн-режим «Путь Дисциплины».
   Сначала сеть, кэш только запасной: обновления приходят сразу, без интернета открывается последняя версия.
   Адрес m-vels.github.io общий для всех сайтов на GitHub Pages и для беты, поэтому этот файл
   трогает только свой кэш (put-discipliny-v2) и не обслуживает папку beta. */
/* v0.0.26: новый кэш (v2), потому что добавлены шрифты; старый put-discipliny-v1 удалится при активации */
const CACHE='put-discipliny-v2';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png','./fonts/manrope-cyrillic.woff2','./fonts/manrope-latin.woff2','./fonts/unbounded-cyrillic.woff2','./fonts/unbounded-latin.woff2','./fonts/scheherazade-arabic.woff2'];
/* Если первая загрузка не удалась, кэш дозаполнится при следующих открытиях с интернетом */
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
/* Удаляем только свои старые кэши: кэш беты и других сайтов не трогаем */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('put-discipliny-')&&!k.startsWith('put-discipliny-beta')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u0=new URL(req.url);
  /* Чужие адреса и папка beta (у неё свой файл офлайн-режима) идут напрямую */
  if(req.method!=='GET'||u0.origin!==location.origin||u0.pathname.startsWith(new URL('./beta/',location).pathname))return;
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
