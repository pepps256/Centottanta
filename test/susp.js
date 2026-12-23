const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(1000);
const st=()=>p.evaluate(()=>S.cfg.kind+' | '+S.P.map(q=>q.name+' '+q.score+' leg'+q.legs).join(' / ')+' | leg '+S.leg+' turno '+S.round+' cur '+S.cur+' pause '+S.pause+' | toast: '+document.getElementById('toast').textContent);
const tw=(ls)=>p.evaluate(async ls=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(const l of ls){for(let k=0;k<200&&(S.pause||S.P[S.cur].cpu);k++) await W(50);const s=spot(l);land(s.x,s.y);await W(80)}},ls);
// torneo nazionale: vinci la prima leg e tira un turno nella seconda
await p.evaluate(()=>$('tourBtn').click());await W(300);await p.click('#tourBody [data-lv="naz"]');await W(300);await p.click('#tourPlay');await W(600);
await p.evaluate(()=>{S.P[0].score=40;render()});await tw(['D20']);await W(2500);
await tw(['T20','T20','T20']);await W(400);
const before=await st();console.log('prima    ',before);
// sfida del giorno
await p.evaluate(()=>closeAll());await p.evaluate(()=>$('dailyBtn').click());await W(300);await p.click('#dailyPlay');await W(500);
console.log('daily    ',await st());
console.log('susp     ',await p.evaluate(()=>Object.keys(Susp.all()).join(',')));
await tw(['1','1','1']);await W(1500);
// il tasto Tornei dice Riprendi
await p.evaluate(()=>closeAll());await p.evaluate(()=>$('tourBtn').click());await W(300);console.log('bottone  ',await p.$eval('#tourPlay',e=>e.textContent));
// ricarica la pagina a metà sfida: la pausa resta
await p.reload();await W(1200);console.log('ricarica ',await st(),'| susp',await p.evaluate(()=>Object.keys(Susp.all()).join(',')));
// finisci la sfida e esci: torna la finale
await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(let k=0;k<40&&!S.done;k++){for(let j=0;j<100&&S.pause;j++) await W(50);if(S.done)break;const s=spot('1');land(s.x,s.y);await W(60)}});
await W(2500);await p.click('#sumMenu');await W(700);
const after=await st();console.log('dopo Esci',after);
console.log('susp     ',await p.evaluate(()=>Object.keys(Susp.all()).join(',')));
await p.evaluate(()=>closeAll());await p.evaluate(()=>$('tourBtn').click());await W(300);console.log('bottone  ',await p.$eval('#tourPlay',e=>e.textContent));
await p.click('#tourPlay');await W(500);console.log('tocco    ',await st());
console.log('errors',errs);await b.close()})();
