const CACHE="vidsense-16";
const FILES=["./workspace-nav.js","./workspace-nav.css","./ask.html","./ask-v18.js","./ask-core.js","./strengths.html","./strengths.css","./strengths-v16.js","./pathways.html","./pathways-v16.js","./path-core.js","./strength-core.js","./discover.html","./discover-v13.js","./discovery-core.js","./knowledge-core.js","./knowledge-ui.js","./discovery.css","./discovery-links.js","./discovery-extension.js","./offline-register.js","./study.html","./study.js","./study-core.js","./study-bridge.js","./tutor-core.js","./tutor-ui.js","./translate-core.js","./translate-ui.js","./languages.html","./languages.js","./languages.json","./language-data-attribution.txt","./language-data-license.txt","./landing.css","./learning-integrations.js","./index.html","./reader.html","./reader.js","./reader-core.js","./style.css","./app.js","./core.js","./webmanifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("vidsense-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||!FILES.some(path=>new URL(path,self.location).href===event.request.url)&&event.request.url!==new URL("./",self.location).href)return;
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request.url===new URL("./",self.location).href?"./index.html":event.request)));
});
