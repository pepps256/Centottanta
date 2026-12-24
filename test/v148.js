/* classifica della settimana, bilancio, elenco completo delle partite, notizie nei tornei piccoli */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([devices['iPhone 13'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});c.setDefaultTimeout(6000);await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1,nq:1,bkr:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
/* mercoledì 6 gennaio 2027, ore 12: la sfida in corso è quella di martedì 5 */
const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-06T12:00:00'));p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(600);
const N=x=>x.replace(/\s+/g,' ').trim();
ok(k+' senza amici niente classifica',await p.evaluate(()=>{closeAll();Social.openDaily();return !/settimana/.test($('dailyBody').textContent)}));
const w=await p.evaluate(()=>{const T={};const day=(P,k,q)=>{const t=Social.daily(k).t,hi=t.better==='hi';P[k]={t:t.id,v:hi?100-q*10:10+q}}; // q: 0 = il migliore
 const A={},M={},G={};
 day(A,'20270104',0);day(M,'20270104',1);day(G,'20270104',2); // lunedì: Piero 3, Marco 2, Giulia 1
 day(A,'20270105',1);day(M,'20270105',1);A['20270105'].v=M['20270105'].v; // martedì: pari, 3 a testa
 G['20270105']={t:Social.daily('20270105').t.id,v:null}; // abbandonata: niente punti
 day(M,'20270103',0);day(A,'20270103',1);day(M,'20261228',0);day(M,'20261227',0); // domenica e lunedì della settimana prima; il 27 è fuori
 Prof.get('Piero').daily=A;Cloud.week=()=>[{name:'Marco',daily:M},{name:'Giulia',daily:G}];closeAll();Social.openDaily();return $('dailyBody').innerText});
ok(k+' classifica della settimana',/Classifica della settimana 1 Piero 2 sfide · 2 vinte 6 punti 2 Marco 2 sfide · una vinta 5 punti 3 Giulia una sfida 1 punto Ogni giorno/.test(N(w)),N(w).slice(0,330));
ok(k+' settimana scorsa',/Settimana scorsa: ha vinto Marco, 6 punti\./.test(N(w)));
await p.locator('#dailyBody h3',{hasText:'settimana'}).scrollIntoViewIfNeeded();await p.screenshot({path:'out/set_'+k+'.png'});
/* lunedì prima delle 20 vale ancora la settimana prima, dopo si riparte */
await p.clock.setFixedTime(new Date('2027-01-11T19:00:00'));const s1=await p.evaluate(()=>{Social.openDaily();return $('dailyBody').innerText});await p.clock.setFixedTime(new Date('2027-01-11T20:30:00'));const s2=await p.evaluate(()=>{Social.openDaily();return $('dailyBody').innerText});
ok(k+' si riparte lunedì alle 20',/Piero 2 sfide/.test(N(s1))&&!/2 sfide/.test(N(s2))&&/Settimana scorsa: hai vinto tu, 6 punti/.test(N(s2)),N(s2).slice(0,200));
/* bilancio e partite: storico vecchio, senza i nuovi conteggi */
await p.evaluate(()=>{closeAll();const P=Prof.get('Piero'),t=Date.now()-1e10,r=(i,vs,w,x={})=>({d:t+i*36e5,m:'501',avg:60,w,darts:30,pts:600,da:5,dh:2,vs,s:w?[2,1]:[1,2],...x});P.hist=[];
 for(let i=0;i<50;i++) P.hist.push(r(i,i%2?'CPU media':'CPU forte',i%5?1:0));
 for(let i=50;i<70;i++) P.hist.push(r(i,OPP[i%7].n+' (torneo)',i%3?1:0,{tl:'bar',tr:'Finale'}));
 for(let i=70;i<75;i++) P.hist.push(r(i,'Marco (online)',1,{ou:'x'}));
 delete P.vs;delete P.vsa;delete P.cv;P.g.games=75;P.g.wins=50;Prof.save();Screens.myProfile('pa')});
const q=()=>p.evaluate(()=>({h:$('hPane').querySelector('h3').textContent,n:$('hPane').querySelectorAll('.hmx').length,f:[...$('hPane').querySelectorAll('[data-hk]')].map(x=>x.textContent).join(),more:$('hPane').querySelector('[data-hmore]')?.textContent||''}));
let h=await q();ok(k+' 30 alla volta',h.h==='Ultime 30 partite'&&h.n===30&&h.f==='Tutte,Veloci,Tornei,Online'&&h.more==='Mostra altre 30',JSON.stringify(h));
await p.screenshot({path:'out/par_'+k+'.png'});
await p.click('[data-hmore]');await p.click('[data-hmore]');h=await q();ok(k+' tutte',h.h==='75 partite'&&h.n===75&&!h.more,JSON.stringify(h));
await p.click('[data-hk=tour]');h=await q();ok(k+' solo tornei',h.n===20&&h.h==='20 partite'&&await p.evaluate(()=>[...document.querySelectorAll('#hPane .hmx')].every(x=>x.querySelector('.cup'))),JSON.stringify(h));await p.click('[data-hk=online]');h=await q();ok(k+' solo online',h.n===5);
await p.locator('#hPane .hmx summary').first().click();ok(k+' una partita si apre ancora',await p.evaluate(()=>/Finita alle/.test($('hPane').querySelector('.hmx[open]')?.textContent||'')));
await p.click('#balD summary');const bl=()=>p.evaluate(()=>[...$('balB').querySelectorAll('.hm')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
let B=await bl();ok(k+' bilancio',B[0]==='Medio 25 partite · tua media 60.0 20–5'&&B[1]==='Forte 25 partite · tua media 60.0 20–5'&&B.length===9,JSON.stringify(B.slice(0,4)));
await p.locator('#balD').scrollIntoViewIfNeeded();await p.screenshot({path:'out/bil_'+k+'.png'});ok(k+' niente fuori dai bordi',await p.evaluate(()=>{const s=$('me').querySelector('.sheet');return s.scrollWidth<=s.clientWidth}));
/* una partita nuova si aggiunge una volta sola, anche quando l'elenco è pieno */
await p.evaluate(()=>{closeAll();newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});stopCpu();S.P[0].score=40;S.start=40;const q=spot('D20');land(q.x,q.y)});await W(300);
ok(k+' si aggiorna',await p.evaluate(()=>{const x=Prof.get('Piero').cv[1];return x.w===21&&x.l===5&&x.d===25*30+1}),await p.evaluate(()=>JSON.stringify(Prof.get('Piero').cv)));
/* precedenti già contati prima della v148: vinte e perse restano, si aggiunge la media */
ok(k+' precedenti conservati',await p.evaluate(()=>{const P=Prof.get('Piero'),id=OPP[0].id;P.vs={[id]:{n:OPP[0].n,w:9,l:4}};delete P.vsa;const x=Tour.balance(P);return x.length===1&&x[0].w===9&&x[0].l===4&&x[0].d>0&&Tour.balance(P)[0].d===x[0].d}));
/* notizie nei tornei piccoli */
const nw=await p.evaluate(()=>{Ach.stop();const out={err:[],up:0,top:0,ex:''},P=Prof.get('Piero');for(const lv of ['bar','reg','naz']) for(let g=0;g<12;g++){P.tour=null;closeAll();Tour.open();document.querySelector(`[data-lv=${lv}]`).click();
 for(let r=0;r<4;r++){const t=P.tour;if(!t||t.done) break;const x=[...document.querySelectorAll('#tourBody .tnw li')].map(e=>e.innerText),last=t.draw.length>>(r+1)===1;
  if(!r&&(x.length!==1||!/^Se vinci/.test(x[0]))) out.err.push(lv+' primo turno '+x);if(last&&x.some(s=>/Se vinci|più forte/.test(s))) out.err.push('finale '+x);if(r&&!last&&!x.length) out.err.push(lv+' vuote');
  for(const s of x){if(/undefined|NaN|null/.test(s)) out.err.push(s);const m=/^Sorpresa: .*media (\d+)\) elimina .*media (\d+)\) \d–\d\.$/.exec(s);if(m){out.up++;if(+m[2]-+m[1]<4) out.err.push(s);if(lv==='naz') out.ex=x.join(' | ')}if(/più forte rimasto/.test(s)) out.top++}
  if(lv==='naz'&&r===1&&x.length===3) out.shot=1;
  Tour.play();S.winner=0;S.P[0].sets=9;S.P[0].legsTotal=9;Tour.onMatch(S);S.done=true;closeAll();Tour.open()}}return out});
ok(k+' notizie nei tornei piccoli',!nw.err.length&&nw.up>0&&nw.top>0,JSON.stringify(nw).slice(0,420));
await p.evaluate(()=>{const P=Prof.get('Piero');for(let i=0;i<30;i++){P.tour=null;closeAll();Tour.open();document.querySelector('[data-lv=naz]').click();Tour.play();S.winner=0;S.P[0].legsTotal=9;Tour.onMatch(S);S.done=true;closeAll();Tour.open();if(document.querySelectorAll('#tourBody .tnw li').length===3) break}});await p.locator('#tourBody .tnw').scrollIntoViewIfNeeded();await p.screenshot({path:'out/not_'+k+'.png'});
await c.close()}));console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message.slice(0,500));process.exit(1)});
