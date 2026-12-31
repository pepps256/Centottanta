const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/c_';const URL='http://localhost:8765/?fb=local';
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x??'')};
(async()=>{const b=await chromium.launch();
const mk=async(n,d)=>{const c=await b.newContext({...devices[d]});await c.addInitScript(n=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:n,seenVer:999}))},n);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(URL);await W(800);return p};
const [A,B]=await Promise.all([mk('Dario','iPhone SE'),mk('Marco','iPhone 13')]);
await A.evaluate(()=>Net.open());await W(300);await A.click('[data-n=host]');
for(let i=0;i<20;i++){await W(300);if(/^[A-Z0-9]{4}$/.test((await A.textContent('.ncode')).trim()))break}
const code=(await A.textContent('.ncode')).trim();await B.evaluate(c=>Net.openJoin(c),code);
for(let i=0;i<40;i++){await W(250);if(await A.evaluate(()=>S?.cfg.kind==='online')&&await B.evaluate(()=>S?.cfg.kind==='online'))break}
const centro=async(A,B)=>{const u=async(p,f)=>{for(let i=0;i<80&&!(await p.evaluate(f));i++) await W(100)};await A.evaluate(()=>land(0,2));await u(B,()=>S.turn.length===1);await B.evaluate(()=>land(0,60));for(const p of [A,B]) await u(p,()=>!S.bull)}; // tiro al centro: inizia A
await centro(A,B);await W(2200);
const say=async(p,i)=>{await p.click('#chatBtn');await p.click(`#chatPick [data-ch="${i}"]`)},shown=p=>p.evaluate(()=>$('chatMsg').classList.contains('show')&&$('chatMsg').innerText);
const geo=p=>p.evaluate(()=>{const e=$('chatMsg'),r=e.getBoundingClientRect(),q=cv.getBoundingClientRect(),c=[...$('players').children].map(x=>x.getBoundingClientRect()),h=document.querySelector('header .btn').getBoundingClientRect();return {bersaglio:r.bottom<=q.top,schede:r.bottom<=c[0].top+1,tasti:Math.round(r.top-h.bottom),righe:Math.round(r.height),dentro:r.left>=0&&r.right<=innerWidth,destra:e.classList.contains('rt')}});
const good=g=>g.bersaglio&&g.schede&&g.tasti>=-1&&g.righe<30&&g.dentro;
// A mira
const ev=(t,dy)=>A.evaluate(([t,dy])=>{const s=spot('T17'),q=cv.getBoundingClientRect();play.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,clientX:q.left+cx+s.x*sc,clientY:q.top+cy+s.y*sc+OFF()-dy}))},[t,dy]);
await ev('pointerdown',0);await say(B,2);await W(250);let g=await geo(B);ok('chi manda: fuori dal bersaglio',good(g)&&g.destra,JSON.stringify(g));await B.screenshot({path:D+'b.png'});
await W(3800);ok('mentre miro non compare',!(await shown(A)));
await A.evaluate(async()=>{const s=spot('T17'),q=cv.getBoundingClientRect(),x=q.left+cx+s.x*sc,y=q.top+cy+s.y*sc+OFF(),t0=performance.now();let k=0;while(k<1){k=Math.min(1,(performance.now()-t0)/70);play.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:1,clientX:x,clientY:y-110*k}));await new Promise(r=>setTimeout(r,6))}play.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1,clientX:x,clientY:y-110}))});
await A.waitForFunction(()=>S.turn.length===1,{timeout:3000});await W(1500);ok('a metà del turno non compare ancora',!(await shown(A)));
await A.evaluate(()=>{const s=spot('S1');land(s.x,s.y);land(s.x,s.y)});await A.waitForFunction(()=>$('chatMsg').classList.contains('show'),{timeout:3000});await W(250);g=await geo(A);ok('finito il turno compare, fuori dal bersaglio',good(g)&&g.destra,JSON.stringify(g));await A.screenshot({path:D+'a.png'});
await say(B,1);await W(1000);await say(B,3);await W(200);ok('troppo presto: aspetta',/Un attimo/.test(await B.textContent('#toast')),'');
// risposta di A: da sinistra su B
const turno=async p=>{await p.waitForFunction(()=>!S.P[S.cur].net&&!S.pause&&!S.turn.length&&!fly,{timeout:15000});await W(300);await p.evaluate(()=>{const s=spot('S1');for(let i=0;i<3;i++) land(s.x,s.y)})};
await B.waitForFunction(()=>!S.P[S.cur].net&&!S.pause,{timeout:15000});await say(A,0);await W(2500);ok('risposta: tocca a B, aspetta',!/NINES/.test(await shown(B)||''));await turno(B);
await B.waitForFunction(()=>$('chatMsg').classList.contains('show')&&/NINES/.test($('chatMsg').innerText),{timeout:8000});await W(250);g=await geo(B);ok('risposta dal lato giusto',good(g)&&!g.destra,JSON.stringify(g));
await W(3100);await say(B,1);await W(200);ok('dopo 3 s si può',!/Un attimo/.test(await B.evaluate(()=>$('toast').classList.contains('show')?$('toast').innerText:'')));await W(300);
// silenzia
await A.click('#chatBtn');await W(200);await A.screenshot({path:D+'pick.png'});await A.click('[data-mute]');await W(300);ok('tasto silenziato',await A.evaluate(()=>$('chatBtn').classList.contains('muted')),await A.getAttribute('[data-mute]','aria-checked')+' aperto '+await A.isVisible('#chatPick'));await A.screenshot({path:D+'mute.png'});
await A.click('#chatBtn');await turno(A);await W(3200);await say(B,0);await W(4000);ok('silenziato: non arriva',!(await shown(A)));
await A.reload();await W(3500);ok('dopo la ricarica resta silenziato',await A.evaluate(()=>S.cfg.kind==='online'&&$('chatBtn').classList.contains('muted')));
await A.click('#chatBtn');const tx=await A.getAttribute('[data-mute]','aria-checked');await A.click('[data-mute]');await A.click('#chatBtn');ok('icona non più barrata',!(await A.evaluate(()=>$('chatBtn').classList.contains('muted'))));await W(2500);await say(B,3);await A.waitForFunction(()=>$('chatMsg').classList.contains('show'),{timeout:8000}).then(()=>ok('riattivato: arriva',true,tx),()=>ok('riattivato: arriva',false));
ok('errori',!A.errs.length&&!B.errs.length,[...A.errs,...B.errs]);console.log('falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message);process.exit(1)});
