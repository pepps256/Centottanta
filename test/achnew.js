const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set')){localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'P',seenVer:999}));
 // profilo vecchio: medaglie della vecchia lista, carriera a metà, partita di carriera in corso
 localStorage.setItem('fr-prof',JSON.stringify({p:{name:'P',created:1,dart:null,g:{games:9,wins:5,legs:9,legsWon:5,darts:300,pts:9000,best:180,t180:7,t140:1,t100:1,dAtt:9,dHit:4,hiCo:170,bestLeg:12,fish:1,nine:1},train:{dbl:40,bull:300},daily:{},career:3,cv:2,heat:{},hist:[],ach:{win1:5,career:9},x:{onw:2,streak:3}}}));
 localStorage.setItem('fr-susp',JSON.stringify({career:{cfg:{kind:'career'},P:[{},{name:'Gino'}]}}));}});
await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/');await W(900);
console.log('passaggio dalla vecchia lista:',await p.evaluate(()=>{const P=Prof.list()[0];return JSON.stringify({ach:P.ach,v:P.achv,pr:Object.entries(Ach.prog(P)).filter(x=>x[1])})}));
const bad=await p.evaluate(()=>{const out=[];
 const t=(p,leg,s,rem,bust)=>({p,leg,ds:s.split(' '),tot:bust?0:s.split(' ').reduce((a,l)=>a+labelValue(l),0),rem,bust:!!bust});
 const T8='T20 T20 T20';
 const G=(log,o={})=>({cfg:{mode:'501',dout:true,kind:'quick',legs:1,...o.cfg},winner:o.w??0,leg:Math.max(...log.map(x=>x.leg)),log,P:[{legsTotal:o.l??1,st:{t180:0,pts:501,td:18,dAtt:3,dHit:1,def:0,...o.st}},{cpu:true,ai:{avg:o.av??96},legsTotal:0,st:{pts:1,td:3}}]});
 const run=(...a)=>{const P={};Ach.match(P,G(...a),0);return P.o||{}};
 const ok=(n,x)=>{if(!x)out.push(n)};let r;
 r=run([t(0,1,T8,321),t(1,1,T8,321),t(0,1,T8,141),t(1,1,'20 20 20',261),t(0,1,'T20 T19 D12',0)]);
 ok('razzo',r.razzo===1);ok('metro',r.metro===1);{const q=run([t(0,1,T8,321),t(1,1,'20 1 1',479),t(0,1,'T20 T20 19',182),t(1,1,'20 20 20',419),t(0,1,'20 20 20',122),t(0,1,'T18 T18 7'.replace(' 7',' D7'),0)]);ok('fantasma',q.fantasma===1);ok('turno da 60: no metro',!q.metro);ok('razzo 399 no',!q.razzo)}ok('az',r.az===1);ok('ton',r.ton===1);ok('261 non basta',!r.fantasma);ok('no scippo',!r.scippo);ok('dd',r.dd.D12);ok('eco1',r.eco===1);ok('filaB',r.filaB===1);
 r=run([t(1,1,T8,321),t(0,1,T8,321),t(1,1,'T20 T20 20',181),t(0,1,'20 20 1',280),t(1,1,'T20 T20 T7',40),t(0,1,'T20 T20 20',140),t(1,1,'1 1 1',37),t(0,1,'20 0 0'.replace(/0 0$/,'Fuori Fuori'),120),t(1,1,'1 1 1',34),t(0,1,'20 T20 D20',0)]);
 ok('eco',r.eco===1);ok('scippo',r.scippo===1);ok('shang120',r.shang120===1);ok('no metro',!r.metro);ok('no fantasma',!r.fantasma);ok('no razzo',!r.razzo);ok('break',r.break3===1);
 r=run([t(0,1,'Bull Bull Bull',351),t(0,1,'T20 T19 Bull',0)].map(x=>x),{av:50});ok('occhi',r.occhi===1);ok('acq 167',r.acq[167]);ok('Bull',r.dd.Bull);ok('debole: no fila',r.filaB==null&&!r.fantasma);
 r=run([t(0,1,'Bull Bull Bull',10,true),t(1,1,'20 D20 1',0)],{w:1});ok('occhi sballato no',!r.occhi);ok('persa: niente dd',!r.dd&&r.fila===0);
 r=run([t(0,1,'D20',0)],{l:4,st:{dAtt:4,dHit:4,def:3,pts:2004,td:48,t180:6}});ok('chirurgo',r.chirurgo);ok('sotto3',r.sotto3);ok('media 125 no',!r.media130);ok('valanga',r.valanga===6);ok('media130',run([t(0,1,'D20',0)],{l:4,st:{pts:2004,td:45}}).media130===1);
 r=run([t(0,1,'D20',0)],{cfg:{dout:false},st:{def:3}});ok('senza doppio niente',!Object.keys(r).length);
 r=run([t(0,1,T8,121),t(0,1,'T20 T11 D14',0)],{cfg:{mode:'301'}});ok('301: no metro/razzo',!r.metro&&!r.razzo&&r.az===1);
 const P0=(tours)=>({g:{},daily:{},train:{},tours});const v=(id,P)=>Ach.LIST.find(a=>a.id===id).p(P).join('/');
 const L=['bar','reg','naz','mondo'].map(l=>({l,k:{p:[{s:[2,0]},{s:[3,0]}],g:2,td:30,pts:1060}}));
 ok('slam',v('slam',P0({row:4,list:L}))==='4/4');ok('slam rotto',v('slam',P0({row:2,list:L}))==='2/4');ok('slam ferma',v('slam',P0({row:4,list:L.map(x=>({...x,e:1}))}))==='0/4');ok('netto',v('netto',P0({list:[L[1]]}))==='1/1');ok('netto bar no',v('netto',P0({list:[L[0]]}))==='0/1');ok('re',v('re105',P0({list:[L[3]]}))==='1/1');ok('dinastia',v('dinastia',P0({list:[L[3],L[3]]}))==='2/3');
 return out});
