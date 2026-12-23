const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};const D='out/y_';
(async()=>{const b=await chromium.launch();const errs=[];
const go=async(tg,dev,env)=>{const c=await b.newContext({...dev,deviceScaleFactor:1});await c.addInitScript(e=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,env:e}))},env);await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(tg+e.message));await p.goto('http://127.0.0.1:8765/');await W(700);
 const G=(d,f)=>p.evaluate(([d,f])=>{newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],darts:[d,'laguna'],ai:[null,LVL[4]],lvl:4,first:f});stopCpu();for(const [x,y] of [[-4,2],[3,-2],[8,1]]){const s=spot('T20');land(s.x+x,s.y+y)}stopCpu()},[d,f]);
 await G('corona',0);await W(170);await p.screenshot({path:D+tg+'1a.png'});await W(330);await p.screenshot({path:D+tg+'1.png'});
 await W(900);ok(tg+' 180 sparito, turno passato',await p.evaluate(()=>fest===null&&S.cur===1&&+getComputedStyle($('big180')).opacity===0));
 await p.evaluate(()=>Clock.clear(timer));await G('corona',1);await W(480);await p.screenshot({path:D+tg+'2.png'});ok(tg+' avversario in avorio',await p.evaluate(()=>$('big180').className==='opp'&&$('big180').innerText.includes('CPU')));
 // tornei
 await p.evaluate(()=>{const P=Prof.get(SET.me);P.g.darts=300;P.g.pts=9520;Prof.save();closeAll();Tour.open();document.querySelector('[data-lv=naz]').click()});await W(250);await p.screenshot({path:D+tg+'3.png'});
 ok(tg+' Gioca visibile',await p.evaluate(()=>{const r=$('tourPlay').getBoundingClientRect();return r.bottom<innerHeight&&r.height>40}),await p.textContent('#tourPlay'));
 await p.evaluate(()=>{const t=Prof.get(SET.me).tour,i=t.draw.indexOf('me'),L=t.draw,j=L.findIndex(x=>x==='n_vale');[L[i^1],L[j]]=[L[j],L[i^1]];SET.fl=SET.fl;closeAll();Tour.open()});await W(200);await p.screenshot({path:D+tg+'4.png'});
 ok(tg+' nessun nome tagliato',await p.evaluate(()=>[...document.querySelectorAll('.vsp')].every(e=>e.scrollWidth<=e.clientWidth+1)));
 await p.click('#tourPlay');await W(300);ok(tg+' si gioca',await p.evaluate(()=>S.cfg.kind==='tour'));await p.evaluate(()=>{stopCpu();delete S.bull;setFirst(0);land(0,-100);stopCpu();closeAll();Tour.open()});ok(tg+' torna alla partita',/Torna/.test(await p.textContent('#tourPlay')));
 await p.evaluate(()=>{$('tourQuit').click();$('tourQuit').click()});await W(200);ok(tg+' ritirato: scheda via',await p.evaluate(()=>$('tourNext').hidden&&!$('tourPlay').offsetParent&&!!document.querySelector('[data-lv]')));
 // freccette
 await p.evaluate(()=>{closeAll();App.defaultGame();document.querySelector('.pl').click()});await W(250);await p.screenshot({path:D+tg+'5.png'});
 await p.click('.dc[data-id=perla]');await W(80);ok(tg+' bloccate: dettagli e tasto spento',await p.evaluate(()=>$('pickNow').querySelector('.btn').disabled&&/Ancora bloccate/.test($("pickNow").innerText)&&/9 darter/.test(document.querySelector(".dc[data-id=perla]").innerText)));await p.evaluate(()=>{$('pick').querySelector('.sheet').scrollTop=400});await W(80);await p.screenshot({path:D+tg+'6.png'});
 await p.evaluate(()=>{document.querySelector('.dc[data-id=laguna]').click()});await p.click('#pickNow .btn');await W(100);ok(tg+' scelta',await p.evaluate(()=>S.P[0].dart==='laguna'&&!$('pick').classList.contains('open')));
 ok(tg+' niente fuori riga',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await c.close()};
await Promise.all([go('13',devices['iPhone 13'],'pub'),go('se',{...devices['iPhone SE'],viewport:{width:320,height:568}},'torneo')].map(q=>q.catch(e=>{bad++;console.log('NO',e.message.slice(0,400))})));console.log('errori',errs,'falliti',bad);await b.close()})();
