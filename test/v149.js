/* Triplete e Capolavoro fatti prima della v142: si ritrovano dalle partite conservate, una volta sola e senza regalarli */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(6000);await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(500);
/* gioca davvero una leg, poi riporta il profilo a com'era con una versione precedente */
const gioca=(T,o={})=>p.evaluate(([T,o])=>{Ach.stop();closeAll();const P=Prof.get('Piero');P.ach={};P.o={};P.hist=[];P.g.nine=0;newGame({mode:'501',dout:true,diff:o.diff??1,kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});
 for(const t of T){for(const l of t.split(' ')){const q=spot(l);land(q.x,q.y)}if(S.done)break;Clock.clear(timer);nextTurn();stopCpu();for(let i=0;i<3;i++){const q=spot('1');land(q.x,q.y)}Clock.clear(timer);nextTurn()}return S.done},[T,o]);
const prima=(o={})=>p.evaluate(o=>{Ach.stop();closeAll();const P=Prof.get('Piero');delete P.tri;for(const k of ['triplete','capolav']){delete P.ach[k];delete P.o[k]}const h=P.hist.at(-1);if(h){h.d-=864e5;if(P.ach.occhi)P.ach.occhi=h.d+500;if(o.old) delete h.v}
 if(o.altra) newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});if(o.noBull){delete P.ach.occhi;delete P.o.occhi}Prof.save();return h?.d},o);
const apri=async()=>{await p.reload();await W(2700);return p.evaluate(()=>{const P=Prof.get('Piero');return {a:['triplete','capolav'].filter(i=>i in P.ach),d:P.ach.triplete,festa:$('medal')?.textContent||''}})};
const N=['T20 T20 T20','T19 T19 T19','Bull Bull Bull'];
await gioca(N);await W(900);let d=await prima({altra:1}),r=await apri();ok('dalle cifre della partita: tutti e due, con la data vera e la festa',r.a.length===2&&r.d===d&&/Triplete|Capolavoro/.test(r.festa),JSON.stringify(r));await p.screenshot({path:'out/rec.png'});
await p.evaluate(()=>Ach.stop());r=await apri();ok('una volta sola',r.a.length===2&&!r.festa);
await gioca(N);await W(900);await prima({altra:1,old:1});r=await apri();ok('partita più vecchia, senza cifre: 9 freccette e tre Bull',r.a.length===2,JSON.stringify(r));
await gioca(N);await W(900);await prima();r=await apri();ok('dall\'ultima partita',r.a.length===2,JSON.stringify(r));
await gioca(['T20 T20 T20','T20 20 20','T17 10 10','Bull Bull Bull']);await W(900);await prima({altra:1});r=await apri();ok('150 in 12 freccette: solo Triplete',r.a.join()==='triplete',JSON.stringify(r));
await gioca(['T20 T20 T20','T19 T19 T19','T20 T18 D18']);await W(900);await prima({altra:1});r=await apri();ok('150 con T20 T18 D18: niente',!r.a.length,JSON.stringify(r));
await gioca(N,{diff:0});await W(900);await prima();r=await apri();ok('mano ferma: niente',!r.a.length,JSON.stringify(r));
await p.evaluate(()=>{const P=Prof.get('Piero');P.hist=[];P.ach={};P.o={};delete P.tri;Prof.save();App.defaultGame()});r=await apri();ok('profilo vuoto: niente',!r.a.length&&!r.festa);
console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
