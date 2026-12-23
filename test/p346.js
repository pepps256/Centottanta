const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/p_';
(async()=>{const b=await chromium.launch();
await Promise.all(['iPhone SE','iPhone 13'].map(async dev=>{const tg=dev==='iPhone SE'?'se':'13';const c=await b.newContext({...devices[dev]});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Prova',seenVer:999}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(900);
await p.evaluate(()=>Screens.setup());await W(400);await p.evaluate(()=>document.getElementById('lvlF').scrollIntoView({block:'center'}));await p.screenshot({path:D+tg+'0.png'});
await p.locator('#lvlSeg label').nth(2).click();await p.locator('#sf button[type=submit]').click();await W(300);
console.log(tg,'scelto:',await p.evaluate(()=>S.P[1].ai.n+' lvl '+S.cfg.lvl+' · '+document.querySelectorAll('.pl')[1].innerText.replace(/\s+/g,' ')));
await p.evaluate(()=>Screens.setup());console.log(tg,'riaperto resta:',await p.evaluate(()=>{const v=document.querySelector('input[name=lvl]:checked').value;closeAll();return LVL[v].n}));
// storico
console.log(tg,'storico:',await p.evaluate(()=>{stopCpu();S.bull=undefined;S.wait=false;S.cur=0;S.turn=[];S.pause=false;S.P[0].score=40;S.start=40;const t=spot('D20');land(t.x,t.y);return JSON.stringify(Prof.get(SET.me).hist.at(-1)).match(/CPU[^"]*/)?.[0]}));await W(900);
// gesti
console.log(tg,'gesti:\n  '+(await p.evaluate(async()=>{closeAll();const sl=ms=>new Promise(r=>setTimeout(r,ms)),q=cv.getBoundingClientRect(),x=q.left+cx,y=q.top+cy+OFF(),res=[];const ev=(t,yy)=>play.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,clientX:x,clientY:yy}));
for(const [n,len,ms] of [['fermo',0,60],['tremolio',6,200],['piano',70,300],['corto e lento',40,150],['verso il basso',-80,100],['giusto',110,70]]){newGame({mode:'501',kind:'quick',names:['P','CPU'],cpu:[false,true],darts:['tricolore'],ai:[null,LVL[1]],lvl:1,first:0});await sl(50);ev('pointerdown',y);await sl(350);const t0=performance.now();let k=0;while(k<1){k=Math.min(1,(performance.now()-t0)/ms);ev('pointermove',y-len*k);await sl(8)}ev('pointerup',y-len);const m=$('toast').innerText;await sl(420);res.push(n+' → '+(S.turn[0]?'lanciata '+S.turn[0].l:m))}return res})).join('\n  '));
// presentazioni: tutte intere, il 20 libero
console.log(tg,'presentazioni:',await p.evaluate(()=>{const out=[];for(let i=0;i<OPP.length;i++){newGame({mode:'501',kind:'quick',names:['P','CPU'],cpu:[false,true],darts:['tricolore'],ai:[null,LVL[1]],lvl:1,first:0});(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[i].id,...OPP.filter((_,k)=>k!==i).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})();const t=$('toast'),r=t.getBoundingClientRect(),q=cv.getBoundingClientRect();out.push(t.innerText.includes(OPP[i].bio)&&t.scrollHeight<=t.clientHeight+1&&t.scrollWidth<=t.clientWidth+1&&r.top>q.top+cy-107*sc)}return out.join()}));
await W(350);await p.screenshot({path:D+tg+'1.png'});
// messaggi lunghi interi
console.log(tg,'messaggi lunghi:',await p.evaluate(()=>['In partita online le freccette si scelgono prima di iniziare','I link di sfida non ci sono più: sfida i tuoi amici da Gioca → Amici e online','Sballato!'].map(m=>{toast(m);const t=$('toast');return t.scrollWidth<=t.clientWidth+1&&t.scrollHeight<=t.clientHeight+1&&t.getBoundingClientRect().left>=0}).join()));
await p.evaluate(()=>toast('In partita online le freccette si scelgono prima di iniziare'));await W(300);await p.screenshot({path:D+tg+'2.png'});
console.log(tg,'errori',errs)}));await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
