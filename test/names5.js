const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
await Promise.all(['iPhone SE','iPhone 13'].map(async dev=>{const c=await b.newContext({...devices[dev]});
await c.addInitScript(()=>localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Prova',seenVer:999})));
await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());
const p=await c.newPage();await p.goto('http://127.0.0.1:8765/');await W(1000);
console.log(dev,JSON.stringify(await p.evaluate(()=>{newGame({mode:'501',kind:'quick',legs:1,sets:1,names:['Prova','CPU'],cpu:[false,true],darts:['tricolore','laguna'],ai:[null,LVL[0]],lvl:0});
 const names=[...new Set([...Object.values(Tour.ROSTER).flat().map(o=>o.n),...OPP.map(o=>o.n),'Massimiliano Bartolomeo','Maximilian Vandenbroucke-Schmidt 180'])],bad=[],split=[];
 const G=JSON.parse(JSON.stringify(S));G.winner=1;let lines=0;
 for(const n of names){G.P[1].name=n;Screens.summary(G,{});
  for(const e of document.querySelectorAll('.v180.res span,.vs2 thead th')){if(e.textContent!==n) continue;const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),o=e.getBoundingClientRect();
   if(q.right>o.right+1||q.left<o.left-1||e.scrollHeight>e.clientHeight+1) bad.push([e.tagName,n]);
   // parola spezzata: una parola su più righe
   const t=[...e.childNodes].find(x=>x.nodeType===3);let k=0;for(const w of n.split(' ')){const i=t.data.indexOf(w,k);k=i+w.length;r.setStart(t,i);r.setEnd(t,k);const ys=new Set([...r.getClientRects()].map(x=>Math.round(x.top)));if(ys.size>1&&!w.includes('-')) split.push([e.tagName,w])}
   lines=Math.max(lines,Math.round(q.height))}
  const sh=document.querySelector('#sum .sheet');if(sh.scrollWidth>sh.clientWidth) bad.push(['foglio',n])}
 return {tot:names.length,bad,split}}))) ;await c.close()}));await b.close()})();
