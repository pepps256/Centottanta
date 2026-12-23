/* Centottanta: l'app parte sempre dalla copia sul telefono, così si apre subito anche con poca rete o senza.
   A ogni apertura il browser controlla se questo file è cambiato: se sì, scarica tutta la versione nuova da parte e la usa quando è completa */
const V=145,CACHE='freccette-v'+V;
const FILES=['./','index.html','manifest.webmanifest','css/app.css',
  'js/err.js','js/core.js','js/checkout.js','js/audio.js','js/profiles.js','js/modes.js','js/board.js','js/game.js','js/cpu.js','js/input.js','js/screens.js','js/social.js','js/tutorial.js','js/transfer.js','js/tour.js','js/ach.js','js/news.js','js/net.js','js/cloud.js','js/main.js',
  'fonts/alfa-slab-one.woff2','fonts/barlow-500.woff2','fonts/barlow-600.woff2','fonts/barlow-700.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
/* ?v= evita le copie vecchie lungo la strada: o arrivano tutti i file della stessa versione, o resta quella di prima */
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(async f=>{
  const r=await fetch(f+'?v='+V,{cache:'reload'});if(!r.ok) throw new Error(f+' '+r.status);await c.put(f,r)}))))});
/* la pagina lo chiede quando ha finito di caricarsi: così non mescola file di due versioni */
self.addEventListener('message',e=>{if(e.data==='skip') self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(err=>{
    if(e.request.mode==='navigate') return c.match('index.html');throw err}))));
});
