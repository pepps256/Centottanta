const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
const URL='http://127.0.0.1:8765/?fb=local';
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const mk=async(name)=>{const c=await b.newContext({...devices['iPhone 13']});
  await c.addInitScript(n=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,seenVer:999}))},name);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push('console: '+m.text())});
  await p.goto(URL);await W(800);return p};
const A=await mk('Dario'),B=await mk('Marco');
await A.evaluate(()=>{closeAll();Net.open()});await W(200);
await A.click('#netBody label:has([value="301"])');await A.click('#netBody label:has([name=nlegs][value="1"])');await A.click('[data-n=host]');
await A.waitForSelector('.ncode');await W(1500);
const code=(await A.textContent('.ncode')).trim();console.log('codice',code,'|',await A.textContent('#netMsg'));
await A.screenshot({path:'out/on_wait.png'});
await B.evaluate(()=>{closeAll();Cloud.open()});await B.click('[data-pan=code]');await B.fill('#fcIn',code.toLowerCase());await B.click('[data-c=add]');
for(let i=0;i<40;i++){await W(250);if(await A.evaluate(()=>S.cfg.kind==='online')&&await B.evaluate(()=>S.cfg.kind==='online'))break}
const st=p=>p.evaluate(()=>({cur:S.cur,sc:S.P.map(q=>q.score),legs:S.P.map(q=>q.legsTotal||0),darts:S.P.reduce((a,q)=>a+q.st.darts,0),done:S.done,names:S.P.map(q=>q.name+(q.net?'*':'')),mode:$('mode').textContent,hint:$('hint').innerText}));
console.log('A',JSON.stringify(await st(A)));console.log('B',JSON.stringify(await st(B)));
await B.screenshot({path:'out/on_b.png'});
// lancia una freccetta dal telefono di chi tocca
const throwOne=p=>p.evaluate(()=>new Promise(res=>{
  const tryIt=()=>{if(S.done) return res('done');if(S.pause||fly||S.P[S.cur].net) return setTimeout(tryIt,100);
    const k=3-S.turn.length,s=S.P[S.cur].score,c=s<=170&&checkout(s,k),lab=c?c[0]:(CO.setup(s,k)?.aim||'T20'),t=spot(lab);
    fly={x0:0,y0:0,tx:t.x+gs()*7,ty:t.y+gs()*7,t0:performance.now(),d:0};setTimeout(()=>res(lab),150)};tryIt()}));
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
const lab=(p,l)=>p.evaluate(l=>new Promise(r=>{const f=()=>{if(S.pause||fly||S.P[S.cur].net) return setTimeout(f,80);const t=spot(l);fly={x0:0,y0:0,tx:t.x,ty:t.y,t0:performance.now(),d:0};setTimeout(r,200)};f()}),l);
const centro=async(A,B)=>{const u=async(p,f)=>{for(let i=0;i<80&&!(await p.evaluate(f));i++) await W(100)};await A.evaluate(()=>land(0,2));await u(B,()=>S.turn.length===1);await B.evaluate(()=>land(0,60));for(const p of [A,B]) await u(p,()=>!S.bull)}; // tiro al centro: inizia A
await centro(A,B);
const h0=await A.evaluate(()=>S.P[S.cur].net);const [X,Y]=h0?[B,A]:[A,B];
if(X===A){for(let i=0;i<3;i++) await lab(A,'1');for(let i=0;i<60&&await B.evaluate(()=>S.pause||!!S.P[S.cur].net);i++) await W(200)}
for(const p of [A,B]) await p.evaluate(()=>{S.P[S.cur].score=40;S.start=40});
await lab(B,'D20');for(let i=0;i<40&&!(await A.evaluate(()=>S.done));i++) await W(200);
ok('vinta da B su tutti e due',await A.evaluate(()=>S.done)&&await B.evaluate(()=>S.done));
await B.waitForSelector('#medal');const t=await B.evaluate(()=>$('medal').innerText.replace(/\s+/g,' '));ok('festa Limoncello',/Limoncello/.test(t),t);await W(700);await B.click('#medal .use');await W(1400);while(await B.$('#medal')){await W(700);await B.click('#medal .go',{timeout:1500}).catch(()=>{});await W(300)}
ok('A senza festa',!(await A.$('#medal')));
await B.click('#sumAgain');for(let i=0;i<60;i++){await W(200);if(await A.evaluate(()=>!S.done)&&await B.evaluate(()=>!S.done)) break}
const q=p=>p.evaluate(()=>S.P.map(x=>x.name+':'+x.dart).sort().join());const a=await q(A),c=await q(B);ok('rivincita con le nuove sui due telefoni',a===c&&/Marco:limoncello/.test(a),a+' | '+c);
console.log('errori',A.errs.concat(B.errs).filter(e=>!/console/.test(e)),'falliti',bad);await b.close()})();