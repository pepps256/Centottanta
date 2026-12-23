const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};const D='out/p_';
(async()=>{const b=await chromium.launch();const errs=[];
const go=async(tg,dev,env)=>{const c=await b.newContext({...dev,deviceScaleFactor:1});await c.addInitScript(e=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999,env:e}))},env);await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(tg+e.message));await p.goto('http://127.0.0.1:8765/');await W(700);
 for(const [lv,n] of [['bar',3],['naz',4],['mondo',7]]){
  await p.evaluate(lv=>{closeAll();const P=Prof.get(SET.me);P.tour=null;Object.assign(P.g,{darts:2900,pts:92000});Tour.open();document.querySelector('[data-lv='+lv+']').click()},lv);
  for(let k=0;k<n;k++){
   const r=await p.evaluate(()=>{const P=[...document.querySelectorAll('.path>div')],B=$('tourBody'),b=B.getBoundingClientRect();return {cls:P.map(e=>e.className).join(','),txt:P.map(e=>e.innerText.trim().replace(/\s+/g,' ')).join('|'),al:P.map(e=>e.ariaLabel).join('|'),first:B.querySelector(':scope>h3').textContent,vs:document.querySelector('.vst b').textContent,old:B.querySelector(':scope>details.achd:not(.sm) summary em')?.textContent||'0',da:/Da giocare/.test(B.innerText),clip:P.some(e=>[...e.childNodes].some(x=>x.nodeType===3&&(()=>{const g=document.createRange();g.selectNode(x);const q=g.getBoundingClientRect(),z=e.getBoundingClientRect();return q.left<z.left-2||q.right>z.right+2})()))}});
   const exp=Array.from({length:n},(_,i)=>i<k?'ok':i===k?'now':'').join(',');
   ok(`${tg} ${lv} ${k}`,r.cls===exp&&r.first===r.vs&&r.old===String(k)&&!r.da&&!r.clip,k===n-1||r.clip?JSON.stringify(r):'');
   if((lv==='mondo'&&[0,4].includes(k))||(lv==='bar'&&k===1)) await p.screenshot({path:D+tg+lv+k+'.png'});
   await p.evaluate(async k=>{closeAll();Tour.play();await new Promise(r=>setTimeout(r,60));stopCpu();delete S.bull;const G=S,c=G.cfg;c.sets>1?(G.P[0].sets=c.sets,G.P[1].sets=k%2):(G.P[0].legsTotal=c.legs,G.P[0].legs=c.legs,G.P[1].legsTotal=k%2);G.winner=0;G.done=true;Tour.onMatch(G);closeAll();Tour.open()},k);
   // il punteggio mio sta sempre per primo
   if(k<n-1) ok(`${tg} ${lv} punteggio ${k}`,await p.evaluate(k=>{const m=/vinta (\d+) a (\d+)/.exec(document.querySelectorAll('.path>div')[k].ariaLabel);return m&&+m[1]>+m[2]&&+m[2]===k%2},k));
  }
  ok(`${tg} ${lv} finito`,await p.evaluate(()=>!document.querySelector('.path')&&/Vincitore/.test($('tourBody').textContent)&&$('tourBody').querySelectorAll('.tm').length>6));
 }
 // record: il tocco apre l'esercizio; una partita a metà resta da parte
 await p.evaluate(()=>{const P=Prof.get(SET.me);P.g.games=5;P.train={t20:1240,dbl:52,ladder:81,rc:6,sprint:18};closeAll();Screens.myProfile();const d=$('meStats').querySelector('details:last-of-type');d.open=true;d.querySelector('.rl').scrollIntoView({block:'center'})});await W(200);await p.screenshot({path:D+tg+'rec.png'});
 const q=await p.evaluate(()=>({t:[...document.querySelectorAll('.rr')].map(e=>e.innerText.replace(/\s+/g,' ')).join('|'),h:document.querySelector('.rl').offsetHeight,c:[...document.querySelectorAll('.rr')].every(e=>e.scrollWidth<=e.clientWidth+1)}));ok(tg+' righe',q.c&&/Bull da provare/.test(q.t)&&/chiuso 81/.test(q.t),JSON.stringify(q));
 for(const id of ['t20','wd','ladder']){await p.evaluate(()=>{closeAll();Screens.myProfile();const d=$('meStats').querySelector('details:last-of-type');d.open=true});await p.tap(`[data-tr=${id}]`);await W(200);ok(tg+' parte '+id,await p.evaluate(id=>S.cfg.mode==='train'&&S.cfg.sub===id&&S.cfg.kind==='train'&&!document.querySelector('.open'),id))}
 ok(tg+' amico sola lettura',await p.evaluate(()=>{const h=Screens.statsHTML(Prof.get(SET.me),'fr');return !/data-tr=/.test(h)&&/class="rr"/.test(h)&&!/da provare/.test(h)&&!/<button[^>]*class="rr"/.test(h)}));
 await c.close()};
await Promise.all([go('13',devices['iPhone 13'],'pub'),go('se',{...devices['iPhone SE'],viewport:{width:320,height:568}},'torneo')].map(q=>q.catch(e=>{bad++;console.log('NO',e.message.slice(0,400))})));console.log('errori',errs,'falliti',bad);await b.close()})();
