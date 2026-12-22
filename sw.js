const CACHE='star-lane-racing-v1.8.1';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(FILES.map(url=>new Request(new URL(url,self.location.href),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('star-lane-racing-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname===new URL('./version.json',self.location.href).pathname){
  e.respondWith(fetch(e.request,{cache:'no-store'}));return;
 }
 if(e.request.mode==='navigate'){
  e.respondWith((async()=>{
   const c=await caches.open(CACHE);
   try{
    const networkURL=new URL(e.request.url);
    networkURL.searchParams.set('_slr_net',Date.now().toString());
    const response=await fetch(networkURL.href,{cache:'no-store',credentials:'same-origin'});
    if(response.ok){await c.put('./index.html',response.clone());return response}
    return (await c.match('./index.html'))||response;
   }catch(e){return (await c.match('./index.html'))||Response.error()}
  })());return;
 }
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(cached=>cached||fetch(e.request)));
});
