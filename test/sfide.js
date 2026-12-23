/* sfide tra amici, andata e ritorno: chi la manda sa com'è finita, chi risponde può rilanciare (serve l'emulatore) */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];const until=async(p,f,n=40)=>{for(let i=0;i<n;i++){if(await p.evaluate(f))return true;await W(250)}return false};
const mk=async(me,dv)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});await c.addInitScript(n=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,fl:'🇮🇹',seenVer:999,nv:1,nq:1,bkr:1}))},me);const p=await c.newPage();p.on('pageerror',e=>errs.push(me+': '+e.message));await p.goto('http://127.0.0.1:8765/?fb=local');await W(600);return p};
const [A,B]=await Promise.all([mk('Dario',devices['iPhone 13']),mk('Marco',{...devices['iPhone SE'],viewport:{width:320,height:568}})]);const apri=p=>p.evaluate(()=>{Ach.stop();Screens.closeAll();Cloud.open()}),txt=p=>p.evaluate(()=>$('amiciBody').innerText.replace(/\s+/g,' '));
for(const p of [A,B]){await apri(p);await p.click('[data-c=on]');await until(p,()=>!!document.querySelector('.mycode b'))}
await B.fill('#fcIn',(await A.textContent('.mycode b')).trim());await B.click('[data-c=add]');await until(B,()=>/Richiesta mandata/.test($('amiciBody').textContent));await A.evaluate(()=>Cloud.sync());await A.click('[data-acc]');await until(A,()=>!!document.querySelector('[data-f]'));await B.evaluate(()=>Cloud.sync());await until(B,()=>!!document.querySelector('[data-f]'));
/* y: dove cadono le freccette; 0 = Bull */
const gioca=(p,y)=>p.evaluate(y=>{for(let i=0;i<60&&!S.done;i++){if(S.pause){Clock.clear(timer);nextTurn()}land(0,y)}},y);
const sync=async p=>{await p.evaluate(()=>Cloud.sync());await W(500);await p.evaluate(()=>Cloud.sync());await W(200)};
await A.click('[data-f]');await A.click('[data-sfida]');await A.click('#fpGames [data-g=bull]');await W(300);await gioca(A,0);await A.waitForSelector('#sum.open',{timeout:8000});ok('sfida inviata',/Quando risponde/.test(await A.textContent('#sumBody')));await sync(A);
await sync(B);await apri(B);await until(B,()=>!!document.querySelector('[data-play]'));await B.click('#amiciBody [data-play]');await W(300);await gioca(B,10);await B.waitForSelector('#sum.open',{timeout:8000});
ok('B: «Rilancia» nel riepilogo',await B.isVisible('#sumAgain')&&(await B.textContent('#sumAgain'))==='Rilancia');await B.screenshot({path:'out/sf_b.png'});await sync(B);
await A.evaluate(()=>{Ach.stop();closeAll()});await sync(A);ok('A: avviso',/Marco ha risposto alla sfida: hai vinto/.test(await A.textContent('#toast')),await A.textContent('#toast'));ok('A: pallino',await A.isVisible('#playBtn .dot'));
await apri(A);await W(500);let t=await txt(A);ok('A: risultato in Per te',/Per te.*Marco ha risposto a Bull: hai vinto 750 a \d+ punti/.test(t),t.slice(0,140));ok('A: letto, via il pallino',!(await A.isVisible('#playBtn .dot')));await A.screenshot({path:'out/sf_a.png'});
await sync(A);ok('A: la riga resta e non riavvisa',/ha risposto/.test(await txt(A)));
/* B rilancia: stessa prova; A risponde peggio */
await B.evaluate(()=>Ach.stop());await B.click('#sumAgain');await W(400);ok('B rilancia la stessa prova',await B.evaluate(()=>S.cfg.sub==='bull'&&S.cfg.cloud?.name==='Dario'&&!S.done));await gioca(B,0);await W(500);await sync(B);
await A.click('[data-rd]');ok('A: chiusa',!/ha risposto/.test(await txt(A)));await sync(A);ok('A riceve il rilancio',await until(A,()=>!!document.querySelector('#amiciBody [data-play]')));await A.click('#amiciBody [data-play]');await W(300);
/* A abbandona */
await A.evaluate(()=>{land(0,-150);$('quitBtn').click();$('quitBtn').click()});await sync(A);await apri(B);await sync(B);t=await txt(B);ok('B: abbandono',/ha risposto a Bull: hai vinto, non l'ha finita/.test(t),t.slice(0,140));
ok('B: riga dentro a 320',await B.evaluate(()=>[...document.querySelectorAll('#amiciBody .li *')].every(e=>e.getBoundingClientRect().right<=innerWidth-20)));await B.screenshot({path:'out/sf_b2.png'});
await B.click('[data-rl]');await W(300);ok('B: Rilancia dalla riga',await B.evaluate(()=>S.cfg.sub==='bull'&&S.cfg.cloud?.to&&!S.done));await apri(B);ok('B: riga chiusa',!/ha risposto/.test(await txt(B)));
console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
