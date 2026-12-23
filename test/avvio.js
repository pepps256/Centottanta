/* avvio dalla copia sul telefono, aggiornamenti, rete lenta e assente. Lavora su una copia del sito, in una cartella temporanea */
const {chromium,devices}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};
const APP=process.env.APP||path.join(__dirname,'..'),PORT=8767,B='http://127.0.0.1:'+PORT+'/';
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'c180-'));for(const f of ['index.html','manifest.webmanifest','sw.js','css','js','fonts','icons']) fs.cpSync(path.join(APP,f),path.join(dir,f),{recursive:true});
const srv=spawn('python3',[path.join(__dirname,'slow.py'),dir,PORT]);await W(700);const b=await chromium.launch();const errs=[];
const cur=+fs.readFileSync(dir+'/js/core.js','utf8').match(/APP_VER=(\d+)/)[1];let ver=cur;
const bump=()=>{const o=ver++;for(const [f,a] of [['js/core.js','APP_VER='],['sw.js','V=']]){const p=dir+'/'+f;fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(a+o,a+ver))}};
try{const c=await b.newContext({...devices['Pixel 7']});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Luca',seenVer:9999}))});await c.route(/googleapis\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));let loads=0;p.on('load',()=>loads++);
const ctl=u=>p.request.get(B+u),ready=()=>p.waitForFunction(()=>typeof S!=='undefined'&&S&&$('players').children.length>0,null,{timeout:30000}),V=()=>p.evaluate(()=>APP_VER),keys=()=>p.evaluate(()=>caches.keys());
await p.goto(B);await p.waitForFunction(async()=>(await navigator.serviceWorker.ready).active?.state==='activated'&&!!navigator.serviceWorker.controller,null,{timeout:9000});await W(500);ok('prima apertura: niente ricarica',loads===1,loads);
const n=await p.evaluate(async()=>(await (await caches.open((await caches.keys())[0])).keys()).length);ok('tutti i file sul telefono',n===31,n);
for(const d of [2,6]){await ctl('__d/'+d);const t=Date.now();await p.goto(B,{waitUntil:'commit'});await ready();const s=(Date.now()-t)/1000;ok('rete che risponde dopo '+d+' s: pronta in '+s.toFixed(1)+' s',s<1.5)}
await ctl('__d/0');await c.setOffline(true);await p.reload();await ready();ok('senza rete',true);await p.goto(B+'?x=1#amico-ABC234').catch(()=>{});await ready();ok('senza rete, con un link',true);await c.setOffline(false);
// aggiornamento, senza toccare niente
bump();loads=0;await p.goto(B);await p.waitForFunction(v=>typeof APP_VER!=='undefined'&&APP_VER===v,ver,{timeout:12000}).catch(()=>{});ok('versione nuova: si passa da soli',await V()===ver&&loads<=2,JSON.stringify([await V(),ver,loads]));await W(1500);ok('una ricarica sola, una sola copia',loads<=2&&(await keys()).join()==='freccette-v'+ver,loads+' '+(await keys()));
// aggiornamento mentre si gioca: non interrompe, vale dalla prossima apertura
bump();loads=0;await ctl('__d/0.4');await p.goto(B);await ready();await p.touchscreen.tap(200,400);await p.evaluate(()=>{newGame({mode:'501',kind:'quick',names:['Luca','CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,first:0});land(0,-103)});await ctl('__d/0');await p.waitForFunction(async v=>(await caches.keys()).join()==='freccette-v'+v,ver,{timeout:15000});await W(600);const st=await p.evaluate(()=>[APP_VER,S.turn.length]);ok('mentre si gioca non interrompe',st[0]===ver-1&&st[1]===1&&loads===1,JSON.stringify(st));
await p.goto(B);await ready();const s2=await p.evaluate(()=>[APP_VER,S.turn.length]);ok('alla riapertura è nuova, la partita c\'è ancora',s2[0]===ver&&s2[1]===1,JSON.stringify(s2));
// un file non arriva: resta la versione di prima, intera
bump();await ctl('__f/tour.js');await p.goto(B);await ready();await W(2500);ok('scaricamento a metà: resta quella di prima',await V()===ver-1&&await p.evaluate(()=>typeof Tour==='object')&&(await keys()).includes('freccette-v'+(ver-1)),await V());await ctl('__f/');
await p.goto(B);await W(2500);await p.goto(B);await ready();ok('poi si aggiorna',await V()===ver,await V());
await c.close();
}finally{srv.kill();await b.close();fs.rmSync(dir,{recursive:true,force:true})}
console.log('errori',errs,'falliti',bad)})().catch(e=>{console.log('NO',e.message);process.exit(1)});
