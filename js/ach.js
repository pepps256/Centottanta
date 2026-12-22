/* Obiettivi: imprese difficili, contate dalle partite (P.o), dalle statistiche, dai tornei vinti e dagli allenamenti */
const Ach=(()=>{
  const VER=2; // 2: lista rifatta da zero (dicembre 2026)
  const g=P=>P.g||{},o=P=>P.o||{},tr=(P,id)=>P.train?.[id]??null,yes=b=>[b?1:0,1],ev=(id,t=1)=>P=>[o(P)[id]||0,t];
  const cups=P=>(P.tours?.list||[]).filter(c=>!c.e); // tornei vinti, senza quelli giocati con la mano ferma
  const FISH=[170,167,164,161],DBL=[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'];
  const row=P=>{const L=P.tours?.list||[],n=P.tours?.row||0;return n?L.slice(-n).filter(c=>!c.e):[]}; // tornei vinti di fila, fino a oggi
  /* p: [a che punto sei, traguardo]; con traguardo 1 è un sì o no */
  const GROUPS=[
    ['Punti',[
      {id:'razzo',n:'Partenza a razzo',d:'Fai almeno 480 punti con le prime 9 freccette di una leg a 501.',p:ev('razzo')},
      {id:'eco',n:'Botta e risposta',d:'L\'avversario fa 180? Rispondi subito con un 180. Per 10 volte.',p:ev('eco',10)},
      {id:'valanga',n:'Valanga',d:'Fai sei 180 nella stessa partita.',p:ev('valanga',6)},
      {id:'metro',n:'Metronomo',d:'Vinci una leg a 501 senza un solo turno sotto i 140, a parte quello della chiusura.',p:ev('metro')},
      {id:'occhi',n:'Occhio di bue',d:'Tre Bull da 50 nello stesso turno.',p:ev('occhi')},
      {id:'media130',n:'Fuori scala',d:'Vinci almeno 3 leg in una partita tenendo 130 di media.',p:ev('media130')},
      {id:'q180',n:'180 volte 180',d:'Fai centottanta volte 180.',p:P=>[g(P).t180||0,180]}]],
    ['Chiusure',[
      {id:'perfetta',n:'La leg perfetta',d:'Chiudi un 501 in 9 freccette.',p:P=>[g(P).nine||0,1]},
      {id:'acquario',n:'Acquario',d:'Chiudi almeno una volta da 170, da 167, da 164 e da 161.',p:P=>[FISH.filter(n=>o(P).acq?.[n]||n===170&&g(P).fish).length,4]},
      {id:'porte',n:'Tutte le porte',d:'Vinci una leg su ogni doppio, dal D1 al D20, e una sul Bull.',p:P=>[DBL.filter(l=>o(P).dd?.[l]).length,DBL.length]},
      {id:'scippo',n:'Scippo',d:'Chiudi da 100 o più quando all\'avversario mancano 40 punti o meno. Per 10 volte.',p:ev('scippo',10)},
      {id:'shang120',n:'Shanghai con i fiocchi',d:'Chiudi da 120 con il 20, il T20 e il D20.',p:ev('shang120')},
      {id:'az',n:'Dalla A alla Z',d:'Nella stessa leg apri con un 180 e chiudi da 100 o più.',p:ev('az')},
      {id:'chirurgo',n:'Chirurgo',d:'Vinci almeno 4 leg in una partita senza sbagliare un solo doppio.',p:ev('chirurgo')},
      {id:'ton100',n:'Cento volte cento',d:'Chiudi 100 leg da 100 o più.',p:ev('ton',100)}]],
    ['Partite',[
      {id:'fantasma',n:'Non pervenuto',d:'Vinci una leg a 501 contro un avversario da almeno 90 di media, lasciandolo sopra i 300 punti.',p:ev('fantasma')},
      {id:'break3',n:'Ladro di leg',d:'Contro un avversario da almeno 90 di media, vinci nella stessa partita tre leg che ha iniziato lui.',p:ev('break3',3)},
      {id:'sotto3',n:'Dato per spacciato',d:'Vinci una partita in cui eri sotto di 3 leg.',p:ev('sotto3')},
      {id:'fila15',n:'Bestia nera',d:'Vinci 15 partite di fila contro avversari da almeno 90 di media.',p:ev('filaB',15)},
      {id:'online10',n:'Capitano',d:'Vinci 10 partite online contro gli amici.',p:P=>[P.x?.onw||0,10]}]],
    ['Tornei',[
      {id:'slam',n:'Grande Slam',d:'Vinci bar, regionale, nazionale e Mondiale senza perdere nessun torneo nel mezzo, in qualsiasi ordine.',p:P=>[new Set(row(P).map(c=>c.l)).size,4]},
      {id:'dinastia',n:'Dinastia',d:'Vinci tre Mondiali.',p:P=>[cups(P).filter(c=>c.l==='mondo').length,3]},
      {id:'netto',n:'Percorso netto',d:'Vinci un torneo dal regionale in su con tutte le partite a zero.',p:P=>yes(cups(P).some(c=>c.l!=='bar'&&c.k?.p?.length&&c.k.p.every(x=>!x.s[1])))},
      {id:'re105',n:'Re tra i re',d:'Vinci il Mondiale con almeno 105 di media su tutto il torneo.',p:P=>yes(cups(P).some(c=>c.l==='mondo'&&c.k?.td&&c.k.g===c.k.p.length&&c.k.pts/c.k.td*3>=105))},
      {id:'gigante',n:'Ammazzagiganti',d:'Elimina la testa di serie numero 1 del Mondiale.',p:ev('gigante')},
      {id:'cinema',n:'Finale da cinema',d:'Vinci una finale all\'ultima leg possibile, dal regionale in su.',p:ev('cinema')}]],
    ['Allenamento e costanza',[
      {id:'giro42',n:'Due a doppio',d:'Finisci il Giro dei doppi in 42 freccette o meno.',p:P=>yes(tr(P,'dbl')!=null&&tr(P,'dbl')<=42)},
      {id:'scala121',n:'Aria sottile',d:'Nella Scala delle chiusure arriva a chiudere 121.',p:P=>yes(tr(P,'ladder')>=121)},
      {id:'rc9',n:'Ragioniere',d:'Nelle Chiusure a caso chiudine almeno 9 su 10.',p:P=>yes(tr(P,'rc')>=9)},
      {id:'bull500',n:'Toro scatenato',d:'Fai almeno 500 punti nell\'allenamento sul Bull.',p:P=>yes(tr(P,'bull')>=500)},
      {id:'sprint14',n:'Cronometro svizzero',d:'Chiudi il 501 a cronometro in 14 freccette o meno.',p:P=>yes(tr(P,'sprint')!=null&&tr(P,'sprint')<=14)},
      {id:'mese',n:'Un mese intero',d:'Gioca la sfida del giorno per 30 giorni di fila.',p:P=>[Social.streak(P).best,30]},
      {id:'tuttefr',n:'Bacheca piena',d:'Sblocca tutte le freccette.',p:()=>[DARTS.filter(d=>Prof.isUnlocked(d.id)).length,DARTS.length]}]]
  ];
  const LIST=GROUPS.flatMap(x=>x[1]);
  /* a che punto è ogni obiettivo: per il profilo degli amici arriva già calcolato (P.pr) */
  const at=(a,P)=>P.pr?[P.pr[a.id]||0,a.p({g:{},o:{},train:{},daily:{}})[1]]:a.p(P);
  const prog=P=>Object.fromEntries(LIST.map(a=>[a.id,a.p(P)[0]]));

  /* imprese di una partita finita. L'avversario è «forte» se ha almeno 90 di media: la CPU quella dichiarata, un amico quella della partita */
  const add=(P,id,n=1)=>{const x=P.o=P.o||{};x[id]=(x[id]||0)+n},top=(P,id,v)=>{const x=P.o=P.o||{};x[id]=Math.max(x[id]||0,v)};
  function match(P,G,i){
    const c=G.cfg,me=G.P[i],j=1-i,op=G.P[j],won=G.winner===i,st=me.st;
    if(c.dout===false||!op) return; // solo partite con chiusura in doppio
    const strong=op.net?op.st.td>0&&op.st.pts/op.st.td*3>=90:(op.ai?.avg||0)>=90,is501=c.mode==='501';
    top(P,'valanga',st.t180);
    if(won&&(me.legsTotal||0)>=3&&st.pts/st.td*3>=130) add(P,'media130');
    if(won&&(me.legsTotal||0)>=4&&st.dAtt===st.dHit) add(P,'chirurgo');
    if(won&&(st.def||0)>=3) add(P,'sotto3');
    if(strong){const x=P.o=P.o||{};x.fila=won?(x.fila||0)+1:0;top(P,'filaB',x.fila)}
    let breaks=0;
    for(let l=1;l<=G.leg;l++){
      const L=G.log.filter(t=>t.leg===l),mine=L.filter(t=>t.p===i),end=L.at(-1);if(!mine.length) continue;
      const mineWon=end.p===i&&end.rem===0&&!end.bust;
      if(is501&&mine.length>=3&&mine.slice(0,3).reduce((a,t)=>a+t.tot,0)>=480) add(P,'razzo');
      L.forEach((t,k)=>{
        if(t.p!==i) return;
        if(t.tot===180&&k&&L[k-1].p===j&&L[k-1].tot===180) add(P,'eco');
        if(t.ds.length===3&&t.ds.every(d=>d==='Bull')&&!t.bust) add(P,'occhi');
      });
      if(!mineWon) continue;
      const theirs=L.filter(t=>t.p===j).at(-1),left=theirs?theirs.rem:+c.mode,x=P.o=P.o||{};
      (x.dd=x.dd||{})[end.ds.at(-1)]=1;
      if(FISH.includes(end.tot)) (x.acq=x.acq||{})[end.tot]=1;
      if(end.tot>=100){add(P,'ton');if(left<=40) add(P,'scippo');if(mine[0].tot===180&&mine.length>1) add(P,'az')}
      if(end.tot===120&&end.ds.slice().sort().join()==='20,D20,T20') add(P,'shang120');
      if(is501&&mine.slice(0,-1).every(t=>t.tot>=140)) add(P,'metro');
      if(is501&&strong&&left>300) add(P,'fantasma');
      if(strong&&L[0].p===j) breaks++;
    }
    top(P,'break3',breaks);
  }
  const done=(a,P)=>{const [c,t]=a.p(P);return c>=t};
  /* segna i nuovi obiettivi; con quiet (lista appena cambiata) quelli già raggiunti entrano senza festa e senza data (0) */
  function check(P,quiet){
    P.ach=P.ach||{};const fresh=[];
    for(const a of LIST) if(!(a.id in P.ach)&&done(a,P)){P.ach[a.id]=quiet?0:Date.now();if(!quiet) fresh.push(a)}
    if(quiet||fresh.length) Prof.save();
    if(fresh.length) setTimeout(()=>{Sound.fx.unlock();toast(fresh.length===1?'Obiettivo raggiunto: '+fresh[0].n+'!':fresh.length+' obiettivi raggiunti!',true)},1600);
    return fresh;
  }
  /* lista nuova: via le medaglie della vecchia, una volta per profilo. Dopo il caricamento, perché serve la serie delle sfide del giorno */
  addEventListener('DOMContentLoaded',()=>{
    let any=false;for(const P of Prof.list()) if(P.achv!==VER){P.ach={};P.achv=VER;delete P.x?.streak;any=true;check(P,true)}
    if(any) setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000);
  });
  function html(P,ro){
    if(!ro) check(P);P.ach=P.ach||{};
    const n=LIST.filter(a=>a.id in P.ach).length;
    let h=`<details class="achd"><summary>Obiettivi <em>${n} / ${LIST.length}</em></summary>`;
    for(const [t,L] of GROUPS){
      h+=`<h3>${t} <em>${L.filter(a=>a.id in P.ach).length} / ${L.length}</em></h3><div class="ach">`;
      for(const a of L){
        const ok=a.id in P.ach,[c,t]=at(a,P),dt=P.ach[a.id];
        const pr=!ok&&t>1?`<span class="bar"><i style="width:${Math.min(100,Math.round(c/t*100))}%"></i></span><small>${Math.min(c,t)} su ${t}</small>`:'';
        const when=ok?`<small>${dt?'il '+new Date(dt).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}):'già raggiunto'}</small>`:'';
        h+=`<div class="ac${ok?' ok':''}"><span class="md" aria-hidden="true">${ok?'★':''}</span><div><b>${a.n}</b><span>${a.d}</span>${when}${pr}</div></div>`;
      }
      h+='</div>';
    }
    return h+'</details>';
  }
  return {LIST,VER,check,html,match,add,prog};
})();
