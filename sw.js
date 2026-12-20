/* Centottanta offline: tiene in cache tutti i file dell'app */
const CACHE='freccette-v52';
const FILES=['./','index.html','manifest.webmanifest','css/app.css',
  'js/core.js','js/checkout.js','js/audio.js','js/profiles.js','js/modes.js','js/board.js','js/game.js','js/cpu.js','js/input.js','js/screens.js','js/social.js','js/tutorial.js','js/transfer.js','js/tour.js','js/ach.js','js/news.js','js/net.js','js/cloud.js','js/lib/peerjs.min.js','js/main.js',
  'fonts/alfa-slab-one.woff2','fonts/barlow-500.woff2','fonts/barlow-600.woff2','fonts/barlow-700.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* prima la rete, chiedendo sempre al sito se il file è cambiato (così gli aggiornamenti arrivano alla prima apertura), la cache quando si è offline */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
