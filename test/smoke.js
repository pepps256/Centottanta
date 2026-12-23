const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Dario'}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(700);
const o=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const r=[];
 App.defaultGame();await W(200);r.push('darts '+S.P.map(p=>p.dart).join('/')+' diverse:'+(S.P[0].dart!==S.P[1].dart));
 document.querySelector('.pl[data-i="1"]').click();await W(100);r.push('tap CPU apre pick: '+$('pick').classList.contains('open'));
 document.querySelector('.pl[data-i="0"]').click();await W(100);r.push('tap me apre pick: '+$('pick').classList.contains('open'));closeAll();
 // 9 badge
 S.P[0].score=321;S.P[0].legDarts=3;render();r.push('nine: '+!!document.querySelector('.pl .nine'));
 // vinci la partita
 S.P[0].score=40;S.P[0].legDarts=12;render();land(0,-166);await W(1200);r.push('vinta: '+S.done+' sum:'+$('sum').classList.contains('open'));
 closeAll();(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})();await W(200);r.push('carriera: '+S.P.map(p=>p.name).join(' vs '));
 Screens.startTraining('sprint');await W(200);r.push('allenamento: '+S.P.length+' giocatore');
 return r.join('\n')});
console.log(o,'\nerrors',errs);await b.close()})();
