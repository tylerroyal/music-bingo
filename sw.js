// Cache only the app shell; guesses and boards remain in localStorage.
const PREFIX='music-bingo-shell-';
const CACHE=PREFIX+'v10';
const ROOT=self.registration.scope;
const url=name=>new URL(name,ROOT).href;
const ENTRY=url('index.html');
const ASSETS=[ENTRY,url('manifest.webmanifest'),url('icon-192.png'),url('icon-512.png')];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const target=new URL(request.url);
  if(target.origin!==new URL(ROOT).origin||!target.href.startsWith(ROOT))return;
  if(request.mode==='navigate'&&(target.pathname===new URL(ROOT).pathname||target.pathname===new URL(ENTRY).pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request,{cache:'no-store'});
        if(response.ok){try{await cache.put(ENTRY,response.clone())}catch{}}
        return response;
      }catch{
        return await cache.match(ENTRY)||new Response('Open Music Bingo online once to prepare offline play.',{status:503,headers:{'Content-Type':'text/plain'}});
      }
    })());
  }else if(ASSETS.includes(target.href)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(request)||await fetch(request)})());
  }
});
