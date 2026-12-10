const CACHE="vidsense-public-17";
const FILES=["./ask.html","./ask-v17.js","./ask-core.js","./strengths.html","./strengths.css","./strengths-v16.js","./pathways.html","./pathways-v16.js","./path-core.js","./strength-core.js","./discover.html","./discover-v13.js","./discovery-core.js","./knowledge-core.js","./knowledge-ui.js","./discovery.css","./discovery-links.js","./start.html","./start.js","./start-core.js","./offline-register.js","./share-qr.svg","./tutor-core.js","./tutor-ui.js","./study.html","./study.js","./study-core.js","./study-bridge.js","./index.html","./languages.html","./languages.js","./translate-core.js","./translate-ui.js","./languages.json","./language-data-attribution.txt","./language-data-license.txt","./watch.html","./landing.js","./landing.css","./reader.html","./reader.js","./reader-core.js","./style.css","./app.js","./core.js","./webmanifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("vidsense-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;
  const canonical=FILES.find(path=>new URL(path,self.location).href===url.href||path.endsWith(".html")&&new URL(path.slice(0,-5),self.location).href===url.href)||(url.href===new URL("./",self.location).href?"./index.html":null);
  if(!canonical)return;
  event.respondWith(fetch(event.request).catch(async()=>await caches.match(canonical)||new Response("Offline content unavailable",{status:503})));
});
