/* Online: tiro al centro per decidere chi inizia, e tiri che arrivano subito dall'altra parte (serve l'emulatore) */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];const until=async(p,f,n=60)=>{for(let i=0;i<n;i++){if(await p.evaluate(f))return true;await W(150)}return false};
const mk=async(me,dv,blocca)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(8000);await c.addInitScript(n=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,fl:'🇮🇹',seenVer:999,nv:1,nq:1,bkr:1}))},me);const p=await c.newPage();p.letture=0;p.on('request',r=>{if(r.method()==='GET'&&/\/documents\/rooms\//.test(r.url()))p.letture++});if(blocca) await p.route(/Listen\/channel/,r=>r.abort());p.on('pageerror',e=>errs.push(me+': '+e.message));await p.goto('http://127.0.0.1:8765/?fb=local');await W(500);return p};
const entra=async(A,B)=>{await A.evaluate(()=>{closeAll();Net.open()});await A.click('#netBody label:has([value="301"])');await A.click('[data-n=host]');await until(A,()=>/^[A-Z0-9]{4}$/.test(document.querySelector('.ncode')?.textContent.trim()||''));const code=(await A.textContent('.ncode')).trim();await B.evaluate(c=>Net.openJoin(c),code);return await until(A,()=>Net.live())&&await until(B,()=>Net.live())};
/* tira come con il dito: la freccetta vola e il messaggio parte subito */
const tira=(p,l)=>p.evaluate(l=>new Promise(r=>{const f=()=>{if(S.pause||fly||S.P[S.cur].net) return setTimeout(f,30);const s=Array.isArray(l)?{x:l[0],y:l[1]}:spot(l);window.t0=Date.now();fly={x0:0,y0:H,tx:s.x,ty:s.y,t0:Clock.now(),d:240};emit('fly',{x:s.x,y:s.y});setTimeout(r,320)};f()}),l);
const st=p=>p.evaluate(()=>JSON.stringify([S.cur,S.first,!!S.bull,S.log,S.turn,S.P.map(q=>[q.name,q.score,q.st.darts])]));const pari=async(A,B)=>{for(let i=0;i<30;i++){if(await st(A)===await st(B))return true;await W(150)}return false};
const T=async(p,s)=>(await p.textContent(s)).replace(/\s+/g,' ');
/* gruppo 1: due telefoni aggiornati */
const uno=async()=>{const [A,B]=await Promise.all([mk('Dario',devices['iPhone 13']),mk('Marco',{...devices['iPhone SE'],viewport:{width:320,height:568}})]);
ok('collegati',await entra(A,B));ok('si parte dal tiro al centro',await A.evaluate(()=>!!S.bull&&S.cur===0)&&await B.evaluate(()=>!!S.bull&&S.cur===0));await W(500);
ok('annuncio',/Tiro al centro/.test(await T(B,'#toast'))&&/contro Dario/.test(await T(B,'#toast')),await T(B,'#toast'));ok('indicazioni',/Tira al centro: chi va più vicino/.test(await T(A,'#hint'))&&/Dario tira al centro/.test(await T(B,'#hint')),await T(B,'#hint'));await B.screenshot({path:'out/ob_1.png'});
/* pari: tutti e due nel 25 → si ritira, comincia l'altro */
await tira(A,[0,-11]);ok('la freccetta di A si vede da B',await until(B,()=>S.turn.length===1));await tira(B,[0,-12]);ok('pari',await until(A,()=>S.bull?.win===-1)&&/Si ritira/.test(await T(A,'#hint')));
ok('ritira prima B',await until(A,()=>S.bull&&S.bull.win==null&&S.cur===1)&&await until(B,()=>S.bull&&S.cur===1));await tira(B,[3,-3]);await until(A,()=>S.turn.length===1);
/* A chiude e riapre l'app proprio qui */
await A.reload();await W(900);await A.evaluate(()=>closeAll());ok('riaperta a metà del tiro al centro',await A.evaluate(()=>Net.live()&&!!S.bull&&S.cur===0&&S.turn.length===1));await tira(A,[0,40]);
ok('inizia B, più vicino',await until(A,()=>!S.bull&&S.first===1&&S.cur===1)&&await until(B,()=>!S.bull&&S.first===1&&S.cur===1));ok('non contano nelle statistiche',await A.evaluate(()=>S.bn===4&&S.P.every(p=>!p.st.darts)&&S.P.every(p=>p.score===301)));
/* partita: gli stessi tiri sui due telefoni, e quanto ci mettono */
await A.evaluate(()=>on('bull',()=>{}));for(const p of [A,B]) await p.evaluate(()=>{window.arr=[];const o=S.turn;setInterval(()=>{const n=S.log.reduce((a,l)=>a+l.ds.length,0)+(S.pause?0:S.turn.length);if(n!==window.n0){window.n0=n;arr.push(Date.now())}},8)});
const rit=[];for(const [x,y] of [[B,A],[A,B],[B,A],[A,B]]) for(const l of ['T20','19','T5']){const n=await y.evaluate(()=>S.P.reduce((a,p)=>a+p.st.darts,0));await tira(x,l);for(let i=0;i<100&&await y.evaluate(()=>S.P.reduce((a,p)=>a+p.st.darts,0))===n;i++) await W(10);rit.push(Date.now()-await x.evaluate(()=>t0))}
ok('stessa partita',await pari(A,B),await st(A));rit.sort((a,b)=>a-b);ok('arrivano subito (ms dal lancio al bersaglio dell\'altro)',rit[6]<800,rit.join(' '));
const l0=A.letture+B.letture;await W(8000);ok('il tavolo si rilegge poco',A.letture+B.letture-l0<=5,A.letture+B.letture-l0);
/* un tiro partito ma con l'app chiusa mentre la freccetta è in volo */
await until(B,()=>!S.pause&&!S.P[S.cur].net);await B.evaluate(()=>{const s=spot('T19');fly={x0:0,y0:H,tx:s.x,ty:s.y,t0:Clock.now()+5000,d:240};emit('fly',{x:s.x,y:s.y})});await W(400);await B.reload();await W(1500);await B.evaluate(()=>closeAll());ok('app chiusa con la freccetta in volo: il tiro resta',await until(B,()=>S.turn.length===1&&S.turn[0].l==='T19')&&await pari(A,B));
/* rete persa e ritrovata */
await B.context().setOffline(true);await tira(B,'20');await W(1500);await B.context().setOffline(false);ok('rete persa e ritrovata',await until(A,()=>S.turn.length===2,120)&&await pari(A,B));await tira(B,'20');
/* rivincita: di nuovo al centro, e tira prima l'altro */
for(const p of [A,B]) await until(p,()=>!S.pause);const chi=await A.evaluate(()=>S.cur);for(const p of [A,B]) await p.evaluate(()=>{S.P[S.cur].score=40;S.start=40});const X=await A.evaluate(()=>!S.P[S.cur].net)?A:B;await tira(X,'D20');ok('finita per tutti e due',await until(A,()=>S.done)&&await until(B,()=>S.done));await W(1500);
await A.evaluate(()=>{Ach.stop();Net.rematch()});ok('rivincita: tiro al centro, comincia Marco',await until(B,()=>!S.done&&!!S.bull&&S.P[S.cur].name==='Marco'&&!S.P[S.cur].net)&&await until(A,()=>!!S.bull&&S.P[S.cur].name==='Marco'));
await tira(B,[0,-3]);await tira(A,[0,60]);ok('inizia Marco',await until(A,()=>!S.bull&&S.P[S.cur].name==='Marco')&&await until(B,()=>!S.bull&&!S.P[S.cur].net));
await A.evaluate(()=>{Net.leave();App.defaultGame()});ok('chi resta lo sa subito',await until(B,()=>!Net.live()&&/ha lasciato la partita/.test($('toast').textContent),20),await T(B,'#toast'))};
/* gruppo 2: il canale non va (rete che lo blocca), e l'amico ha ancora la versione di prima */
const due=async()=>{const [A,B]=await Promise.all([mk('Piero',devices['Pixel 7'],true),mk('Gino',devices['Pixel 7'],true)]);
await B.route(/\/documents\/rooms\//,async r=>{const q=r.request();if(q.method()!=='PATCH') return r.continue();return r.continue({postData:q.postData().replace(/,\\"b\\":1,/,',')})});
ok('senza canale: collegati',await entra(A,B));ok('amico con la versione di prima: si inizia come prima',await A.evaluate(()=>!S.bull&&S.cur===0)&&await B.evaluate(()=>!S.bull&&S.cur===0&&S.P[0].net));
const rit=[];for(const l of ['T20','19','T5']){const n=await B.evaluate(()=>S.P.reduce((a,p)=>a+p.st.darts,0));await tira(A,l);for(let i=0;i<200&&await B.evaluate(()=>S.P.reduce((a,p)=>a+p.st.darts,0))===n;i++) await W(10);rit.push(Date.now()-await A.evaluate(()=>t0))}
await tira(B,'T1');ok('senza canale funziona lo stesso',await until(A,()=>S.turn.length===1&&S.cur===1)&&await pari(A,B),rit.join(' '))};
await Promise.all([uno(),due()]);
console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
