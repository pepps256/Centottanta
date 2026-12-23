const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Dario',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(700);
console.log('dot visibile',await p.isVisible('#dailyBtn .dot'));
await p.screenshot({path:D+'d_top.png'});
// storia finta: 3 giorni prima di ieri + ieri + 2 giorni isolati
await p.evaluate(()=>{const P=Prof.get(SET.me);const k=n=>{const d=new Date();d.setHours(12);if(new Date().getHours()<RESET_H)d.setDate(d.getDate()-1);d.setDate(d.getDate()-n);return dayKey(d)};
  [1,2,3,4].forEach(n=>P.daily[k(n)]={t:'lb',v:200+n});[8,9,10,11,12].forEach(n=>P.daily[k(n)]={t:'lp',v:300});P.daily[k(6)]={t:'lt',v:null};P.train.lb=250;P.train.lp=320;Prof.save()});
await p.evaluate(()=>$('dailyBtn').click());await W(300);
console.log('daily:',(await p.textContent('#dailyBody')).replace(/\s+/g,' ').slice(0,900));
console.log('streak',await p.evaluate(()=>JSON.stringify(Social.streak(Prof.get(SET.me)))));
await p.screenshot({path:D+'d_win.png',fullPage:true});
await p.click('#dailyPlay');await W(500);console.log('kind',await p.evaluate(()=>S.cfg.kind),'dot',await p.isVisible('#dailyBtn .dot'));
// stats
await p.evaluate(()=>Screens.closeAll&&Screens.closeAll());
await p.evaluate(()=>$('meBtn').click());await W(400);
const t=(await p.textContent('#meStats')).replace(/\s+/g,' ');
console.log('stats contiene grafico?',/partita per partita/.test(t),'sfide?',/Sfide del giorno/.test(t),'carriera?',/avversari battuti/.test(t));
console.log('ach:',(await p.evaluate(()=>[...document.querySelectorAll('.ac')].filter(e=>/Bar Sport|metà/.test(e.textContent)).map(e=>e.textContent.replace(/\s+/g,' ')).join(' | '))));
await p.evaluate(()=>document.querySelector('#me [data-close]').click());await W(200);
await p.evaluate(()=>$('playBtn').click());await W(300);console.log('tiles',await p.evaluate(()=>[...document.querySelectorAll('#playTiles .tile b')].map(e=>e.textContent).join(',')));
await p.screenshot({path:D+'d_play.png'});
await p.setViewportSize({width:320,height:640});await W(300);await p.evaluate(()=>Screens.closeAll&&Screens.closeAll());await p.screenshot({path:D+'d_small.png'});
console.log('errs',errs);await b.close();})();
