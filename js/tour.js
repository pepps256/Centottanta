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
      {id:'w_faro',n:'Callum «Faro» McBride',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',sig:6.6,dbl:.9,pref:20,speed:1,dart:'laguna',avg:99,bio:'Alto e immobile come un faro: i doppi li illumina.'},
      {id:'w_mulino',n:'Jan «Mulino» Visser',from:'Paesi Bassi',fl:'🇳🇱',sig:6.1,dbl:1,pref:20,speed:.7,dart:'limoncello',avg:100,bio:'Braccio che gira senza sosta: tre freccette in un attimo.'},
      {id:'w_origami',n:'Kenji «Origami» Tanaka',from:'Giappone',fl:'🇯🇵',sig:7.6,dbl:.8,pref:20,speed:1.2,dart:'mezzanotte',avg:102,bio:'Precisione maniacale, piega ogni leg a modo suo.'},
      {id:'w_tango',n:'Matías «Tango» Ferreyra',from:'Argentina',fl:'🇦🇷',sig:6.6,dbl:1.1,pref:20,speed:.9,dart:'vesuvio',avg:103,bio:'Ritmo, passione e qualche doppio di troppo sbagliato.'},
      {id:'w_fiordo',n:'Lars «Fiordo» Halvorsen',from:'Norvegia',fl:'🇳🇴',sig:6.1,dbl:.85,pref:19,speed:1.1,dart:'dolomiti',avg:104,bio:'Freddo come l\'acqua del nord. Ama il triplo 19.'},
      {id:'w_canguro',n:'Brett «Canguro» Whitlock',from:'Australia',fl:'🇦🇺',sig:5.4,dbl:1,pref:20,speed:.8,dart:'scirocco',avg:105,bio:'Salta da un triplo all\'altro con naturalezza.'},
      {id:'w_ambra',f:1,n:'Ewa «Ambra» Zielińska',from:'Polonia',fl:'🇵🇱',sig:6.2,dbl:.8,pref:20,speed:1,dart:'murano',avg:106,bio:'Calma dorata: non ha mai fretta e non sbaglia quasi mai.'},
      {id:'w_metronomo',n:'Ruben «Metronomo» Claes',from:'Belgio',fl:'🇧🇪',sig:5.9,dbl:.9,pref:20,speed:1,dart:'tricolore',avg:108,bio:'Sempre lo stesso gesto, sempre lo stesso ritmo.'},
      {id:'w_postino',n:'Owen «Postino» Hartley',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',sig:5.6,dbl:.85,pref:20,speed:1.1,dart:'laguna',avg:109,bio:'Ex postino: consegna il 180 a domicilio.'},
      {id:'w_orologiaio',n:'Gustav «Orologiaio» Brandt',from:'Germania',fl:'🇩🇪',sig:6.3,dbl:.8,pref:20,speed:1.3,dart:'mezzanotte',avg:111,bio:'Ogni freccetta al millimetro, come gli ingranaggi che ripara.'},
      {id:'w_trifoglio',n:'Seán «Trifoglio» Doyle',from:'Irlanda',fl:'🇮🇪',sig:6.0,dbl:.75,pref:20,speed:1,dart:'dolomiti',avg:112,bio:'Dicono che abbia fortuna. In realtà si allena dieci ore al giorno.'},
      {id:'w_onda',f:1,n:'Leilani «Onda» Kahale',from:'Hawaii',fl:'🇺🇸',sig:5.0,dbl:.75,pref:20,speed:.85,dart:'limoncello',avg:114,bio:'La campionessa del mondo in carica: arriva come un\'onda e ti travolge.'}
    ]
  };
  const ALL=[...OPP,...ROSTER.reg,...ROSTER.mondo];
  const own=new Set([...ROSTER.reg,...ROSTER.mondo].map(o=>o.id));
  const ROUNDS=[
    {n:'Quarti di finale',sh:'quarti',legs:2,sets:1,f:'al meglio di 3 leg'},
    {n:'Semifinale',sh:'semifinale',legs:3,sets:1,f:'al meglio di 5 leg'},
    {n:'Finale',sh:'finale',legs:2,sets:2,f:'al meglio di 3 set (set al meglio di 3 leg)'}
  ];
  const ME='me';
  const P=()=>Prof.get(SET.me);
  const T=()=>P().tour||null;
  const lvl=t=>LEVELS.find(l=>l.id===t.lvl)||LEVELS[1];
  const opp=id=>ALL.find(o=>o.id===id);
  const nameOf=id=>id===ME?SET.me:opp(id).n;
  const flagOf=id=>id===ME?myFlag():opp(id).fl||'🇮🇹';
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
    else if(m.r===2){t.done=true;t.champ=true;st.won++;out.champ=true;out.text='Hai vinto il '+lvl(t).n+'!'}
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
    newGame({mode:'501',kind:'tour',tour:{r:m.r},dout:true,legs:R.legs,sets:R.sets,names:[SET.me,o.n],cpu:[false,true],darts:[Screens.myDart(),o.dart],flags:[null,flagOf(m.o)],ai:[null,ai(m.o,t)],diff:SET.diff??1});
    setTimeout(()=>toast(R.n+' contro '+o.n),1400);
  }
  /* ---------- finestra ---------- */
  let quitArm=0;
  function view(){
    const t=T(),st=stats();
    $('tourSt').textContent=st.played?`Tornei giocati: ${st.played} · vinti: ${st.won}`:'';
    if(!t||t.done){
      const last=t&&t.done?`<p class="note"><b>${t.champ?'Hai vinto il '+esc(lvl(t).n)+'!':'Ultimo torneo: eliminato '+(t.res[2].length?'in finale':t.res[1].length?'in semifinale':'ai quarti')+'.'}</b></p>`:'';
      $('tourBody').innerHTML=last+`<p class="sub">Otto giocatori, eliminazione diretta: quarti al meglio di 3 leg, semifinale al meglio di 5, finale a set. Tutto a 501 con chiusura in doppio.</p><h3>Scegli il torneo</h3><div class="lst">${LEVELS.map(l=>`<button type="button" class="li" data-lv="${l.id}"><span class="gr"><b>${l.n}</b><span>${l.d}</span></span><em>Inizia</em></button>`).join('')}</div>`+(t?bracket(t):'');
      $('tourPlay').hidden=true;$('tourQuit').hidden=true;
    }else{
      const m=myMatch(t),R=ROUNDS[m.r];
      const o=opp(m.o);
      $('tourBody').innerHTML=`<p class="sub">${esc(lvl(t).n)} · ${R.n} contro ${flagHTML(flagOf(m.o))}<b>${esc(nameOf(m.o))}</b>, ${R.f}.</p>`+
        `<p class="note">${o.from?esc(o.from)+' · media circa '+o.avg+'. ':''}${esc(o.bio||'')}</p>`+bracket(t);
      $('tourPlay').hidden=false;$('tourPlay').textContent='Gioca la '+(m.r===2?'finale':m.r===1?'semifinale':'partita dei quarti');
      $('tourQuit').hidden=false;
    }
    disarm();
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
  function open(){view();Screens.open('tour')}
  $('tourBody').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b) return;create(b.dataset.lv);view()});
  $('tourPlay').addEventListener('click',()=>{Screens.close('tour');play()});
  $('tourQuit').addEventListener('click',()=>{
    if(!quitArm){$('tourQuit').textContent='Tocca ancora per ritirarti';quitArm=setTimeout(disarm,3000);return}
    const t=T();if(t){t.out=true;t.done=true;Prof.save()}
    if(S&&!S.done&&S.cfg.kind==='tour') App.defaultGame();
    view();
  });
  const status=()=>{const t=T(),m=t&&myMatch(t);return m?'In corso: '+ROUNDS[m.r].sh+' contro '+nameOf(m.o):'Otto giocatori, eliminazione diretta'};
  return {open,play,onMatch,status,stats,ROUNDS,LEVELS};
})();
