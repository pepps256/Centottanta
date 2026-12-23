const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/';
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone 13','iPhone SE']){
const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:"Dario",seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(900);
const hdr=await p.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return ['playBtn','dailyBtn','tourBtn','meBtn','menuBtn'].map(i=>i+':'+Math.round(r(i).top)+'/'+Math.round(r(i).right)).join(' ')+' w='+innerWidth});
console.log(dev,hdr);
await p.screenshot({path:D+'t_hdr_'+dev.replace(' ','')+'.png',clip:{x:0,y:0,width:devices[dev].viewport.width,height:70}});
if(dev!=='iPhone 13'){console.log('errors',errs);await c.close();continue}
await p.click('#playBtn');await W(300);
console.log('gioca:',await p.$$eval('#playTiles .tile b',x=>x.map(e=>e.textContent).join(' | ')));
await p.screenshot({path:D+'t_gioca.png'});
await p.evaluate(()=>closeAll());
// palmares vuoto
await p.click('#tourBtn');await W(300);await p.screenshot({path:D+'t_vuoto.png'});
// vinci un torneo bar: simula le tre partite
const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
 document.querySelector('[data-lv="reg"]').click();await W(100);
 const out=[];
 for(let k=0;k<3;k++){closeAll();Tour.play();await W(300);
   const R={legs:S.cfg.legs,sets:S.cfg.sets};S.P[0].legsTotal=R.legs;S.P[0].sets=R.sets>1?R.sets:0;S.P[1].legsTotal=1;S.P[1].sets=R.sets>1?1:0;S.winner=0;
   out.push(JSON.stringify(Tour.onMatch(S)).slice(0,90))}
 const st=Prof.get(SET.me).tours;st.won+=2; // due vittorie "vecchie" senza dettagli
 Prof.save();closeAll();Tour.open();await W(200);
 document.querySelector('#tourPal details').open=true;
 return out.join('\n')+'\nlist '+JSON.stringify(st.list)});
console.log(r);
await p.screenshot({path:D+'t_pal.png',fullPage:false});
await p.evaluate(()=>{document.querySelector("#tour .sheet").scrollTop=400});await W(100);
await p.screenshot({path:D+'t_pal2.png'});
// torneo in corso
await p.evaluate(()=>{document.querySelector('[data-lv="bar"]').click();document.querySelector('#tour .sheet').scrollTop=0});await W(200);
await p.screenshot({path:D+'t_corso.png'});
console.log('snapshot list escluso:',await p.evaluate(()=>!JSON.stringify(Prof.get(SET.me).tours?{...Prof.get(SET.me).tours,list:undefined}:null).includes('list')));
console.log('errors',errs);await c.close()}
await b.close()})();
