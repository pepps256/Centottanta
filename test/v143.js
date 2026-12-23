/* «Nella storia»: 9 darter nella finale di un torneo; non in un altro turno, non con la mano ferma, non in partita veloce */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
const mk=async()=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(600);return p};
/* gioca il torneo: i turni normali si vincono con una chiusura da 40; nel turno «nine» si fa prima una leg in 9 freccette. lose: quella partita poi si perde */
const p=await mk();
const torneo=(lv,nine,o={})=>p.evaluate(async([lv,nine,o])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),th=l=>{const s=spot(l);land(s.x,s.y)};
 Ach.stop();closeAll();SET.diff=o.diff??1;const P=Prof.get('Piero');P.ach={};P.o={};P.g.nine=0;P.tour=null;Tour.open();document.querySelector(`[data-lv=${lv}]`).click();const t=P.tour,n=Math.log2(t.draw.length);let last;
 for(let r=0;r<n;r++){Ach.stop();closeAll();Tour.play();stopCpu();delete S.bull;setFirst(0);stopCpu();if(o.diff!=null)S.cfg.diff=o.diff;const k=nine<0?n+nine:nine;
  if(r===k){for(const x of ['T20 T20 T20','T20 T20 T20','T20 T19 D12']){x.split(' ').forEach(th);if(x[8]==='D'||S.done)break;Clock.clear(timer);nextTurn();stopCpu();for(let i=0;i<3;i++)th('1');Clock.clear(timer);nextTurn();stopCpu()}
   if(!S.done){Clock.clear(timer);newLeg();stopCpu()}}
  if(!S.done){const i=r===k&&o.lose?1:0;Clock.clear(timer);S.turn=[];S.pause=false;setFirst(i);stopCpu();S.P[i].legs=S.cfg.legs-1;S.P[i].sets=S.cfg.sets-1;S.P[i].score=40;S.start=40;th('D20')}
  last={done:S.done,win:S.winner===0};await w(30);if(!last.win)break}
 return {...last,rounds:n,champ:!!t.champ,out:!!t.out,round:t.round,storia:'storia' in P.ach,o:P.o.storia||0,nine:P.g.nine}},[lv,nine,o]);
let r;
for(const lv of ['bar','reg','naz','mondo']){r=await torneo(lv,-1);ok(lv+': 9 darter in finale',r.champ&&r.nine===1&&r.storia,JSON.stringify(r))}
r=await torneo('naz',-2);ok('in semifinale non vale',r.champ&&r.nine===1&&!r.storia,JSON.stringify(r));
r=await torneo('mondo',-1,{lose:true});ok('vale anche se la finale si perde',!r.champ&&r.out&&r.nine===1&&r.storia,JSON.stringify(r));
r=await torneo('reg',-1,{diff:0});ok('con la mano ferma non vale',r.champ&&!r.storia,JSON.stringify(r));
ok('nella lista del profilo',await p.evaluate(()=>{Ach.stop();closeAll();Screens.myProfile('ob');return /Nella storia/.test($('meAch').textContent)}));
console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message);process.exit(1)});
