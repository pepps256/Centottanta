/* Chiusure: non una tabella fissa, ma un calcolo sul bersaglio vero.
   Per ogni bersaglio (T20, D16, 25…) si stima dove finisce davvero una freccetta tirata lì
   (vicini compresi, singolo al posto del triplo, fuori), poi con la programmazione dinamica si sceglie
   il tiro che dà più probabilità di chiudere, tenendo conto anche di cosa resta per il turno dopo
   e del rischio di sballare. Le chiusure "a regola d'arte" vengono fuori da sole: per esempio
   da 35 si consiglia 3 e D16, perché se prendi l'1 o il 17 vicino resti comunque su un doppio.
   Stile professionisti: come prima scelta si mostra la chiusura della tabella classica (quella delle grafiche in TV)
   quando il calcolo la giudica buona quasi quanto la migliore; il calcolo resta per le alternative e per le preparazioni. */
const CO=(()=>{
  const SIG=12;     // dispersione di un giocatore preciso, in mm (con 17, da bar, le scelte si allontanano da quelle dei professionisti)
  const PRO_TOL=.9; // la chiusura dei professionisti va per prima se vale almeno il 90% della migliore calcolata
  const LAMBDA=.55; // quanto vale chiudere al turno dopo rispetto a chiudere adesso
  const MAX=230;    // il calcolo arriva oltre 170, per preparare la chiusura del turno dopo
  const FIN=170;    // oltre non si chiude in un turno
  let T=null,W=null;

  function targets(){
    const ts=[];
    for(let n=1;n<=20;n++){
      const a=SEG.indexOf(n)*18*Math.PI/180,at=r=>({x:r*Math.sin(a),y:-r*Math.cos(a)});
      ts.push({l:'T'+n,p:at(103)},{l:'D'+n,p:at(166)},{l:''+n,p:at(135)},{l:''+n,p:at(60)}); // singolo: fuori o dentro il triplo
    }
    ts.push({l:'25',p:{x:0,y:-11}},{l:'Bull',p:{x:0,y:0}});
    // dove finisce una freccetta: campioni gaussiani fissi (sempre gli stessi, così il calcolo non cambia da una volta all'altra)
    const r=rng(180),N=1500,off=[];
    for(let i=0;i<N;i++){const u=Math.max(1e-9,r()),v=r(),m=Math.sqrt(-2*Math.log(u))*SIG;off.push([m*Math.cos(2*Math.PI*v),m*Math.sin(2*Math.PI*v)])}
    for(const t of ts){
      const acc=new Map();
      for(const [dx,dy] of off){const h=hit(t.p.x+dx,t.p.y+dy),k=h.v*2+(h.m===2?1:0);acc.set(k,(acc.get(k)||0)+1)}
      t.o=[...acc].map(([k,c])=>({v:k>>1,d:k&1,p:c/N}));
      t.hv=hit(t.p.x,t.p.y);
    }
    return ts;
  }

  /* valore di un tiro mirato a t con r punti da fare e k freccette nel turno */
  function value(t,r,k,next,cur){
    let s=0;
    for(const o of t.o){
      const r2=r-o.v;
      if(r2===0&&o.d) s+=o.p;                  // chiusa
      else if(r2<2) s+=o.p*LAMBDA*next[r];      // sballato: si riparte da qui al turno dopo
      else if(k===1) s+=o.p*LAMBDA*next[r2];    // turno finito, si riprova dopo
      else s+=o.p*cur[k-1][r2];
    }
    return s;
  }
  function solve(){
    T=targets();
    let next=new Float64Array(MAX+1);
    for(let it=0;it<8;it++){
      const cur=[null,new Float64Array(MAX+1),new Float64Array(MAX+1),new Float64Array(MAX+1)];
      for(let k=1;k<=3;k++) for(let r=2;r<=MAX;r++){
        let b=0;for(const t of T){const v=value(t,r,k,next,cur);if(v>b)b=v}
        cur[k][r]=b;
      }
      W=cur;next=cur[3];
    }
  }
  const ready=()=>{if(!W) solve()};

  /* tiri ordinati dal migliore, per r punti e k freccette */
  function ranked(r,k){
    ready();
    return T.map(t=>({t,v:value(t,r,k,W[3],W)})).sort((a,b)=>b.v-a.v);
  }
  /* esito "giusto" di un tiro: quello che succede se la freccetta va dove miri */
  const same=(o,t)=>o.v===t.hv.v&&o.d===(t.hv.m===2?1:0);
  function outVal(r,o,k){
    const r2=r-o.v;
    if(r2===0&&o.d) return 1;
    if(r2<2) return LAMBDA*W[3][r];
    return k===1?LAMBDA*W[3][r2]:W[k-1][r2];
  }
  /* valore di un percorso preciso: se una freccetta sbaglia, da lì si gioca al meglio */
  function pathVal(r,k,path){
    const t=path[0];let s=0;
    for(const o of t.o){
      if(path.length>1&&same(o,t)) s+=o.p*pathVal(r-o.v,k-1,path.slice(1));
      else s+=o.p*outVal(r,o,k);
    }
    return s;
  }
  /* tutti i percorsi che chiudono con le freccette rimaste (i tiri di preparazione presi tra i migliori) */
  function paths(r,k){
    const out=[];
    const rec=(r,k,pre)=>{
      const top=ranked(r,k).slice(0,14).map(x=>x.t);
      for(const t of T){
        const v=t.hv.v,r2=r-v;
        if(r2===0&&t.hv.m===2){out.push([...pre,t]);continue}
        if(k>1&&r2>=2&&t.hv.m!==2&&top.includes(t)) rec(r2,k-1,[...pre,t]); // niente doppi per preparare
      }
    };
    rec(r,k,[]);
    return out;
  }
  /* la tabella classica delle chiusure, quella dei professionisti e delle grafiche in TV (con le varianti più comuni) */
  const PRO=new Map('170 T20 T20 Bull;167 T20 T19 Bull;164 T20 T18 Bull;161 T20 T17 Bull;160 T20 T20 D20;158 T20 T20 D19;157 T20 T19 D20;156 T20 T20 D18;155 T20 T19 D19;154 T20 T18 D20;153 T20 T19 D18;152 T20 T20 D16;151 T20 T17 D20;150 T20 T18 D18;149 T20 T19 D16;148 T20 T16 D20;147 T20 T17 D18;146 T20 T18 D16;145 T20 T15 D20;144 T20 T20 D12;143 T20 T17 D16;142 T20 T14 D20;141 T20 T19 D12;140 T20 T20 D10;139 T20 T13 D20|T19 T14 D20;138 T20 T18 D12;137 T20 T19 D10|T19 T16 D16;136 T20 T20 D8;135 T20 T17 D12|Bull T15 D20;134 T20 T14 D16;133 T20 T19 D8;132 T20 T16 D12|Bull Bull D16;131 T20 T13 D16;130 T20 T20 D5|T20 20 Bull;129 T19 T16 D12;128 T18 T14 D16;127 T20 T17 D8;126 T19 T19 D6|T19 19 Bull;125 25 T20 D20|T20 T19 D4;124 T20 T16 D8;123 T19 T16 D9;122 T18 T18 D7|T18 T20 D4;121 T20 T11 D14|T17 T10 D20|T20 T15 D8;120 T20 20 D20;119 T19 T12 D13|T19 T10 D16;118 T20 18 D20;117 T20 17 D20;116 T20 16 D20;115 T20 15 D20;114 T20 14 D20;113 T20 13 D20;112 T20 12 D20;111 T20 19 D16;110 T20 10 D20|T20 Bull;109 T20 9 D20|T19 12 D20;108 T20 16 D16;107 T19 10 D20|T19 Bull;106 T20 6 D20|T20 10 D18;105 T20 13 D16;104 T18 10 D20|T18 Bull;103 T19 6 D20|T20 3 D20;102 T20 10 D16;101 T17 10 D20|T20 9 D16|T17 Bull;100 T20 D20;99 T19 10 D16;98 T20 D19;97 T19 D20;96 T20 D18;95 T19 D19|25 T10 D20;94 T18 D20;93 T19 D18;92 T20 D16;91 T17 D20;90 T18 D18|T20 D15;89 T19 D16;88 T16 D20|T20 D14;87 T17 D18;86 T18 D16;85 T15 D20;84 T20 D12|T16 D18;83 T17 D16;82 Bull D16|T14 D20;81 T19 D12|T15 D18;80 T20 D10|T16 D16;79 T13 D20|T19 D11;78 T18 D12;77 T19 D10|T15 D16;76 T20 D8;75 T17 D12|T15 D15;74 T14 D16;73 T19 D8;72 T16 D12|T20 D6;71 T13 D16;70 T18 D8|T10 D20;69 T19 D6|T15 D12;68 T20 D4|T16 D10;67 T17 D8;66 T10 D18|T14 D12;65 T19 D4|25 D20;64 T16 D8;63 T13 D12;62 T10 D16;61 T15 D8|25 D18;60 20 D20;59 19 D20;58 18 D20;57 17 D20;56 16 D20;55 15 D20;54 14 D20;53 13 D20;52 12 D20|20 D16;51 19 D16|11 D20;50 10 D20|18 D16|Bull;49 9 D20|17 D16;48 16 D16|8 D20;47 15 D16|7 D20;46 6 D20|14 D16;45 13 D16|5 D20;44 12 D16|4 D20;43 3 D20|11 D16;42 10 D16|2 D20;41 9 D16|1 D20;39 7 D16|19 D10;37 5 D16;35 3 D16;33 1 D16;31 15 D8;29 13 D8;27 11 D8|19 D4;25 9 D8|17 D4;23 7 D8;21 5 D8;19 3 D8;17 1 D8;15 7 D4;13 5 D4;11 3 D4;9 1 D4;7 3 D2;5 1 D2;3 1 D1;2 D1;4 D2;6 D3;8 D4;10 D5;12 D6;14 D7;16 D8;18 D9;20 D10;22 D11;24 D12;26 D13;28 D14;30 D15;32 D16;34 D17;36 D18;38 D19;40 D20'.split(';').map(l=>{const i=l.indexOf(' ');return [+l.slice(0,i),l.slice(i+1).split('|').map(x=>x.split(' '))]}));
  /* con due freccette in mano si mira al triplo che, se prendi il singolo, lascia 50: resta il Bull per chiudere */
  const PRO2=new Map('82 T14 D20|Bull D16;70 T20 D5|T18 D8;68 T18 D7|T20 D4;66 T16 D9|T10 D18;65 T15 D10|25 D20;62 T12 D13|T10 D16;61 T11 D14|25 D18'.split(';').map(l=>{const i=l.indexOf(' ');return [+l.slice(0,i),l.slice(i+1).split('|').map(x=>x.split(' '))]}));
  /* valore di un percorso scritto a etichette (un singolo si può mirare dentro o fuori dal triplo: si prende il meglio) */
  function labVal(r,k,labs){
    let best=-1;
    const rec=(i,pre)=>{
      if(i===labs.length){best=Math.max(best,pathVal(r,k,pre));return}
      for(const t of T) if(t.l===labs[i]) rec(i+1,[...pre,t]);
    };
    rec(0,[]);return best;
  }
  const cache=new Map();
  /* fino a n chiusure: la prima è la consigliata (a parità quasi piena, quella con meno freccette),
     le altre sono alternative buone */
  function list(r,k,n=3){
    if(r>FIN||r<2||k<1) return [];
    const key=r*4+k;
    if(!cache.has(key)){
      ready();
      const best=new Map();
      for(const p of paths(r,k)){
        const lab=p.map(t=>t.l).join(' '),v=pathVal(r,k,p);
        if(!best.has(lab)||best.get(lab).v<v) best.set(lab,{path:p.map(t=>t.l),v});
      }
      const all=[...best.values()].sort((a,b)=>b.v-a.v),top=all[0]?.v||0;
      const good=all.filter(x=>x.v>=top*.8);
      // la consigliata: tra quelle quasi migliori (90%), la più corta
      const near=good.filter(x=>x.v>=top*.9).sort((a,b)=>a.path.length-b.path.length||b.v-a.v);
      let first=near[0];
      // stile professionisti: se la loro chiusura è buona quasi quanto la migliore, va per prima
      for(const labs of (k===2&&PRO2.get(r))||PRO.get(r)||[]){
        if(labs.length>k) continue;
        const v=labVal(r,k,labs);
        if(v>=top*PRO_TOL){const lab=labs.join(' ');first=all.find(x=>x.path.join(' ')===lab)||{path:labs,v};break}
      }
      // coerenza: dopo la prima freccetta il resto è proprio la chiusura che si consiglierà da lì,
      // così mettendo il primo tiro il suggerimento non cambia
      if(first&&first.path.length>1){
        const r2=r-labelValue(first.path[0]),rest=list(r2,k-1,1)[0];
        if(rest&&rest.join(' ')!==first.path.slice(1).join(' ')) first={path:[first.path[0],...rest],v:labVal(r,k,[first.path[0],...rest])};
      }
      // alternative pulite: niente stessi tiri in ordine diverso, niente finali su D1, D2 o D3 (se la prima non ci finisce già)
      // e fino a 60, dove basta singolo più doppio, niente triplo per preparare, niente freccetta in più e niente Bull per chiudere
      const sig=p=>p.slice(0,-1).slice().sort().join(' ')+'>'+p[p.length-1];
      const low=p=>/^D[123]$/.test(p[p.length-1]);
      const seen=new Set(first?[sig(first.path)]:[]),alts=[];
      const cl=new Set([...(k===2&&PRO2.get(r))||[],...PRO.get(r)||[]].map(l=>l.join(' '))),isCl=x=>cl.has(x.path.join(' '))?0:1; // tra le alternative vengono prima le classiche
      for(const lab of cl){const path=lab.split(' '); // anche quelle che passano dal Bull (82: Bull e D16), che il calcolo non propone
        if(path.length<=k&&!all.some(x=>x.path.join(' ')===lab)){const v=labVal(r,k,path);if(v>=top*.8) good.push({path,v})}}
      for(const x of good.slice().sort((a,b)=>isCl(a)-isCl(b)||b.v-a.v)){
        const g=sig(x.path);if(seen.has(g)) continue;
        if(low(x.path)&&!low(first.path)) continue;
        if(x.path.length>first.path.length) continue; // mai una freccetta in più della consigliata
        if(x.path.length===2&&x.path[1]==='Bull'&&/^\d/.test(x.path[0])) continue; // singolo e Bull è il ripiego del triplo, non una scelta
        if(r<=60&&(x.path.length>1&&x.path[0][0]==='T'||x.path[x.path.length-1]==='Bull')) continue;
        seen.add(g);alts.push(x);
      }
      cache.set(key,first?[first,...alts]:[]);
    }
    return cache.get(key).slice(0,n).map(x=>x.path);
  }
  /* dove mirare adesso (anche quando non si chiude: prepara il doppio migliore) */
  const aim=(r,k)=>r>MAX||r<2?null:ranked(r,k)[0].t.l;
  /* quando non si chiude: il piano per tutte le freccette rimaste del turno.
     Le prime freccette del piano si suppongono andare dove miri; l'ultima si giudica col calcolo completo,
     errori compresi: quanto è facile chiudere al turno dopo da dove finisce davvero (32, 40, 16, 24, 36… in cima,
     D1 e i numeri senza chiusura in fondo; un singolo che lascia 40 batte un triplo piccolo che lascerebbe 32). Si prendono solo tiri che il calcolo giudica buoni quasi quanto il migliore
     (PLAN_TOL), mai un doppio o il Bull per preparare; a parità (QTIE) vince il T20 se si fa solo punteggio, altrimenti il tiro che il calcolo preferisce.
     Il piano è coerente: dopo ogni freccetta il resto è proprio il piano che si consiglierà da lì. */
  const PLAN_TOL=.9,QTIE=.01; // QTIE: differenze sotto l'1% sono pari
  /* cosa si lascia, come lo vedono i professionisti: un doppio secco (0) è meglio di una chiusura
     in due freccette o del Bull (1), che è meglio di niente (2) */
  const cls=l=>l<=40&&l%2===0?0:l<=110&&list(l,2,1).length?1:2;
  const pcache=new Map();
  function plan(r,k){
    if(r>MAX||r<2||k<1) return null;
    const key=r*4+k;if(pcache.has(key)) return pcache.get(key);
    let res=null;
    const co=r<=FIN&&list(r,k,1)[0];
    if(co) res={path:co,left:0,fin:true};
    else{
      const R=ranked(r,k),top=R[0].v;let bq=-1,bv=-1,bs=false,bc=9;
      for(const {t,v} of R){
        if(v<top*PLAN_TOL) break;
        if(t.hv.m===2) continue;                    // niente doppi (né Bull) per preparare
        const l=r-t.hv.v;if(l<2) continue;          // e non si sballa apposta
        const sub=k>1?plan(l,k-1):null;
        const c=sub?{path:[t.l,...sub.path],left:sub.left,fin:false,q:sub.q}:{path:[t.l],left:l,fin:false,q:v};
        const qq=c.q,cc=cls(c.left);
        if(cc>bc) continue;                         // a parità di bontà si lascia il numero più comodo
        if(cc<bc){bq=qq;bv=v;bs=t.l==='T20';bc=cc;res=c;continue}
        const sc=t.l==='T20'&&!(r-60<=110&&list(r-60,2,1).length); // si fa solo punteggio (il T20 non lascia una chiusura in due): a parità si va sul T20
        const tie=Math.abs(qq-bq)<=bq*QTIE;
        if(!res||(!tie&&qq>bq)||(tie&&(sc&&!bs||sc===bs&&v>bv))){bq=Math.max(qq,res&&tie?bq:qq);bv=v;bs=sc;bc=cc;res=c}
      }
      if(!res){const t=R.find(x=>x.t.hv.m!==2&&r-x.t.hv.v>=2)?.t||R[0].t;res={path:[t.l],left:r-t.hv.v,fin:false,q:0}}
    }
    pcache.set(key,res);return res;
  }
  function setup(r,k){
    const p=plan(r,k);if(!p) return null;
    return {aim:p.path[0],left:r-labelValue(p.path[0]),path:p.path,end:p.left,fin:p.fin};
  }
  return {list,aim,setup,plan,ready,labVal};
})();
function checkout(r,k){return CO.list(r,k,1)[0]||null}
/* suggerimento da mostrare in partita: la chiusura consigliata e fino a due alternative */
/* le freccette da tirare, una per etichetta: piene se si chiude, solo bordate se si prepara */
const coRow=(t,p,fin)=>'<span class="co'+(fin?' fin':'')+'"><small>'+t+'</small> '+p.map(l=>'<i>'+l+'</i>').join(' ')+'</span>';
/* turno finito: cosa ti aspetta la prossima volta che tiri. Vuoto se in tre freccette non si chiude */
function nextHint(r,lab='Lasci',k=3){const c=r&&r<=170&&checkout(r,k);return c?coRow(lab+' '+r,c)+'<span class="alt">al prossimo turno si chiude così</span>':''}
function coHint(r,k){
  const l=CO.list(r,k,3);if(!l.length) return '';
  return coRow('Chiudi',l[0],1)+(l.length>1?'<span class="alt">oppure '+l.slice(1).map(p=>p.join(' · ')).join(' &nbsp;/&nbsp; ')+'</span>':'');
}
/* quando con le freccette rimaste non si chiude: il piano del turno e cosa lascia per il turno dopo */
function setupHint(r,k){
  const s=CO.setup(r,k);if(!s) return '';
  if(s.fin) return coHint(r,k)||coRow('Chiudi',s.path,1);
  const c=checkout(s.end,3);
  return coRow('Prepara',s.path)+'<span class="alt">lasci '+s.end+(c?', al prossimo turno '+c.join(' · '):'')+'</span>';
}
/* il calcolo si prepara quando il telefono è libero, così il primo suggerimento è immediato */
(window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>CO.ready());
