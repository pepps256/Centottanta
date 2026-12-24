const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Dario',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(700);
await p.click('#tourBtn');await W(200);
await p.screenshot({path:'out/tour1.png'});
await p.click('[data-lv=reg]');await W(200);
console.log('dopo inizio:',(await p.textContent('#tourBody')).replace(/\s+/g,' ').slice(0,160),'| play:',await p.textContent('#tourPlay'));
await p.screenshot({path:'out/tour2.png'});
// vinci tutte le partite forzando le leg
const winMatch=async()=>p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
  for(let g=0;g<80&&!S.done;g++){ if(S.cur!==0||S.pause){await W(300);continue} stopCpu(); S.P[0].score=40;render();land(0,-166);await W(2800);} return {done:S.done,winner:S.winner,label:$('mode').innerText}});
await p.click('#tourPlay');await W(300);console.log('partita:',await p.textContent('#mode'),'| legs',await p.evaluate(()=>S.cfg.legs+'/'+S.cfg.sets+' ai sig '+S.P[1].ai.sig));
console.log('m1',JSON.stringify(await winMatch()));await W(900);
console.log('sum sub:',await p.textContent('#sumSub'),'| btn:',await p.textContent('#sumAgain'));
await p.evaluate(()=>Ach.stop());await p.click('#sumAgain');await W(300);if(await p.isVisible('#tnPlay')){await p.click('#tnPlay');await W(300)}console.log('partita2:',await p.textContent('#mode'));
console.log('m2',JSON.stringify(await winMatch()));await W(900);console.log('sum sub:',await p.textContent('#sumSub'));
await p.evaluate(()=>Ach.stop());await p.click('#sumAgain');await W(300);if(await p.isVisible('#tnPlay')){await p.click('#tnPlay');await W(300)}console.log('partita3:',await p.textContent('#mode'),await p.evaluate(()=>S.cfg.legs+'/'+S.cfg.sets));
console.log('m3',JSON.stringify(await winMatch()));await W(900);console.log('sum sub:',await p.textContent('#sumSub'),'| btn:',await p.textContent('#sumAgain'));
await p.evaluate(()=>Ach.stop());await p.click('#sumAgain');await W(300);if(await p.isVisible('#tnPlay')){await p.click('#tnPlay');await W(300)}
console.log('tabellone:',(await p.textContent('#tourBody')).replace(/\s+/g,' ').slice(0,400));
console.log('stats:',await p.evaluate(()=>JSON.stringify(Prof.get('Dario').tours)),await p.textContent('#tourPal2'));
await p.screenshot({path:'out/tour3.png',fullPage:true});
// nuovo torneo, perdi ai quarti
await p.evaluate(()=>Ach.stop());await p.click('[data-lv=mondo]');await p.click('#tourPlay');await W(300);
await p.evaluate(()=>{S.done=true;S.winner=1;S.P[1].legsTotal=2;S.P[1].sets=1;Screens.summary(S,{tour:Tour.onMatch(S)})});await W(500);
console.log('persa:',await p.textContent('#sumSub'),'|',await p.textContent('#sumAgain'));
console.log('errors',errs);await b.close()})();
