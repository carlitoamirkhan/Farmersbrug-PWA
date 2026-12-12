// Boerenbridge PWA v6 — cache only this app's public files.
const scope=self.registration.scope;
const prefix='boerenbridge-pwa:'+scope+':';
const CACHE=prefix+'v6.0.0';
const home=new URL('index.html',scope).href;
const files=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,scope).href);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(scope))return;
 if(req.mode==='navigate'){
  event.respondWith(caches.open(CACHE).then(async cache=>{
   try{const response=await fetch(req);if(response.ok){await cache.put(home,response.clone());return response;}throw new Error('HTTP '+response.status);}catch(e){return (await cache.match(home))||Response.error();}
  }));return;
 }
 if(!files.includes(req.url))return;
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||fetch(req)));
});
