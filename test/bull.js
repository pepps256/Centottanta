const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
const D='out/b_';
(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x??'')};
const mk=async(dev,fast=true,set={})=>{const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
 await c.addInitScript(s=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Prova',seenVer:999,...s}))},set);
 if(fast) await c.addInitScript(()=>{const o=window.setTimeout;window.setTimeout=(f,d,...a)=>o(f,(d||0)/12,...a)});
 await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(900);return p};
// 1 schermate a velocità vera
const vis=async()=>{const p=await mk('iPhone SE',false);await p.evaluate(()=>{closeAll();Tour.open();document.querySelector('#tourBody [data-lv="bar"]').click();closeAll();Tour.play()});await W(500);await p.screenshot({path:D+'0.png'});
 ok('torneo: si tira al centro',await p.evaluate(()=>!!S.bull&&S.cur===0));
 await p.evaluate(()=>land(9,-4));await W(300);ok('dopo il mio tiro tocca alla CPU',await p.evaluate(()=>S.cur===1&&!dartsFree()));
 await p.evaluate(()=>new Promise(r=>{const i=setInterval(()=>{if(S.turn.length===2){clearInterval(i);r()}},20)}));await W(500);await p.screenshot({path:D+'1.png'});
 const w=await p.evaluate(()=>({win:S.bull.win,d:S.turn.map(d=>Math.hypot(d.x,d.y))}));await W(2100);await p.screenshot({path:D+'2.png'});
 ok('inizia il più vicino',await p.evaluate(w=>w.win<0?!!S.bull:!S.bull&&S.cur===w.win&&S.first===w.win&&S.legStarter===w.win&&w.win===(w.d[0]<w.d[1]?0:1),w),JSON.stringify(w));
 ok('niente nelle statistiche',await p.evaluate(()=>S.P.every(p=>p.st.heat.length<=1&&p.score<=501&&p.st.td===0)));ok('errori vis',!p.errs.length,p.errs)};
// 2 pareggio, ricarica, pausa e ripresa
const tie=async()=>{const p=await mk('iPhone 13');await p.evaluate(()=>{(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})();land(2,2);stopCpu();land(-1,3)});ok('pari nel Bull',await p.evaluate(()=>S.bull.win===-1&&/Si ritira/.test($('hint').innerText)));
 await W(400);ok('ritira per prima la CPU',await p.evaluate(()=>S.bull&&S.bull.by===1&&S.bull.win==null));
 await p.waitForFunction(()=>S.bull&&S.cur===0&&S.turn.length===1);ok('freccette ancora bloccate',await p.evaluate(()=>!dartsFree()));
 await p.evaluate(()=>land(0,-100));await p.evaluate(()=>{Clock.clear(timer)});await p.reload();await W(900);
 ok('ricarica durante la pausa: parte la partita',await p.evaluate(()=>!S.bull&&S.first===1&&S.cfg.kind==='tour'));
 await p.evaluate(()=>{const q=()=>newGame({mode:'501',kind:'quick',names:['Prova','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,darts:['tricolore'],first:0});q();(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})();if(!S.bull)throw Error('niente bull');q()});
 await p.evaluate(()=>Tour.play());ok('messa in pausa durante il tiro al centro e ripresa',await p.evaluate(()=>!!S.bull&&S.cur===0));ok('errori tie',!p.errs.length,p.errs)};
// 3 sorteggio, rivincita, partita pronta
const lot=async()=>{const p=await mk('iPhone 13');const n=await p.evaluate(()=>{let k=0;for(let i=0;i<400;i++){newGame({mode:'501',kind:'quick',names:['Prova','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,darts:['tricolore']});stopCpu();k+=S.first}return k});ok('sorteggio circa a metà',n>160&&n<240,n+' su 400 inizia la CPU');
 ok('rivincita alternata',await p.evaluate(()=>{const f=[];newGame({mode:'301',kind:'quick',names:['Prova','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,darts:['tricolore'],ready:true});for(let i=0;i<4;i++){f.push(S.first);S.done=true;$('sumAgain').click();stopCpu()}return f[0]!==f[1]&&f[0]===f[2]&&f[1]===f[3]&&!S.wait}));
 const r=await p.evaluate(async()=>{const o=Math.random;do{App.defaultGame()}while(S.first===0);const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(12000);const a=S.turn.length+S.log.length,h=$('hint').innerText,fr=dartsFree();return {a,h,fr}});ok('partita pronta: la CPU aspetta',r.a===0&&r.fr,r.h);
 await p.screenshot({path:D+'3.png'});await p.locator('#cv').click({position:{x:180,y:180}});await p.waitForFunction(()=>S.log.length===1&&!S.P[S.cur].cpu,{timeout:15000});ok('dopo il tocco tira, poi tocca a me',await p.evaluate(()=>S.cur===0&&S.round===1&&dartsFree()));ok('errori lot',!p.errs.length,p.errs)};
// 4 ordine di leg e set
const ord=async()=>{const p=await mk('iPhone 13');for(const first of [0,1]) ok('ordine set, primo '+first,await p.evaluate(async first=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));
 newGame({mode:'301',kind:'quick',legs:2,sets:3,names:['A','B'],cpu:[false,false],darts:['tricolore'],first});const plan=[0,0,1,0,1,0,1,0,0,0,0],got=[];let k=0,exp=[];
 // atteso: set s iniziato da (first+s)%2, dentro si alterna
 let s=0,l=0,g=[0,0],sw=[0,0];
 while(!S.done&&k<plan.length){got.push(S.legStarter);exp.push((first+s+l)%2);const w=plan[k++];l++;g[w]++;if(g[w]===2){sw[w]++;s++;l=0;g=[0,0]}
  Clock.clear(timer);S.cur=w;S.P[w].score=40;S.start=40;S.turn=[];const t=spot('D20');land(t.x,t.y);if(S.done)break;Clock.clear(timer);newLeg()}
 closeAll();return got.join()===exp.join()&&got.join()},first).then(v=>v),'');ok('errori ord',!p.errs.length,p.errs)};
// 5 partite intere in carriera e online-like
const full=async()=>{const p=await mk('iPhone SE',true,{me:'Tu'});for(let i=0;i<3;i++){await p.evaluate(()=>{closeAll();(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})()});
 await p.evaluate(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));while(!S.done){if(S.pause||S.P[S.cur].cpu||fly){await sl(15);continue}const s=spot(cpuPlan(S.P[S.cur]));land(s.x+gs()*7,s.y+gs()*7);await sl(5)}});await W(400);
 ok('carriera '+i,await p.evaluate(()=>/open/.test(document.getElementById('sum').className)&&S.P.every((q,i)=>q.st.td===S.log.filter(l=>l.p===i).reduce((a,l)=>a+l.ds.length,0)&&q.st.darts===q.st.td)),await p.evaluate(()=>'primo '+S.first+' '+$('sumT').innerText))}
 ok('errori full',!p.errs.length,p.errs)};
await Promise.all([vis(),tie(),lot(),ord(),full()].map((q,i)=>q.catch(e=>{bad++;console.log('NO  gruppo',i,e.message.slice(0,300))})));console.log('falliti',bad);await b.close()})();
