/* Самопроверка для GitHub: открывает index.html (или файл из аргумента, например beta/index.html) в браузере без экрана, запускает stt() и падает, если хоть одна проверка не прошла */
const path=require('path');
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(__dirname,'..',process.argv[2]||'index.html'));
  await p.waitForTimeout(1000);
  const text=await p.evaluate(()=>{stt();return document.querySelector('#mb').innerText});
  /* Рабочий трекер узнаёт о новой версии из version.json: номер там и в APP_VER должен совпадать */
  if(!process.argv[2]||process.argv[2]==='index.html'){
    const ver=await p.evaluate(()=>verS(APP_VER)),file=JSON.parse(require('fs').readFileSync(path.resolve(__dirname,'..','version.json'),'utf8')).v;
    if(ver!==file)errs.push('version.json ('+file+') не совпадает с APP_VER ('+ver+')');
  }
  await b.close();
  const m=/Самопроверка:\s*(\d+)\/(\d+)/.exec(text);
  const bad=text.split('\n').filter(l=>l.includes('❌'));
  console.log(m?m[0]:'Самопроверка не запустилась');
  bad.forEach(l=>console.log(l));
  errs.forEach(e=>console.log('Ошибка на странице: '+e));
  if(!m||m[1]!==m[2]||errs.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
