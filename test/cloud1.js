const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
const URL='http://127.0.0.1:8765/?fb=local';
(async()=>{const b=await chromium.launch();
const mk=async(name,fl)=>{const c=await b.newContext({...devices['iPhone 13']});
  await c.addInitScript(([n,f])=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,fl:f,seenVer:999}))},[name,fl]);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push('console: '+m.text())});
  await p.goto(URL);await W(800);return p};
const A=await mk('Dario','🇮🇹'),B=await mk('Marco','🇪🇸');
// statistiche finte per A
await A.evaluate(()=>{const P=Prof.get(SET.me);Object.assign(P.g,{games:12,wins:8,darts:900,pts:18000,t180:3,t140:9,t100:20,dAtt:50,dHit:18,hiCo:121,bestLeg:15,best:180});P.train.t20=320;P.dbl={D16:[20,8],D20:[10,3]};P.heat={T20:40,'20':60,'1':20};P.hist.push({d:Date.now(),m:'501',avg:61.2,w:1,darts:30,pts:501,da:3,dh:1,vs:'CPU <b>x</b>'});Prof.save()});
const amici=async p=>{await p.evaluate(()=>$('playBtn').click());await W(200);await p.click('.tile[data-t=amici]');await W(300)};
await amici(A);console.log('A prima:',(await A.textContent('#amiciBody')).replace(/\s+/g,' ').slice(0,120));
await A.click('[data-c=on]');await W(2500);
const codeA=(await A.textContent('.mycode b')).trim();console.log('codice A',codeA);
await A.screenshot({path:D+'c_a1.png'});
await amici(B);await B.click('[data-c=on]');await W(2500);
await B.fill('#fcIn',codeA.toLowerCase());await B.click('[data-c=add]');await W(2500);
console.log('B msg:',await B.textContent('#fcMsg'),'| attesa:',(await B.textContent('#amiciBody')).includes('In attesa'));
await A.evaluate(()=>Cloud.sync());await W(500);
console.log('A richieste:',(await A.textContent('#amiciBody')).replace(/\s+/g,' ').match(/Per te.{0,60}/)?.[0],'| dot',await A.isVisible('#playBtn .dot'));
await A.screenshot({path:D+'c_a2.png'});
await A.click('[data-acc]');await W(2500);
await B.evaluate(()=>Cloud.sync());await W(500);
console.log('B amici:',(await B.textContent('#amiciBody')).replace(/\s+/g,' ').match(/Dario.{0,80}/)?.[0]);
await B.click('[data-f]');await W(600);
console.log('B profilo A:',(await B.textContent('#fpBody')).replace(/\s+/g,' ').slice(0,300));
console.log('xss tag presente?',await B.evaluate(()=>!!document.querySelector('#fpBody td.vs b')));
await B.screenshot({path:D+'c_b_prof.png',fullPage:false});
// B sfida A a Bull lampo
await B.click('[data-sfida]');await W(200);await B.click('#fpGames [data-g=lb2]');await W(600);
console.log('B gioca:',await B.evaluate(()=>S.cfg.sub+' '+JSON.stringify(S.cfg.cloud)));
const throwAll=async(p,x,y)=>p.evaluate(async([x,y])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<300&&!S.done;i++){if(S.pause){await W(200);continue}land(x,y);await W(250)}return S.done},[x,y]);
console.log('fatto',await throwAll(B,0,10));await W(1500);
console.log('B riepilogo:',(await B.textContent('#sumBody')).replace(/\s+/g,' ').slice(0,250));
await W(1500);
await A.evaluate(()=>Cloud.sync());await W(800);
console.log('A dot',await A.isVisible('#playBtn .dot'),'| amici:',(await A.textContent('#amiciBody')).replace(/\s+/g,' ').match(/Per te.{0,80}/)?.[0]);
await A.screenshot({path:D+'c_a3.png'});
await A.click('#amiciBody [data-play]');await W(600);
console.log('A gioca:',await A.evaluate(()=>S.cfg.kind+' '+S.cfg.sub+' '+JSON.stringify(S.cfg.chal)));
console.log('fatto',await throwAll(A,0,0));await W(1500);
console.log('A riepilogo:',(await A.textContent('#sumBody')).replace(/\s+/g,' ').slice(0,300),'| riprova visibile',await A.isVisible('#sumAgain'));
await W(1500);
await B.evaluate(()=>{Screens.closeAll();Cloud.open()});await W(2500);
await B.click('[data-f]');await W(800);
console.log('B sfide:',(await B.textContent('#fpBody')).replace(/\s+/g,' ').match(/Le vostre sfide.{0,120}/)?.[0]);
await B.screenshot({path:D+'c_b_res.png'});
// classifica sfida del giorno: A gioca la sfida di oggi
await A.evaluate(()=>{Screens.closeAll();Social.playDaily()});await W(500);
await throwAll(A,0,-100);await W(2500);
await B.evaluate(()=>Cloud.sync());await W(500);
await B.evaluate(()=>{Screens.closeAll();Social.openDaily()});await W(300);
console.log('B classifica:',(await B.textContent('#dailyBody')).replace(/\s+/g,' ').match(/Classifica di oggi.{0,80}/)?.[0]);
{const w=(await B.textContent('#dailyBody')).replace(/\s+/g,' ').match(/Classifica della settimana.{0,90}/)?.[0]||'';console.log((/Classifica della settimana ?1.*punti/.test(w)?'ok ':'NO ')+' B classifica della settimana:',w)}

// B sfida A a Tripli 20 senza rete: la sfida parte quando torna la rete
await B.evaluate(()=>{Screens.closeAll();Cloud.open()});await W(1500);await B.click('[data-f]');await W(500);
await B.click('[data-sfida]');await B.click('#fpGames [data-g=t20]');await W(500);
await B.context().setOffline(true);
console.log('fatto',await throwAll(B,0,-100));await W(1500);
console.log('B offline riepilogo:',(await B.textContent('#sumBody')).replace(/\s+/g,' ').match(/Sfida inviata.{0,30}/)?.[0],'| coda',await B.evaluate(()=>Cloud._dbg().acc.out.length));
await B.context().setOffline(false);console.log('sync:',await B.evaluate(()=>Cloud.sync().then(()=>'ok',e=>'ERR '+e.message+' '+e.status)));console.log('cfg',await B.evaluate(()=>JSON.stringify(S.cfg.cloud)+' '+S.cfg.sub));await W(1000);
console.log('coda dopo',await B.evaluate(()=>Cloud._dbg().acc.out.length),await B.evaluate(()=>JSON.stringify(Cloud._dbg().data.chOut.map(c=>c.t+':'+c.v))));
await A.evaluate(()=>{Screens.closeAll();Cloud.open()});await W(2500);
await A.click('#amiciBody [data-play]');await W(500);
await A.evaluate(()=>$('quitBtn').click());await A.evaluate(()=>$('quitBtn').click());await W(1500);
await B.evaluate(()=>{Screens.closeAll();Cloud.open()});await W(2500);await B.click('[data-f]');await W(800);
console.log('B dopo abbandono di A:',(await B.textContent('#fpBody')).replace(/\s+/g,' ').match(/Le vostre sfide.{0,140}/)?.[0]);
// testo profilo: tolgo l'amico
await B.click('[data-drop]');await B.click('[data-drop]');await W(2500);
console.log('B amici dopo rimozione:',(await B.textContent('#amiciBody')).replace(/\s+/g,' ').match(/Dario.{0,40}/)?.[0]);
console.log('errs A',A.errs,'B',B.errs);
await b.close();})();
