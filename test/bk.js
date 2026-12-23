const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
const URL='http://localhost:8765/?fb=local';
(async()=>{const b=await chromium.launch();
const ctx=async seed=>{const c=await b.newContext({...devices['iPhone 13']});await c.addInitScript(s=>{if(!localStorage.getItem('fr-set')){localStorage.setItem('fr-set',JSON.stringify({tut:true,me:s.me,seenVer:999,dr:1}));if(s.prof)localStorage.setItem('fr-prof',JSON.stringify(s.prof))}},seed);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(URL);await W(800);return p};
const A=await ctx({me:'Dario',prof:{dario:{name:'Dario',created:1700000000000,dart:'laguna',g:{games:12,wins:8,legs:20,legsWon:13,darts:900,pts:18000,best:180,t180:3,t140:9,t100:20,dAtt:60,dHit:20,hiCo:121,bestLeg:17,fish:0,nine:0},train:{t20:300},daily:{},career:3,cv:2,heat:{},hist:[{d:1700000000000,m:'501',avg:60,w:1,darts:30,pts:501,vs:'CPU media'}],ach:{}}}});
// A apre le impostazioni: il backup parte
await A.evaluate(()=>$('menuBtn').click());await A.waitForFunction(()=>SET.bk?.st==='ok'&&$('bkCode').textContent.length>20,null,{timeout:20000});
const a1=await A.evaluate(()=>({st:$('bkSt').textContent,code:$('bkCode').textContent,box:!$('bkCodeBox').hidden,bk:SET.bk,uid:Cloud._dbg().acc?.uid}));
console.log('A dopo backup:',JSON.stringify(a1));
await A.screenshot({path:D+'bk_a.png'});
// B: telefono nuovo, nessun dato
const B=await ctx({me:'Tu'});
await B.evaluate(()=>$('menuBtn').click());await W(400);
console.log('B stato:',await B.textContent('#bkSt'));
await B.evaluate(()=>document.querySelector('#settings details').open=true);
await B.fill('#bkIn','AAAAA-BBBBB-CCCCC-DDDDD');await B.click('#bkGo');await W(1200);console.log('B codice sbagliato:',await B.textContent('#bkMsg'));
await B.fill('#bkIn',a1.code.toLowerCase());await B.click('#bkGo');await W(1500);console.log('B trovato:',await B.textContent('#bkMsg'));
await B.screenshot({path:D+'bk_b.png'});
await B.click('#bkGo');await W(2500);
const b1=await B.evaluate(()=>({me:SET.me,games:Prof.get(SET.me).g.games,bk:SET.bk,uid:Cloud._dbg().acc?.uid}));
console.log('B dopo ripristino:',JSON.stringify(b1),'stesso account amici:',b1.uid===a1.uid);
await B.evaluate(()=>Backup.run(true));await W(1500);
console.log('B backup:',await B.evaluate(()=>JSON.stringify(SET.bk)));
// A riprova: deve fermarsi
await A.evaluate(()=>Backup.run());await W(1500);
console.log('A dopo:',await A.evaluate(()=>JSON.stringify(SET.bk)),'|',await A.evaluate(()=>{Backup.open();return $('bkSt').textContent+' | tasto riprendi visibile: '+!$('bkHere').hidden}));
await A.evaluate(()=>{Prof.get(SET.me).g.games++;Prof.save()});await A.evaluate(()=>Backup.run());await W(1500);
console.log('A dopo una partita:',await A.evaluate(()=>{Backup.open();return SET.bk.st+' | '+$('bkSt').textContent+' | tasto: '+!$('bkHere').hidden}));
await A.click('#bkHere');await W(1500);console.log('A riprende:',await A.evaluate(()=>SET.bk.st+' '+$('bkSt').textContent));
// vecchio codice lungo C180
const old=await A.evaluate(()=>Transfer.make());
const C=await ctx({me:'Tu'});await C.evaluate(()=>$('menuBtn').click());await W(300);
await C.evaluate(()=>document.querySelector('#settings details').open=true);
await C.fill('#bkIn',old);await C.click('#bkGo');await W(800);console.log('C codice lungo:',await C.textContent('#bkMsg'));
await C.click('#bkGo');await W(2000);console.log('C dopo:',await C.evaluate(()=>SET.me+' '+Prof.get(SET.me).g.games+' bk '+JSON.stringify(SET.bk)));
console.log('errori',A.errs,B.errs,C.errs);await b.close()})();
