/* avviso di guasto: compare per gli errori veri, non per la rete o i permessi; una volta al giorno per lo stesso guasto; senza nomi nei dettagli */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();
await Promise.all([devices['iPhone 13'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1}))});if(!k) await c.grantPermissions(['clipboard-read','clipboard-write']);await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
const p=await c.newPage();await p.goto('http://127.0.0.1:8765/');await W(700);const su=()=>p.evaluate(()=>!!document.getElementById('errm'));
ok(k+' app normale: nessun avviso',!(await su()));
/* un errore vero dentro il gioco: si rompe una funzione dell'app mentre tira la CPU */
const rompi=m=>p.evaluate(m=>{const v=window.hit;window.hit=()=>{window.hit=v;throw new TypeError(m)};setTimeout(()=>land(0,0),10)},m);
await p.evaluate(()=>{Promise.reject(new TypeError('Failed to fetch'));Promise.reject(new DOMException('no','NotAllowedError'));Promise.reject(Object.assign(new Error('http 503'),{status:503}));Promise.reject();const i=new Image();i.src='manca.png';document.body.append(i);setTimeout(()=>i.remove(),300)});await W(500);ok(k+' rete, permessi e immagini: nessun avviso',!(await su()));
await p.evaluate(()=>{newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});land(0,-150)});await rompi('x di Piero su https://esempio.it/a#online-K7Q2 non esiste');await W(300);ok(k+' errore vero: avviso',await su());
await p.screenshot({path:'out/err_'+k+'.png'});
const r=await p.evaluate(()=>{const q=$('errm').getBoundingClientRect(),B=[...$('errm').querySelectorAll('button')].map(x=>x.getBoundingClientRect());return q.top>0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth&&B.every(x=>x.height>=44)&&$('errm').scrollWidth<=$('errm').clientWidth});ok(k+' dentro lo schermo, tasti comodi',r);
await p.click('#errm [data-e=copy]');await W(250);
const t=k?await p.inputValue('#errm textarea').catch(()=>''):await p.evaluate(()=>navigator.clipboard.readText());
if(k) await p.screenshot({path:'out/err_testo.png'});
ok(k+' dettagli utili',/Centottanta \d+ ·/.test(t)&&/Errore: TypeError: x di/.test(t)&&/Dove: .*game\.js:\d+/.test(t)&&/quick 501, leg 1/.test(t)&&/Telefono: Mozilla/.test(t),bad?t:'');
ok(k+' niente nomi, link o codici',!/Piero|esempio|K7Q2/.test(t)&&/\[nome\]/.test(t)&&/\[link\]/.test(t));
await p.click('#errm [data-e=no]');ok(k+' si chiude',!(await su()));
await rompi('x di Piero su https://esempio.it/a#online-K7Q2 non esiste');await W(300);ok(k+' lo stesso guasto non si ripete',!(await su()));
await rompi('un altro guasto');await W(300);ok(k+' un guasto diverso sì',await su());
await p.evaluate(()=>setTimeout(()=>{throw new Error('terzo')},0));await W(200);ok(k+' uno alla volta',await p.evaluate(()=>document.querySelectorAll('#errm').length===1));
await Promise.all([p.waitForNavigation(),p.click('#errm [data-e=again]')]);await W(600);ok(k+' «Riapri l\'app»: la partita c\'è ancora',await p.evaluate(()=>S.cfg.kind==='quick'&&S.turn.length>=1&&!document.getElementById('errm')));
await p.evaluate(()=>{setTimeout(async()=>{null.x},0);Promise.resolve().then(()=>{undefined.y})});await W(300);ok(k+' errore in una promessa: avviso',await su());
/* un file che non arriva: l'avviso c'è anche se l'app non parte */
const q=await c.newPage();await q.route('**/js/core.js',r=>r.abort());await q.goto('http://127.0.0.1:8765/');await W(500);ok(k+' un file manca: avviso lo stesso',/non ha funzionato/.test(await q.textContent('#errm').catch(()=>'')));
await c.close()}));console.log('falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message);process.exit(1)});
