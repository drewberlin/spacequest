const CACHE='spacequest-v1';
const FILES=['./',"apple-touch-icon.png","icon-512.png","index.html","manifest.json","sounds/boot.mp3","sounds/compute.mp3","sounds/confirm.mp3","sounds/hum.mp3","sounds/power.mp3","sounds/tab.mp3","sounds/tap.mp3","sounds/tick.mp3","sounds/toggle.mp3"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||e.request.url.includes('fonts.g'))){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('./'))))});
