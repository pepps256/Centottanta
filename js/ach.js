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
      {id:'triplete',n:'Triplete',d:'Chiudi una leg da 150 con tre Bull di fila.',p:ev('triplete')},
      {id:'capolav',n:'Capolavoro',d:'Chiudi un 501 in 9 freccette finendo con tre Bull di fila.',p:ev('capolav')},
      {id:'acquario',n:'Acquario',d:'Chiudi almeno una volta da 170, da 167, da 164 e da 161.',p:P=>[FISH.filter(n=>o(P).acq?.[n]||n===170&&g(P).fish).length,4]},
      {id:'porte',n:'Tutte le porte',d:'Vinci una leg su ogni doppio, dal D1 al D20, e una sul Bull.',p:P=>[DBL.filter(l=>o(P).dd?.[l]).length,DBL.length]},
      {id:'scippo',n:'Scippo',d:'Chiudi da 100 o più quando all\'avversario mancano 40 punti o meno. Per 10 volte.',p:ev('scippo',10)},
      {id:'shang120',n:'Shanghai con i fiocchi',d:'Chiudi da 120 con il 20, il T20 e il D20.',p:ev('shang120')},
      {id:'az',n:'Dalla A alla Z',d:'Nella stessa leg apri con un 180 e chiudi da 100 o più.',p:ev('az')},
      {id:'chirurgo',n:'Chirurgo',d:'Vinci almeno 4 leg in una partita senza sbagliare un solo doppio.',p:ev('chirurgo')},
      {id:'ton100',n:'Cento volte cento',d:'Chiudi 100 leg da 100 o più.',p:ev('ton',100)},
      {id:'six7',n:'Six seven',d:'Chiudi 67 leg da 67 o da 167: valgono tutte e due.',p:ev('six7',67)}]],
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
      {id:'cinema',n:'Finale da cinema',d:'Dal regionale in su, vinci una finale all\'ultima leg. Al Mondiale valgono anche i vantaggi.',p:ev('cinema')},
      {id:'storia',n:'Nella storia',d:'Fai un 9 darter nella finale di un torneo.',p:ev('storia')}]],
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
      if(end.tot===67||end.tot===167) add(P,'six7');
      if(end.tot>=100){add(P,'ton');if(left<=40) add(P,'scippo');if(mine[0].tot===180&&mine.length>1) add(P,'az')}
      if(end.ds.length===3&&end.ds.every(d=>d==='Bull')){add(P,'triplete');if(is501&&mine.reduce((a,t)=>a+t.ds.length,0)===9) add(P,'capolav')}
      if(end.tot===120&&end.ds.slice().sort().join()==='20,D20,T20') add(P,'shang120');
      if(is501&&mine.slice(0,-1).every(t=>t.tot>=140)) add(P,'metro');
      if(is501&&strong&&left>300) add(P,'fantasma');
      if(strong&&L[0].p===j) breaks++;
    }
    top(P,'break3',breaks);
  }
  const done=(a,P)=>{const [c,t]=a.p(P);return c>=t};
  /* festa: un bersaglio d'oro cala girando e la tua freccetta si pianta al centro. Uno alla volta; un tocco passa oltre, altrimenti va avanti da sola */
  let Q=[],tm=0,t0=0,box=null,wt=1100;
  const GOLD=(()=>{ // bersaglio d'oro: 20 spicchi, doppi, tripli e centro
    const pt=(r,a)=>(60+r*Math.sin(a)).toFixed(2)+' '+(60-r*Math.cos(a)).toFixed(2),A=Math.PI/10;let w='';
    for(let i=0;i<20;i++){const a=(i-.5)*A,b=a+A,sec=(r0,r1,f)=>`<path d="M${pt(r0,a)}L${pt(r1,a)}A${r1} ${r1} 0 0 1 ${pt(r1,b)}L${pt(r0,b)}A${r0} ${r0} 0 0 0 ${pt(r0,a)}z" fill="${f}"/>`;
      w+=sec(9,46,i%2?'#f3d57c':'#a87a22')+sec(41,46,i%2?'#8a5f14':'#fff0b8')+sec(25,29,i%2?'#8a5f14':'#fff0b8')}
    return `<svg viewBox="0 0 120 120"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#d9aa3f"/><stop offset="1" stop-color="#7d5410"/></linearGradient></defs>`+
      `<circle cx="60" cy="60" r="58" fill="url(#mg)"/><circle cx="60" cy="60" r="49" fill="#5b3c0b"/>${w}<circle cx="60" cy="60" r="9" fill="#fff0b8"/><circle cx="60" cy="60" r="4.5" fill="#c8201f"/><circle cx="60" cy="60" r="53.5" fill="none" stroke="#fff3c0" stroke-opacity=".6"/></svg>`;
  })();
  const METAL={bar:['#ffd9ad','#c98a4b','#6f4218'],reg:['#ffffff','#c3cad2','#69717b'],naz:['#cdf7de','#5fbf86','#1d6640'],mondo:['#fff6cf','#f5c542','#8a5f14']}; // i colori delle coppe
  /* la coppa di un torneo; senza nome è ferma, per l'immagine da condividere (il nome lo scrive lei) */
  const cupSVG=(lv,nm)=>{const [c1,c2,c3]=METAL[lv];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 212" width="800" height="848"><defs><linearGradient id="cg" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="${c3}"/><stop offset=".28" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient><clipPath id="cc"><path d="M50 20h100v48c0 42-20 64-50 64S50 110 50 68z"/></clipPath></defs>`+
        `<g fill="none" stroke="${c3}" stroke-width="11" stroke-linecap="round"><path d="M52 40H30c-9 0-12 7-10 17 5 26 22 40 44 42"/><path d="M148 40h22c9 0 12 7 10 17-5 26-22 40-44 42"/></g><g fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"><path d="M52 40H30c-9 0-12 7-10 17 5 26 22 40 44 42"/><path d="M148 40h22c9 0 12 7 10 17-5 26-22 40-44 42"/></g>`+
        `<path d="M88 128h24l6 30H82z" fill="url(#cg)"/><path d="M50 20h100v48c0 42-20 64-50 64S50 110 50 68z" fill="url(#cg)"/><g transform="translate(78 46) scale(.3667)">${GOLD.replace(/^<svg[^>]*>|<\/svg>$/g,'').replace(/<defs>.*?<\/defs>/,'').replace('url(#mg)',c3)}</g>${nm?'<g clip-path="url(#cc)"><rect class="shi" x="-60" y="0" width="34" height="150" fill="#fff" opacity=".55" transform="skewX(-18)"/></g>':''}`+
        `<rect x="44" y="12" width="112" height="14" rx="7" fill="url(#cg)"/><rect x="66" y="155" width="68" height="11" rx="4" fill="url(#cg)"/><rect x="34" y="165" width="132" height="44" rx="7" fill="#2b170d" stroke="#6d4527" stroke-width="2"/><rect x="42" y="173" width="116" height="28" rx="4" fill="url(#cg)"/>${nm?`<text x="100" y="187.5" text-anchor="middle" dominant-baseline="central" font-size="${Math.min(19,160/Math.max(1,nm.length)).toFixed(1)}">${esc(nm)}</text>`:''}</svg>`};
  const drop=soft=>{clearTimeout(tm);const b=box;box=null;if(!b) return;
    if(!soft||reduce||!b.animate) return b.remove(); // mentre sfuma ferma ancora i tocchi: sotto c'è «Rivincita»
    b.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).onfinish=()=>b.remove()};
  const stop=()=>{Q=[];drop()};
  function next(){
    drop(!Q.length);const e=Q.shift();if(!e) return;
    box=document.createElement('div');box.id='medal';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','medalT');
    const D=e.d,cols=e.cup?[METAL[e.cup][0],METAL[e.cup][1],'#e2332f','#efe0bb']:D?[D.fl[0],D.fl[1],D.ring,'#fff3c0']:['#ffd76a','#fff3c0','#e2332f','#efe0bb'];
    const sparks='<div class="spk">'+Array.from({length:26},(_,i)=>{const a=i/26*6.283+Math.random()*.2,d=95+Math.random()*95;return `<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d+30).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;background:${cols[i%4]}"></i>`}).join('')+'</div>';
    const go=`<button type="button" class="go">${Q.length?'Avanti':'Continua'}</button>`;
    if(e.cup){ // torneo vinto: sale la coppa, con il nome sulla targhetta e il percorso
      const c2=METAL[e.cup][1],nm=e.P.name,R=e.R,big=R.path.length>4;
      box.className='cp';box.style.setProperty('--c',c2);
      box.innerHTML=`<div class="mst" aria-hidden="true"><div class="ray"></div><div class="wave"></div><div class="cupb">${cupSVG(e.cup,nm)}</div>${sparks}</div>`+
        `<div class="mtx"><p>Hai vinto il</p><h2 id="medalT">${e.n}</h2><div class="cpt${big?' big':''}">${R.path.map(x=>`<span><b>${x.s[0]}–${x.s[1]}</b>${Tour.shortR(x.n,big)}</span>`).join('')}</div><em>${R.avg!=='–'?'media '+R.avg:''}${R.t180?(R.avg!=='–'?' · ':'')+R.t180+' × 180':''}</em></div>${go}`;
      $('say').textContent='Hai vinto il '+e.n+'!';Sound.fx.cup(reduce?0:.75);
    }else if(D){ // freccette nuove: il lucchetto salta e il set prende colore girando
      const can=e.P.dart!==D.id;
      box.className='nd';
      box.innerHTML=`<div class="mst" aria-hidden="true"><div class="ray"></div><div class="wave"></div><div class="ndart">${dartSVG(D)}</div><div class="lock"><svg viewBox="0 0 48 56"><path class="sh" d="M13 26V17a11 11 0 0 1 22 0v9" fill="none" stroke="#efe0bb" stroke-width="6" stroke-linecap="round"/><rect x="5" y="25" width="38" height="28" rx="6" fill="#d9aa3f"/><circle cx="24" cy="37" r="4" fill="#3a2608"/><path d="M24 38v7" stroke="#3a2608" stroke-width="4" stroke-linecap="round"/></svg></div>${sparks}</div>`+
        `<div class="mtx"><p>Freccette sbloccate</p><h2 id="medalT">${D.n}</h2><span>${D.d}</span>${dartBars(D)}<em>${e.n} di ${DARTS.length}</em></div><div class="mbt">${can?'<button type="button" class="btn main use">Usale subito</button>':''}${go}</div>`;
      $('say').textContent='Freccette sbloccate: '+D.n;Sound.fx.lock(reduce?0:.8);
    }else{
      box.innerHTML=`<div class="mst" aria-hidden="true"><div class="ray"></div><div class="wave"></div><div class="coin">${GOLD}</div><div class="mdart">${dartSVG(dById(e.dart))}</div>${sparks}</div>`+
        `<div class="mtx"><p>${e.a.length>1?'Altri obiettivi raggiunti':'Obiettivo raggiunto'}</p><h2 id="medalT">${e.a.length>1?'+'+e.a.length:e.a[0].n}</h2><span>${e.a.length>1?e.a.map(a=>a.n).join(' · '):e.a[0].d}</span><em>${e.n} di ${LIST.length}</em></div>${go}`;
      $('say').textContent='Obiettivo raggiunto: '+e.a.map(a=>a.n).join(', ');Sound.fx.medal(reduce?0:.98);
      tm=setTimeout(next,e.a.length>1?6000:Q.length?4200:5500); // le freccette invece aspettano: c'è una scelta da fare
    }
    document.body.append(box);t0=performance.now();
    // il primo tocco non conta subito: potrebbe essere quello già partito per un tasto del riepilogo
    const me=box;
    box.addEventListener('click',ev=>{
      if(performance.now()-t0<=600||box!==me) return;
      const u=ev.target.closest('.use');if(!u) return next();
      if(u.disabled) return;
      e.P.dart=D.id;Prof.save();
      const k=S.done?S.P.findIndex(p=>!p.cpu&&!p.net):-1;if(k>=0){S.cfg.darts[k]=D.id;save()} // valgono già per la rivincita
      Sound.fx.leg();u.disabled=true;u.textContent='Fatto, sono le tue';
      setTimeout(()=>{if(box===me) next()},900);
    });
  }
  /* mette in coda; se nel frattempo è partita un'altra partita niente festa, solo l'avviso */
  function queue(L,msg){
    const G=S;
    setTimeout(()=>{
      if(S!==G&&!S.cfg.ready) return toast(msg,true);
      Q.push(...L);if(!box) return next();
      const g=box.querySelector('.go');if(g) g.textContent='Avanti';
    },wt);
  }
  /* fine partita: prima la coppa, poi le freccette nuove, poi gli obiettivi. was: a che punto erano gli obiettivi prima della partita */
  function finish(rec,P,was,wait){
    wt=wait||1100;const cup=rec.tour?.champ,CN=cup&&Tour.LEVELS.find(l=>l.id===cup).n;
    if(cup) queue([{cup,n:CN,P,R:rec.tour.recap}],'Hai vinto il '+CN+'!');
    const L=Prof.takeNew(),n=DARTS.filter(D=>Prof.isUnlocked(D.id)).length-L.length;
    rec.unlocked=L;
    if(L.length) queue(L.map((id,i)=>({d:dById(id),P,n:n+i+1})),(L.length===1?'Nuove freccette: ':'Freccette sbloccate: ')+L.map(id=>dById(id).n).join(', ')+'!');
    rec.ach=check(P);
    if(was&&!rec.easy) rec.prog=LIST.filter(a=>!(a.id in P.ach)).map(a=>{const [c,t]=a.p(P);return {a,c,t,b:was[a.id]||0}}).filter(x=>x.t>1&&x.c>x.b).sort((x,y)=>y.c/y.t-x.c/x.t).slice(0,3); // i più vicini tra quelli andati avanti
  }
  /* L: obiettivi nuovi */
  function party(L,P){
    const n=LIST.filter(a=>a.id in P.ach).length-L.length,one=L.length>4?L.slice(0,3):L,dart=P.dart&&dById(P.dart)?P.dart:'tricolore';
    const add=one.map((a,i)=>({a:[a],n:n+i+1,dart}));if(L.length>4) add.push({a:L.slice(3),n:n+L.length,dart});
    queue(add,L.length===1?'Obiettivo raggiunto: '+L[0].n+'!':L.length+' obiettivi raggiunti!');
  }
  const again=(a,P)=>{stop();Q=[{a:[a],n:Object.keys(P.ach).length,dart:P.dart&&dById(P.dart)?P.dart:'tricolore'}];next()}; // dal profilo
  document.addEventListener('keydown',e=>{if(box&&['Escape','Enter',' '].includes(e.key)&&!(e.key!=='Escape'&&box.contains(document.activeElement)&&document.activeElement!==box)){e.preventDefault();next()}});
  /* segna i nuovi obiettivi; con quiet (lista appena cambiata) quelli già raggiunti entrano senza festa e senza data (0) */
  function check(P,quiet){
    P.ach=P.ach||{};const fresh=[];
    for(const a of LIST) if(!(a.id in P.ach)&&done(a,P)){P.ach[a.id]=quiet?0:Date.now();if(!quiet) fresh.push(a)}
    if(quiet||fresh.length) Prof.save();
    if(fresh.length) party(fresh,P);
    return fresh;
  }
  /* lista nuova: via le medaglie della vecchia, una volta per profilo. Dopo il caricamento, perché serve la serie delle sfide del giorno */
  addEventListener('DOMContentLoaded',()=>{
    let any=false;for(const P of Prof.list()) if(P.achv!==VER){P.ach={};P.achv=VER;delete P.x?.streak;any=true;check(P,true)}
    if(any) setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000);
  });
  /* Triplete e Capolavoro sono arrivati nella v142: chi li aveva già fatti li ritrova, una volta sola per profilo. Le partite conservate non hanno
     le singole freccette, quindi si guardano la chiusura (150), la leg più corta (9) e il turno da tre Bull; dell'ultima partita c'è tutto */
  function recover(P,G){
    if(P.tri) return [];
    P.tri=1;const out={},o=P.o||{},HI=8,BL=9; // posti di hiCo e bestLeg in h.v, dopo le freccette usate
    const put=(id,d)=>{if(!(id in (P.ach||{}))&&!out[id]) out[id]=d};
    if(o.occhi&&o.dd?.Bull) for(const h of P.hist||[]){
      const v=Array.isArray(h.v)?h.v[0]:null,near=P.ach?.occhi&&Math.abs(P.ach.occhi-h.d)<6e4;
      if(v&&v[HI]===150){put('triplete',h.d);if(h.m==='501'&&v[BL]===9) put('capolav',h.d)}
      else if(!v&&near&&h.m==='501'&&h.darts===9&&h.pts===501){put('triplete',h.d);put('capolav',h.d)} // tre Bull in un 9 darter possono essere solo la chiusura
    }
    const i=G?.done&&G.cfg.dout!==false&&['quick','tour','online'].includes(G.cfg.kind)&&G.cfg.diff!==0&&!(G.cfg.diff===2&&G.cfg.kind==='quick')?G.P.findIndex(q=>!q.cpu&&!q.net&&q.name===P.name):-1;
    if(i>=0) for(const t of G.log) if(t.p===i&&t.rem===0&&!t.bust&&t.ds.length===3&&t.ds.every(d=>d==='Bull')){
      put('triplete',Date.now());if(G.cfg.mode==='501'&&G.log.filter(q=>q.p===i&&q.leg===t.leg).reduce((a,q)=>a+q.ds.length,0)===9) put('capolav',Date.now());
    }
    const L=LIST.filter(a=>out[a.id]);
    for(const a of L){add(P,a.id);P.ach=P.ach||{};P.ach[a.id]=out[a.id]}
    Prof.save();return L;
  }
  addEventListener('DOMContentLoaded',()=>{const P=Prof.get(SET.me),L=recover(P,store.get('game',null));if(L.length) setTimeout(()=>party(L,P),900)});
  /* «Six seven» è arrivato nella v153: chi comincia ora riparte dalle partite conservate in cui 67 o 167 è stata la chiusura più alta (una per partita:
     le altre non sono scritte da nessuna parte). Da quando il conto esiste non si tocca più */
  function seed67(P){
    if(P.o?.six7!=null) return;
    const n=Math.max((P.hist||[]).filter(h=>Array.isArray(h.v)&&[67,167].includes(h.v[0]?.[8])).length,P.o?.acq?.[167]?1:0);
    if(n){add(P,'six7',n);Prof.save()}
  }
  addEventListener('DOMContentLoaded',()=>{for(const P of Prof.list()) seed67(P)});
  function html(P,ro){
    if(!ro) check(P);P.ach=P.ach||{};
    const n=LIST.filter(a=>a.id in P.ach).length;
    let h=`<details class="achd"><summary>Obiettivi <em>${n} / ${LIST.length}</em></summary>`;
    for(const [t,L] of GROUPS){
      h+=`<h3>${t} <em>${L.filter(a=>a.id in P.ach).length} / ${L.length}</em></h3><div class="ach">`;
      const far=a=>{const [c,t]=at(a,P);return c/t}; // prima quelli da raggiungere, dal più vicino; quelli già presi in fondo, su una riga
      for(const a of L.filter(a=>!(a.id in P.ach)).sort((x,y)=>far(y)-far(x))){
        const [c,t]=at(a,P),pr=t>1?`<span class="bar"><i style="width:${Math.min(100,Math.round(c/t*100))}%"></i></span><small>${Math.min(c,t)} su ${t}</small>`:'';
        h+=`<div class="ac"><span class="md" aria-hidden="true"></span><div><b>${a.n}</b><span>${a.d}</span>${pr}</div></div>`;
      }
      for(const a of L.filter(a=>a.id in P.ach)){
        const dt=P.ach[a.id];
        h+=`<div class="ac ok"${!ro?` data-again="${a.id}" role="button" tabindex="0"`:''}><span class="md" aria-hidden="true">★</span><b>${a.n}</b><small>${dt?new Date(dt).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}):'fatto'}</small></div>`;
      }
      h+='</div>';
    }
    return h+'</details>';
  }
  return {LIST,VER,check,html,match,add,prog,finish,again,stop,cupSVG,METAL};
})();
