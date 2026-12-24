const CACHE="studykit-v1";
const FILES=["./","styles.css","script.js","manifest.json","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("studykit-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Network first, so updates appear; cache when offline. Third-party (ad) requests are left alone.
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
    .catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==="navigate"?caches.match("./"):Response.error())));
});
