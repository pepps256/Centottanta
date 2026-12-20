/* Torneo a eliminazione diretta: 8 giocatori (tu e 7 personaggi), quarti, semifinale e finale.
   Le tue partite si giocano davvero; le altre si decidono con un calcolo sulla bravura dei due. */
const Tour=(()=>{
  const LEVELS=[
    {id:'bar',n:'Torneo del bar',d:'Avversari più morbidi del solito',k:1.25},
    {id:'reg',n:'Torneo regionale',d:'I migliori del circuito regionale',k:1},
    {id:'mondo',n:'Mondiale',d:'I campioni di tutto il mondo: serve una media alta',k:.82}
  ];
  /* personaggi inventati per i due tornei maggiori (il torneo del bar usa quelli della carriera).
     sig come in cpu.js (più è basso, più è preciso), tarato con partite simulate perché la media a 3 freccette sia circa avg */
  const ROSTER={
    reg:[
      {id:'r_mirko',n:'Mirko «Trattore» Bonetti',from:'Emilia',sig:12.5,dbl:1.1,pref:20,speed:1.1,dart:'vesuvio',avg:68,bio:'Lavora nei campi all\'alba e la sera spinge sul 20 come sull\'acceleratore.'},
      {id:'r_lucia',f:1,n:'Lucia la Sarta',from:'Toscana',sig:10.7,dbl:.8,pref:20,speed:1.2,dart:'laguna',avg:74,bio:'Mano ferma da ago e filo: sui doppi non trema.'},
      {id:'r_comm',n:'Il Commendatore',from:'Lombardia',sig:11.2,dbl:1,pref:20,speed:1.3,dart:'mezzanotte',avg:78,bio:'Arriva in giacca e cravatta e tira come se firmasse un contratto.'},
      {id:'r_peppe',n:'Peppe «Scugnizzo» Esposito',from:'Campania',sig:9.9,dbl:1.2,pref:20,speed:.7,dart:'vesuvio',avg:80,bio:'Velocissimo e sfrontato: a volte esagera.'},
      {id:'r_franca',f:1,n:'Franca dei Navigli',from:'Milano',sig:8.3,dbl:.9,pref:19,speed:1,dart:'limoncello',avg:82,bio:'Preferisce il 19 e non cambia idea per nessuno.'},
      {id:'r_gigi',n:'Gigi «Polenta» Bortolin',from:'Veneto',sig:9.2,dbl:1,pref:20,speed:1.4,dart:'dolomiti',avg:84,bio:'Lento come la polenta sul fuoco, ma alla fine è sempre pronto.'},
      {id:'r_sardo',n:'Il Sardo Silenzioso',from:'Sardegna',sig:8.7,dbl:.85,pref:20,speed:1.1,dart:'laguna',avg:86,bio:'Non ha mai detto una parola in pedana. Parlano le freccette.'},
      {id:'r_rocco',n:'Rocco «Trullo» Lattanzio',from:'Puglia',sig:7.5,dbl:1,pref:20,speed:.9,dart:'scirocco',avg:87,bio:'Solido come i muri di casa sua.'},
      {id:'r_nico',f:1,n:'Nicoletta la Ciclista',from:'Liguria',sig:7.2,dbl:.95,pref:20,speed:.8,dart:'scirocco',avg:89,bio:'Arriva in bici, scalda il braccio in salita e non si ferma più.'},
      {id:'r_salvo',n:'Zio Salvo da Palermo',from:'Sicilia',sig:8.3,dbl:.8,pref:20,speed:1.2,dart:'murano',avg:91,bio:'Il campione regionale in carica. Ne ha viste di tutti i colori.'}
    ],
    mondo:[
      {id:'w_comet',n:'The Comet',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:4.8,dbl:0.85,pref:20,speed:1,dart:'limoncello',avg:115,bio:'Ha 18 anni ed è il campione del mondo in carica: il più giovane di sempre.'},
      {id:'w_alien',n:'The Alien',from:'Paesi Bassi',fl:'🇳🇱',sig:5.1,dbl:0.85,pref:20,speed:0.8,dart:'laguna',avg:114,bio:'Velocissimo e implacabile: dicono che venga da un altro pianeta.'},
      {id:'w_bigben',n:'Big Ben',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.3,dbl:0.8,pref:20,speed:1.2,dart:'mezzanotte',avg:113,bio:'La leggenda: sedici titoli mondiali e ancora la mano più ferma del circuito.'},
      {id:'w_glacier',n:'Glacier',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',sig:5.8,dbl:0.8,pref:20,speed:1.1,dart:'dolomiti',avg:112,bio:'Impassibile: non sorride mai in pedana, nemmeno dopo un 180.'},
      {id:'w_silent',n:'Silent Night',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.3,dbl:0.85,pref:20,speed:1.1,dart:'mezzanotte',avg:111,bio:'Calmo, silenzioso, e quando arriva al doppio chiude quasi sempre.'},
      {id:'w_windmill',n:'The Windmill',from:'Paesi Bassi',fl:'🇳🇱',sig:5.0,dbl:0.9,pref:20,speed:0.7,dart:'scirocco',avg:110,bio:'Il braccio non si ferma mai: tre freccette in un attimo.'},
      {id:'w_lochness',n:'Loch Ness',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',sig:5.3,dbl:0.9,pref:19,speed:1,dart:'dolomiti',avg:109,bio:'Sparisce per un set intero, poi spunta dal nulla nei momenti decisivi.'},
      {id:'w_daffodil',n:'Daffodil',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',sig:5.2,dbl:1,pref:20,speed:0.8,dart:'limoncello',avg:108,bio:'Sfacciato e veloce, gioca sempre all\'attacco.'},
      {id:'w_jukebox',n:'Jukebox',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.4,dbl:0.9,pref:20,speed:1,dart:'vesuvio',avg:107,bio:'Entra in pedana cantando e trascina tutto il pubblico.'},
      {id:'w_tulip',n:'Tulip',from:'Paesi Bassi',fl:'🇳🇱',sig:6.0,dbl:0.95,pref:20,speed:0.9,dart:'murano',avg:106,bio:'La giovane promessa olandese: ogni anno un turno più avanti.'},
      {id:'w_decker',n:'Double Decker',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.2,dbl:0.85,pref:20,speed:1,dart:'tricolore',avg:105,bio:'Due doppi di fila, sempre: la sua specialità sono le chiusure.'},
      {id:'w_boomerang',n:'Boomerang',from:'Australia',fl:'🇦🇺',sig:5.4,dbl:1,pref:20,speed:0.9,dart:'scirocco',avg:104,bio:'Perde una leg e torna più forte di prima.'},
      {id:'w_locksmith',n:'The Locksmith',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.4,dbl:0.85,pref:20,speed:1.1,dart:'murano',avg:103,bio:'Non c\'è chiusura che non sappia aprire.'},
      {id:'w_storm',n:'Orange Storm',from:'Paesi Bassi',fl:'🇳🇱',sig:6.7,dbl:1.1,pref:20,speed:0.8,dart:'vesuvio',avg:102,bio:'Tutto attacco: tanti 180, qualche doppio di troppo sbagliato.'},
      {id:'w_bagpipe',n:'Bagpipe',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',sig:6.4,dbl:1,pref:20,speed:1,dart:'tricolore',avg:101,bio:'Rumoroso e simpatico, il pubblico lo adora.'},
      {id:'w_marmalade',n:'Marmalade',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.3,dbl:0.8,pref:20,speed:1.3,dart:'limoncello',avg:100,bio:'Lento come la colazione della domenica, ma dolcissimo sui doppi.'},
      {id:'w_roast',n:'Sunday Roast',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:7.4,dbl:1,pref:20,speed:1.2,dart:'vesuvio',avg:99,bio:'Gioca solo nel fine settimana, ma non lo dite agli avversari.'},
      {id:'w_bicycle',n:'The Bicycle',from:'Paesi Bassi',fl:'🇳🇱',sig:6.6,dbl:0.95,pref:20,speed:1,dart:'laguna',avg:98,bio:'Costante: pedala, pedala e non si ferma mai.'},
      {id:'w_teacup',n:'Teacup',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:7.1,dbl:0.95,pref:20,speed:1.1,dart:'murano',avg:97,bio:'Mano delicata, mignolo alzato: ogni freccetta è una carezza.'},
      {id:'w_plumber',n:'The Plumber',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:6.3,dbl:1,pref:20,speed:1,dart:'scirocco',avg:96,bio:'Di giorno ripara tubi, la sera ripara ogni leg storta.'}
    ]
  };
  for(const o of [...ROSTER.reg,...ROSTER.mondo]) fitDart(o); // freccette adatte al loro stile (cpu.js)
  const ALL=[...OPP,...ROSTER.reg,...ROSTER.mondo];
  const own=new Set([...ROSTER.reg,...ROSTER.mondo].map(o=>o.id));
  const ROUNDS=[
    {n:'Quarti di finale',sh:'quarti',legs:2,sets:1,f:'al meglio di 3 leg'},
    {n:'Semifinale',sh:'semifinale',legs:3,sets:1,f:'al meglio di 5 leg'},
    {n:'Finale',sh:'finale',legs:2,sets:2,f:'al meglio di 3 set (set al meglio di 3 leg)'}
  ];
  const ME='me';
  const P=()=>Prof.get(SET.me);
  /* i campioni del mondiale sono cambiati: un torneo già iniziato continua con i nuovi, di forza simile */
  const OLD={w_faro:'w_roast',w_mulino:'w_marmalade',w_origami:'w_storm',w_tango:'w_locksmith',w_fiordo:'w_boomerang',w_canguro:'w_decker',
    w_ambra:'w_tulip',w_metronomo:'w_daffodil',w_postino:'w_lochness',w_orologiaio:'w_silent',w_trifoglio:'w_glacier',w_onda:'w_alien'};
  function migrate(t){
    if(!t||!t.draw.some(id=>OLD[id])) return t;
    const m=id=>OLD[id]||id;
    t.draw=t.draw.map(m);for(const r of t.res) for(const x of r) x.w=m(x.w);
    Prof.save();return t;
  }
  const T=()=>migrate(P().tour||null);
  const lvl=t=>LEVELS.find(l=>l.id===t.lvl)||LEVELS[1];
  const opp=id=>ALL.find(o=>o.id===id);
  /* nomi del mondiale scelti dall'utente (Impostazioni → Personalizza il mondiale): solo su questo telefono */
  const cust=id=>(SET.wc||{})[id];
  const nameOf=id=>id===ME?SET.me:cust(id)?.n||opp(id).n;
  const flagOf=id=>id===ME?myFlag():okFlag(cust(id)?.fl)||opp(id).fl||'🇮🇹';
  // i personaggi della carriera si adattano al livello del torneo; quelli dei tornei hanno già il loro
  const ai=(id,t)=>{const o=opp(id);return {...o,sig:+(o.sig*(own.has(id)?1:lvl(t).k)).toFixed(2)}};
  const stats=()=>{const p=P();return p.tours=p.tours||{played:0,won:0,finals:0,semis:0}};

  /* chi gioca in ogni turno: la prima colonna è il sorteggio, le altre i vincitori */
  function field(t,r){
    let f=t.draw.slice();
    for(let i=0;i<r;i++) f=t.res[i].map(m=>m.w);
    return f;
  }
  function myMatch(t){
    if(t.out||t.done) return null;
    const f=field(t,t.round),i=f.indexOf(ME);
    return {r:t.round,i:i>>1,o:f[i^1]};
  }
  /* partite degli altri: vince di più chi ha la mira più ferma */
  function sim(a,b,t,r){
    const sa=ai(a,t).sig,sb=ai(b,t).sig,pa=1/(1+Math.pow(sa/sb,4));
    const R=ROUNDS[r],need=R.sets>1?R.sets:R.legs,aw=Math.random()<pa;
    const close=Math.min(pa,1-pa)*2,lose=Math.min(need-1,Math.floor(Math.random()*need*(.4+close)));
    return {w:aw?a:b,s:aw?[need,lose]:[lose,need]};
  }
  function create(level){
    const pool=(ROSTER[level]||OPP).map(o=>o.id).sort(()=>Math.random()-.5).slice(0,7);
    const draw=[ME,...pool].sort(()=>Math.random()-.5);
    P().tour={lvl:level,draw,round:0,res:[[],[],[]],out:false,done:false,start:Date.now()};
    stats().played++;Prof.save();
  }
  /* fine di una tua partita: risultato, poi si completano gli altri incontri del turno */
  function onMatch(G){
    const t=T(),m=t&&myMatch(t);if(!m||G.cfg.tour?.r!==m.r) return null;
    const won=!G.P[G.winner].cpu,R=ROUNDS[m.r],me=G.P[0],op=G.P[1];
    const sc=R.sets>1?[me.sets,op.sets]:[me.legsTotal||0,op.legsTotal||0];
    const f=field(t,m.r),res=[];
    for(let i=0;i<f.length;i+=2){
      if(i>>1===m.i) res.push({w:won?ME:m.o,s:f[i]===ME?sc:[sc[1],sc[0]]});
      else res.push(sim(f[i],f[i+1],t,m.r));
    }
    t.res[m.r]=res;
    const st=stats(),out={round:m.r,won};
    if(!won){t.out=true;t.done=true;out.text='Eliminato '+(m.r===2?'in finale':m.r===1?'in semifinale':'ai quarti')+'.'}
    else if(m.r===2){t.done=true;t.champ=true;st.won++;out.champ=true;out.text='Hai vinto il '+lvl(t).n+'!';
      (st.list=st.list||[]).push({l:t.lvl,d:Date.now(),o:m.o,n:nameOf(m.o),s:sc})} // palmares
    else{t.round++;const n=myMatch(t);out.next=n;out.text='Passi '+(m.r===0?'in semifinale':'in finale')+': ora tocca a '+nameOf(n.o)+'.'}
    if(won&&m.r===1) st.finals++;
    if(won&&m.r===0) st.semis++;
    if(out.champ) st.best=Math.max(st.best||0,LEVELS.findIndex(l=>l.id===t.lvl)+1);
    Prof.save();
    return out;
  }
  function play(){
    const t=T(),m=t&&myMatch(t);if(!m) return;
    const R=ROUNDS[m.r],o=opp(m.o);
    newGame({mode:'501',kind:'tour',tour:{r:m.r},dout:true,legs:R.legs,sets:R.sets,names:[SET.me,nameOf(m.o)],cpu:[false,true],darts:[Screens.myDart(),o.dart],flags:[null,flagOf(m.o)],ai:[null,ai(m.o,t)],diff:SET.diff??1});
    setTimeout(()=>toast(R.n+' contro '+nameOf(m.o)),1400);
  }
  /* ---------- finestra ---------- */
  let quitArm=0;
  function view(){
    const t=T(),run=t&&!t.done;
    $(run?'tourPal2':'tourPal').innerHTML=palmares();$(run?'tourPal':'tourPal2').innerHTML=''; // col torneo in corso prima la partita, poi il palmares
    if(!t||t.done){
      const last=t&&t.done?`<details class="achd"><summary>Ultimo torneo <em>${t.champ?'vinto':'eliminato '+(t.res[2].length?'in finale':t.res[1].length?'in semifinale':'ai quarti')}</em></summary>${bracket(t)}</details>`:'';
      $('tourBody').innerHTML=`<h3>Nuovo torneo</h3><p class="sub">Otto giocatori, eliminazione diretta: quarti al meglio di 3 leg, semifinale al meglio di 5, finale a set. Tutto a 501 con chiusura in doppio.</p><div class="lst">${LEVELS.map(l=>`<button type="button" class="li" data-lv="${l.id}"><span class="gr"><b>${l.n}</b><span>${l.d}</span></span><em>Inizia</em></button>`).join('')}</div>`+last;
      $('tourPlay').hidden=true;$('tourQuit').hidden=true;
    }else{
      const m=myMatch(t),R=ROUNDS[m.r];
      const o=opp(m.o);
      $('tourBody').innerHTML=`<h3>Torneo in corso</h3><p class="sub">${esc(lvl(t).n)} · ${R.n} contro ${flagHTML(flagOf(m.o))}<b>${esc(nameOf(m.o))}</b>, ${R.f}.</p>`+
        (cust(m.o)?`<p class="note">${esc((FLAGS.find(x=>x[0]===flagOf(m.o))||[,''])[1])} · media circa ${o.avg}.</p>`
          :`<p class="note">${o.from?esc(o.from)+' · media circa '+o.avg+'. ':''}${esc(o.bio||'')}</p>`)+bracket(t);
      $('tourPlay').hidden=false;$('tourPlay').textContent='Gioca la '+(m.r===2?'finale':m.r===1?'semifinale':'partita dei quarti');
      $('tourQuit').hidden=false;
    }
    disarm();
  }
  /* palmares: una coppa per livello (bar, regionale, mondiale) e l'elenco dei tornei vinti */
  const CUP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5.5H4.2v1.6a3.4 3.4 0 0 0 3.6 3.4M17 5.5h2.8v1.6a3.4 3.4 0 0 1-3.6 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 13.5v3.6" stroke="currentColor" stroke-width="2.2"/><rect x="7.8" y="17.4" width="8.4" height="3" rx="1.2" fill="currentColor"/></svg>';
  function palmares(){
    const st=stats(),L=st.list||[],old=Math.max(0,(st.won||0)-L.length);
    const cups=LEVELS.map(l=>{const n=L.filter(x=>x.l===l.id).length;
      return `<div class="cup ${l.id}${n?'':' none'}">${CUP}<b>${n}</b><span>${esc(l.n.replace('Torneo ',''))}</span></div>`}).join('');
    const dt=d=>new Date(d).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
    const won=L.slice().reverse().map(x=>{const o=opp(x.o),nm=o?nameOf(x.o):x.n;
      return `<div class="li"><span class="gr"><b>${esc(LEVELS.find(l=>l.id===x.l)?.n||'Torneo')}</b><span>Finale contro ${o?flagHTML(flagOf(x.o)):''}${esc(nm)}</span></span><em>${x.s[0]}–${x.s[1]}<small>${dt(x.d)}</small></em></div>`}).join('');
    const tot=L.length+old;
    return `<h3>Palmares</h3><div class="cups">${cups}</div>`+
      `<p class="note">${st.played?`Tornei giocati: ${st.played} · finali: ${st.finals||0} · vinti: ${st.won||0}`:'Ancora nessun torneo giocato: il primo trofeo ti aspetta.'}</p>`+
      (tot?`<details class="achd"><summary>Tornei vinti <em>${tot}</em></summary><div class="lst">${won}</div>${old?`<p class="note">${old===1?'Un torneo vinto':old+' tornei vinti'} prima che ci fosse il palmares: non ne conosco i dettagli.</p>`:''}</details>`:'');
  }
  function bracket(t){
    return ROUNDS.map((R,r)=>{
      if(r>0&&!t.res[r-1].length) return `<h3>${R.n}</h3><p class="note">Da giocare</p>`;
      const pl=r===0?t.draw:t.res[r-1].map(m=>m.w),rows=[];
      for(let i=0;i<pl.length;i+=2){
        const res=t.res[r][i>>1],a=pl[i],b=pl[i+1];
        const nm=(id,k)=>`<span class="tp${res&&res.w===id?' w':''}${id===ME?' me':''}"><span>${flagHTML(flagOf(id))}${esc(nameOf(id))}</span>${res?' <em>'+res.s[k]+'</em>':''}</span>`;
        rows.push(`<div class="tm">${nm(a,0)}${nm(b,1)}</div>`);
      }
      return `<h3>${R.n}</h3><div class="tb">${rows.join('')}</div>`;
    }).join('')+(t.done&&t.res[2].length?`<p class="note">Vincitore: ${flagHTML(flagOf(t.res[2][0].w))}<b>${esc(nameOf(t.res[2][0].w))}</b></p>`:'');
  }
  function disarm(){clearTimeout(quitArm);quitArm=0;$('tourQuit').textContent='Ritirati'}
  function open(){view();Screens.open('tour');$('tour').querySelector('.sheet').scrollTop=0}
  $('tourBody').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b) return;create(b.dataset.lv);view()});
  $('tourPlay').addEventListener('click',()=>{Screens.close('tour');play()});
  $('tourQuit').addEventListener('click',()=>{
    if(!quitArm){$('tourQuit').textContent='Tocca ancora per ritirarti';quitArm=setTimeout(disarm,3000);return}
    const t=T();if(t){t.out=true;t.done=true;Prof.save()}
    if(S&&!S.done&&S.cfg.kind==='tour') App.defaultGame();
    view();
  });
  const status=()=>{const t=T(),m=t&&myMatch(t);return m?'In corso: '+ROUNDS[m.r].sh+' contro '+nameOf(m.o):'Otto giocatori, eliminazione diretta'};
  /* ---------- personalizza il mondiale: nomi e bandiere scelti dall'utente, con esporta e importa ---------- */
  const W=()=>ROSTER.mondo;
  const cleanName=n=>String(n||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  const flagOpts=FLAGS.map(([f,n])=>`<option value="${f}">${f} ${n}</option>`).join('');
  function custom(){
    $('wcmList').innerHTML=W().map(o=>{const c=cust(o.id)||{};
      return `<div class="wcr"><small>${flagHTML(o.fl)}${esc(o.n)} · media ${o.avg}</small><div class="wci">`+
        `<select class="tin" data-wf="${o.id}" aria-label="Bandiera al posto di ${esc(o.n)}">${flagOpts}</select>`+
        `<input class="tin" data-wn="${o.id}" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(o.n)}" aria-label="Nome al posto di ${esc(o.n)}" value="${esc(c.n||'')}"></div></div>`}).join('');
    for(const o of W()) $('wcmList').querySelector(`[data-wf="${o.id}"]`).value=okFlag(cust(o.id)?.fl)||o.fl;
    $('wcmMsg').textContent='';$('wcmCode').value='';
    Screens.close('settings');Screens.open('wcm');
  }
  /* salva solo ciò che è diverso dal personaggio originale */
  function setAll(list){
    const wc={};
    for(const o of W()){const x=list[o.id];if(!x) continue;
      const n=cleanName(x.n),fl=okFlag(x.fl);const e={};
      if(n&&n!==o.n) e.n=n;if(fl&&fl!==o.fl) e.fl=fl;
      if(e.n||e.fl) wc[o.id]=e;}
    SET.wc=wc;saveSet();return Object.keys(wc).length;
  }
  function readForm(){
    const list={};
    for(const o of W()) list[o.id]={n:$('wcmList').querySelector(`[data-wn="${o.id}"]`).value,fl:$('wcmList').querySelector(`[data-wf="${o.id}"]`).value};
    return list;
  }
  const b64=t=>btoa(String.fromCharCode(...new TextEncoder().encode(t)));
  const unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
  function exportCode(){
    setAll(readForm());
    const p=W().map(o=>{const c=cust(o.id);return c?[o.id.slice(2),c.n||'',c.fl||'']:null}).filter(Boolean);
    if(!p.length) return $('wcmMsg').textContent='Non hai ancora cambiato nessun nome: non c\'è niente da esportare.';
    const code='C180M'+b64(JSON.stringify({v:1,p}));
    $('wcmCode').value=code;
    const text='I miei nomi per il mondiale di Centottanta: in Impostazioni → Personalizza il mondiale, incolla questo codice e tocca Importa.\n'+code;
    if(navigator.share) navigator.share({text}).catch(()=>{});
    else navigator.clipboard?.writeText(code).then(()=>toast('Codice copiato'),()=>{});
    $('wcmMsg').textContent='Ecco il codice con i tuoi nomi: mandalo a chi vuoi.';
  }
  function importCode(){
    const raw=$('wcmCode').value;let d=null;
    for(const t of [raw,raw.replace(/\s+/g,'')]){ // il codice può arrivare in mezzo a un messaggio, o spezzato su più righe
      const m=t.match(/C180M([A-Za-z0-9+/]+=*)/);if(!m) continue;
      try{d=JSON.parse(unb64(m[1]));break}catch(_){}
    }
    if(!d&&!/C180M/.test(raw)) return importList(raw);
    if(!d||d.v!==1||!Array.isArray(d.p)) return $('wcmMsg').textContent='Questo codice non va: controlla di averlo incollato tutto (inizia con C180M).';
    const list={};
    for(const x of d.p.slice(0,40)){if(!Array.isArray(x)) continue;const id='w_'+String(x[0]);if(W().some(o=>o.id===id)) list[id]={n:x[1],fl:x[2]}}
    const n=setAll(list);custom();
    $('wcmMsg').textContent=n?`Importati ${n} ${n===1?'nome':'nomi'}.`:'Nel codice non c\'erano nomi da importare.';
  }
  /* lista scritta a mano, una riga per giocatore: «The Comet = Nome 🇮🇹» oppure «The Comet = Nome (Italia)» */
  const key=t=>String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  const FL_BY_LEN=[...FLAGS].sort((a,b)=>b[0].length-a[0].length);
  function importList(raw){
    const lines=raw.split(/\n/).map(l=>l.trim()).filter(Boolean);
    if(!lines.length) return $('wcmMsg').textContent='Incolla qui il codice o la lista dei nomi.';
    const cur={};for(const o of W()) cur[o.id]={n:cust(o.id)?.n||'',fl:cust(o.id)?.fl||''}; // si cambiano solo i giocatori nella lista
    let n=0;const bad=[];
    for(const l of lines){
      const m=l.replace(/^[-•*\s]+|^\d+[.)]\s*/,'').match(/^(.+?)\s*(?:=|→|->|:)\s*(.*)$/);
      const o=m&&W().find(o=>[key(o.n),key(o.n.replace(/^the\s+/i,''))].includes(key(m[1])));
      if(!o){bad.push(l.slice(0,30));continue}
      let name=m[2].trim(),fl='';
      const f=FL_BY_LEN.find(([e])=>name.endsWith(e));
      if(f){fl=f[0];name=name.slice(0,-f[0].length).trim()}
      else{const c=name.match(/[(,]\s*([^(),]+?)\s*\)?$/),k=c&&FLAGS.find(([,cn])=>key(cn)===key(c[1]));if(k){fl=k[0];name=name.slice(0,c.index).trim()}}
      const f2=!fl&&FL_BY_LEN.find(([e])=>name.startsWith(e));if(f2){fl=f2[0];name=name.slice(f2[0].length).trim()}
      cur[o.id]={n:name||cur[o.id].n,fl:fl||cur[o.id].fl};n++;
    }
    if(n) setAll(cur);
    custom();
    $('wcmMsg').textContent=(n?`Cambiati ${n} ${n===1?'giocatore':'giocatori'}.`:'Non ho trovato nessun giocatore da cambiare.')+
      (bad.length?` Righe non riconosciute: ${bad.map(b=>'«'+b+'»').join(', ')}. Scrivi a sinistra il nome originale, come «The Comet = Nome».`:'');
    if(!n) $('wcmCode').value=raw;
  }
  $('wcmSave').addEventListener('click',()=>{const n=setAll(readForm());Screens.close('wcm');toast(n?'Nomi del mondiale salvati':'Mondiale con i nomi originali')});
  $('wcmReset').addEventListener('click',()=>{SET.wc={};saveSet();custom();$('wcmMsg').textContent='Tornati i nomi originali.'});
  $('wcmExp').addEventListener('click',exportCode);
  $('wcmImp').addEventListener('click',importCode);

  return {open,play,onMatch,status,stats,custom,ROUNDS,LEVELS};
})();
