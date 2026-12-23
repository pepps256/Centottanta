const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
const D='out/dopo_';
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone SE','iPhone 13']){
const c=await b.newContext({...devices[dev],deviceScaleFactor:dev==='iPhone SE'?2:1});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(1000);
const ov=async sel=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>e.textContent.trim()+(e.scrollWidth>e.clientWidth+1?' TAGLIATO('+e.scrollWidth+'>'+e.clientWidth+')':'')).join(' | '),sel);
const closeAll=()=>p.evaluate(()=>closeAll());const s=dev==='iPhone SE';
// primo obiettivo
await p.evaluate(async()=>{newGame({mode:'301',kind:'quick',legs:1,sets:1,names:['Tu','CPU'],cpu:[false,true],darts:['tricolore','scirocco'],ai:[null,null],diff:1,lvl:0})});await W(300);
await p.evaluate(async()=>{S.P[0].score=40;render();const x=spot('D20');land(x.x,x.y)});await W(2500);
console.log(dev,'riepilogo:',(await p.evaluate(()=>document.getElementById('sumBody').innerText.match(/Obiettiv[^\n]*/)?.[0])));
await closeAll();
await p.evaluate(()=>Tutorial.start());await W(300);
console.log(dev,'coach0:',await ov('#coachB button'));
await p.evaluate(()=>{document.querySelector('#coachB button').click()});
await p.evaluate(()=>{for(let i=0;i<3;i++){const s=spot('20');land(s.x,s.y)}});await W(2500);
await p.evaluate(()=>{[...document.querySelectorAll('#coachB button')].find(b=>b.textContent==='Avanti')?.click()});await W(400);
console.log(dev,'coach fine:',await p.evaluate(()=>document.getElementById('coachT').textContent),'|',await ov('#coachB button'));
if(s) await p.screenshot({path:D+'1_tutorial.png'});
await p.evaluate(()=>[...document.querySelectorAll('#coachB button')].find(b=>b.textContent==='Gioca')?.click());await W(500);
await closeAll();await p.click('#meBtn');await W(400);console.log(dev,'tabs:',await ov('#meTabs button'));if(s) await p.screenshot({path:D+'2_profilo.png'});
await closeAll();await p.click('#menuBtn');await W(400);console.log(dev,'chk:',await p.evaluate(()=>[...document.querySelectorAll('#settings .chk input')].map(i=>i.getBoundingClientRect().width+'x'+Math.round(i.getBoundingClientRect().left)).join(' ')));if(s) await p.screenshot({path:D+'3_opzioni.png'});
await closeAll();await p.click('#playBtn');await W(300);await p.click('#playTiles >> text=Partita veloce');await W(400);console.log(dev,'seg:',await ov('#setup .seg label'));
await closeAll();await p.click('#dailyBtn');await W(400);if(s) await p.screenshot({path:D+'5_sfida.png'});
console.log(dev,'daily play visibile:',await p.evaluate(()=>{const r=document.getElementById('dailyPlay').getBoundingClientRect();return Math.round(r.bottom)+'/'+innerHeight}));
await p.click('#dailyPlay');await W(700);if(s) await p.screenshot({path:D+'6_doppio.png'});
await closeAll();await p.evaluate(()=>App.defaultGame());await p.click('#tourBtn');await W(300);await p.click('#tourBody [data-lv="naz"]');await W(300);await p.click('#tourPlay');await W(700);
console.log(dev,'toast:',await p.evaluate(()=>{const e=document.getElementById('toast');const r=e.getBoundingClientRect();return e.className+' '+e.textContent+' '+Math.round(r.width)+'x'+Math.round(r.height)+' top '+Math.round(r.top)}));
if(s) await p.screenshot({path:D+'7_torneo.png'});
await W(1600);console.log(dev,'toast dopo 2.3s:',await p.evaluate(()=>document.getElementById('toast').className));
console.log(dev,'errors',errs);await c.close()}
await b.close()})();