console.log('controlli falliti:',bad.length,bad);
console.log(await p.evaluate(()=>{const sim=(sg,n)=>{const P={g:{t180:0},x:{}},ev={};let legs=0,pts=0,da=0;stopCpu();const keep=S;const o=Tour?{sig:6.7,dbl:1,avg:97,pref:20}:0;
 for(let m=0;m<n;m++){const Q=[0,1].map(i=>({legsTotal:0,ai:i?o:{pref:20},cpu:!!i,st:{t180:0,pts:0,td:0,dAtt:0,dHit:0,def:0}}));const G={cfg:{mode:'501',dout:true,kind:'quick',legs:3},P:Q,log:[],leg:0,winner:null};
  while(G.winner==null){G.leg++;let cur=(G.leg+m)%2;const sc=[501,501];S={cfg:G.cfg,P:Q,turn:[],round:1,leg:G.leg};for(;;){const q=Q[cur];let s=sc[cur],st=s,ds=[],b=false,won=false;const f=cur?HOT[Math.random()<.5?0:1]:1;S.turn=[];S.round++;
   for(let k=0;k<3;k++){const lab=cpuPlan({score:s,ai:q.ai}),a=spot(lab),fi=!!fin(s);const K=cur?cpuSkill(6.7,1):0,e=cur?(fi&&lab[0]!=='T'?K.d:K.e*f):sg;if(fi)q.st.dAtt++;const h=hit(a.x+gs()*e,a.y+gs()*e);ds.push(h.l);S.turn.push(1);const r=s-h.v;if(r===0&&h.m===2){s=0;q.st.dHit++;won=true;break}if(r<2){s=st;b=true;break}s=r}
   const tot=b?0:st-s;q.st.td+=ds.length;q.st.pts+=tot;if(tot===180)q.st.t180++;sc[cur]=s;G.log.push({p:cur,leg:G.leg,ds,tot,bust:b,rem:s});if(won){q.legsTotal++;Q.forEach((z,i)=>z.st.def=Math.max(z.st.def,Q[1-i].legsTotal-z.legsTotal));if(q.legsTotal===3)G.winner=cur;break}cur=1-cur}}
  const one={};Ach.match(one,G,0);legs+=G.leg;pts+=Q[0].st.pts;da+=Q[0].st.td;P.w=(P.w||0)+(G.winner===0);for(const [k,v] of Object.entries(one.o||{}))if(typeof v==='number'){if(k==='valanga'){if(v>=6)ev[k]=(ev[k]||0)+1}else if(k==='break3'){if(v>=3)ev[k]=(ev[k]||0)+1}else if(!/^fila/.test(k))ev[k]=(ev[k]||0)+v}}
 S=keep;return 'mira '+sg+' mm, media '+(pts/da*3).toFixed(0)+', vince '+Math.round(100*P.w/n)+'%: una ogni N partite → '+Object.entries(ev).map(([k,v])=>k+' '+(n/v).toFixed(v>n?2:0)).join(', ')};return sim(4.5,1500)+'\n'+sim(5.5,1500)+'\n'+sim(7,1500)}));
console.log('errori',errs);await b.close()})();
