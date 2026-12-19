/* Chiusure: non una tabella fissa, ma un calcolo sul bersaglio vero.
   Per ogni bersaglio (T20, D16, 25…) si stima dove finisce davvero una freccetta tirata lì
   (vicini compresi, singolo al posto del triplo, fuori), poi con la programmazione dinamica si sceglie
   il tiro che dà più probabilità di chiudere, tenendo conto anche di cosa resta per il turno dopo
   e del rischio di sballare. Le chiusure "a regola d'arte" vengono fuori da sole: per esempio
   da 35 si consiglia 3 e D16, perché se prendi l'1 o il 17 vicino resti comunque su un doppio. */
const CO=(()=>{
  const SIG=17;     // dispersione di un buon giocatore da bar, in mm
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
      const first=near[0];
      cache.set(key,first?[first,...good.filter(x=>x!==first)]:[]);
    }
    return cache.get(key).slice(0,n).map(x=>x.path);
  }
  /* dove mirare adesso (anche quando non si chiude: prepara il doppio migliore) */
  const aim=(r,k)=>r>MAX||r<2?null:ranked(r,k)[0].t.l;
  /* quando non si chiude: il tiro migliore e cosa lascia se va dove miri.
     Con l'ultima freccetta del turno deve lasciare una chiusura per il turno dopo,
     con più freccette deve almeno riportare sotto 170 entro fine turno. */
  function setup(r,k){
    if(r>MAX||r<2||k<1) return null;
    const R=ranked(r,k),fits=l=>l>=2&&(k===1?list(l,3,1).length>0:l<=FIN+60*(k-1));
    const t=(R.find(x=>fits(r-x.t.hv.v))||R[0]).t;
    return {aim:t.l,left:r-t.hv.v};
  }
  return {list,aim,setup,ready};
})();
function checkout(r,k){return CO.list(r,k,1)[0]||null}
/* suggerimento da mostrare in partita: la chiusura consigliata e fino a due alternative */
function coHint(r,k){
  const l=CO.list(r,k,3);if(!l.length) return '';
  const f=p=>p.join(' · ');
  return 'Chiusura: <b>'+f(l[0])+'</b>'+(l.length>1?'<span class="alt">oppure '+l.slice(1).map(f).join(' &nbsp;/&nbsp; ')+'</span>':'');
}
/* quando con le freccette rimaste non si chiude: dove tirare per preparare il turno dopo */
function setupHint(r,k){
  if(r<2||k<1||r>230||(r>170&&k>2)) return '';
  const s=CO.setup(r,k);if(!s) return '';
  const c=k===1&&checkout(s.left,3);
  return 'Non chiudi in questo turno: tira <b>'+s.aim+'</b>'+
    (k===1?'<span class="alt">lasci '+s.left+(c?', al prossimo turno '+c.join(' · '):'')+'</span>':'<span class="alt">lasci '+s.left+'</span>');
}
/* il calcolo si prepara quando il telefono è libero, così il primo suggerimento è immediato */
(window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>CO.ready());
