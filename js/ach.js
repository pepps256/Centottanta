/* Obiettivi: medaglie calcolate dalle statistiche del profilo, quindi valgono anche per quello che hai già fatto */
const Ach=(()=>{
  const g=P=>P.g,tr=(P,id)=>P.train?.[id]??null,maxAvg=P=>Math.max(0,...P.hist.map(r=>r.avg||0));
  const dn=P=>Object.values(P.daily||{}).filter(x=>x.v!=null).length;
  const DBL=[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'];
  /* p: [a che punto sei, traguardo]; con traguardo 1 è un sì o no */
  const yes=b=>[b?1:0,1];
  const x=(P,k)=>P.x?.[k]||0,T=P=>P.tours||{};
  const cups=P=>T(P).lv??new Set((T(P).list||[]).map(c=>c.l)).size; // livelli di torneo vinti (bar, regionale, mondiale)
  const nDarts=P=>P.nd??DARTS.filter(d=>Prof.isUnlocked(d.id)).length;
  const LIST=[
    {id:'win1',n:'Prima vittoria',d:'Vinci una partita a 501 o 301.',p:P=>[g(P).wins,1]},
    {id:'win10',n:'Dieci vittorie',d:'Vinci 10 partite.',p:P=>[g(P).wins,10]},
    {id:'win50',n:'Cinquanta vittorie',d:'Vinci 50 partite.',p:P=>[g(P).wins,50]},
    {id:'games100',n:'Cento partite',d:'Gioca 100 partite a 501 o 301.',p:P=>[g(P).games,100]},
    {id:'ton',n:'Ton',d:'Fai almeno 100 punti in un turno.',p:P=>yes(g(P).best>=100)},
    {id:'t180',n:'Centottanta',d:'Fai 180 in un turno.',p:P=>[g(P).t180,1]},
    {id:'t180x10',n:'Dieci volte 180',d:'Fai 180 per 10 volte.',p:P=>[g(P).t180,10]},
    {id:'t180x100',n:'Cento volte 180',d:'Fai 180 per 100 volte.',p:P=>[g(P).t180,100]},
    {id:'b180',n:'Doppio massimo',d:'Fai due 180 di fila.',p:P=>[x(P,'b180'),1]},
    {id:'m180',n:'Tripletta',d:'Fai tre 180 nella stessa partita.',p:P=>[x(P,'m180'),3]},
    {id:'avg60',n:'Media 60',d:'Chiudi una partita con almeno 60 di media.',p:P=>yes(maxAvg(P)>=60)},
    {id:'avg80',n:'Media 80',d:'Chiudi una partita con almeno 80 di media.',p:P=>yes(maxAvg(P)>=80)},
    {id:'avg100',n:'Media 100',d:'Chiudi una partita con almeno 100 di media.',p:P=>yes(maxAvg(P)>=100)},
    {id:'co100',n:'Ton-out',d:'Chiudi una leg da 100 o più.',p:P=>yes(g(P).hiCo>=100)},
    {id:'co150',n:'Chiusura da 150',d:'Chiudi una leg da 150 o più.',p:P=>yes(g(P).hiCo>=150)},
    {id:'bullout',n:'Sul Bull',d:'Vinci una leg chiudendo sul Bull.',p:P=>[x(P,'bull'),1]},
    {id:'first',n:'Al primo colpo',d:'Vinci una leg con la prima freccetta tirata al doppio.',p:P=>[x(P,'one'),1]},
    {id:'fish',n:'Big Fish',d:'Chiudi da 170: T20, T20, Bull.',p:P=>[g(P).fish||0,1]},
    {id:'leg18',n:'Leg in 18',d:'Vinci una leg a 501 con 18 freccette o meno.',p:P=>yes(g(P).bestLeg&&g(P).bestLeg<=18)},
    {id:'leg15',n:'Leg in 15',d:'Vinci una leg a 501 con 15 freccette o meno.',p:P=>yes(g(P).bestLeg&&g(P).bestLeg<=15)},
    {id:'leg12',n:'Leg in 12',d:'Vinci una leg a 501 con 12 freccette o meno.',p:P=>yes(g(P).bestLeg&&g(P).bestLeg<=12)},
    {id:'nine',n:'9 darter',d:'Vinci una leg a 501 con 9 freccette.',p:P=>[g(P).nine||0,1]},
    {id:'wash',n:'Cappotto',d:'Vinci una partita di almeno 2 leg senza perderne nemmeno una.',p:P=>[x(P,'wash'),1]},
    {id:'back',n:'Rimonta',d:'Vinci una partita in cui eri sotto di 2 leg.',p:P=>[x(P,'back'),1]},
    {id:'streak10',n:'Inarrestabile',d:'Vinci 10 partite di fila.',p:P=>[x(P,'bestStreak'),10]},
    {id:'online',n:'Vittoria online',d:'Vinci una partita online contro un amico.',p:P=>[x(P,'onw'),1]},
    {id:'dbl40',n:'Cecchino',d:'Arriva al 40% di doppi centrati nelle partite, su almeno 50 tiri.',p:P=>yes(g(P).dAtt>=50&&g(P).dHit/g(P).dAtt>=.4)},
    {id:'alldbl',n:'Tutti i doppi',d:'Centra almeno una volta ogni doppio, dal D1 al D20, e il Bull.',p:P=>[DBL.filter(l=>P.dbl?.[l]?.[1]>0).length,DBL.length]},
    {id:'ladder100',n:'Su per la scala',d:'Nella Scala delle chiusure arriva a chiudere da 101.',p:P=>yes(tr(P,'ladder')>=101)},
    {id:'rc7',n:'Sangue freddo',d:'Nelle Chiusure a caso chiudine almeno 7 su 10.',p:P=>yes(tr(P,'rc')>=7)},
    {id:'sprint21',n:'Velocista',d:'Chiudi il 501 a cronometro in 21 freccette o meno.',p:P=>yes(tr(P,'sprint')!=null&&tr(P,'sprint')<=21)},
    {id:'daily7',n:'Una settimana di sfide',d:'Gioca 7 sfide del giorno.',p:P=>[dn(P),7]},
    {id:'dailyrow',n:'Sette giorni di fila',d:'Gioca la sfida del giorno per 7 giorni di fila.',p:P=>[P.drow??Social.streak(P).best,7]},
    {id:'daily30',n:'Un mese di sfide',d:'Gioca 30 sfide del giorno.',p:P=>[dn(P),30]},
    {id:'alltrain',n:'Tuttofare',d:'Prova tutti gli allenamenti.',p:P=>[TRAIN.filter(t=>P.train?.[t.id]!=null).length,TRAIN.length]},
    {id:'career4',n:'A metà strada',d:'Batti 4 avversari della carriera.',p:P=>[P.career||0,4]},
    {id:'career',n:'Re del Bar Sport',d:'Batti tutti gli '+OPP.length+' avversari della carriera.',p:P=>[P.career||0,OPP.length]},
    {id:'tour1',n:'Primo trofeo',d:'Vinci un torneo.',p:P=>[P.tours?.won||0,1]},
    {id:'tour3',n:'Campione del mondo',d:'Vinci il torneo al livello Mondiale.',p:P=>yes((P.tours?.best||0)>=3)},
    {id:'tourrow',n:'Bis',d:'Vinci due tornei di fila.',p:P=>[T(P).bestRow||0,2]},
    {id:'tourlv',n:'Tris di coppe',d:'Vinci un torneo per ogni livello: bar, regionale e Mondiale.',p:P=>[cups(P),3]},
    {id:'tour10',n:'Bacheca piena',d:'Vinci 10 tornei.',p:P=>[T(P).won||0,10]},
    {id:'alldarts',n:'Collezionista',d:'Sblocca tutte le freccette.',p:P=>[nDarts(P),DARTS.length]}
  ];
  const done=(a,P)=>{const [c,t]=a.p(P);return c>=t};
  /* segna i nuovi obiettivi; la prima volta quelli già raggiunti entrano senza festa (data sconosciuta: 0) */
  function check(P){
    const first=!P.ach;P.ach=P.ach||{};const fresh=[];
    for(const a of LIST) if(!(a.id in P.ach)&&done(a,P)){P.ach[a.id]=first?0:Date.now();if(!first) fresh.push(a)}
    if(first||fresh.length) Prof.save();
    if(fresh.length) setTimeout(()=>{Sound.fx.unlock();toast(fresh.length===1?'Obiettivo raggiunto: '+fresh[0].n+'!':fresh.length+' obiettivi raggiunti!',true)},1600);
    return fresh;
  }
  function html(P,ro){
    if(!ro) check(P);P.ach=P.ach||{};
    const n=LIST.filter(a=>a.id in P.ach).length;
    let h=`<details class="achd"><summary>Obiettivi <em>${n} / ${LIST.length}</em></summary><div class="ach">`;
    for(const a of LIST){
      const ok=a.id in P.ach,[c,t]=a.p(P),dt=P.ach[a.id];
      const prog=!ok&&t>1?`<span class="bar"><i style="width:${Math.min(100,Math.round(c/t*100))}%"></i></span><small>${Math.min(c,t)} su ${t}</small>`:'';
      const when=ok?`<small>${dt?'il '+new Date(dt).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}):'già raggiunto'}</small>`:'';
      h+=`<div class="ac${ok?' ok':''}"><span class="md" aria-hidden="true">${ok?'★':''}</span><div><b>${a.n}</b><span>${a.d}</span>${when}${prog}</div></div>`;
    }
    return h+'</div></details>';
  }
  return {LIST,check,html};
})();
