/* obiettivi «Triplete» (150 con tre Bull) e «Capolavoro» (9 darter finito così), giocando le freccette una per una */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([devices['iPhone 13'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(600);
/* turni miei; la CPU fa sempre tre 1. Restituisce gli obiettivi nuovi */
const leg=(turni,o={})=>p.evaluate(async([T,o])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));Ach.stop();closeAll();const P=Prof.get('Piero');P.ach={};P.o={};P.g.nine=0;newGame({mode:o.mode||'501',dout:o.dout!==false,diff:o.diff??1,kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});
 const th=l=>{const q=spot(l);land(q.x,q.y)};for(const t of T){for(const l of t.split(' '))th(l);if(S.done)break;Clock.clear(timer);nextTurn();stopCpu();for(let i=0;i<3;i++)land(spot('1').x,spot('1').y);Clock.clear(timer);nextTurn()}
 await w(50);return {done:S.done,w:S.winner,ach:Object.keys(Prof.get('Piero').ach)}},[turni,o]);
const T='T20 T20 T20',B='Bull Bull Bull';const has=(r,...x)=>['triplete','capolav'].every(i=>r.ach.includes(i)===x.includes(i));
let r=await leg([T,'T19 T19 T19',B]);ok(k+' 180, 171, 150: tutti e due, più la leg perfetta',r.w===0&&has(r,'triplete','capolav')&&r.ach.includes('perfetta'),r.ach.join());
await W(2300);const seen=[];let all='';for(let i=0;i<12;i++){const t=await p.evaluate(()=>document.querySelector('#medal h2')?.textContent);if(!t)break;seen.push(t);all+=await p.textContent('#medal .mtx')+' | ';if(/Triplete|Capolavoro/.test(await p.textContent('#medal .mtx')))await p.screenshot({path:'out/ob_'+k+'.png'});await W(700);await p.click('#medal .go');await W(350)}ok(k+' festa per tutti e due',/Triplete/.test(all)&&/Capolavoro/.test(all),all);
r=await leg(['T19 T19 T19',T,B]);ok(k+' anche 171, 180, 150',has(r,'triplete','capolav'));
r=await leg([T,'T20 T20 T19','T20 T20 D12']);ok(k+' 9 darter ma con altra chiusura: nessuno dei due',r.w===0&&has(r));
r=await leg([T,T,'T20 T19 D12']);ok(k+' 9 darter classico: nessuno dei due',r.w===0&&r.ach.includes('perfetta')&&has(r));
r=await leg([T,'T19 T19 T19','Bull Bull 25']);ok(k+' leg non finita: niente',!r.done&&has(r));
r=await leg([T,'T20 20 20','T17 10 10',B]);ok(k+' 150 in 12 freccette: solo Triplete',r.w===0&&has(r,'triplete'),r.ach.join());
r=await leg(['T20 20 20',B],{mode:'301'});ok(k+' 301 con 201 rimasti: tre Bull non chiudono',!r.done&&has(r));
r=await leg(['T20 T17 D20',B],{mode:'301'});ok(k+' 301: 151 e poi 150 vale per Triplete',r.w===0&&has(r,'triplete'),JSON.stringify(r));
r=await leg([T,'T19 T19 T19',B],{diff:0});ok(k+' con la mano ferma non vale',has(r));
await p.evaluate(()=>{Ach.stop();closeAll();const P=Prof.get('Piero');P.ach={};P.o={triplete:1};Screens.myProfile('ob')});await W(300);await p.getByText('Triplete',{exact:true}).first().scrollIntoViewIfNeeded();await W(150);await p.screenshot({path:'out/obl_'+k+'.png'});
await c.close()}));console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message);process.exit(1)});
