const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Dario',seenVer:99}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(700);
for(const sub of ['sprint','rc','wd','dbl']){
  await p.evaluate(s=>Screens.startTraining(s,{kind:'train'}),sub);await W(400);
  const vis=await p.isVisible('#quitBtn');
  await p.evaluate(()=>{land(0,-100);});await W(900);
  const before=await p.evaluate(()=>JSON.stringify([Prof.get('Dario').train,Prof.get('Dario').dbl||{}]));
  await p.evaluate(()=>$('quitBtn').click());await W(100);const t1=await p.textContent('#quitBtn');
  await p.evaluate(()=>$('quitBtn').click());await W(500);
  const after=await p.evaluate(()=>JSON.stringify([Prof.get('Dario').train,Prof.get('Dario').dbl||{}]));
  console.log(sub,'visibile',vis,'|',t1,'| dopo:',await p.evaluate(()=>S.cfg.kind+' '+S.cfg.mode),'| lista aperta',await p.isVisible('#trainList'),'| statistiche invariate',before===after);
  if(sub==='sprint') await p.screenshot({path:D+'qt.png'});
  await p.evaluate(()=>Screens.closeAll());
}
await p.evaluate(()=>{Prof.get('Dario').daily={};Social.playDaily()});await W(400);console.log('daily visibile',await p.isVisible('#quitBtn'));
await p.evaluate(()=>App.defaultGame());await W(300);console.log('veloce visibile',await p.isVisible('#quitBtn'));
console.log('errs',errs);await b.close();})();
