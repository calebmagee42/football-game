const V='football-a4b52b15bd',FILES=["./", "app.webmanifest", "back.js", "drive.js", "field_golden_hour.png", "field_night.png", "icon-180.png", "icon-192.png", "icon-512.png", "line.js", "pixelify-license.txt", "pixelify.woff", "playbook.js", "pose.js", "rig.js", "scene.js", "sim.js", "stats.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('football-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).catch(()=>null).then(r=>r||fetch(e.request)))});
