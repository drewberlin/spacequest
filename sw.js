const CACHE='spacequest-v15';
const FILES=['./',"apple-touch-icon.png","data/entries.js","data/sounds.js","data/stories.js","data/universe.js","data/worlds.js","icon-512.png","index.html","js/cockpit.js","js/observatory.js","js/planet3d.js","lib/supabase.js","lib/three.min.js","manifest.json","supabase-setup.sql"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||e.request.url.includes('fonts.g'))){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('./'))))});
