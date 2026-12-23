const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
const URL='http://127.0.0.1:8765/?fb=local';
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const mk=async(name,fl)=>{const c=await b.newContext({...devices['iPhone 13']});
  await c.addInitScript(([n,f])=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,fl:f,seenVer:999}))},[name,fl]);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(URL);await W(800);return p};
const A=await mk('Dario','🇮🇹'),B=await mk('Marco','🇪🇸');
const act=async p=>{await p.evaluate(()=>Cloud.open());await W(200);await p.click('[data-c=on]');await W(2500)};
await act(A);await act(B);
const codeA=(await A.textContent('.mycode b')).trim();
await B.fill('#fcIn',codeA);await B.click('[data-c=add]');await W(2000);
await A.evaluate(()=>Cloud.sync());await W(500);await A.click('[data-acc]');await W(2000);
await B.evaluate(()=>Cloud.sync());await W(500);
// A invita B dal profilo
await A.evaluate(()=>Cloud.sync());await W(500);await A.screenshot({path:D+'l_list.png'});await A.click('[data-f]');await W(400);await A.click('[data-live]');await W(400);
console.log('opzioni aperte:',await A.isVisible('#fpLive'));
await A.click('#fpLive label:has([value="301"])');await A.click('#fpLive label:has([name=llegs][value="2"])');
await A.screenshot({path:D+'l_a_opts.png'});
await A.click('[data-linv]');await W(2500);
console.log('A attesa:',(await A.textContent('#netBody')).replace(/\s+/g,' ').slice(0,200));
await A.screenshot({path:D+'l_a_wait.png'});console.log('link presente:',await A.isVisible('#netBody [data-n=share]'),'codice visibile:',await A.isVisible('#netBody .ncode'));
// B riceve con il controllo veloce
const t0=Date.now();
for(let i=0;i<40;i++){await W(500);if(await B.isVisible('#linv'))break}
console.log('B invito visibile dopo ms',Date.now()-t0,'|',(await B.textContent('#linv .sheet')).replace(/\s+/g,' '));
await B.screenshot({path:D+'l_b_inv.png'});
await B.click('#linvGo');
for(let i=0;i<40;i++){await W(250);if(await A.evaluate(()=>S.cfg.kind==='online')&&await B.evaluate(()=>S.cfg.kind==='online'))break}
console.log('A',await A.evaluate(()=>S.cfg.mode+' legs '+S.cfg.legs+' '+S.P.map(p=>p.name+p.flag).join(' vs ')),'| B',await B.evaluate(()=>S.cfg.mode+' '+S.P.map(p=>p.name).join(' vs ')));
await W(1500);
console.log('debug',await A.evaluate(async()=>{await Cloud.sync();return JSON.stringify(Cloud._dbg().data.chOut.map(c=>[c.id,c.live&&c.live.code,c.rat]))}));
console.log('invito cancellato?',await A.evaluate(()=>Cloud._dbg().data.chOut.length),'->',await A.evaluate(async()=>{await Cloud.sync();return Cloud._dbg().data.chOut.filter(c=>c.live).length}));
// esci online e prova il rifiuto
await A.evaluate(()=>{Net.leave();App.defaultGame()});await B.evaluate(()=>{Net.leave();App.defaultGame()});await W(800);
await A.evaluate(()=>{Screens.closeAll();Cloud.open()});await W(1500);await A.click('[data-f]');await W(400);await A.click('[data-live]');await W(400);console.log('ricorda:',await A.evaluate(()=>document.querySelector('[name=lmode]:checked').value+' '+document.querySelector('[name=llegs]:checked').value));await A.click('[data-linv]');await W(2500);
for(let i=0;i<40;i++){await W(500);if(await B.isVisible('#linv'))break}
await B.click('#linvNo');await W(500);
for(let i=0;i<40;i++){await W(500);if(/non può giocare/.test(await A.textContent('#netMsg')))break}
console.log('A dopo rifiuto:',await A.textContent('#netMsg'));
console.log('dopo rifiuto torna al menu:',await A.isVisible('#netBody [data-n=menu]'));await W(1500);
console.log('A inviti rimasti',await A.evaluate(async()=>{await Cloud.sync();return Cloud._dbg().data.chOut.filter(c=>c.live).length}));
console.log('errs',A.errs,B.errs);await b.close();})();
