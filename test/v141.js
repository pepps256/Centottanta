/* «Avversari CPU veloci»: meno attese tra i tiri, si accende anche in pausa, e la mira non cambia */
const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([devices['iPhone 13'],{...devices['iPhone SE'],viewport:{width:320,height:568}}].map(async(dv,k)=>{const c=await b.newContext({...dv,deviceScaleFactor:1,serviceWorkers:'block'});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,nv:1}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(600);
/* dal mio terzo tiro a quando tocca di nuovo a me */
const giro=()=>p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));while(S.cur||S.pause)await w(20);const t=performance.now(),n=S.log.length;for(let i=0;i<3;i++)land(0,-150);while(S.cur===0||S.log.length<n+2)await w(10);while(S.cur||S.pause)await w(10);return Math.round(performance.now()-t)});
const via=()=>p.evaluate(()=>{closeAll();newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0})});
await via();ok(k+' di partenza è spento',await p.evaluate(()=>!SET.fast));const len=await giro();
await p.click('#navBtn');await W(200);await p.click('#menuBtn');await W(300);ok(k+' in Opzioni, spento',await p.isVisible('#oFast')&&!(await p.isChecked('#oFast')));await p.click('#oFast');await W(250);await p.screenshot({path:'out/fast_'+k+'.png'});ok(k+' acceso e salvato',await p.evaluate(()=>SET.fast===true&&JSON.parse(localStorage.getItem('fr-set')).fast===true));
await p.click('#settings .x');await W(200);await p.click('#pzBtn');await W(200);const vel=await giro();ok(k+' stessa partita, attese dimezzate',vel<len*.62&&vel>2500,`normale ${len} ms, veloce ${vel} ms`);
await p.click('#navBtn');await W(150);const n0=await p.evaluate(()=>S.turn.length+S.log.length);await W(900);ok(k+' la pausa ferma ancora tutto',await p.evaluate(()=>S.turn.length+S.log.length)===n0&&await p.isVisible('#pzBtn'));
await p.reload();await W(700);ok(k+' resta acceso alla riapertura',await p.evaluate(()=>SET.fast===true));
/* mira: stessa sequenza di numeri a caso, stessi tiri con e senza */
const tiri=f=>p.evaluate(async f=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SET.fast=f;let s=7;const R=Math.random;newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],ai:[null,LVL[2]],lvl:2,first:1});stopCpu();S.form=null;render();Math.random=()=>(s=s*16807%2147483647)/2147483647;const o=[];const g=land,L=(x,y)=>{o.push([+x.toFixed(2),+y.toFixed(2)]);g(x,y)};window.land=L;while(o.length<3)await w(20);window.land=g;Math.random=R;stopCpu();return JSON.stringify(o)},f);
const a=await tiri(false),z=await tiri(true);ok(k+' stessa mira',a===z,a+' '+z);
await p.evaluate(()=>{Screens.settings();document.getElementById('oFast').click()});ok(k+' si spegne',await p.evaluate(()=>SET.fast===false));
await c.close()}));console.log('errori',errs,'falliti',bad);await b.close()})().catch(e=>{console.log('NO',e.message);process.exit(1)});
