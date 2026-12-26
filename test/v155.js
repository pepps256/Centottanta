/* «Amici e online» colorata: dentro c'è sempre il perché. Inviti annullati o scaduti, vecchie risposte (serve l'emulatore) */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];const until=async(p,f,n=40)=>{for(let i=0;i<n;i++){if(await p.evaluate(f))return true;await W(250)}return false};
const mk=async(me,dv)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(8000);await c.addInitScript(n=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,fl:'🇮🇹',seenVer:999,nv:1,nq:1,bkr:1}))},me);const p=await c.newPage();p.on('pageerror',e=>errs.push(me+': '+e.message));await p.goto('http://127.0.0.1:8765/?fb=local');await W(600);return p};
const [A,B]=await Promise.all([mk('Dario',devices['iPhone 13']),mk('Marco',{...devices['iPhone SE'],viewport:{width:320,height:568}})]);const apri=p=>p.evaluate(()=>{Ach.stop();Screens.closeAll();Cloud.open()}),txt=p=>p.evaluate(()=>$('amiciBody').innerText.replace(/\s+/g,' '));
for(const p of [A,B]){await apri(p);await p.click('[data-c=on]');await until(p,()=>!!document.querySelector('.mycode b'))}
await B.fill('#fcIn',(await A.textContent('.mycode b')).trim());await B.click('[data-c=add]');await until(B,()=>/Richiesta mandata/.test($('amiciBody').textContent));await A.evaluate(()=>Cloud.sync());await A.click('[data-acc]');await until(A,()=>!!document.querySelector('[data-f]'));await B.evaluate(()=>Cloud.sync());await until(B,()=>!!document.querySelector('[data-f]'));
const invita=async()=>{await apri(A);await A.click('[data-f]');await A.click('[data-linv]')};const annulla=()=>A.evaluate(()=>{Net.leave();closeAll()});
const menu=()=>B.evaluate(()=>{const t=document.querySelector('.tile.t-amici');return {hot:t.classList.contains('hot'),s:t.querySelector('span').textContent,dot:!$('playBtn').querySelector('.dot').hidden}});
/* 1: invito annullato mentre Marco ha davanti la richiesta */
await B.evaluate(()=>closeAll());await invita();ok('invito arrivato',await until(B,()=>$('linv').classList.contains('open')));
await annulla();ok('annullato: la richiesta si chiude da sola',await until(B,()=>!$('linv').classList.contains('open')),await B.textContent('#toast'));
await B.click('#playBtn');let m=await menu();ok('menu colorato',m.hot&&m.dot&&/^1 novità/.test(m.s),JSON.stringify(m));
await B.click('.tile.t-amici');await W(1500);let t=await txt(B);ok('dentro si capisce perché',/Per te Dario ti ha invitato alle \d\d:\d\d: l'invito è scaduto Invita/i.test(t.replace(/🇮🇹 ?/g,'')),t.slice(0,160));await B.screenshot({path:'out/ms_b.png'});
ok('niente a capo storti',await B.evaluate(()=>{const s=$('amici').querySelector('.sheet');return s.scrollWidth<=s.clientWidth}));
await B.evaluate(()=>{closeAll();$('playBtn').click()});m=await menu();ok('visto: non più colorato',!m.hot&&!m.dot,JSON.stringify(m));
await B.evaluate(()=>Cloud.sync());await B.reload();await W(2500);await apri(B);t=await txt(B);ok('la riga resta dopo la riapertura',/invito è scaduto/.test(t));
/* 2: «Invita» manda l'invito con lo stesso formato; Dario entra, e nessuno dei due resta con un invito perso */
await B.click('[data-mi]');ok('B invita, A lo riceve',await until(A,()=>$('linv').classList.contains('open')));await A.click('#linvGo');ok('partita iniziata',await until(A,()=>Net.live())&&await until(B,()=>Net.live()));await W(6000);
ok('accettato: nessun invito perso',await A.evaluate(()=>!(Cloud._dbg().acc.miss||[]).length&&!Cloud.pending())&&await B.evaluate(()=>!(Cloud._dbg().acc.miss||[]).length));
await A.evaluate(()=>{Net.leave()});await B.evaluate(()=>{Net.leave()});await W(800);
/* 3: rifiutato: nemmeno */
await B.evaluate(()=>closeAll());await invita();await until(B,()=>$('linv').classList.contains('open'));await B.click('#linvNo');await W(6500);ok('rifiutato: nessun invito perso',await B.evaluate(()=>!(Cloud._dbg().acc.miss||[]).length&&!Cloud.pending()));await annulla();
/* 4: menu già aperto quando arriva e sparisce l'invito; × toglie la riga */
await invita();await until(B,()=>$('linv').classList.contains('open'));await B.evaluate(()=>{Screens.close('linv');$('playBtn').click()});m=await menu();ok('invito valido: colorato',m.hot);await annulla();ok('menu aperto che si aggiorna',await until(B,()=>(Cloud._dbg().acc.miss||[]).length===1));m=await menu();ok('ancora colorato, con la riga dentro',m.hot);
await B.click('.tile.t-amici');await B.click('[data-mx]');await W(200);t=await txt(B);ok('× toglie la riga',!/scaduto/.test(t)&&await B.evaluate(()=>!Cloud.pending()),t.slice(0,90));
/* 5: invito scaduto da solo, visto solo ore dopo */
await B.evaluate(()=>{const D=Cloud._dbg(),f=D.data.friends[0];D.data.chIn.push({id:'vecchio',from:f.uid,to:D.acc.uid,fn:f.name,t:null,par:null,v:null,at:Date.now()-36e5,rv:null,rat:null,live:{code:'ABCD',mode:'501',legs:2}});store.set('cloudc',D.data)});await B.reload();await W(3000);
await B.evaluate(()=>$('playBtn').click());m=await menu();await B.click('.tile.t-amici');await W(300);t=await txt(B);ok('scaduto ad app chiusa',m.hot&&/invito è scaduto/.test(t),JSON.stringify(m)+t.slice(0,100));await B.evaluate(()=>document.querySelector('[data-mx]').click());
/* 6: vecchie risposte di prima della v146: non accendono la sezione a ogni avvio */
await B.evaluate(()=>{const D=Cloud._dbg(),f=D.data.friends[0];delete D.acc.rd;store.set('cloud',D.acc)});
await A.evaluate(()=>closeAll());await B.evaluate(async()=>{const D=Cloud._dbg();D.data.t=1;D.data.chOut=[{id:'v1',from:D.acc.uid,to:D.data.friends[0].uid,fn:'Marco',t:'bull',v:100,at:Date.now()-5*864e5,rv:50,rat:Date.now()-4*864e5}];store.set('cloudc',D.data)});
await B.reload();await W(3000);ok('segnato una volta per tutte',await B.evaluate(()=>Array.isArray(store.get('cloud').rd))&&!await B.evaluate(()=>Cloud.pending()));
console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
