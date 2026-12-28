/* Durante la partita i tasti in alto spariscono e il bersaglio cresce: si riaprono dal tasto menu in basso.
   Con la partita preparata dall'app restano finché non hai tirato il primo turno */
const Nav=(()=>{
  let full=false,armed=false; // full: a tutto schermo
  const nav=$('nav'),btn=$('navBtn'),quit=$('quitBtn');
  const online=()=>S?.cfg.kind==='online'; // di là c'è una persona vera: il menu si apre, ma la partita non si può fermare
  /* a tutto schermo il tasto in basso ferma la partita: il menu è la schermata di pausa */
  function show(v){
    if(v&&(!S||S.done)) return;
    if(v){const r=cv.getBoundingClientRect();nav.style.setProperty('--py',Math.round(r.top+cy)+'px')} // il simbolo sta al centro del bersaglio
    nav.classList.toggle('open',v);btn.setAttribute('aria-expanded',v);
    if(v&&!online()){aiming=false;Clock.pause();store.set('pz',S.id)}
    else{Clock.resume();if(store.get('pz',0)) store.set('pz',0)}
    if(!v&&quitArm) disarmQuit();
  }
  function focus(v){
    full=v;armed=false;show(false);document.body.classList.toggle('playing',v);
    btn.hidden=!v;v?nav.append(quit):$('hintrow').append(quit);store.set('full',v);
    const o=online();document.body.classList.toggle('netg',o);btn.setAttribute('aria-label',o?'Menu':'Pausa');
    $('pzT').textContent=o?'Menu':'In pausa';$('pzS').textContent=o?'La partita online continua':'Tocca per riprendere';
  }
  /* riaprendo l'app a partita in corso si ritrova lo schermo com'era: a tutto schermo e in pausa, se lo era */
  function restore(){
    const pz=store.get('pz',0)===S.id;
    focus(!S.done&&S.cfg.kind!=='tutorial'&&store.get('full',!S.cfg.ready||S.log.length>0));
    if(pz&&full) show(true);
  }
  /* chiamata a ogni disegno: finito il tuo primo turno si passa a tutto schermo */
  function sync(){if(armed&&!full&&!S.turn.length&&!S.done) focus(true)}
  /* primo turno già cominciato, con i tasti in alto ancora visibili */
  const begun=()=>!!S&&!full&&!S.done&&S.cfg.kind!=='tutorial'&&(S.turn.length>0||S.log.length>0);
  btn.addEventListener('click',()=>show(true));
  /* le voci aprono le loro finestre sopra la pausa, che resta sotto; un tocco altrove fa ripartire */
  nav.addEventListener('click',e=>{if(!full) return;const b=e.target.closest('.btn');if(!b||b!==quit&&online()) show(false)});
  on('newgame',G=>focus(!G.cfg.ready&&G.cfg.kind!=='tutorial'));
  on('land',({d})=>{const p=S.P[d.c];if(p&&!p.cpu&&!p.net&&S.cfg.kind!=='tutorial') armed=true});
  return {focus,sync,restore,begun,pause:()=>{if(begun()) focus(true);show(true)},resume:()=>show(false)};
})();
/* Finestre: menu, partita veloce, freccette, riepilogo, statistiche, allenamento, impostazioni */
const Screens=(()=>{
  const open=id=>{$(id).classList.add('open');const f=$(id).querySelector('.sheet');f&&(f.scrollTop=0)};
  const close=id=>$(id).classList.remove('open');
  document.addEventListener('click',e=>{
    const c=e.target.closest('[data-close]');if(c){c.closest('.modal').classList.remove('open');return}
    if(e.target.classList.contains('modal')&&e.target.id!=='sum') e.target.classList.remove('open');
  });
  const me=()=>Prof.get(SET.me);
  const myDart=()=>{const d=me().dart;return d&&Prof.isUnlocked(d)?d:'tricolore'};

  /* ---------- gioca ---------- */
  /* icone delle voci di Gioca */
  const ICO={
    quick:'<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
    train:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    amici:'<circle cx="9" cy="8" r="3.4" fill="currentColor"/><path d="M2.5 20c0-3.8 2.9-6.4 6.5-6.4s6.5 2.6 6.5 6.4z" fill="currentColor"/><circle cx="17" cy="9" r="2.7" fill="currentColor" opacity=".7"/><path d="M16.5 13.8c3 .2 5 2.5 5 5.6h-4.6" fill="currentColor" opacity=".7"/>'
  };
  const tileHTML=ts=>ts.map(t=>`<button type="button" class="tile t-${t.id}${t.hot?' hot':''}" data-t="${t.id}"><i class="ti" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22">${ICO[t.id]}</svg></i><b>${t.b}</b><span>${t.s}</span>${t.hot?'<em class="tdot" aria-label="novità"></em>':''}</button>`).join('');
  const lastQuick=()=>{const q=quick();return `Come l'ultima: ${q.mode}, ${LVL[q.lvl].n}, ${q.sets>1?q.sets+' set':q.legs+' leg'}`};
  let tiles='';
  function playTiles(){
    const tried=TRAIN.filter(t=>me().train[t.id]!=null).length,ns=Net.status();
    const h=tileHTML([
      {id:'quick',b:'Partita veloce',s:SET.qk?lastQuick():'501 o 301 contro la CPU, subito'},
      {id:'train',b:'Allenamento',s:`${TRAIN.length} esercizi · ${tried?tried+' provati':'tripli, doppi, chiusure'}`},
      {id:'amici',b:'Amici e online',s:esc(/^In /.test(ns)?ns:Cloud.status()),hot:Cloud.pending()>0||/^In /.test(ns)}
    ]);
    if(h!==tiles) $('playTiles').innerHTML=tiles=h; // uguale: non si tocca, per non perdere un tocco a metà
  }
  function playMenu(){playTiles();open('gioca')}
  $('menuBtn').addEventListener('click',()=>{Sound.init();closeAll();settings()});
  $('playBtn').addEventListener('click',()=>{Sound.init();closeAll();playMenu()});
  $('meBtn').addEventListener('click',()=>{Sound.init();closeAll();myProfile()});
  $('dailyBtn').addEventListener('click',()=>{Sound.init();closeAll();Social.openDaily()});
  $('tourBtn').addEventListener('click',()=>{Sound.init();closeAll();Tour.open()});
  const onTile=e=>{
    const t=e.target.closest('.tile')?.dataset.t;if(!t) return;
    close('gioca');
    ({quick:setup,train,amici:()=>Cloud.open()})[t]();
  };
  $('playTiles').addEventListener('click',onTile);

  /* ---------- partita veloce ---------- */
  $('lvlSeg').innerHTML=LVL_ORD.map(i=>`<label><input type="radio" name="lvl" id="l${i}" value="${i}"${i===1?' checked':''}><span>${LVL[i].n}<small>media circa ${LVL[i].avg}</small></span></label>`).join('');
  let legs1=0; // con più set si gioca a 3 o 4 leg: con meno, chi non parte a tirare non vince quasi mai. Tornando a un set solo, torna la scelta di prima
  function sync(){
    const on=$('st1').checked,cur=()=>+document.querySelector('input[name=legs]:checked').value;
    for(const n of [1,2]) $('lg'+n).parentElement.style.display=on?'':'none';
    if(!on&&cur()<3){legs1=cur();$('lg3').checked=true}
    else if(on&&legs1){if(cur()===3) $('lg'+legs1).checked=true;legs1=0}
    $('diffNote').hidden=$('d1').checked;
    const lg=+document.querySelector('input[name=legs]:checked').value,st=+document.querySelector('input[name=sets]:checked').value;
    $('fmtNote').textContent=st>1?`Ogni set va a chi vince prima ${lg} leg; la partita a chi vince prima ${st} set.`:lg>1?`Vince chi arriva prima a ${lg} leg (al meglio di ${2*lg-1}).`:'Una sola leg: chi chiude per primo vince.';
  }
  /* le scelte dell'ultima partita veloce: valgono anche dopo un allenamento o un torneo, e riaprendo l'app */
  function quick(){
    const q=SET.qk||(S&&S.cfg.kind==='quick'?S.cfg:{}),ok=(v,L,d)=>L.includes(v)?v:d;
    const sets=ok(q.sets,[1,2,3],1),legs=ok(q.legs,[1,2,3,4],1);
    return {mode:ok(q.mode,['501','301'],'501'),lvl:ok(q.lvl,LVL_ORD,1),legs:sets>1?Math.max(3,legs):legs,sets,dout:q.dout!==false,diff:ok(q.diff,[0,1,2],1)};
  }
  function setup(){
    const c=quick();
    $('m'+c.mode).checked=true;
    $('dout').checked=c.dout;$('d'+c.diff).checked=true;$('l'+c.lvl).checked=true;
    legs1=0;$('lg'+c.legs).checked=true;$('st'+c.sets).checked=true;
    sync();
    open('setup');
  }
  $('sf').addEventListener('change',sync);
  $('sf').addEventListener('submit',e=>{
    e.preventDefault();
    // partita veloce: sempre tu contro la CPU (le sue freccette le sceglie newGame a caso)
    const names=[SET.me,'CPU'],cpu=[false,true],darts=[myDart(),null];
    const val=n=>+document.querySelector(`input[name=${n}]:checked`).value,lvl=val('lvl');
    SET.qk={mode:document.querySelector('input[name=mode]:checked').value,lvl,legs:val('legs'),sets:val('sets'),dout:$('dout').checked,diff:val('diff')};saveSet();
    newGame({kind:'quick',names,cpu,darts,ai:cpu.map(c=>c?LVL[lvl]:null),...SET.qk});
  });

  /* ---------- scelta freccette ---------- */
  /* in alto il set toccato, con i dettagli e il tasto per usarlo; sotto tutti gli altri, due per riga */
  let pickCb=null,pickCur=null;
  const LOCK='<svg class="lk" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 019 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="5" y="11" width="14" height="9.5" rx="2" fill="currentColor"/></svg>';
  function pick(cur,who,cb){
    pickCb=cb;pickCur=cur;
    const mine=DARTS.filter(D=>Prof.isUnlocked(D.id)),lock=DARTS.filter(D=>!mine.includes(D));
    $('plist').innerHTML=`<h3>Le tue <em>${mine.length} di ${DARTS.length}</em></h3><div class="dcs">${mine.map(D=>`<button type="button" class="dc" data-id="${D.id}">${dartSVG(D)}<b>${D.n}</b><span>${D.g} g${D.id===cur?' · in uso':''}</span></button>`).join('')}</div>`+
      (lock.length?`<h3>Da sbloccare</h3><div class="dls">${lock.map(D=>`<button type="button" class="dc lock" data-id="${D.id}">${dartSVG(D)}<b>${D.n}</b><span>${LOCK}${esc(D.req)}</span></button>`).join('')}</div>`:'')+
      '<p class="note">Le leggere partono con poco ma tremano di più; le pesanti stanno ferme in mano ma vogliono un lancio deciso.</p>';
    pickShow(cur);open('pick');
    $('pick').querySelector('.sheet').scrollTop=0;
  }
  function pickShow(id){
    const D=dById(id)||DARTS[0],lock=!Prof.isUnlocked(D.id);
    $('pickNow').innerHTML=`<div class="dnow${lock?' lock':''}"><h3>${D.n}<span>${D.g} g</span></h3>${dartSVG(D)}${dartBars(D)}<p>${D.d}</p>`+
      `<button class="btn main" type="button" data-use="${D.id}"${lock?' disabled':''}>${lock?'Ancora bloccate':D.id===pickCur?'Tieni queste':'Usa queste'}</button></div>`;
    $('plist').querySelectorAll('.dc').forEach(b=>{const on=b.dataset.id===D.id;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});
  }
  $('plist').addEventListener('click',e=>{const b=e.target.closest('.dc');if(b) pickShow(b.dataset.id)});
  $('pickNow').addEventListener('click',e=>{
    const b=e.target.closest('[data-use]');if(!b||b.disabled) return;
    const f=pickCb;close('pick');pickCb=null;if(b.dataset.use!==pickCur) f&&f(b.dataset.use);
  });
  $('players').addEventListener('click',e=>{
    const b=e.target.closest('.pl');if(!b||!S) return;
    const p=S.P[+b.dataset.i];if(p.cpu||p.net) return; // le freccette della CPU le sceglie lei, quelle dell'amico online lui
    if(S.cfg.kind==='online'&&!S.done) return toast('In partita online le freccette si scelgono prima di iniziare');
    if(!dartsFree()) return toast('A partita iniziata non si cambiano le freccette');
    pick(p.dart,p.name,id=>{p.dart=id;Prof.get(p.name).dart=id;Prof.save();render();save();toast(p.name+': '+dById(id).n)});
  });

  /* ---------- riepilogo di fine partita ---------- */
  const fig=(v,l,big)=>`<div class="fig${big?' big':''}"><b>${v}</b><span>${l}</span></div>`;
  const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
  let lastRec=null;
  function summary(G,rec){
    lastRec=rec;
    const c=G.cfg;let body='',res='',title,sub='',mood='';
    if(c.mode==='train'){
      const t=tById(c.sub),p=G.P[0];
      title=tName(t.id,c.par);sub=rec.isRecord?'Nuovo record personale!':rec.first?'Primo tentativo: ora hai un record da battere':'';
      body+=trainHero(t,rec,c.kind==='daily');
      if(c.sub==='lc'&&rec.res!=null) body+=`<div class="lcl">${lcList(G).map(x=>`<span class="${x.ok?'win':'loss'}"><b>${x.v}</b> <i aria-label="${x.ok?'chiusa':'non chiusa'}">${x.ok?'✓':'✗'}</i></span>`).join('')}</div>`;
      if(c.sub==='rc'&&p.res) body+=rcTable(p.res);
      if(c.sub==='wd'&&c.par?.t) body+=wdTable(c.par,p.st.dbl||{});
      if(c.kind==='challenge'&&c.chal) body+=Social.compare(t,rec.res,t.id==='lc'?{...c.chal,v:lcN(c.chal.v,c.par?.c)}:c.chal);
      if(c.cloud) body+=Cloud.onResult(c,rec.res);
      if(c.kind==='daily'){body+=Social.dailyNote(rec);Social.dot()}
    }else{
      const w=G.P[G.winner];
      const mine=!w.cpu&&!w.net;mood=mine?'won':'lost';
      title=G.P.length<2?w.name+' ha chiuso!':mine?'Hai vinto!':w.name+' vince!';
      if(c.kind==='tour'&&rec.tour){const o=G.P[1].ai;sub='<b>'+esc(rec.tour.text)+'</b>'+(o?.win?'<br>«'+esc(w.cpu?o.win:o.lose)+'»':'')} // al bar gli avversari hanno la battuta pronta
      if(!mine) sub+=lossNote(G);
      sub+=closing(G); // come si è chiusa: sempre l'ultima riga
      const two=G.P.length>1,ord=G.P.slice().sort((a,b)=>(a.cpu||a.net?1:0)-(b.cpu||b.net?1:0)); // tu sempre a sinistra, anche online
      if(two){ // il risultato in leg o set
        const sets=c.sets>1,val=p=>sets?p.sets:(p.legsTotal||0);
        res=`<div class="v180 res">${ord.map((p,i)=>`${i?`<em>${sets?'set':'leg'}</em>`:''}<div class="${p===w?'top':''}"><b>${val(p)}</b><span>${esc(p.name)}</span></div>`).join('')}</div>`;
      }
      if(rec.tour?.recap) body+='<h3>Il tuo torneo</h3>'+tourRecap(rec.tour.recap);
      if(two) body+=versus(ord)+legTable(G,ord);
      else for(const p of G.P){
        const st=p.st,D=dById(p.dart);
        body+=`<div class="pblock"><h3><i style="background:${swatch(D)}"></i>${esc(p.name)}</h3><div class="figs">`;
        body+=fig(avg(p),'media 3 freccette')+fig(st.best,'miglior turno')+fig(st.t180,'180')+fig(st.t140+st.t180,'140+')+fig(pct(st.dHit,st.dAtt),'doppi ('+st.dHit+'/'+st.dAtt+')')+fig(st.hiCo||'–','chiusura max')+fig(st.bestLeg||'–','freccette nella leg più corta');
        body+='</div></div>';
      }
    }
    if(rec.ach?.length) body+=`<p class="note">${rec.ach.length===1?'Obiettivo raggiunto':'Obiettivi raggiunti'}: <b>${rec.ach.map(a=>a.n).join(', ')}</b>.</p>`;
    if(rec.unlocked?.length) body+=`<p class="note">Freccette sbloccate: <b>${rec.unlocked.map(id=>dById(id).n).join(', ')}</b>.</p>`;
    if(rec.prog?.length) body+='<h3>Obiettivi in corso</h3>'+rec.prog.map(x=>`<details class="pg"><summary><b>${x.a.n}</b><em>${x.c} su ${x.t}</em><span class="bar"><i style="width:${(x.b/x.t*100).toFixed(1)}%"></i><i class="up" style="width:${((x.c-x.b)/x.t*100).toFixed(1)}%"></i></span></summary><p>${x.a.d}</p></details>`).join('');
    if(rec.easy) body='<p class="note">Partita con la <b>mano '+(c.diff===2?'tremante':'ferma')+'</b>: non conta nelle statistiche e non sblocca obiettivi o freccette.</p>'+body;
    if(rec.sk){const k=rec.sk,L=LVL[k.lvl];body=`<div class="skb"><p><b>${Math.abs(k.n)} ${k.n>0?'vittorie':'sconfitte'} di fila</b> al livello ${LVL[c.lvl].n}</p><button class="btn" type="button" id="sumLvl">Prova ${L.n}</button></div>`+body}
    const ask=isTu(SET.me)&&!SET.nq; // il nome si chiede una volta sola, dopo la prima partita
    if(ask){SET.nq=1;saveSet();body=`<form class="nmq" id="nmF" autocomplete="off"><label for="nmI">Come ti chiami?</label><div class="nr"><input class="tin" id="nmI" maxlength="14" autocomplete="nickname" placeholder="Il tuo nome"><button class="btn main" type="submit">Salva</button></div><p class="note" id="nmM" role="status">Compare nel punteggio e nei tornei. Lo cambi quando vuoi dal profilo.</p></form>`+body}
    if(!ask&&!rec.sk&&!rec.tour?.champ&&c.mode!=='train') body=Backup.remind()+body; // mai insieme ad altri avvisi o alla coppa, né sopra il punteggio di un allenamento
    $('sumT').textContent=title;$('sumSub').innerHTML=sub;$('sumRes').innerHTML=res;$('sumBody').innerHTML=body;
    $('sum').querySelector('.sheet').className='sheet wide '+mood;
    $('sumHead').querySelector('.fx').innerHTML=mood==='won'?confetti():'';
    Nav.focus(false);
    $('sumAgain').style.display=c.kind==='daily'||c.cloud?.id&&!Cloud.canBack(c)?'none':''; // le sfide ricevute dagli amici si giocano una volta, ma si possono rilanciare
    Cloud.touch();
    $('sumAgain').textContent=c.kind==='tour'?(rec.tour?.next?'Prossima partita':'Tabellone'):c.cloud?.id?'Rilancia':c.mode==='train'?'Riprova':'Rivincita';
    open('sum');App.keepData();
  }
  const confetti=()=>Array.from({length:22},(_,i)=>`<i style="left:${Math.round(i*4.6+Math.random()*4)}%;background:${['#efe0bb','#e2332f','#1f9e55','#ffd27a'][i%4]};animation-delay:${(Math.random()*.7).toFixed(2)}s;animation-duration:${(1.9+Math.random()*1.2).toFixed(2)}s"></i>`).join('');
  /* la chiusura della partita: con quanto, con quali freccette e in quante freccette nella leg */
  function closing(G){
    const L=G.log.at(-1);if(!L||L.bust||!modeOf(G).x01) return '';
    const ds=L.ds.filter(l=>l!=='Fuori'),n=G.log.filter(l=>l.p===L.p&&l.leg===L.leg).reduce((a,l)=>a+l.ds.length,0);
    return `<span class="cl">${G.leg>1?'Ultima leg chiusa':'Chiusa'} con <b>${L.tot}</b> in ${n} freccett${n===1?'a':'e'}<span class="chips">${ds.map(l=>`<i>${l}</i>`).join(' ')}</span></span>`;
  }
  /* le statistiche dei due giocatori una accanto all'altra: il valore migliore è in evidenza (a parità nessuno) */
  function versus(P,bare){
    const [a,b]=P.map(p=>p.st),row=(l,va,vb,na,nb)=>`<tr><td class="${na>nb?'top':''}">${va}</td><th scope="row">${l}</th><td class="${nb>na?'top':''}">${vb}</td></tr>`;
    const same=(l,f)=>row(l,f(a)||0,f(b)||0,f(a)||0,f(b)||0),dp=s=>s.dAtt?s.dHit/s.dAtt:-1,dv=s=>pct(s.dHit,s.dAtt)+`<small>${s.dHit}/${s.dAtt}</small>`;
    const lv=s=>s.bestLeg?s.bestLeg+'<small>freccette</small>':'–'; // la leg chiusa con meno freccette: qui vince il numero più basso
    const hd=p=>`<th scope="col"><i style="background:${swatch(dById(p.dart))}"></i>${esc(p.name)}</th>`;
    return `${bare?'':'<h3>Statistiche</h3>'}<table class="vs2"><thead><tr>${hd(P[0])}<td></td>${hd(P[1])}</tr></thead><tbody>`+
      row('media',avg(P[0]),avg(P[1]),parseFloat(avg(P[0]))||0,parseFloat(avg(P[1]))||0)+same('miglior turno',s=>s.best)+same('180',s=>s.t180)+same('140+',s=>s.t140+s.t180)+
      row('doppi',dv(a),dv(b),dp(a),dp(b))+row('chiusura max',a.hiCo||'–',b.hiCo||'–',a.hiCo||0,b.hiCo||0)+row('leg più corta',lv(a),lv(b),-(a.bestLeg||1e9),-(b.bestLeg||1e9))+(bare?row('freccette tirate',a.td,b.td,0,0):'')+'</tbody></table>';
  }
  /* la media di ogni leg, o di ogni set nelle partite a set. Con una leg sola è già la media della partita */
  function legTable(G,P){
    const c=G.cfg,sets=c.sets>1;if(!modeOf(G).x01||G.leg<2) return '';
    const L=[]; // leg per leg: punti e freccette di ognuno e chi l'ha chiusa
    for(const l of G.log){const x=L[l.leg-1]=L[l.leg-1]||{s:G.P.map(()=>[0,0]),w:-1};x.s[l.p][0]+=l.tot;x.s[l.p][1]+=l.ds.length;if(l.rem===0&&!l.bust) x.w=l.p}
    let R=L.filter(Boolean).map(x=>({s:x.s,w:x.w,t:x.w<0?'':'vinta in '+x.s[x.w][1]}));
    if(sets){ // le leg si sommano finché uno arriva a quelle che servono per il set
      const out=[],won=G.P.map(()=>0);let cur=null;
      for(const x of R){
        cur=cur||{s:G.P.map(()=>[0,0]),g:G.P.map(()=>0),w:-1,t:''};
        x.s.forEach((v,i)=>{cur.s[i][0]+=v[0];cur.s[i][1]+=v[1]});
        if(x.w>=0&&++cur.g[x.w]>=legsNeed(c,cur.g.map((g,i)=>({legs:g,sets:won[i]})))){won[x.w]++;cur.w=x.w;cur.t='vinto '+cur.g[x.w]+'–'+cur.g[1-x.w];out.push(cur);cur=null}
      }
      if(cur) out.push(cur);R=out;
    }
    const I=P.map(p=>G.P.indexOf(p)),m=v=>v[1]?v[0]/v[1]*3:0;
    const td=(x,i,j)=>{const a=m(x.s[i]).toFixed(1),b=m(x.s[j]).toFixed(1);return `<td class="${+a>+b?'top':''}">${x.s[i][1]?a:'–'}${x.w===i?`<small class="w">${x.t}</small>`:''}</td>`};
    return `<h3>Media ${sets?'set per set':'leg per leg'}</h3><table class="vs2"><tbody>${R.map((x,k)=>`<tr>${td(x,I[0],I[1])}<th scope="row">${sets?'Set':'Leg'} ${k+1}</th>${td(x,I[1],I[0])}</tr>`).join('')}</tbody></table>`;
  }
  /* torneo vinto: il percorso turno per turno e le tue cifre su tutto il torneo (anche nel palmares) */
  function tourRecap(R){
    const rows=R.path.map(x=>`<div class="li"><span class="gr"><b>${esc(x.n)}</b><span>${flagHTML(x.fl)}${esc(x.o)}</span></span><em class="win">${x.s[0]}–${x.s[1]}${x.set?' set':''}</em></div>`).join('');
    return `<div class="figs">${fig(R.avg,R.all?'media del torneo':'media ('+R.n+' partite)')+fig(R.t180,'180')+fig(R.co||'–','chiusura max')+fig(R.darts,'freccette')}</div><div class="lst">${rows}</div>`;
  }
  /* doppi deboli: oggi contro com'eri prima */
  function wdTable(par,D){
    const pc=(k,a)=>a?Math.round(k/a*100):null;
    const rows=par.t.map(l=>{
      const [a,k]=D[l]||[0,0],[ba,bk]=par.before[l]||[0,0],now=pc(k,a),was=pc(bk,ba);
      const cls=was==null?'':now>was?'win':now<was?'loss':'';
      return `<div class="li"><span class="gr"><b>${l}</b><span>${was==null?'prima: nessun tiro':'prima: '+was+'% ('+bk+' su '+ba+')'}</span></span><em class="${cls}">${k} su ${a}${now!=null?' · '+now+'%':''}</em></div>`;
    }).join('');
    return `<h3>Oggi contro prima</h3><div class="lst">${rows}</div><p class="note">In verde i doppi dove oggi hai fatto meglio della tua media, in rosso dove hai fatto peggio.</p>`;
  }
  /* chiusure a caso: com'è andata, punteggio per punteggio e per fascia */
  function rcTable(res){
    const band=CO_BANDS.map(b=>{const L=res.filter(x=>coBand(x.r)===b.id);return fig(L.filter(x=>x.ok).length+' su '+L.length,b.n)}).join('');
    return `<h3>Per fascia</h3><div class="figs b3">${band}</div><h3>Le tue chiusure</h3><div class="lst">${res.map(x=>`<div class="li"><span class="gr"><b>Da ${x.r}</b><span>${checkout(x.r,3).join(' · ')}</span></span><em class="${x.ok?'win':'loss'}">${x.ok?'chiusa':'mancata'}</em></div>`).join('')}</div>`;
  }
  $('sumAgain').addEventListener('click',()=>{
    const c=S.cfg;
    if(c.kind==='tour'){if(lastRec?.tour?.next) return Tour.next();close('sum');return Tour.open()}
    if(c.kind==='online') return Net.rematch();
    if(c.cloud?.id) return Cloud.back(c);
    const n=JSON.parse(JSON.stringify(c));delete n.cloud;if(['rc','wd'].includes(n.sub)) delete n.par; // numeri e doppi nuovi a ogni prova
    delete n.ready;if(n.kind==='quick') n.first=1-(S.first||0);
    newGame(n);
  });
  /* dopo tre vittorie o sconfitte di fila: stessa partita, livello vicino. Resta la scelta anche per la prossima volta */
  $('sumBody').addEventListener('click',e=>{
    if(!e.target.closest('#sumLvl')||!lastRec?.sk) return;
    const c=S.cfg,lvl=lastRec.sk.lvl;
    SET.qk={mode:c.mode,lvl,legs:c.legs,sets:c.sets,dout:c.dout,diff:c.diff};saveSet();
    newGame({kind:'quick',names:[SET.me,'CPU'],cpu:[false,true],darts:[myDart(),null],ai:[null,LVL[lvl]],...SET.qk,first:1-(S.first||0)});
  });
  /* esci: chiude il riepilogo e torna al bersaglio con una partita pronta, come all'apertura dell'app */
  $('sumMenu').addEventListener('click',()=>{close('sum');if(S?.cfg.kind==='online') Net.leave();render()}); // si resta sul bersaglio della partita finita
  $('sumX').addEventListener('click',()=>$('sumMenu').click());
  $('sumShare').addEventListener('click',()=>Social.shareResult(S,lastRec));

  /* ---------- statistiche ---------- */
  /* forma recente: media e doppi delle ultime 5 partite a 501/301 */
  function last5(P){
    const L=P.hist.slice(-5),d=L.reduce((s,r)=>s+(r.darts||0),0),p=L.reduce((s,r)=>s+(r.pts??r.avg*(r.darts||0)/3),0);
    const D=L.filter(r=>r.da!=null),da=D.reduce((s,r)=>s+r.da,0),dh=D.reduce((s,r)=>s+r.dh,0);
    return {n:L.length,avg:d?p/d*3:null,dbl:da?Math.round(dh/da*100):null};
  }
  /* linea di una serie di valori: ref è la riga tratteggiata, mark il punto segnato con il suo valore; low: meno è meglio, quindi la linea è capovolta */
  function line(A,ref,mark,txt,alt,low){
    const lo=Math.min(...A,ref),hi=Math.max(...A,ref),f=n=>n.toFixed(1),up=v=>low?hi-v:v-lo;
    const X=i=>6+i*(306/(A.length-1)),Y=v=>hi===lo?41:66-up(v)/(hi-lo)*46,x=X(mark),y=Y(A[mark]);
    return `<svg viewBox="0 0 318 72" role="img" aria-label="${alt}">`+
      `<line x1="0" x2="318" y1="${f(Y(ref))}" y2="${f(Y(ref))}" stroke="#6b5638" stroke-opacity=".5" stroke-dasharray="3 4"/>`+
      `<polyline points="${A.map((v,i)=>f(X(i))+','+f(Y(v))).join(' ')}" fill="none" stroke="#c8201f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`+
      `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#c8201f" stroke="#efe0bb" stroke-width="2"/>`+
      `<text x="${f(Math.max(18,Math.min(x,300)))}" y="${f(y-9)}" text-anchor="middle">${txt}</text></svg>`;
  }
  /* andamento della media, con quella di sempre tratteggiata. Fino a 20 partite: una per una, con la migliore segnata.
     Sui periodi lunghi ogni punto è la media di più partite di fila, così si vede la direzione e non i singoli alti e bassi */
  function trend(P,all,own){
    const H=P.hist.filter(h=>+h.avg>=0),n=H.length;if(n<3) return '';
    const O=own&&n>20?[20,...(n>50?[50]:[]),n]:[20],k=own&&SET.trn?SET.trn==='all'?n:+SET.trn:20,sel=O.includes(k)?k:O.at(-1),A=H.slice(-sel);
    let g;
    if(sel<=20){
      const V=A.map(h=>+h.avg),top=Math.max(...V);
      g=line(V,all,V.lastIndexOf(top),top.toFixed(1),`Media delle ultime ${V.length} partite: la migliore ${top.toFixed(1)}, l'ultima ${V.at(-1).toFixed(1)}`)+
        `<p class="tl"><span>ultime ${V.length} partite</span><span>l'ultima</span></p>`;
    }else{
      const w=Math.max(5,Math.round(sel/15)),pt=h=>h.pts!=null?h.pts:h.avg*(h.darts||0)/3,V=[];
      for(let i=w;i<=sel;i++){const q=A.slice(i-w,i),d=q.reduce((a,h)=>a+(h.darts||0),0);V.push(d?q.reduce((a,h)=>a+pt(h),0)/d*3:q.reduce((a,h)=>a+ +h.avg,0)/w)}
      g=line(V,all,V.length-1,V.at(-1).toFixed(1),`Andamento sulle ultime ${sel} partite, ${w} alla volta: da ${V[0].toFixed(1)} a ${V.at(-1).toFixed(1)}`)+
        `<p class="tl"><span>ultime ${sel} partite</span><span>media di ${w} alla volta</span></p>`;
    }
    const lab=v=>v===n&&v!==20&&v!==50?(P.g.games>n?n:'Tutte'):v;
    return `<div class="trd">${g}${O.length>1?`<div class="trs" role="group" aria-label="Quante partite">${O.map(v=>`<button type="button" data-rg="${v===n?'all':v}" aria-pressed="${v===sel}">${lab(v)}</button>`).join('')}</div>`:''}</div>`;
  }
  /* fine allenamento: il risultato, la distanza dal record e la linea dei tentativi */
  const NOUN={dbl:['freccetta','freccette'],sprint:['freccetta','freccette'],ladder:['gradino','gradini'],rc:['chiusura','chiusure'],wd:['doppio','doppi'],ld:['doppio','doppi'],lc:['chiusura','chiusure'],lt3:['triplo','tripli'],lb2:['centro','centri']};
  function trainHero(t,rec,daily){
    const low=t.better==='lo',n=NOUN[t.id]||['punto','punti'],st=v=>t.id==='ladder'?LADDER.indexOf(v)+1:v,q=d=>d+' '+n[d===1?0:1];
    const old=rec.isRecord?rec.prev:rec.best,v=rec.res,d=v!=null&&old!=null?Math.abs(st(v)-st(old)):0;
    let r='';
    if(t.rec!==false&&!rec.first&&old!=null)
      r=rec.isRecord?`<em class="up">▲ ${q(d)} in ${low?'meno':'più'}</em><span>vecchio record: ${old||'–'}</span>`
        :v==null?`<b>${old||'–'}</b><span>il tuo record</span>`
        :!d?`<em class="up">Record eguagliato</em>`
        :`<em>${low?q(d)+' di troppo':(d===1?'Ti manca ':'Ti mancano ')+q(d)}</em><span>record: ${old||'–'}</span>`;
    const A=(rec.tries||[]).slice(-20);let g='';
    if(v!=null&&A.length>=3) g=line(A,rec.best,A.length-1,t.id==='ladder'?v||'0':v,`Ultimi ${A.length} tentativi, dal più vecchio: ${A.join(', ')}. Record ${rec.best}`,low)+
      `<p class="tl"><span>ultimi ${A.length} tentativi${low?' · in alto è meglio':''}</span><span>- - record</span></p>`;
    else if(v!=null&&A.length) g='<p class="tl"><span>Dal terzo tentativo qui vedi la linea dei progressi.</span></p>';
    const lab=v==null?'non finito':t.id==='ladder'?(v?'ultima chiusura':'nessuna chiusura'):['lc','lt3','lb2'].includes(t.id)?n[v===1?0:1]+' '+t.unit:t.unit||'risultato'; // l'unità sta sotto il numero, così c'è posto per il confronto
    return `<div class="shero tr"><div class="sr"><div><b class="n">${v==null||(t.id==='ladder'&&!v)?'–':v}</b><span>${lab}${daily?' · oggi':''}</span></div>${r?`<div class="t">${r}</div>`:''}</div>${g}</div>`;
  }
  /* sconfitta: quanto mancava e che cosa ha fatto la differenza, dai dati della partita */
  function lossNote(G){
    const me=G.P.find(p=>!p.cpu&&!p.net),op=G.P.find(p=>p!==me);if(!me||!op) return '';
    const out=[],a=p=>p.st.td?p.st.pts/p.st.td*3:0,miss=p=>p.st.dAtt-p.st.dHit,who=op.name==='CPU'?'la CPU':esc(op.name),dd=n=>n+(n===1?' doppio':' doppi');
    const val=p=>G.cfg.sets>1?p.sets:p.legsTotal||0,need=G.cfg.sets>1?G.cfg.sets:G.cfg.legs;
    if(need>1&&val(me)===need-1) out.push(`Persa all'${G.cfg.sets>1?'ultimo set':'ultima leg'}`+(me.score<=170?`: ti mancavano <b>${me.score}</b> punti.`:'.'));
    else if(me.score<=170) out.push(`Ti mancavano <b>${me.score}</b> punti.`);
    if(G.cfg.dout!==false&&miss(me)>=2&&miss(me)>miss(op)) out.push(`Hai sbagliato <b>${dd(miss(me))}</b>, ${who} ${miss(op)||'nessuno'}.`);
    else if(me.st.td>=9&&a(me)>a(op)) out.push(`Hai tenuto la media più alta: <b>${a(me).toFixed(1)}</b> contro ${a(op).toFixed(1)}.`);
    else if(me.st.td>=9) out.push(`Media <b>${a(me).toFixed(1)}</b> contro ${a(op).toFixed(1)}.`);
    return out.length?`<span class="why">${out.join('<br>')}</span>`:'';
  }
  /* percentuale sui doppi, uno per uno (partite e allenamenti) */
  function dblGrid(D,ro){
    D=D||{};const L=[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'];
    const ok=L.filter(l=>(D[l]?.[0]||0)>=5),r=l=>D[l][1]/D[l][0];
    let best=null,worst=null;
    if(ok.length>=2){best=ok.reduce((a,b)=>r(b)>r(a)||(r(b)===r(a)&&D[b][0]>D[a][0])?b:a);worst=ok.reduce((a,b)=>r(b)<r(a)||(r(b)===r(a)&&D[b][0]>D[a][0])?b:a);if(r(best)===r(worst)) best=worst=null}
    const tot=L.reduce((s,l)=>s+(D[l]?.[0]||0),0);
    let h='<h3>Doppi uno per uno</h3>';
    if(!tot) return h+'<p class="note">Si riempie dalla prossima partita.</p>';
    const ln=l=>`<b>${l}</b> ${pct(D[l][1],D[l][0])} (${D[l][1]} su ${D[l][0]})`;
    h+=best?`<p class="note">Il tuo doppio migliore: ${ln(best)}. Da allenare: ${ln(worst)}.</p>`:'<p class="note">Il migliore e il peggiore compaiono dopo almeno 5 tiri su due doppi diversi.</p>';
    h+='<div class="dgrid">'+L.map(l=>{
      const [a,k]=D[l]||[0,0],c=l===best?' best':l===worst?' worst':!a?' none':'';
      return `<div class="dbc${c}" aria-label="${l}: ${a?k+' su '+a:'nessun tiro'}"><span>${l}</span><b>${a?Math.round(k/a*100)+'%':'–'}</b><small>${a?k+'/'+a:''}</small><i style="width:${a?Math.round(k/a*100):0}%"></i></div>`;
    }).join('')+'</div><p class="note">Ogni freccetta tirata a un doppio per chiudere, in partita e in allenamento.</p>'+
      (ro?'':`<button class="btn" type="button" data-wd style="width:100%">Allena i tuoi doppi deboli${best?': '+weakDoubles(D).join(', '):''}</button>`);
    return h;
  }
  /* statistiche divise in parti: nel tuo profilo ognuna ha la sua scheda, per gli amici stanno una sotto l'altra */
  function statsMain(P,pre){
    const g=P.g;
    if(!g.games) return `<div class="empty"><b>${pre==='me'?'Qui nascono le tue statistiche':'Ancora nessuna partita'}</b>${pre==='me'?'<p>Media, 180, doppi centrati, chiusura più alta: si riempie tutto dalla prima partita a 501 o 301.</p><button class="btn main" type="button" data-first>Gioca la prima partita</button>':''}</div>`;
    const all=g.darts?g.pts/g.darts*3:0,l=last5(P),dl=l.avg!=null?+(l.avg-all).toFixed(1):0;
    const cells=(a,c)=>`<div class="sk${c||''}">${a.map(([v,t,gold])=>`<div${gold?' class="gold"':''}><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
    // con un Big Fish la chiusura più alta è per forza 170, con un 9 darter la miglior leg è 9: non dicono più niente
    const co=[!g.fish&&[g.hiCo||'–','chiusura più alta'],!g.nine&&[g.bestLeg||'–','freccette, miglior leg a 501'],[g.fish||0,'Big Fish: chiusura da 170',g.fish>0],[g.nine||0,'9 darter: 501 in 9 freccette',g.nine>0]].filter(Boolean);
    const bar=(k,n,t,x)=>`<div class="smt"><i style="width:${n?Math.round(k/n*100):0}%"></i></div><p class="sq"><span>${t}</span><span><b>${pct(k,n)}</b>${x}</span></p>`;
    return `<div class="shero"><div class="sr"><div><b class="n">${g.darts?all.toFixed(1):'–'}</b><span>media di sempre</span></div>`+
        // con 5 partite o meno le ultime sono tutte: il confronto non direbbe niente
        (l.avg!=null&&l.n===5&&g.games>5?`<div class="t"><b>${l.avg.toFixed(1)}</b><span>ultime 5 partite</span><em class="${dl>0?'up':dl<0?'dn':''}">${dl>0?'▲ +':dl<0?'▼ −':'± '}${Math.abs(dl).toFixed(1)}</em></div>`:'')+`</div>${trend(P,all,pre==='me')}</div>`+
      `<h3>Punti</h3><div class="sbox">${cells([[g.t180,'180',g.t180>0],[g.t140,'140+'],[g.t100,'100+']])}</div>`+
      `<h3>Chiusure</h3><div class="sbox">${cells(co,co.length===3?'':' two')}`+
        bar(g.dHit,g.dAtt,'Doppi centrati',g.dAtt?` · ${g.dHit} su ${g.dAtt}`:'')+(l.dbl!=null&&l.n===5&&g.games>5?`<p class="sq"><span>Nelle ultime 5 partite</span><b>${l.dbl}%</b></p>`:'')+'</div>'+
      `<h3>Partite</h3><div class="sbox">${cells([[g.games,g.games===1?'giocata':'giocate'],[g.wins,g.wins===1?'vinta':'vinte'],[g.legsWon||0,g.legsWon===1?'leg vinta':'leg vinte']])}${bar(g.wins,g.games,'Vittorie','')}</div>`;
  }
  // allenamento: record, doppi uno per uno e chiusure a caso, in una sezione che si apre come gli obiettivi
  function trainHTML(P,pre){
    const tried=TRAIN.filter(t=>P.train[t.id]!=null).length;
    let h=`<details class="achd"><summary>Allenamento <em>${tried} / ${TRAIN.length} provati</em></summary>`;
    // nel proprio profilo un tocco fa partire l'esercizio; in quello di un amico si legge e basta
    const own=pre==='me',tag=own?'button type="button"':'div';
    h+=`<h3>Record</h3><div class="rl">${TRAIN.map(t=>{const v=P.train[t.id]??null;
      return `<${tag} class="rr"${own?` data-tr="${t.id}"`:''}><svg viewBox="0 0 24 24" aria-hidden="true">${TRAIN_ICO[t.id]}</svg><b>${t.n}</b>`+
        `<em${v==null?' class="no"':''}>${v==null?(own?'da provare':'–'):t.id==='ladder'?(v?'<small>chiuso</small> '+v:'<small>nessuna</small>'):v+' <small>'+t.unit+'</small>'}</em>${own?'<u aria-hidden="true">›</u>':''}</${own?'button':'div'}>`}).join('')}</div>`;
    h+=dblGrid(P.dbl,pre==='fr');
    if(P.co) h+=`<h3>Chiusure a caso per fascia</h3><div class="figs b3">${CO_BANDS.map(b=>{const [a,k]=P.co[b.id];return fig(pct(k,a),b.n+'<br><small>'+k+' su '+a+'</small>')}).join('')}</div>`;
    return h+'</details>';
  }
  /* elenco delle partite, divise per giorno: avversario, risultato, media; una coppa per quelle di torneo */
  function histHTML(P,n,pre,H=P.hist){
    if(!H.length) return '<p class="note">Ancora nessuna partita a 501 o 301.</p>';
    const day=d=>new Date(d).toDateString(),today=day(Date.now()),y=new Date();y.setDate(y.getDate()-1);
    const name=k=>k===today?'Oggi':k===y.toDateString()?'Ieri':new Date(k).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',...(new Date(k).getFullYear()!==y.getFullYear()?{year:'numeric'}:{})}).replace(/^./,m=>m.toUpperCase());
    const L=H.slice(-n).reverse(),G=[];for(const r of L){const k=day(r.d);G.at(-1)?.k===k?G.at(-1).l.push(r):G.push({k,l:[r]})}
    // i dettagli di una partita: le cifre dei due se ci sono (dalla v133), altrimenti quello che si era salvato
    const more=(r,vs)=>{
      const at=new Date(r.d).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
      if(Array.isArray(r.v)) return versus([Prof.histP(r.v[0],P.name),Prof.histP(r.v[1],vs)],true)+`<p class="note">Finita alle ${at}.</p>`;
      return `<div class="figs">${fig((+r.avg).toFixed(1),'media')+(r.dh!=null?fig(pct(r.dh,r.da),`doppi (${r.dh}/${r.da})`):'')+fig(r.darts||'–','freccette tirate')}</div><p class="note">Finita alle ${at}. ${pre==='fr'?'':'Per le partite più vecchie ci sono solo questi dati.'}</p>`;
    };
    const row=r=>{
      const m=/^(.*) \((torneo|online)\)$/.exec(r.vs||''),tour=!!r.tl||m?.[2]==='torneo',s=r.s||r.l;
      const lv=r.tl?Tour.LEVELS.find(l=>l.id===r.tl)?.n:tour?'Torneo':m?'Online':'';
      return `<details class="hmx"><summary class="hm ${r.w?'w':'l'}">${tour?`<i class="cup ${r.tl||'old'}" aria-hidden="true">${Tour.CUP}</i>`:''}<span class="gr"><b>${esc(m?m[1]:r.vs||'—')}</b><small>${[lv&&esc(lv+(r.tr?', '+r.tr:'')),r.m!=='501'?esc(r.m):'','media '+(+r.avg).toFixed(1)].filter(Boolean).join(' · ')}</small></span>`+
        `<em class="${r.w?'win':'loss'}"${s?` aria-label="${r.w?'Vinta':'Persa'} ${s[0]} a ${s[1]}"`:''}>${s?s[0]+'–'+s[1]:r.w?'Vinta':'Persa'}</em></summary><div class="hmd">${more(r,m?m[1]:r.vs||'Avversario')}</div></details>`;
    };
    return G.map(g=>{const w=g.l.filter(r=>r.w).length;return `<div class="hd"><span>${name(g.k)}</span><small>${g.l.length>1?w+' su '+g.l.length+' vinte':''}</small></div><div class="hl">${g.l.map(row).join('')}</div>`}).join('');
  }
  /* le tue partite: filtro per tipo (solo quelli che hai giocato) e 30 alla volta */
  const HK={quick:'Veloci',tour:'Tornei',online:'Online'},hKind=r=>r.tl||/\(torneo\)$/.test(r.vs||'')?'tour':r.ou||/\(online\)$/.test(r.vs||'')?'online':'quick';
  let hF='all',hN=30;
  function histPane(P){
    const has=Object.keys(HK).filter(k=>P.hist.some(r=>hKind(r)===k));if(has.length<2||!has.includes(hF)) hF='all';
    const L=hF==='all'?P.hist:P.hist.filter(r=>hKind(r)===hF),n=Math.min(hN,L.length);
    return `<h3>${n<2?'Le tue partite':n<L.length?'Ultime '+n+' partite':n+' partite'}</h3>`+
      (has.length>1?`<div class="trs hks" role="group" aria-label="Quali partite">${['all',...has].map(k=>`<button type="button" data-hk="${k}" aria-pressed="${k===hF}">${HK[k]||'Tutte'}</button>`).join('')}</div>`:'')+
      histHTML(P,hN,'',L)+(L.length>n?`<button class="btn wide" type="button" data-hmore>Mostra altre ${Math.min(30,L.length-n)}</button>`:'');
  }
  /* bilancio contro ogni avversario: livelli della CPU in ordine di forza, poi i personaggi dei tornei dai più incontrati. Gli amici hanno il testa a testa */
  let balAll=false;
  function balHTML(P){
    const B=Prof.cpuBook(P),C=LVL_ORD.filter(i=>B[i]).map(i=>({...B[i],n:LVL[i].n})),T=Tour.balance(P).sort((a,b)=>b.w+b.l-a.w-a.l||b.w-a.w||a.n.localeCompare(b.n,'it'));
    if(!C.length&&!T.length) return '';
    const row=x=>{const n=x.w+x.l;return `<div class="hm ${x.w>x.l?'w':x.w<x.l?'l':'e'}"><span class="gr"><b>${x.fl?flagHTML(x.fl):''}${esc(x.n)}</b><small>${n===1?'una partita':n+' partite'}${x.d?' · tua media '+(x.p/x.d*3).toFixed(1):''}</small></span><em class="${x.w>x.l?'win':x.w<x.l?'loss':''}" aria-label="${x.w} vinte, ${x.l} perse">${x.w}–${x.l}</em></div>`};
    const TL=balAll?T:T.slice(0,10);
    return (C.length?`<h3>CPU</h3><div class="hl">${C.map(row).join('')}</div>`:'')+
      (T.length?`<h3>Tornei</h3><div class="hl">${TL.map(row).join('')}</div>`+(T.length>TL.length?`<button class="btn wide" type="button" data-ball>Mostra tutti e ${T.length}</button>`:''):'');
  }
  const meHist=P=>{const b=balHTML(P);return (b?`<details class="achd" id="balD"><summary>Contro ogni avversario</summary><div id="balB">${b}</div></details>`:'')+`<div id="hPane">${histPane(P)}</div>`};
  function statsHTML(P,pre){
    return statsMain(P,pre)+Ach.html(P,pre==='fr')+trainHTML(P,pre)+(P.hist.length?'<h3>Ultime partite</h3>'+histHTML(P,10,pre):'');
  }
  $('meStats').addEventListener('click',e=>{
    const rg=e.target.closest('[data-rg]');if(rg){const P=me();SET.trn=rg.dataset.rg;saveSet();rg.closest('.trd').outerHTML=trend(P,P.g.darts?P.g.pts/P.g.darts*3:0,true);$('meStats').querySelector('[data-rg][aria-pressed=true]')?.focus({preventScroll:true});return}
    if(e.target.closest('[data-first]')){close('me');return setup()}const r=e.target.closest('[data-tr]')?.dataset.tr||(e.target.closest('[data-wd]')?'wd':'');if(r){close('me');startTraining(r,{kind:'train'})}});
  /* ---------- il tuo profilo ---------- */
  let meTab='st';
  function showTab(t){
    meTab=t;
    $('meTabs').querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
    $('me').querySelectorAll('.tabp').forEach(p=>p.hidden=p.dataset.p!==t);
  }
  /* un tocco su un obiettivo raggiunto rifà vedere la sua festa */
  $('meAch').addEventListener('click',e=>{const b=e.target.closest('[data-again]'),a=b&&Ach.LIST.find(x=>x.id===b.dataset.again);if(a) Ach.again(a,me())});
  // quando le schede restano agganciate in alto fanno posto alla ×
  $('me').querySelector('.sheet').addEventListener('scroll',e=>{const s=e.currentTarget;$('me').classList.toggle('stk',$('meTabs').getBoundingClientRect().top-s.getBoundingClientRect().top<4)},{passive:true});
  // la partita aperta in fondo all'elenco si porta in vista (toggle non risale: si ascolta in cattura)
  $('meHist').addEventListener('toggle',e=>{if(e.target.open&&e.target.matches('.hmx')) e.target.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'})},true);
  $('meHist').addEventListener('click',e=>{
    const k=e.target.closest('[data-hk]');
    if(k){hF=k.dataset.hk;hN=30;$('hPane').innerHTML=histPane(me());$('hPane').querySelector('[data-hk][aria-pressed=true]')?.focus({preventScroll:true})}
    else if(e.target.closest('[data-hmore]')){hN+=30;$('hPane').innerHTML=histPane(me())}
    else if(e.target.closest('[data-ball]')){balAll=true;$('balB').innerHTML=balHTML(me())}
  });
  $('meTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){showTab(b.dataset.tab);$('me').querySelector('.sheet').scrollTop=0}});
  function myProfile(tab){
    const P=me(),D=dById(myDart())||DARTS[0];
    $('meAv').textContent=(P.name[0]||'?').toUpperCase();$('meAv').style.background=D.fl[0];$('meAv').style.color=D.id==='dolomiti'?'#24170f':'#fff';
    $('meTitle').textContent=P.name;
    $('meSince').textContent='Giochi dal '+new Date(P.created).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
    $('meName').value=P.name;$('meFlag').value=myFlag();$('meMsg').textContent='';
    $('meDartL').textContent=`Le tue freccette · ${DARTS.filter(d=>Prof.isUnlocked(d.id)).length} di ${DARTS.length} sbloccate`;
    $('meDart').innerHTML=`<span style="width:150px;flex:none">${dartSVG(D)}</span><span><b style="font:400 18px var(--slab);color:var(--cream)">${D.n}</b><br><span class="note" style="margin:0">${D.g} g · ${esc(D.d)}</span></span>`;
    $('meStats').innerHTML=statsMain(P,'me')+trainHTML(P,'me');
    $('meAch').innerHTML=Ach.html(P);$('meAch').querySelector('details')?.setAttribute('open','');
    const wasOpen=$('me').classList.contains('open');if(!wasOpen){hF='all';hN=30;balAll=false}
    $('meHist').innerHTML=meHist(P);
    showTab(tab||(wasOpen?meTab:'st'));
    if(!wasOpen) open('me');
  }
  /* cambia il nome; se non si può, restituisce il perché */
  function setName(v){
    const old=SET.me;
    if(!v) return 'Scrivi un nome.';
    if(v===old) return 'È già il tuo nome.';
    if(/^cpu$/i.test(v)) return 'Questo nome è riservato agli avversari CPU.';
    if(Prof.rename(old,v)==='exists') return 'C\'è già un profilo che si chiama '+v+': scegli un altro nome.';
    SET.me=v;saveSet();
    if(S){S.P.forEach(p=>{if(!p.cpu&&p.name===old)p.name=v});if(S.cfg.names)S.cfg.names=S.cfg.names.map(n=>n===old?v:n);render();save()}
    Cloud.touch();return '';
  }
  function rename(){
    const v=$('meName').value.trim(),err=setName(v);
    if(err){$('meMsg').textContent=err;return}
    myProfile('pr');toast('Ora ti chiami '+v);
  }
  $('sumBody').addEventListener('submit',e=>{
    if(e.target.id!=='nmF') return;
    e.preventDefault();
    const v=$('nmI').value.trim(),old=SET.me,err=setName(v);
    if(err){$('nmM').textContent=err;return}
    $('nmI').blur();
    const w=document.createTreeWalker($('sum'),4);let n;while(n=w.nextNode()) if(n.textContent.trim()===old) n.textContent=v; // anche nel riepilogo aperto
    e.target.innerHTML='<p>Piacere, <b>'+esc(v)+'</b>.</p>';
  });
  $('meFlag').innerHTML=FLAGS.map(flagOpt).join('');
  $('meFlag').addEventListener('change',e=>{
    SET.fl=okFlag(e.target.value)||'🇮🇹';saveSet();
    if(S){S.P.forEach(p=>{if(!p.cpu&&!p.net&&p.name===SET.me)p.flag=SET.fl});render();save()}
    toast('Nazionalità: '+FLAGS.find(x=>x[0]===SET.fl)[1]);Cloud.touch();
  });
  $('meSave').addEventListener('click',rename);
  $('meName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rename()}});
  $('meDartBtn').addEventListener('click',()=>pick(myDart(),SET.me,id=>{
    me().dart=id;Prof.save();
    if(S&&!S.done){const i=S.P.findIndex(p=>!p.cpu&&p.name===SET.me);if(i>=0){S.P[i].dart=id;render();save()}}
    myProfile('pr');
  }));

  /* ---------- allenamento ---------- */
  function train(){
    const P=me();
    $('trainSub').textContent='Si gioca da soli'+(isTu(SET.me)?'':', con il profilo di '+SET.me)+'. I record restano nelle statistiche.';
    $('trainList').innerHTML=TRAIN.map(t=>`<button type="button" class="li" data-t="${t.id}"><i class="ti" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28">${TRAIN_ICO[t.id]}</svg></i><span class="gr"><b>${t.n}</b><span>${t.d}</span>${P.train[t.id]!=null?`<em>Record: ${fmtScore(t,P.train[t.id])}</em>`:''}</span></button>`).join('');
    open('train');
  }
  $('trainList').addEventListener('click',e=>{const b=e.target.closest('.li');if(b) startTraining(b.dataset.t,{kind:'train'})});
  /* un'icona per esercizio: spicchio con il triplo, anello dei doppi, scala, Bull, dado, manubrio, cronometro */
  const ln='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"',TRAIN_ICO={
    t20:`<path d="M12 21.5L6.6 4.4a18 18 0 0 1 10.8 0z" ${ln}/><path d="M8.3 9.9a12.5 12.5 0 0 1 7.4 0l-1 3.2a9.2 9.2 0 0 0-5.4 0z" fill="var(--ico)"/>`,
    dbl:`<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="4.4 1" /><path d="M12 3.4a8.6 8.6 0 0 1 4.6 1.3" fill="none" stroke="var(--ico)" stroke-width="3.6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>`,
    ladder:`<path d="M7.5 21.5v-19M16.5 21.5v-19M7.5 18h9M7.5 13.2h9M7.5 8.4h9" ${ln}/><path d="M7.5 3.8h9" fill="none" stroke="var(--ico)" stroke-width="2.6"/>`,
    bull:`<circle cx="12" cy="12" r="6.6" ${ln}/><circle cx="12" cy="12" r="2.9" fill="var(--ico)"/><path d="M12 1.8v3.4M12 18.8v3.4M1.8 12h3.4M18.8 12h3.4" ${ln}/>`,
    rc:`<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4" ${ln}/><g fill="currentColor"><circle cx="8" cy="8" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="8" cy="16" r="1.7"/><circle cx="16" cy="16" r="1.7"/></g><circle cx="12" cy="12" r="1.9" fill="var(--ico)"/>`,
    wd:`<path d="M8 12h8" stroke="var(--ico)" stroke-width="2.6"/><path d="M6.6 6.5v11M17.4 6.5v11M3 9v6M21 9v6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>`,
    sprint:`<circle cx="12" cy="13.6" r="7.8" ${ln}/><path d="M9.6 2.4h4.8M12 2.4v3.2M18.6 6l1.4 1.4" ${ln}/><path d="M12 13.6l3.2-3.6" fill="none" stroke="var(--ico)" stroke-width="2.4" stroke-linecap="round"/>`
  };
  function startTraining(sub,extra){newGame(Object.assign({mode:'train',sub,names:[SET.me],darts:[myDart()],diff:SET.diff??1},extra))}

  /* ---------- impostazioni ---------- */
  function settings(){
    $('env'+SET.env).checked=true;
    $('oSnd').checked=SET.snd;$('oVib').checked=SET.vib;$('oWake').checked=SET.wake;$('oFast').checked=!!SET.fast;
    $('appVer').textContent='Versione '+APP_VER;
    $('newsBtn').onclick=()=>{close('settings');News.latest()};
    $('insBtn').hidden=!App.canInstall();
    Backup.open();
    open('settings');
  }
  $('settings').addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='env'){SET.env=t.value;document.body.dataset.env=t.value}
    if(t.id==='oSnd')SET.snd=t.checked;if(t.id==='oVib')SET.vib=t.checked;if(t.id==='oFast')SET.fast=t.checked;
    if(t.id==='oWake'){SET.wake=t.checked;App.wake()}
    saveSet();Sound.init();
  });
  $('tutBtn').addEventListener('click',()=>{close('settings');Tutorial.start()});
  $('wcBtn').addEventListener('click',()=>Tour.custom());
  $('insBtn').addEventListener('click',()=>{close('settings');App.install()});

  function closeAll(){Ach.stop();document.querySelectorAll('.modal.open').forEach(m=>m.classList.remove('open'))}
  return {playTiles,quick,tourRecap,open,close,closeAll,playMenu,myProfile,setup,summary,pick,train,TRAIN_ICO,startTraining,settings,myDart,statsHTML};
})();
const closeAll=()=>Screens.closeAll();
