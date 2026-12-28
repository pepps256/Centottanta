/* Regole dei giochi. Ogni modo dice cosa succede a ogni freccetta. */
const LADDER=[41,51,61,71,81,91,101,111,121,131,141,151,161,170];
const TRAIN=[
  {id:'t20',n:'Tripli 20',d:'30 freccette al 20: contano solo i colpi sul 20. Il triplo vale 60.',better:'hi',unit:'punti'},
  {id:'dbl',n:'Giro dei doppi',d:'Colpisci in ordine i doppi dall\'1 al 20, poi il Bull. Conta le freccette.',better:'lo',unit:'freccette'},
  {id:'ladder',n:'Scala delle chiusure',d:'Chiudi in doppio da 41 con 6 freccette, poi da 51, 61… fino a 170. Al primo errore finisce.',better:'hi',unit:''},
  {id:'bull',n:'Bull',d:'15 freccette al centro: il 25 vale 25, il Bull 50.',better:'hi',unit:'punti'},
  {id:'rc',late:true,n:'Chiusure a caso',d:'10 chiusure a caso da 2 a 170, un turno da 3 freccette per ciascuna, con i suggerimenti. Conta quante ne chiudi.',better:'hi',unit:'su 10'},
  {id:'wd',late:true,solo:true,n:'I tuoi doppi deboli',d:'30 freccette, 10 su ciascuno dei tre doppi dove sbagli di più (li prende dalle tue statistiche). Alla fine vedi se stai migliorando.',better:'hi',unit:'su 30'},
  {id:'sprint',n:'501 a cronometro',d:'Un 501 da solo con chiusura in doppio: meno freccette usi, meglio è.',better:'lo',unit:'freccette'}
];
/* sfide del giorno "lampo": sempre 12 freccette (4 turni), con un bersaglio del giorno uguale per tutti */
const LAMPO=[
  {id:'lt3',rec:false,n:'Tripli del giorno',name:p=>'Tripli del '+p.n,desc:p=>`12 freccette al triplo ${p.n}. Conta quanti ne centri.`,better:'hi',unit:'su 12'},
  {id:'lb2',n:'Bull lampo',desc:()=>'12 freccette al centro. Conta quante ne centri: valgono sia il 25 sia il Bull.',better:'hi',unit:'su 12'},
  {id:'ld',n:'Doppi in fila',name:p=>'Doppi in fila dal D'+p.s,desc:p=>`Parti dal D${p.s} e prosegui in senso orario (${ringFrom(p.s).slice(0,4).map(n=>'D'+n).join(', ')}…). Conta quanti doppi chiudi in 12 freccette.`,better:'hi',unit:'doppi'},
  {id:'lc',rec:false,n:'Quattro chiusure',name:p=>'Chiusure '+p.c.join(' · '),desc:p=>`Un turno per chiudere in doppio ognuno di questi punteggi: ${p.c.join(', ')}. Conta quanti ne chiudi.`,better:'hi',unit:'su 4'},
  {id:'lp',n:'Quattro turni da 501',desc:()=>'Quattro turni da 501 con chiusura in doppio: conta quanti punti fai. Se chiudi prima, 501 più 30 punti per ogni freccetta avanzata.',better:'hi',unit:'punti'}
];
/* i formati a punti: tripli fino alla v155, bull fino alla v156. Non si giocano più: servono per i risultati già fatti e per le sfide già mandate */
const LT_OLD={id:'lt',rec:false,n:'Tripli del giorno',name:p=>'Tripli del '+p.n,desc:p=>`12 freccette al ${p.n}: contano solo i colpi sul ${p.n}. Il triplo vale ${3*p.n}.`,better:'hi',unit:'punti'};
const LB_OLD={id:'lb',rec:false,n:'Bull lampo',desc:()=>'12 freccette al centro: il 25 vale 25, il Bull 50.',better:'hi',unit:'punti'};
const NEWT={lt:'lt3',lb:'lb2'},newT=id=>NEWT[id]||id; // dal formato a punti a quello che conta i centri
const ringFrom=s=>{const i=SEG.indexOf(s);return SEG.map((_,k)=>SEG[(i+k)%20])};
/* il bersaglio del giorno: deriva solo dalla data, così è uguale su ogni telefono */
function lampoPar(id,dk){
  const r=rng(+dk*7+id.charCodeAt(1)),int=(a,b)=>a+Math.floor(r()*(b-a+1));
  if(id==='lt3'||id==='lt') return {n:int(1,20)}; // stessa seconda lettera, quindi stesso numero
  if(id==='ld') return {s:int(1,20)};
  if(id==='lc') return {c:[int(41,60),int(61,80),int(81,100),int(101,130)]};
  return {};
}
/* «Quattro chiusure»: fino alla v153 il risultato era la somma dei punteggi chiusi (almeno 41), ora è quante sono.
   Dalla somma si risale al numero: vale per i risultati già salvati e per quelli degli amici con la versione vecchia */
