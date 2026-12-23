const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone SE'],deviceScaleFactor:2});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(1000);
await p.click('#menuBtn');await W(300);await p.click('#wcBtn');await W(400);
await p.click('#wcmTpl');await W(300);
let t=await p.$eval('#wcmCode',e=>e.value);console.log('righe',t.split('\n').length,'|',t.split('\n')[0]);
console.log(await p.$eval('#wcmMsg',e=>e.textContent));
t=t.replace('The Comet (Inghilterra, media 120) = ','The Comet (Inghilterra, media 120) = Mario Rossi (Italia)')
   .replace('Big Ben (Inghilterra, media 119) = ','Big Ben (Inghilterra, media 119) = Luca Bianchi 🇸🇲')
   .replace('Protea (Sudafrica, media 96) = ','Protea (Sudafrica, media 96) = Gigi');
await p.fill('#wcmCode',t);await p.click('#wcmImp');await W(400);
console.log(await p.$eval('#wcmMsg',e=>e.textContent));
console.log(JSON.stringify(await p.evaluate(()=>SET.wc)));
await p.evaluate(()=>document.getElementById('wcmTpl').scrollIntoView({block:'center'}));await W(200);
await p.screenshot({path:'out/wcm.png'});
// copia elenco di nuovo: contiene i nomi già scelti
await p.click('#wcmTpl');await W(200);console.log((await p.$eval('#wcmCode',e=>e.value)).split('\n').slice(0,2).join(' | '));
console.log('errors',errs);await b.close()})();
