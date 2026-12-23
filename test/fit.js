// nelle schede niente si taglia o si tocca: nomi, livelli, punti e medie a tre cifre
const {chromium}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();let bad=0;for(const [w,h] of [[320,568],[360,640],[375,667],[390,664],[430,800]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(()=>localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Massimiliano',seenVer:999})));await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
const p=await c.newPage();await p.goto('http://127.0.0.1:8765/');await W(800);
const r=await p.evaluate(()=>{const out=[];const chk=t=>{for(const k of document.querySelectorAll('.pl')){const s=k.querySelector('strong'),a=k.querySelector('.av3'),n=k.querySelector('.nx'),R=e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect()};
 if(a&&R(s).right>R(a).left-3) out.push(t+' punti/media '+s.textContent+a.textContent);if(a&&R(a).right>k.getBoundingClientRect().right-8) out.push(t+' media fuori');
 if(R(n).width>n.getBoundingClientRect().width+.05||n.scrollHeight>n.clientHeight+1) out.push(t+' nome '+n.textContent);if(k.scrollWidth>k.clientWidth+1) out.push(t+' scheda');}};
 for(const [i,L] of LVL.entries()) for(const me of ['Tu','Massimiliano','Alessandro B.']){newGame({mode:'501',kind:'quick',names:[me,'CPU'],cpu:[false,true],darts:['tricolore'],ai:[null,L],lvl:i,first:0});stopCpu();for(const q of S.P){q.score=488;q.st.pts=137*2;q.st.td=q.st.darts=6}render();chk(L.n+' '+me)}
 for(const o of OPP){newGame({mode:'501',kind:'tour',tour:{r:0,sh:'finale'},dout:true,legs:3,sets:7,names:['Massimiliano',o.n],cpu:[false,true],darts:['tricolore','perla'],flags:[null,'🇮🇹'],ai:[null,o]});stopCpu();for(const q of S.P){q.st.pts=137*2;q.st.td=q.st.darts=6}render();chk('set '+o.n)}
 return {media:document.querySelector('.av3').innerText.replace(/\s/g,' '),R:Math.round(170*sc),out}});bad+=r.out.length;console.log(w,JSON.stringify(r))}
console.log('falliti',bad);await b.close()})();
