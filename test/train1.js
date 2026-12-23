const {chromium,devices}=require('playwright');
const W=ms=>new Promise(r=>setTimeout(r,ms));
const D='out/tr_';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone SE'],deviceScaleFactor:1});await c.addInitScript(()=>{if(!localStorage.getItem('fr-unl'))localStorage.setItem('fr-unl',JSON.stringify(['tricolore','laguna','scirocco','vesuvio','limoncello','murano','capri','riviera','etna','carrara','dolomiti','mezzanotte','barolo','azzurra','maestrale','corona']));});
await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999}))});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await W(1000);
const ids=['t20','dbl','ladder','bull','rc','wd','sprint'];
for(const id of process.argv[2]?process.argv[2].split(','):[...ids,'t20','ladder']){
  await p.evaluate(()=>closeAll());await p.click('#playBtn');await W(250);await p.click('#playTiles >> text=Allenamento');await W(300);
  await p.click(`#trainList [data-t="${id}"]`);await W(600);
  const start=await p.evaluate(()=>({mode:document.getElementById('mode').innerText,pl:document.getElementById('players').innerText.replace(/\n/g,' '),hint:document.getElementById('hint').innerText}));
  await p.screenshot({path:D+id+'_start.png'});
  const r=await p.evaluate(async q=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
    const NB={20:[1,5],1:[20,18],5:[20,12],19:[7,3],16:[8,7],18:[4,1],25:[25]};
    const miss=t=>{const m=t.match(/^([DT]?)(\d+)$/);if(!m) return Math.random()<.5?'25':['20','1','5'][Math.floor(Math.random()*3)];
      const n=+m[2],nb=(NB[n]||[n])[Math.floor(Math.random()*2)]||n;return Math.random()<.6?String(n):(m[1]+nb)};
    const log=[];let k=0,exp=0;const st0=JSON.stringify(Prof.get('Tu').train);
    while(!S.done&&k<200){
      for(let j=0;j<100&&S.pause;j++) await W(30);if(S.done) break;
      const M=modeOf(S),P=S.P[0];const h=(M.hint(P,S)||'').replace(/<[^>]+>/g,'');
      let tgt=(h.match(/\b(T\d+|D\d+|Bull|doppio \d+|T20)\b/)||[])[1]||'T20';
      tgt=tgt.replace('doppio ','D');if(S.cfg.sub==='bull') tgt=Math.random()<.4?'Bull':'25';
      const l=Math.random()<q?tgt:miss(tgt);const s=spot(l);
      const before=P.score;land(s.x,s.y);await W(40);k++;
      const d=S.turn.at(-1)||S.log.at(-1)?.ds?.at(-1);
      log.push(l+(S.cfg.sub==='rc'||S.cfg.sub==='ladder'||S.cfg.sub==='sprint'?'('+before+'→'+P.score+')':''));
      if(S.cfg.sub==='t20'&&/^[DT]?20$/.test(l)) exp+=l[0]==='T'?60:l[0]==='D'?40:20;
      if(S.cfg.sub==='bull') exp+=l==='Bull'?50:l==='25'?25:0;
    }
    await W(1500);
    const sum=document.getElementById('sum');
    return {k,exp,log:log.join(' '),res:TRAINING[S.cfg.sub].result(S.P[0]),train:JSON.stringify(Prof.get('Tu').train),st0,
      sum:sum.innerText.replace(/\n+/g,' ¦ ').slice(0,500),dbl:S.cfg.par?JSON.stringify(S.cfg.par).slice(0,200):''};
  },id==='dbl'?.45:.55);
  console.log('\n===== '+id+' =====');console.log('inizio:',JSON.stringify(start));
  console.log('freccette',r.k,'| atteso',r.exp,'| risultato',r.res,'| par',r.dbl);
  console.log('tiri:',r.log.slice(0,900));
  console.log('riepilogo:',r.sum);
  console.log('record prima',r.st0,'dopo',r.train);
  await p.screenshot({path:D+id+'_fine.png'});
}
console.log('errors',errs);await b.close()})();
