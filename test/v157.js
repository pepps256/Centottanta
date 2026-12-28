/* Bull lampo conta i centri; «Quattro chiusure» dice quali hai chiuso; partita veloce: con più set solo 3 o 4 leg */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([devices['Pixel 7'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(6000);await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
const run=ms=>p.clock.runFor(ms),T=async s=>(await p.textContent(s)).replace(/\s+/g,' '),tira=async L=>{await p.evaluate(L=>{for(const l of L){const s=spot(l);land(s.x,s.y)}},L);await run(100)};
const largo=s=>p.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth<=e.clientWidth},s);
/* ---- bull ---- */
const dk='20261229';await p.clock.install({time:new Date(2026,11,29,21,30)});await p.goto('http://127.0.0.1:8765/');await W(300);await run(900);
ok(k+' il gioco del giorno non cambia',await p.evaluate(()=>Social.daily('20261229').t.id==='lb2'&&Social.daily('20261228').t.id==='ld'&&Social.daily('20261231').t.id==='lc'));
await p.evaluate(()=>$('dailyBtn').click());await run(300);let t=await T('#dailyTop');ok(k+' spiegazione',/Conta quante ne centri: valgono sia il 25 sia il Bull/.test(t)&&!/vale 25|punti/.test(t),t.slice(0,190));
await p.click('#dailyPlay');await run(400);await tira(['25','Bull','20']);t=await T('#players')+' '+await T('#slots');ok(k+' durante la prova',/2 ?centri · 9 freccette rimaste/.test(t)&&/25 ?centro ?Bull ?centro ?20 ?mancato ?2 ?centri/.test(t)&&!/ pt/.test(t),t);await p.screenshot({path:'out/b_g'+k+'.png'});
await run(3000);await tira(['Bull','1','1']);await run(3000);
await p.evaluate(dk=>{const G=JSON.parse(JSON.stringify(S));G.cfg.sub='lb';delete G.P[0].hits;G.P[0].score=125;G.P[0].cv=[0,25,75,75,125,125,125];S=G;store.set('game',G);const P=Prof.get('Piero');P.daily[dk].t='lb';P.train.lb=300;Prof.save()},dk);
await p.reload();await W(300);await run(900);await p.evaluate(()=>closeAll());ok(k+' prova a metà convertita',await p.evaluate(dk=>S.cfg.sub==='lb2'&&S.P[0].hits===3&&S.P[0].cv.join()==='0,1,2,2,3,3,3'&&Prof.get('Piero').daily[dk].t==='lb2',dk));
await run(500);await tira(['25','1','1']);await run(3000);await tira(['1','25','1']);await run(1800);await p.evaluate(()=>Ach.stop());t=await T('#sum');ok(k+' riepilogo',/5 ?centri su 12 · oggi/.test(t)&&!/punti/.test(t),t.slice(0,220));await p.screenshot({path:'out/b_s'+k+'.png'});
ok(k+' record nuovo, il vecchio non confonde',await p.evaluate(()=>{const P=Prof.get('Piero');return P.train.lb2===5&&P.pace.lb2.c.join()==='0,1,2,2,3,3,3,4,4,4,4,5,5'}));
await p.evaluate(()=>{closeAll();Social.openDaily()});await run(300);t=await T('#daily');ok(k+' sfida del giorno',/5 su 12il tuo risultato/.test(t)&&/5 su 12il tuo record/.test(t)&&/Bull lampogiocata una volta5 su 12/.test(t)&&!/300/.test(t),t.slice(0,420));
await p.evaluate(dk=>{closeAll();const G=JSON.parse(JSON.stringify(S));G.cfg.sub='lb';S=G;store.set('game',G);const P=Prof.get('Piero');P.daily[dk]={t:'lb',v:175};delete P.train.lb2;Prof.save()},dk);await p.reload();await W(300);await run(900);
ok(k+' ultima prova finita: punti → centri',await p.evaluate(dk=>{const P=Prof.get('Piero');return P.daily[dk].t==='lb2'&&P.daily[dk].v===5&&P.train.lb2===5},dk));
ok(k+' sfida vecchia di un amico: a punti',await p.evaluate(()=>{closeAll();Screens.startTraining('lb',{kind:'challenge',chal:{from:'Dario',v:30,t:'lb'}});const s=spot('Bull');land(s.x,s.y);return S.P[0].score===50&&!S.rec}));
/* ---- quattro chiusure ---- */
await p.clock.setFixedTime(new Date(2026,11,31,21,30));await p.clock.install({time:new Date(2026,11,31,21,30)}).catch(()=>{});
await p.evaluate(()=>{closeAll();stopCpu();newGame({mode:'train',sub:'lc',kind:'daily',day:'20261231',par:{c:[47,79,85,130]},names:['Piero']})});await run(300);
const turno=async L=>{await tira(L);await run(3500)};
await turno(['7','D20']);await turno(['T19','D11']);await turno(['T20','5','1']);await turno(['T20','T20','D5']);await run(1500);await p.evaluate(()=>Ach.stop());t=await T('#sum');ok(k+' quali chiusure',/3 ?chiusure su 4 · oggi/.test(t)&&/47 ✓\s*79 ✓\s*85 ✗\s*130 ✓/.test(t),t.slice(0,260));ok(k+' chiusure: tutto in larghezza',await largo('#sum .sheet'));await p.screenshot({path:'out/c_s'+k+'.png'});
ok(k+' sballato e ultimo colpo non in doppio: non chiuse',await p.evaluate(()=>lcList({cfg:{par:{c:[47,79,85,130]}},log:[{ds:['7','20','20']},{ds:['T20','T20']},{ds:['T15','D20']},{ds:['T20','20','Bull']}]}).map(x=>+x.ok).join())==='0,0,1,1');
/* ---- partita veloce ---- */
const vis=()=>p.evaluate(()=>[1,2,3,4].filter(n=>$('lg'+n).parentElement.offsetWidth).join('')+' '+document.querySelector('input[name=legs]:checked').value);
await p.evaluate(()=>{closeAll();SET.qk={mode:'501',lvl:1,legs:2,sets:1,dout:true,diff:1};Screens.setup()});await run(300);ok(k+' un set: 1-4 leg',await vis()==='1234 2',await vis());
await p.click('label:has(#st2)');ok(k+' due set: solo 3 e 4',await vis()==='34 3',await vis());ok(k+' nota',/vince prima 3 leg; la partita a chi vince prima 2 set/.test(await T('#fmtNote')));await p.evaluate(()=>$('fmtNote').scrollIntoView({block:'center'}));await p.screenshot({path:'out/q_'+k+'.png'});
await p.click('label:has(#st3)');await p.click('label:has(#st1)');ok(k+' di nuovo un set: torna la scelta',await vis()==='1234 2',await vis());
await p.click('label:has(#st3)');await p.click('label:has(#lg4)');await p.click('label:has(#st1)');ok(k+' scelto 4: resta 4',await vis()==='1234 4',await vis());
await p.click('label:has(#st2)');await p.evaluate(()=>$('sf').requestSubmit());await run(300);ok(k+' parte con 4 leg e 2 set',await p.evaluate(()=>S.cfg.legs===4&&S.cfg.sets===2));
await p.evaluate(()=>{closeAll();stopCpu();SET.qk={mode:'501',lvl:1,legs:2,sets:3,dout:true,diff:1};saveSet();Screens.setup()});await run(200);ok(k+' scelta vecchia 2 leg e 3 set: diventa 3',await vis()==='34 3'&&await p.isChecked('#st3'));
await p.evaluate(()=>localStorage.removeItem('fr-game'));await p.reload();await W(300);await run(900);ok(k+' partita pronta all\'apertura',await p.evaluate(()=>S.cfg.ready&&S.cfg.legs===3&&S.cfg.sets===3));
await c.close()}));console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
