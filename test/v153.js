/* obiettivo «Six seven»: 67 leg chiuse da 67 o da 167 */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([devices['Pixel 7'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(6000);await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(500);
const n=()=>p.evaluate(()=>Prof.get('Piero').o?.six7||0);
/* chiusure vere, freccetta per freccetta; una lista per ogni leg. Le partite sono al meglio delle leg date */
const gioca=(L,o={})=>p.evaluate(async([L,o])=>{Ach.stop();closeAll();stopCpu();Clock.clear(timer);newGame({mode:'501',dout:true,diff:1,kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,legs:L.length,first:0,...o});Clock.clear(timer);
 for(const [s,t] of L){stopCpu();Clock.clear(timer);S.cur=0;S.turn=[];S.pause=false;S.P[0].score=S.start=s;for(const l of t.split(' ')){const q=spot(l);land(q.x,q.y)}stopCpu();if(S.done)break;Clock.clear(timer);if(S.P[0].score!==0&&!S.pause)continue;newLeg()}
 return {done:S.done,w:S.winner}},[L,o]);
const A=[67,'T17 D8'],C=[167,'T20 T19 Bull'];let r;
r=await gioca([A,C,[66,'T10 D18'],[170,'T20 T20 Bull']]);ok(k+' 67 e 167 contano, 66 e 170 no',r.done&&r.w===0&&await n()===2,JSON.stringify([r,await n()]));
await gioca([A],{diff:0});ok(k+' mano ferma: non conta',await n()===2);await gioca([A],{dout:false});ok(k+' senza doppio finale: non conta',await n()===2,await n());
await W(1500);await p.evaluate(()=>{const P=Prof.get('Piero');P.o.six7=65;P.ach={};Prof.save()});await gioca([A]);await W(1300);ok(k+' a 66 non ancora',await n()===66&&!await p.evaluate(()=>'six7' in Prof.get('Piero').ach));
ok(k+' in corso nel riepilogo',/Six seven/.test(await p.textContent('#sumBody'))&&/66/.test(await p.textContent('#sumBody')));
await gioca([C]);await W(1300);let all='';for(let i=0;i<8;i++){const t=await p.evaluate(()=>document.querySelector('#medal .mtx')?.textContent);if(!t)break;all+=t+' | ';if(/Six seven/.test(t)){await W(900);await p.screenshot({path:'out/s7_'+k+'.png'})}else await W(700);await p.click('#medal .go');await W(350)}
ok(k+' alla 67ª obiettivo e festa',await p.evaluate(()=>Prof.get('Piero').ach.six7>0)&&/Six seven/.test(all),all);
/* partenza dalle partite conservate, una volta sola */
const h=(co,d)=>({d,m:'501',avg:60,w:1,darts:30,pts:600,vs:'CPU',s:[1,0],v:[['tricolore',30,600,100,0,0,2,1,co,15],['laguna',30,400,60,0,0,0,0,67,0]]});
await p.evaluate(H=>{const P=Prof.get('Piero');P.hist=H;P.o={acq:{167:1}};P.ach={};Prof.save()},[h(67,1),h(167,2),h(120,3),h(67,4),{d:5,m:'501',avg:50,w:0,darts:9,pts:100}]);await p.reload();await W(500);ok(k+' recupero dalle partite conservate',await n()===3,await n());
await p.reload();await W(500);ok(k+' una volta sola',await n()===3);
await p.evaluate(()=>{const P=Prof.get('Piero');P.hist=[];P.o={};Prof.save()});await p.reload();await W(500);ok(k+' profilo vuoto: zero',await n()===0);
await p.evaluate(()=>{Prof.get('Piero').o={six7:12};Prof.save();closeAll();Screens.myProfile('ob')});await W(200);ok(k+' nel profilo',/Six seven.*?Chiudi 67 leg da 67 o da 167/.test((await p.textContent('#prof, body')).replace(/\s+/g,' '))&&await p.evaluate(()=>Ach.LIST.length)===37);
await c.close()}));console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
