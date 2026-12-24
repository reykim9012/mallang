// 인터넷이 되면 항상 새 파일, 안 되면 저장해 둔 파일
const C='mallang-38077c0974',F=["./", "audio.js", "band.js", "classics.js", "clues.js", "core.js", "fx.js", "game.js", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png", "idiom.js", "level.js", "manifest.webmanifest", "means.js", "net.js", "nouns.js", "slang.js", "songs.js", "style.css", "ui.js", "web.css", "web.js", "words.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mallang-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