function lcN(v,c){
  if(v==null||v<=4||!Array.isArray(c)) return v;
  let n=1;for(let m=1;m<16;m++){const L=c.filter((_,i)=>m>>i&1);if(L.reduce((a,x)=>a+x,0)===v) n=Math.max(n,L.length)}
  return n;
}
/* le quattro chiusure, una per turno: quali sono riuscite, dalle freccette tirate */
const lcList=G=>G.cfg.par.c.map((v,i)=>{const D=G.log[i]?.ds||[],l=D.at(-1)||'';return {v,ok:(l[0]==='D'||l==='Bull')&&D.reduce((a,x)=>a+labelValue(x),0)===v}});
// l'ordine conta per i codici delle sfide: i nuovi allenamenti (late) vanno in fondo
const ALLT=[...TRAIN.filter(t=>!t.late),...LAMPO,...TRAIN.filter(t=>t.late),LT_OLD,LB_OLD];
/* fasce delle chiusure a caso */
const CO_BANDS=[{id:'lo',n:'da 2 a 40',a:2,b:40},{id:'mid',n:'da 41 a 100',a:41,b:100},{id:'hi',n:'da 101 a 170',a:101,b:170}];
const coBand=r=>CO_BANDS.find(x=>r>=x.a&&r<=x.b).id;
/* fasce delle chiusure in partita: turni iniziati con un punteggio chiudibile in 3 freccette */
/* 10 chiusure: 3 basse, 4 medie, 3 alte, in ordine sparso; solo punteggi chiudibili in 3 freccette */
function randomCheckouts(){
  const used=new Set(),pick=(a,b)=>{for(;;){const r=a+Math.floor(Math.random()*(b-a+1));if(checkout(r,3)&&!used.has(r)){used.add(r);return r}}};
  const c=[...Array(3)].map(()=>pick(2,40)).concat([...Array(4)].map(()=>pick(41,100)),[...Array(3)].map(()=>pick(101,170)));
  for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
  return c;
}
/* i tre doppi da allenare: i più sbagliati tra quelli con almeno 5 tiri; se mancano dati, i più usati per chiudere tra quelli poco provati */
const DBL_ALL=[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'];
function weakDoubles(D){
  D=D||{};const a=l=>D[l]?.[0]||0,r=l=>D[l][1]/D[l][0];
  const out=DBL_ALL.filter(l=>a(l)>=5).sort((x,y)=>r(x)-r(y)||a(y)-a(x)).slice(0,3);
  for(const n of PREF){if(out.length>=3) break;const l='D'+n;if(!out.includes(l)&&a(l)<5) out.push(l)}
  return out;
}
const tById=id=>ALLT.find(t=>t.id===id);
const tName=(id,par)=>{const t=tById(id);return t.name&&par?t.name(par):t.n};
const tDesc=(id,par)=>{const t=tById(id);return t.desc?t.desc(par||{}):t.d};
const fmtScore=(t,v)=>v==null?'–':t.id==='ladder'?(v?'chiuso '+v:'nessuna'):v+(t.unit?' '+t.unit:'');
const nf=(n,r)=>n+(n===1?' freccetta'+(r?' rimasta':''):' freccette'+(r?' rimaste':''));
const better=(t,a,b)=>b==null||(a!=null&&(t.better==='hi'?a>b:a<b));

/* 501 e 301 (e il 501 a cronometro dell'allenamento) */
const X01={
  x01:true,
  start:S=>S.cfg.mode==='train'?501:+S.cfg.mode,
  initLeg(p,S){p.score=this.start(S)},
  dart(p,h,d,S){
    const dout=S.cfg.dout!==false,onDouble=dout?!!fin(p.score):p.score<=60;
    if(onDouble) p.st.dAtt++;
    const ns=p.score-h.v;
    if(ns<0||(dout&&ns===1)||(ns===0&&dout&&h.m!==2)){p.score=S.start;return {bust:true}}
    p.score=ns;
    if(ns===0){if(onDouble)p.st.dHit++;return {legWon:true}}
    return {};
  },
  big:p=>p.score,
  hint(p,S){
    if(S.cfg.dout===false) return '';
    const k=3-S.turn.length;
    if(S.pause||k<1) return nextHint(p.score,S.turn.at(-1)?.bust?'Resti a':'Lasci');
    return !p.score?'':(p.score<=170&&coHint(p.score,k))||setupHint(p.score,k)||(p.score<=170?'Nessuna chiusura con le freccette rimaste':'');
  },
  glow:()=>null,
  slot:d=>d.bust?'sballato':d.v+' pt',
  total:t=>t.reduce((a,d)=>a+(d.bust?0:d.v),0)
};

/* allenamenti: un giocatore, finiscono con un punteggio */
const TRAINING={
  t20:{
    initLeg(p){p.score=0},
    dart(p,h){const v=h.n===20?h.v:0;p.score+=v;return p.st.darts>=30?{done:true,v}:{v}},
    big:p=>p.score,small:p=>nf(30-p.st.darts,1),
    hint:()=>'Mira al <b>T20</b>: contano solo i colpi sul 20',
    glow:()=>({n:20}),result:p=>p.score
  },
  bull:{
    initLeg(p){p.score=0},
    dart(p,h){const v=h.n===25?h.v:0;p.score+=v;return p.st.darts>=15?{done:true,v}:{v}},
    big:p=>p.score,small:p=>nf(15-p.st.darts,1),
    hint:()=>'Mira al <b>centro</b>: 25 o 50 punti',
    glow:()=>({bull:true}),result:p=>p.score
  },
  dbl:{
    initLeg(p){p.target=1;p.fail=false},
    dart(p,h){
      const ok=p.target<=20?(h.m===2&&h.n===p.target):h.l==='Bull';
      if(ok) p.target++;
      if(p.target>21) return {ok,done:true};
      if(p.st.darts>=99){p.fail=true;return {ok,done:true}}
      return {ok};
    },
    big:p=>p.target>21?'✓':p.target===21?'Bull':'D'+p.target,small:p=>nf(p.st.darts),
    hint:p=>'Colpisci il <b>'+(p.target===21?'Bull':'doppio '+p.target)+'</b>',
    glow:()=>null,result:p=>p.fail?null:p.st.darts, // niente evidenziato: il doppio da colpire è scritto nella scheda
    dblT:p=>p.target>21?null:p.target===21?'Bull':'D'+p.target
  },
  ladder:{
    initLeg(p,S){p.lv=0;p.best=0;p.att=0;p.score=LADDER[0];S.start=p.score},
    dart(p,h,d,S){
      p.att++;
      const ns=p.score-h.v,last=p.att>=6;
      if(ns<0||ns===1||(ns===0&&h.m!==2)){p.score=S.start;return last?{bust:true,done:true}:{bust:true}}
      p.score=ns;
      if(ns===0){
        p.best=LADDER[p.lv];p.lv++;
        if(p.lv>=LADDER.length) return {done:true,ok:true};
        p.score=LADDER[p.lv];p.att=0;S.start=p.score;return {ok:true,next:true};
      }
      return last?{done:true}:{};
    },
    big:p=>p.score,small:p=>'chiudi da '+LADDER[Math.min(p.lv,LADDER.length-1)]+' · '+nf(6-p.att),
    hint(p,S){const k=3-S.turn.length,n=6-p.att;if(S.pause||k<1) return nextHint(p.score,p.att?'Lasci':'Ora',Math.min(3,n));return coHint(p.score,Math.min(k,n))||(n>k&&setupHint(p.score,k))||'Nessuna chiusura possibile: prepara il doppio'},
    glow:()=>null,result:p=>p.best
  },
  rc:{
    initLeg(p,S){if(!S.cfg.par?.c) S.cfg.par={c:randomCheckouts()};p.ci=0;p.hits=0;p.res=[];p.score=S.cfg.par.c[0];S.start=p.score},
    dart(p,h,d,S){
      const c=S.cfg.par.c,ns=p.score-h.v,last=S.turn.length===2;
      const adv=ok=>{p.res.push({r:c[p.ci],ok});if(ok)p.hits++;p.ci++;if(p.ci>=c.length) return true;p.score=c[p.ci];S.start=p.score;return false};
      if(ns<0||ns===1||(ns===0&&h.m!==2)) return adv(false)?{bust:true,done:true}:{bust:true};
      p.score=ns;
      if(ns===0) return adv(true)?{ok:true,done:true}:{ok:true,next:true};
      if(last) return adv(false)?{done:true}:{msg:'Non chiusa: ora da '+p.score};
      return {};
    },
    big:p=>p.score,small:p=>'chiusura '+Math.min(p.ci+1,10)+' di 10 · chiuse '+p.hits,
    hint(p,S){return S.pause||S.turn.length>2?nextHint(p.score,'Ora'):coHint(p.score,3-S.turn.length)||'Nessuna chiusura con le freccette rimaste'},
    glow:()=>null,result:p=>p.hits
  },
  wd:{
    initLeg(p,S){
      if(!S.cfg.par?.t){const D=Prof.get(p.name).dbl||{},t=weakDoubles(D);S.cfg.par={t,before:Object.fromEntries(t.map(l=>[l,(D[l]||[0,0]).slice()]))}}
      p.hits=0;
    },
    tgt:(p,S)=>S.cfg.par.t[Math.min(2,Math.floor(p.st.darts/10))],
    dart(p,h,d,S){
      const t=this.tgt({st:{darts:p.st.darts-1}},S),ok=h.l===t; // p.st.darts conta già questa freccetta
      if(ok) p.hits++;
      if(p.st.darts>=30) return {ok,done:true};
      if(p.st.darts%10===0) return {ok,msg:'Ora il '+(this.tgt(p,S)==='Bull'?'Bull':'doppio '+this.tgt(p,S).slice(1))};
      return {ok};
    },
    big:(p,S)=>TRAINING.wd.tgt(p,S),small:p=>'freccetta '+Math.min(p.st.darts+1,30)+' di 30 · centrati '+p.hits,
    hint(p,S){const t=TRAINING.wd.tgt(p,S),n=10-p.st.darts%10;return 'Colpisci il <b>'+(t==='Bull'?'Bull':'doppio '+t.slice(1))+'</b> · ancora '+n+(n===1?' freccetta':' freccette')},
    glow:(p,S)=>{const t=TRAINING.wd.tgt(p,S);return t==='Bull'?{bull:true}:{n:+t.slice(1),ring:'d'}},
    dblT:(p,S)=>TRAINING.wd.tgt({st:{darts:p.st.darts-1}},S), // qui la freccetta in volo è già contata
    result:p=>p.hits
  },
  /* ---- sfide lampo ---- */
  lt:{
    initLeg(p){p.score=0},
    dart(p,h,d,S){const N=S.cfg.par.n,v=h.n===N?h.v:0;p.score+=v;return p.st.darts>=12?{done:true,v}:{v}},
    big:p=>p.score,small:p=>nf(12-p.st.darts,1),
    hint:(p,S)=>'Mira al <b>T'+S.cfg.par.n+'</b>: contano solo i colpi sul '+S.cfg.par.n,
    glow:(p,S)=>({n:S.cfg.par.n}),result:p=>p.score
  },
  lt3:{
    initLeg(p){p.hits=0},
    dart(p,h,d,S){const ok=h.m===3&&h.n===S.cfg.par.n;if(ok) p.hits++;return p.st.darts>=12?{ok,done:true}:{ok}},
    big:p=>p.hits,small:p=>(p.hits===1?'triplo centrato':'tripli centrati')+' · '+nf(12-p.st.darts,1),
    hint:(p,S)=>'Mira al <b>T'+S.cfg.par.n+'</b>: contano solo i tripli',
    glow:(p,S)=>({n:S.cfg.par.n,ring:'t'}),result:p=>p.hits
  },
  lb2:{
    initLeg(p){p.hits=0},
    dart(p,h){const ok=h.n===25;if(ok) p.hits++;return p.st.darts>=12?{ok,done:true}:{ok}},
    big:p=>p.hits,small:p=>(p.hits===1?'centro':'centri')+' · '+nf(12-p.st.darts,1),
    hint:()=>'Mira al <b>centro</b>: valgono il 25 e il Bull',
    glow:()=>({bull:true}),result:p=>p.hits
  },
  lb:{
    initLeg(p){p.score=0},
    dart(p,h){const v=h.n===25?h.v:0;p.score+=v;return p.st.darts>=12?{done:true,v}:{v}},
    big:p=>p.score,small:p=>nf(12-p.st.darts,1),
    hint:()=>'Mira al <b>centro</b>: 25 o 50 punti',
    glow:()=>({bull:true}),result:p=>p.score
  },
  ld:{
    initLeg(p){p.k=0;p.hits=0},
    dart(p,h,d,S){
      const t=ringFrom(S.cfg.par.s)[p.k%20],ok=h.m===2&&h.n===t;
      if(ok){p.hits++;p.k++}
      return p.st.darts>=12?{ok,done:true}:{ok};
    },
    big:(p,S)=>'D'+ringFrom(S.cfg.par.s)[p.k%20],small:p=>p.hits+' doppi · '+nf(12-p.st.darts),
    hint:(p,S)=>'Colpisci il <b>doppio '+ringFrom(S.cfg.par.s)[p.k%20]+'</b>, poi il successivo in senso orario',
    glow:(p,S)=>({n:ringFrom(S.cfg.par.s)[p.k%20],ring:'d'}),result:p=>p.hits,
    dblT:(p,S)=>'D'+ringFrom(S.cfg.par.s)[p.k%20]
  },
  lc:{
    initLeg(p,S){p.ci=0;p.hits=0;p.score=S.cfg.par.c[0];S.start=p.score},
    dart(p,h,d,S){
      p.hits=p.hits??lcN(p.tot||0,S.cfg.par.c); // sfida lasciata a metà prima della v154
      const c=S.cfg.par.c,ns=p.score-h.v,last=S.turn.length===2;
      const adv=()=>{p.ci++;if(p.ci>=c.length) return true;p.score=c[p.ci];return false};
      if(ns<0||ns===1||(ns===0&&h.m!==2)) return adv()?{done:true}:{bust:true}; // sballato: si passa alla chiusura dopo
      p.score=ns;
      if(ns===0){p.hits++;return adv()?{ok:true,done:true}:{ok:true,next:true}}
      if(last) return adv()?{done:true}:{};
      return {};
    },
    big:p=>p.score,small:(p,S)=>'chiusura '+Math.min(p.ci+1,4)+' di 4 · chiuse '+(p.hits??lcN(p.tot||0,S.cfg.par.c)),
    hint(p,S){return S.pause||S.turn.length>2?nextHint(p.score,'Ora'):coHint(p.score,3-S.turn.length)||'Nessuna chiusura con le freccette rimaste'},
    glow:()=>null,result:p=>p.hits
  },
  lp:{
    initLeg(p){p.score=501},
    dart(p,h,d,S){
      const r=X01.dart(p,h,d,S),lastTurn=S.log.length>=3;
      if(r.legWon) return {done:true};
      if(lastTurn&&(r.bust||S.turn.length===2)) return {done:true}; // il quarto turno chiude la sfida
      return r;
    },
    big:p=>p.score,small:(p,S)=>'turno '+Math.min((S?S.log.length:0)+1,4)+' di 4',
    hint:(p,S)=>X01.hint(p,S),glow:()=>null,
    result:p=>p.score===0?501+30*(12-p.st.darts):501-p.score
  },
  sprint:{
    initLeg(p){p.score=501},
    dart(p,h,d,S){const r=X01.dart(p,h,d,S);if(r.legWon) return {done:true};if(p.st.darts>=99){p.fail=true;return {...r,done:true}}return r},
    big:p=>p.score,small:p=>nf(p.st.darts),
    hint:(p,S)=>X01.hint(p,S),glow:()=>null,result:p=>p.fail?null:p.st.darts
  }
};

/* allenamenti: come stai andando rispetto al record. v: il valore da confrontare, k: a che punto sei (di norma le freccette tirate),
   n: quanti passi ha l'esercizio. Il percorso del record (P.pace) si salva quando lo fai; per i record di prima si va a passo costante */
const PACE={
  t20:{n:30,v:p=>p.score,u:1},bull:{n:15,v:p=>p.score,u:1},lb2:{n:12,v:p=>p.hits},ld:{n:12,v:p=>p.hits},wd:{n:30,v:p=>p.hits},rc:{n:10,k:p=>p.ci,v:p=>p.hits},
  dbl:{n:21,k:p=>p.target-1,v:p=>p.st.darts,lo:1},sprint:{v:p=>501-p.score,u:1}
};
function paceMark(p,S){
  const q=S.cfg.mode==='train'&&PACE[S.cfg.sub];if(!q) return;
  const k=q.k?q.k(p):p.st.darts;p.cv=p.cv||[0];if(p.cv[k]==null) p.cv[k]=q.v(p);
}
function recStart(S){ // il record da battere, fermo per tutto l'allenamento
  const t=tById(S.cfg.sub),P=Prof.get(S.P[0].name),v=t&&t.rec!==false?P.train[t.id]:null,c=P.pace?.[t?.id];
  return v?{v,c:c&&c.v===v?c.c:null}:null;
}
/* [segno, testo] da scrivere nella scheda; null se non c'è ancora niente da confrontare */
function paceNow(p,S){
  const R=S.rec,id=S.cfg.sub,q=PACE[id];if(!R||!p.st.darts) return null;
  if(id==='ladder'){const d=LADDER.indexOf(R.v)+1-p.lv;return d>0?[0,d===1?'1 chiusura al record':d+' chiusure al record']:d?[1,'nuovo record!']:[0,'pari col record']}
  if(!q) return null;
  const low=q.lo||id==='sprint',k=q.k?q.k(p):p.st.darts,at=i=>R.c?R.c[i]:q.n?R.v*i/q.n:null;
  if(low&&!S.done&&p.st.darts>=R.v) return [-1,'oltre il record'];
  if(!low&&q.v(p)>R.v) return [1,'nuovo record!'];
  if(!k&&!q.lo) return null;
  let d=at(k);if(d==null) return null;
  if(q.lo){d-=p.cv?.[k]??0;if(k<q.n) d=Math.min(d,at(k+1)-p.st.darts-1)} // e se il prossimo doppio tarda, il vantaggio cala
  else d=q.v(p)-d;
  d=Math.round(d);const n=Math.abs(d),u=q.lo?(n===1?' freccetta':' freccette'):q.u?(n===1?' punto':' punti'):'';
  return d?[Math.sign(d),n+u+(d>0?' avanti':' indietro')]:[0,'pari col record'];
}
function modeOf(S){
  if(S.cfg.mode==='train') return TRAINING[S.cfg.sub];
  return X01;
}
function modeLabel(S){
  const c=S.cfg;
  if(c.kind==='tutorial') return 'Tutorial';
  if(c.mode==='train') return (c.kind==='daily'?'Sfida del giorno · ':c.kind==='challenge'?'Sfida · ':'')+tName(c.sub,c.par);
  const base=c.mode+(c.dout?' · doppio':'')+(c.diff===0?' · mano ferma':c.diff===2&&c.kind==='quick'?' · mano tremante':'');
  if(c.kind==='tour') return 'Torneo · '+Tour.rsh(c.tour);
  if(c.kind==='online') return 'Online · '+base;
  return base;
}
