const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)};const D='out/x_';
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async(dev,o={})=>{const c=await b.newContext({...dev,deviceScaleFactor:1,...o});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'P',seenVer:999}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(800);return p};
const ui=async(tg,dev)=>{const p=await mk(dev);await p.click('#playBtn');await p.click('[data-t=quick]');await W(250);await p.screenshot({path:D+tg+'1.png'});
 const vis=()=>p.evaluate(()=>{const e=document.querySelector('#setup button.main'),r=e.getBoundingClientRect();return r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e});
 ok(tg+' Inizia visibile in cima',await vis());await p.evaluate(()=>{const s=document.querySelector('#setup .sheet');s.scrollTop=9999});await W(100);ok(tg+' e in fondo',await vis());
 ok(tg+' nota mano sopra il tasto',await p.evaluate(()=>{$('d0').click();const s=document.querySelector('#setup .sheet');s.scrollTop=9999;const n=$('diffNote').getBoundingClientRect(),k=document.querySelector('#setup .sumbar').getBoundingClientRect();return n.bottom<=k.top+1}));await p.screenshot({path:D+tg+'2.png'});
 await p.evaluate(()=>{$('d1').click();$('l5').click()});await p.click('#setup button.main');await W(300);ok(tg+' Fuoriclasse',await p.evaluate(()=>S.P[1].ai.n==='Fuoriclasse'&&S.cfg.lvl===5));
 await p.evaluate(()=>{closeAll();Cloud.open()});await W(250);await p.screenshot({path:D+tg+'3.png'});
 ok(tg+' niente fuori riga',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))};
const avg=async(lvl,n,dart)=>{const p=await mk(devices['iPhone 13'],{reducedMotion:'reduce'});
 const r=await p.evaluate(async([lvl,n,dart])=>{const T=window.setTimeout;window.setTimeout=(f,ms,...a)=>T(f,Math.min(ms||0,1),...a);let pts=0,da=0;const t0=Date.now();
  for(let g=0;g<n&&Date.now()-t0<55000;g++){newGame({mode:'501',kind:'quick',names:['P','CPU'],cpu:[false,true],darts:['tricolore'],ai:[null,LVL[lvl]],lvl,legs:1,first:1});S.P[1].dart=dart;while(!S.done){if(S.cur===0&&!S.pause&&!fly){land(300,300)}else await new Promise(r=>requestAnimationFrame(r))}pts+=S.P[1].st.pts;da+=S.P[1].st.td;closeAll()}
  return {avg:+(pts/da*3).toFixed(1),da,h:Prof.get('P').hist.at(-1)?.vs}},[lvl,n,dart]);ok('media vera '+lvl+' '+dart,Math.abs(r.avg-[30,50,90,70,100,115][lvl])<8,JSON.stringify(r))};
await Promise.all([ui('13',devices['iPhone 13']),ui('se',{...devices['iPhone SE'],viewport:{width:320,height:568}}),avg(2,60,'laguna'),avg(2,60,'perla'),avg(4,60,'laguna'),avg(5,60,'perla')].map(q=>q.catch(e=>{bad++;console.log('NO',e.message.slice(0,300))})));
console.log('errori',errs,'falliti',bad);await b.close()})();
