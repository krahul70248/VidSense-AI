const CACHE="vidsense-3";
const FILES=["./index.html","./reader.html","./reader.js","./reader-core.js","./style.css","./app.js","./core.js","./webmanifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("vidsense-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||!FILES.some(path=>new URL(path,self.location).href===event.request.url)&&event.request.url!==new URL("./",self.location).href)return;
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request.url===new URL("./",self.location).href?"./index.html":event.request)));
});
