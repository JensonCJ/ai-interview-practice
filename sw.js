const PREFIX='dual-practice@'+self.registration.scope+'#';
const VERSION=PREFIX+'1.1.0';
const files=['./','plan.html','course.js?v=1.1.0','ui.css?v=1.1.0','store.js?v=1.1.0','app.js?v=1.1.0','sources.js?v=1.1.0','start.js?v=1.1.0','sheet.js','yao.js','graphics.js','manifest.webmanifest','icon-192.png','icon-512.png','mask.png','apple.png','mark.svg','art.svg','phone-qr.js','qr-license.txt','qrcode-terminal-license.txt','lucide-license.txt','yao-license.txt','bank.json'];
const local=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  await Promise.all(files.map(async f=>{
    const url=new URL(f,self.registration.scope);
    const res=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error'});
    if(!res.ok||(/html/i.test(res.headers.get('content-type')||'')&&!['./','index.html','plan.html'].includes(f)))throw Error('resource unavailable');
    await cache.put(url,res)
  }));
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==VERSION)await caches.delete(k);
  await self.clients.claim()
})()));
self.addEventListener('message',e=>{
  if(e.data==='ready')e.waitUntil(caches.open(VERSION).then(c=>c.keys()).then(ks=>e.ports[0].postMessage(ks.length>=files.length?'course-ready':false)))
});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate')url.search='';
  if(url.href===new URL('index.html',self.registration.scope).href)url.pathname=url.pathname.slice(0,-10);
  if(!local.has(url.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    const saved=await cache.match(url.href,{ignoreVary:true});
    if(url.pathname.endsWith('/bank.json')){
      try{const response=await fetch(req);if(response.ok&&!(response.headers.get('content-type')||'').includes('html'))return response}catch{}
    }
    return saved||fetch(req)
  })())
});
