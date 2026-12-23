const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
const D='out/sc_';
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone SE','iPhone 13']){const s=dev==='iPhone SE'?'se':'13';
const c=await b.newContext({...devices[dev],deviceScaleFactor:2});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(1000);
const tw=(ls)=>p.evaluate(async ls=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(const l of ls){for(let k=0;k<200&&(S.pause||S.P[S.cur].cpu);k++) await W(50);const s=spot(l);land(s.x,s.y);await W(80)}},ls);
// finale del nazionale: set
await p.evaluate(()=>{newGame({mode:'501',kind:'tour',tour:{r:3,sh:'finale'},dout:true,legs:3,sets:2,names:['Tu','Gabriele «Risotto» Brambilla'],cpu:[false,true],darts:['tricolore','laguna'],flags:[null,'🇮🇹'],ai:[null,OPP[3]],diff:1})});
await W(2600);
console.log(s,'cambio freccette prima del tiro:',await p.evaluate(()=>dartsFree()));
await p.evaluate(()=>{if(S.bull){delete S.bull;S.lock=false;S.pause=false;S.turn=[];Clock.clear(timer);stopCpu();setFirst(0)}S.P[0].sets=1;S.P[0].legs=2;S.P[1].legs=1;S.P[0].score=81;render()});
await tw(['T20']);await W(200);
await p.screenshot({path:D+s+'_set.png'});
console.log(s,'mode:',await p.$eval('#mode',e=>e.innerText.replace(/\n/g,' ')),'| tagliato:',await p.$eval('#mode',e=>e.scrollWidth>e.clientWidth));
console.log(s,'carte:',await p.$$eval('.pl',a=>a.map(e=>e.getAttribute('aria-label')+' ['+e.querySelector('.cnt')?.getAttribute('aria-label')+']').join(' / ')));
await p.click('.pl[data-i="0"]');await W(300);console.log(s,'tocco carta:',await p.$eval('#toast',e=>e.textContent),'| pick aperto:',await p.evaluate(()=>document.getElementById('pick').classList.contains('open')));
// chiudi la partita: 21 → D... finisce il match
await tw(['1','D10']);await W(2500);
console.log(s,'finita:',await p.evaluate(()=>S.done+' turn:'+S.turn.map(d=>d.l).join(',')));
await p.click('#sumMenu');await W(800);
console.log(s,'dopo Esci:',await p.evaluate(()=>S.cfg.kind+' done '+S.done+' | hint: '+document.getElementById('hint').innerText));
await p.screenshot({path:D+s+'_fine.png'});
await p.click('.pl[data-i="0"]');await W(300);console.log(s,'cambio a partita finita, pick aperto:',await p.evaluate(()=>document.getElementById('pick').classList.contains('open')));
await p.evaluate(()=>closeAll());
// partita veloce a leg
await p.evaluate(()=>newGame({mode:'501',kind:'quick',legs:3,sets:1,names:['Tu','CPU'],cpu:[false,true],darts:['tricolore','laguna'],ai:[null,LVL[1]],lvl:1}));await W(2500);
await p.evaluate(()=>{if(S.bull){delete S.bull;S.lock=false;S.pause=false;S.turn=[];Clock.clear(timer);stopCpu();setFirst(0)}S.P[0].legs=1;S.P[1].legs=2;render()});
await p.screenshot({path:D+s+'_leg.png'});console.log(s,'mode leg:',await p.$eval('#mode',e=>e.innerText.replace(/\n/g,' ')));
// 9 darter in corsa con contatori
await p.evaluate(()=>{S.P[0].score=141;S.P[0].legDarts=6;render()});await p.screenshot({path:D+s+'_nine.png'});
console.log(s,'errors',errs);await c.close()}
await b.close()})();
