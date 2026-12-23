const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:2});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Dario',seenVer:99}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(800);
await p.evaluate(()=>Screens.settings());await p.click('#wcBtn');await W(200);
const list=`The Comet = Mario Rossi 🇮🇹
1. alien: Luigi Bianchi 🇳🇱
- Big Ben -> Carlo Verdi (Inghilterra)
GLACIER = Piero Neri, Galles
Loch Ness = 🏴󠁧󠁢󠁳󠁣󠁴󠁿 Gianni Blu
Teacup → Solo Nome
Pinco Pallino = Nessuno
riga senza uguale`;
await p.fill('#wcmCode',list);await p.click('#wcmImp');await W(200);
console.log('msg:',await p.textContent('#wcmMsg'));
console.log(await p.evaluate(()=>JSON.stringify(SET.wc,null,0)));
await p.fill('#wcmCode','Windmill = Ugo Gialli 🇧🇪');await p.click('#wcmImp');await W(200);
console.log('seconda lista:',await p.textContent('#wcmMsg'),'| comet ancora:',await p.evaluate(()=>SET.wc.w_comet?.n),'windmill:',await p.evaluate(()=>JSON.stringify(SET.wc.w_windmill)));
await p.fill('#wcmCode','');await p.click('#wcmImp');console.log('vuoto:',await p.textContent('#wcmMsg'));
await p.evaluate(()=>document.querySelector('#wcmCode').scrollIntoView());await W(200);
await p.screenshot({path:'out/wcl.png'});
console.log('errori',errs);await b.close()})();
