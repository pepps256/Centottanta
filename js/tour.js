/* Torneo a eliminazione diretta: 8 giocatori (tu e 7 personaggi del bar), quarti, semifinale e finale.
   Le tue partite si giocano davvero; le altre si decidono con un calcolo sulla bravura dei due. */
const Tour=(()=>{
  const LEVELS=[
    {id:'bar',n:'Torneo del bar',d:'Avversari più morbidi del solito',k:1.25},
    {id:'reg',n:'Torneo regionale',d:'Gli avversari al loro livello della carriera',k:1},
    {id:'mondo',n:'Mondiale',d:'Tutti al massimo: serve una media alta',k:.82}
  ];
  const ROUNDS=[
    {n:'Quarti di finale',sh:'quarti',legs:2,sets:1,f:'al meglio di 3 leg'},
    {n:'Semifinale',sh:'semifinale',legs:3,sets:1,f:'al meglio di 5 leg'},
    {n:'Finale',sh:'finale',legs:2,sets:2,f:'al meglio di 3 set (set al meglio di 3 leg)'}
  ];
  const ME='me';
  const P=()=>Prof.get(SET.me);
  const T=()=>P().tour||null;
  const lvl=t=>LEVELS.find(l=>l.id===t.lvl)||LEVELS[1];
  const opp=id=>OPP.find(o=>o.id===id);
  const nameOf=id=>id===ME?SET.me:opp(id).n;
  const ai=(id,t)=>{const o=opp(id);return {...o,sig:+(o.sig*lvl(t).k).toFixed(2)}};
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
    const pool=OPP.map(o=>o.id).sort(()=>Math.random()-.5).slice(0,7);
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
    newGame({mode:'501',kind:'tour',tour:{r:m.r},dout:true,legs:R.legs,sets:R.sets,names:[SET.me,o.n],cpu:[false,true],darts:[Screens.myDart(),o.dart],ai:[null,ai(m.o,t)],diff:SET.diff??1});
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
      $('tourBody').innerHTML=`<p class="sub">${esc(lvl(t).n)} · ${R.n} contro <b>${esc(nameOf(m.o))}</b>, ${R.f}.</p>`+bracket(t);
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
        const nm=(id,k)=>`<span class="tp${res&&res.w===id?' w':''}${id===ME?' me':''}">${esc(nameOf(id))}${res?' <em>'+res.s[k]+'</em>':''}</span>`;
        rows.push(`<div class="tm">${nm(a,0)}${nm(b,1)}</div>`);
      }
      return `<h3>${R.n}</h3><div class="tb">${rows.join('')}</div>`;
    }).join('')+(t.done&&t.res[2].length?`<p class="note">Vincitore: <b>${esc(nameOf(t.res[2][0].w))}</b></p>`:'');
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
