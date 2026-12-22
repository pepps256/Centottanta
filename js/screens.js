/* Durante la partita i tasti in alto spariscono e il bersaglio cresce: si riaprono dal tasto menu in basso.
   Con la partita preparata dall'app restano finché non hai tirato il primo turno */
const Nav=(()=>{
  let full=false,armed=false; // full: a tutto schermo
  const nav=$('nav'),btn=$('navBtn'),quit=$('quitBtn');
  function show(v){nav.classList.toggle('open',v);btn.setAttribute('aria-expanded',v)}
  function focus(v){
    full=v;armed=false;show(false);document.body.classList.toggle('playing',v);
    btn.hidden=!v;v?nav.append(quit):$('hintrow').append(quit);store.set('full',v);
  }
  /* riaprendo l'app a partita in corso si ritrova lo schermo com'era: a tutto schermo, se lo era */
  function restore(){focus(!S.done&&S.cfg.kind!=='tutorial'&&store.get('full',!S.cfg.ready||S.log.length>0))}
  /* chiamata a ogni disegno: finito il tuo primo turno si passa a tutto schermo */
  function sync(){if(armed&&!full&&!S.turn.length&&!S.done) focus(true)}
  btn.addEventListener('click',()=>show(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{const b=e.target.closest('.btn');if(b&&b!==quit) show(false)});
  document.addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!e.target.closest('#nav,#navBtn')) show(false)},true); // un tocco altrove lo chiude
  on('newgame',G=>focus(!G.cfg.ready&&G.cfg.kind!=='tutorial'));
  on('land',({d})=>{const p=S.P[d.c];if(p&&!p.cpu&&!p.net&&S.cfg.kind!=='tutorial') armed=true});
  return {focus,sync,restore};
})();
/* Finestre: menu, partita veloce, freccette, riepilogo, statistiche, allenamento, carriera, impostazioni */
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
    career:'<path d="M4 20h4v-5h4v-5h4V5h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>',
    train:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    amici:'<circle cx="9" cy="8" r="3.4" fill="currentColor"/><path d="M2.5 20c0-3.8 2.9-6.4 6.5-6.4s6.5 2.6 6.5 6.4z" fill="currentColor"/><circle cx="17" cy="9" r="2.7" fill="currentColor" opacity=".7"/><path d="M16.5 13.8c3 .2 5 2.5 5 5.6h-4.6" fill="currentColor" opacity=".7"/>'
  };
  const tileHTML=ts=>ts.map(t=>`<button type="button" class="tile t-${t.id}${t.hot?' hot':''}" data-t="${t.id}"><i class="ti" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22">${ICO[t.id]}</svg></i><b>${t.b}</b><span>${t.s}</span>${t.bar!=null?`<i class="tbar" aria-hidden="true"><i style="width:${Math.round(t.bar*100)}%"></i></i>`:''}${t.hot?'<em class="tdot" aria-label="novità"></em>':''}</button>`).join('');
  function playMenu(){
    const c=me().career||0,next=OPP[c],tried=TRAIN.filter(t=>me().train[t.id]!=null).length,ns=Net.status();
    $('playTiles').innerHTML=tileHTML([
      {id:'quick',b:'Partita veloce',s:'501 o 301 contro la CPU, subito'},
      {id:'career',b:'Carriera',s:next?`${c} di ${OPP.length} battuti · prossimo: <b>${esc(next.n)}</b>`:`Tutti gli ${OPP.length} avversari battuti`,bar:c/OPP.length},
      {id:'train',b:'Allenamento',s:`${TRAIN.length} esercizi · ${tried?tried+' provati':'tripli, doppi, chiusure'}`},
      {id:'amici',b:'Amici e online',s:esc(/^In /.test(ns)?ns:Cloud.status()),hot:Cloud.pending()>0||/^In /.test(ns)}
    ]);
    open('gioca');
  }
  $('menuBtn').addEventListener('click',()=>{Sound.init();closeAll();settings()});
  $('playBtn').addEventListener('click',()=>{Sound.init();closeAll();playMenu()});
  $('meBtn').addEventListener('click',()=>{Sound.init();closeAll();myProfile()});
  $('dailyBtn').addEventListener('click',()=>{Sound.init();closeAll();Social.openDaily()});
  $('tourBtn').addEventListener('click',()=>{Sound.init();closeAll();Tour.open()});
  const onTile=e=>{
    const t=e.target.closest('.tile')?.dataset.t;if(!t) return;
    close('gioca');
    ({quick:setup,career,train,amici:()=>Cloud.open()})[t]();
  };
  $('playTiles').addEventListener('click',onTile);

  /* ---------- partita veloce ---------- */
  $('lvlSeg').innerHTML=LVL_ORD.map(i=>`<label><input type="radio" name="lvl" id="l${i}" value="${i}"${i===1?' checked':''}><span>${LVL[i].n}<small>media circa ${LVL[i].avg}</small></span></label>`).join('');
  function sync(){
    $('diffNote').hidden=!$('d0').checked;
    const lg=+document.querySelector('input[name=legs]:checked').value,st=+document.querySelector('input[name=sets]:checked').value;
    $('fmtNote').textContent=st>1?`Ogni set va a chi vince prima ${lg} leg; la partita a chi vince prima ${st} set.`:lg>1?`Vince chi arriva prima a ${lg} leg (al meglio di ${2*lg-1}).`:'Una sola leg: chi chiude per primo vince.';
  }
  function setup(){
    const c=S&&S.cfg.kind==='quick'?S.cfg:{mode:'501',names:[SET.me,'CPU'],dout:true,diff:1,lvl:1,legs:1,sets:1};
    $(c.mode==='301'?'m301':'m501').checked=true;
    $('dout').checked=c.dout!==false;$('d'+(c.diff??1)).checked=true;$('l'+(c.lvl??1)).checked=true;
    $('lg'+(c.legs||1)).checked=true;$('st'+(c.sets||1)).checked=true;
    sync();
    open('setup');
  }
  $('sf').addEventListener('change',sync);
  $('sf').addEventListener('submit',e=>{
    e.preventDefault();
    // partita veloce: sempre tu contro la CPU (le sue freccette le sceglie newGame a caso)
    const names=[SET.me,'CPU'],cpu=[false,true],darts=[myDart(),null];
    const val=n=>+document.querySelector(`input[name=${n}]:checked`).value,lvl=val('lvl');
    newGame({mode:document.querySelector('input[name=mode]:checked').value,kind:'quick',names,cpu,darts,ai:cpu.map(c=>c?LVL[lvl]:null),lvl,
      legs:val('legs'),sets:val('sets'),dout:$('dout').checked,diff:val('diff')});
  });

  /* ---------- scelta freccette ---------- */
  let pickCb=null;
  function pick(cur,who,cb){
    pickCb=cb;$('pickFor').textContent='Per '+who+'.';
    const bar=(l,v)=>`<span>${l}</span><i><b style="width:${Math.round(v)}%"></b></i>`;
    $('plist').innerHTML=DARTS.map(D=>{
      const lock=!Prof.isUnlocked(D.id);
      return `<button type="button" class="dc${D.id===cur?' sel':''}${lock?' lock':''}" data-id="${D.id}"${lock?' aria-disabled="true"':''}><h3>${D.n}<span>${lock?'bloccate':D.g+' g'}</span></h3>${dartSVG(D)}<div class="st">${bar('Stabilità',30+(D.g-18)/8*70)}${bar('Presa',D.grip*100)}</div><p>${lock?'<span class="req">Per sbloccarle: '+esc(D.req)+'.</span>':D.d}</p></button>`;
    }).join('');
    open('pick');
  }
  $('plist').addEventListener('click',e=>{
    const b=e.target.closest('.dc');if(!b) return;
    if(b.classList.contains('lock')){toast('Ancora bloccate');return}
    const f=pickCb;close('pick');pickCb=null;f&&f(b.dataset.id);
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
      title=tName(t.id,c.par);sub=rec.isRecord?'Nuovo record personale!':rec.first?'Primo tentativo: ora hai un record da battere':rec.best!=null?'Il tuo record: '+fmtScore(t,rec.best):'';
      body+=`<div class="figs">${fig(fmtScore(t,rec.res),c.kind==='daily'?'risultato di oggi':'risultato',true)}${fig(p.st.darts,'freccette')}${t.rec===false?'':fig(fmtScore(t,rec.best),'record')}</div>`;
      if(c.sub==='rc'&&p.res) body+=rcTable(p.res);
      if(c.sub==='wd'&&c.par?.t) body+=wdTable(c.par,p.st.dbl||{});
      if(c.kind==='challenge'&&c.chal) body+=Social.compare(t,rec.res,c.chal);
      if(c.cloud) body+=Cloud.onResult(c,rec.res);
      if(c.kind==='daily'){body+=Social.dailyNote(rec);Social.dot()}
    }else{
      const w=G.P[G.winner];
      const mine=!w.cpu&&!w.net;mood=mine?'won':'lost';
      title=G.P.length<2?w.name+' ha chiuso!':mine?'Hai vinto!':w.name+' vince!';
      if(c.kind==='career'){const o=OPP[c.opp];sub=w.cpu?'«'+o.win+'»':'«'+o.lose+'»'}
      else if(c.kind==='tour'&&rec.tour) sub='<b>'+esc(rec.tour.text)+'</b>';
      sub+=closing(G); // come si è chiusa: sempre l'ultima riga
      const two=G.P.length>1,ord=G.P.slice().sort((a,b)=>(a.cpu||a.net?1:0)-(b.cpu||b.net?1:0)); // tu sempre a sinistra, anche online
      if(two){ // il risultato in leg o set, e i 180 solo se qualcuno ne ha fatti
        const sets=c.sets>1,val=p=>sets?p.sets:(p.legsTotal||0),t180=G.P.some(p=>p.st.t180);
        res=`<div class="v180 res">${ord.map((p,i)=>`${i?`<em>${sets?'set':'leg'}</em>`:''}<div class="${p===w?'top':''}"><b>${val(p)}</b><span>${esc(p.name)}</span></div>`).join('')}`+
          (t180?`<p class="v180n">180: ${ord.map(p=>esc(p.name)+' '+p.st.t180).join(' · ')}</p>`:'')+'</div>';
      }
      if(rec.tour?.recap) body+='<h3>Il tuo torneo</h3>'+tourRecap(rec.tour.recap);
      if(two) body+=versus(ord)+legTable(G,ord);
      else for(const p of G.P){
        const st=p.st,D=dById(p.dart);
        body+=`<div class="pblock"><h3><i style="background:${swatch(D)}"></i>${esc(p.name)}</h3><div class="figs">`;
        body+=fig(avg(p),'media 3 freccette')+fig(st.best,'miglior turno')+fig(st.t180,'180')+fig(st.t140+st.t180,'140+')+fig(pct(st.dHit,st.dAtt),'doppi ('+st.dHit+'/'+st.dAtt+')')+fig(st.hiCo||'–','chiusura max')+fig(st.bestLeg||'–','freccette nella leg più corta')+fig(st.td,'freccette tirate');
        body+='</div></div>';
      }
      if(rec.careerUp&&c.opp+1<OPP.length) body+=`<p class="note">Hai battuto ${esc(OPP[c.opp].n)}. Prossimo avversario: <b>${esc(OPP[c.opp+1].n)}</b>.</p>`;
      if(rec.careerUp&&c.opp+1===OPP.length) body+='<p class="note"><b>Hai battuto la Leggenda: la carriera è tua!</b></p>';
    }
    if(rec.ach?.length) body+=`<p class="note">${rec.ach.length===1?'Obiettivo raggiunto':'Obiettivi raggiunti'}: <b>${rec.ach.map(a=>a.n).join(', ')}</b>.</p>`;
    if(rec.unlocked?.length) body+=`<p class="note">Freccette sbloccate: <b>${rec.unlocked.map(id=>dById(id).n).join(', ')}</b>.</p>`;
    if(rec.easy) body='<p class="note">Partita con la <b>mano ferma</b>: non conta nelle statistiche e non sblocca freccette.</p>'+body;
    $('sumT').textContent=title;$('sumSub').innerHTML=sub;$('sumRes').innerHTML=res;$('sumBody').innerHTML=body;
    $('sum').querySelector('.sheet').className='sheet wide '+mood;
    $('sumHead').querySelector('.fx').innerHTML=mood==='won'?confetti():'';
    Nav.focus(false);
    $('sumAgain').style.display=c.kind==='daily'||c.cloud?.id?'none':''; // le sfide ricevute dagli amici si giocano una volta
    Cloud.touch();
    $('sumAgain').textContent=c.kind==='tour'?(rec.tour?.next?'Prossima partita':'Tabellone'):c.mode==='train'?'Riprova':c.kind==='career'&&rec.careerUp&&c.opp+1<OPP.length?'Prossimo avversario':'Rivincita';
    open('sum');
  }
  const confetti=()=>Array.from({length:22},(_,i)=>`<i style="left:${Math.round(i*4.6+Math.random()*4)}%;background:${['#efe0bb','#e2332f','#1f9e55','#ffd27a'][i%4]};animation-delay:${(Math.random()*.7).toFixed(2)}s;animation-duration:${(1.9+Math.random()*1.2).toFixed(2)}s"></i>`).join('');
  /* la chiusura della partita: con quanto, con quali freccette e in quante freccette nella leg */
  function closing(G){
    const L=G.log.at(-1);if(!L||L.bust||!modeOf(G).x01) return '';
    const ds=L.ds.filter(l=>l!=='Fuori'),n=G.log.filter(l=>l.p===L.p&&l.leg===L.leg).reduce((a,l)=>a+l.ds.length,0);
    return `<span class="cl">${G.leg>1?'Ultima leg chiusa':'Chiusa'} con <b>${L.tot}</b> in ${n} freccett${n===1?'a':'e'}<span class="chips">${ds.map(l=>`<i>${l}</i>`).join(' ')}</span></span>`;
  }
  /* le statistiche dei due giocatori una accanto all'altra: il valore migliore è in evidenza (a parità nessuno) */
  function versus(P){
    const [a,b]=P.map(p=>p.st),row=(l,va,vb,na,nb)=>`<tr><td class="${na>nb?'top':''}">${va}</td><th scope="row">${l}</th><td class="${nb>na?'top':''}">${vb}</td></tr>`;
    const same=(l,f)=>row(l,f(a)||0,f(b)||0,f(a)||0,f(b)||0),dp=s=>s.dAtt?s.dHit/s.dAtt:-1,dv=s=>pct(s.dHit,s.dAtt)+`<small>${s.dHit}/${s.dAtt}</small>`;
    const lv=s=>s.bestLeg?s.bestLeg+'<small>freccette</small>':'–'; // la leg chiusa con meno freccette: qui vince il numero più basso
    const hd=p=>`<th scope="col"><i style="background:${swatch(dById(p.dart))}"></i>${esc(p.name)}</th>`;
    return `<h3>Statistiche</h3><table class="vs2"><thead><tr>${hd(P[0])}<td></td>${hd(P[1])}</tr></thead><tbody>`+
      row('media',avg(P[0]),avg(P[1]),parseFloat(avg(P[0]))||0,parseFloat(avg(P[1]))||0)+same('miglior turno',s=>s.best)+same('180',s=>s.t180)+same('140+',s=>s.t140+s.t180)+
      row('doppi',dv(a),dv(b),dp(a),dp(b))+row('chiusura max',a.hiCo||'–',b.hiCo||'–',a.hiCo||0,b.hiCo||0)+row('leg più corta',lv(a),lv(b),-(a.bestLeg||1e9),-(b.bestLeg||1e9))+row('freccette tirate',a.td,b.td,0,0)+'</tbody></table>';
  }
  /* la media di ogni leg, o di ogni set nelle partite a set. Con una leg sola è già la media della partita */
  function legTable(G,P){
    const c=G.cfg,sets=c.sets>1;if(!modeOf(G).x01||G.leg<2) return '';
    const L=[]; // leg per leg: punti e freccette di ognuno e chi l'ha chiusa
    for(const l of G.log){const x=L[l.leg-1]=L[l.leg-1]||{s:G.P.map(()=>[0,0]),w:-1};x.s[l.p][0]+=l.tot;x.s[l.p][1]+=l.ds.length;if(l.rem===0&&!l.bust) x.w=l.p}
    let R=L.filter(Boolean).map(x=>({s:x.s,w:x.w,t:x.w<0?'':'vinta in '+x.s[x.w][1]}));
    if(sets){ // le leg si sommano finché uno arriva a quelle che servono per il set
      const out=[];let cur=null;
      for(const x of R){
        cur=cur||{s:G.P.map(()=>[0,0]),g:G.P.map(()=>0),w:-1,t:''};
        x.s.forEach((v,i)=>{cur.s[i][0]+=v[0];cur.s[i][1]+=v[1]});
        if(x.w>=0&&++cur.g[x.w]>=c.legs){cur.w=x.w;cur.t='vinto '+cur.g[x.w]+'–'+cur.g[1-x.w];out.push(cur);cur=null}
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
    if(c.kind==='tour'){close('sum');return lastRec?.tour?.next?Tour.play():Tour.open()}
    if(c.kind==='online') return Net.rematch();
    if(c.kind==='career'&&lastRec?.careerUp&&c.opp+1<OPP.length) return startCareer(c.opp+1);
    const n=JSON.parse(JSON.stringify(c));delete n.cloud;if(['rc','wd'].includes(n.sub)) delete n.par; // numeri e doppi nuovi a ogni prova
    delete n.ready;if(n.kind==='quick') n.first=1-(S.first||0);
    newGame(n);
  });
  /* esci: chiude il riepilogo e torna al bersaglio con una partita pronta, come all'apertura dell'app */
  $('sumMenu').addEventListener('click',()=>{close('sum');if(S?.cfg.kind==='online') Net.leave();render()}); // si resta sul bersaglio della partita finita
  $('sumX').addEventListener('click',()=>$('sumMenu').click());
  $('sumShare').addEventListener('click',()=>Social.shareResult(S,lastRec));

  /* ---------- statistiche ---------- */
  /* forma recente: media e doppi delle ultime 5 partite a 501/301, confrontati con la carriera */
  function last5(P,g){
    const L=P.hist.slice(-5);if(!L.length) return '';
    const d=L.reduce((s,r)=>s+(r.darts||0),0),p=L.reduce((s,r)=>s+(r.pts??r.avg*(r.darts||0)/3),0);
    const avg=d?p/d*3:0,ca=g.darts?g.pts/g.darts*3:0;
    const D=L.filter(r=>r.da!=null),da=D.reduce((s,r)=>s+r.da,0),dh=D.reduce((s,r)=>s+r.dh,0);
    const cmp=(v,c,u)=>{const x=+(v-c).toFixed(1);return '<small>'+(x>0?'+':x<0?'−':'±')+Math.abs(x)+u+' rispetto alla carriera</small>'};
    const n=L.length<5?` (${L.length===1?'1 partita':L.length+' partite'})`:'';
    const dl=!D.length?'doppi centrati<small>si conta dalla prossima partita</small>'
      :'doppi centrati'+(da&&g.dAtt?cmp(Math.round(dh/da*100),Math.round(g.dHit/g.dAtt*100),' punti'):'')+(D.length<L.length?`<small>su ${D.length===1?'1 partita':D.length+' partite'}</small>`:'');
    return `<h3>Ultime 5 partite${n}</h3><div class="figs last5">${fig(d?avg.toFixed(1):'–','media 3 freccette'+(d?cmp(avg,ca,''):''))}${fig(D.length?pct(dh,da):'–',dl)}</div>`;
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
    const a=g.darts?(g.pts/g.darts*3).toFixed(1):'–';
    let h=`<div class="figs">${fig(a,'media 3 freccette in carriera',true)}${fig(g.games+' / '+g.wins,'partite / vinte')}${fig(g.t180,'180')}${fig(g.t140,'140+')}${fig(g.t100,'100+')}${fig(pct(g.dHit,g.dAtt),'doppi centrati')}${fig(g.hiCo||'–','chiusura max')}<div class="fig wide"><b>${g.bestLeg||'–'}</b><span>miglior leg a 501 (freccette)</span></div></div>`;
    h+=`<h3>Colpi da leggenda</h3><div class="figs legend">${fig(g.fish||0,'Big Fish<br><small>chiusura da 170: T20 · T20 · Bull</small>')}${fig(g.nine||0,'9 darter<br><small>leg da 501 in 9 freccette</small>')}</div>`;
    h+=last5(P,g);
    return h;
  }
  // allenamento: record, doppi uno per uno e chiusure a caso, in una sezione che si apre come gli obiettivi
  function trainHTML(P,pre){
    const tried=TRAIN.filter(t=>P.train[t.id]!=null).length;
    let h=`<details class="achd"><summary>Allenamento <em>${tried} / ${TRAIN.length} provati</em></summary>`;
    h+=`<h3>Record</h3><div class="lst">${TRAIN.map(t=>`<div class="li"><span class="gr"><b>${t.n}</b></span><em>${fmtScore(t,P.train[t.id]??null)}</em></div>`).join('')}</div>`;
    h+=dblGrid(P.dbl,pre==='fr');
    if(P.co) h+=`<h3>Chiusure a caso per fascia</h3><div class="figs b3">${CO_BANDS.map(b=>{const [a,k]=P.co[b.id];return fig(pct(k,a),b.n+'<br><small>'+k+' su '+a+'</small>')}).join('')}</div>`;
    return h+'</details>';
  }
  function histHTML(P,n){
    return P.hist.length?`<div class="scroll"><table class="hist"><thead><tr><th>Data</th><th>Esito</th><th>Gioco</th><th>Contro</th><th>Media</th></tr></thead><tbody>${P.hist.slice(-n).reverse().map(r=>`<tr class="${r.w?'w':'l'}"><td>${new Date(r.d).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}</td><td class="${r.w?'win':'loss'}">${r.w?'Vinta':'Persa'}</td><td>${esc(r.m)}</td><td class="vs">${esc(r.vs||'—')}</td><td>${r.avg}</td></tr>`).join('')}</tbody></table></div>`
      :'<p class="note">Ancora nessuna partita a 501 o 301.</p>';
  }
  function statsHTML(P,pre){
    return statsMain(P,pre)+Ach.html(P,pre==='fr')+trainHTML(P,pre)+(P.hist.length?'<h3>Ultime partite</h3>'+histHTML(P,10):'');
  }
  $('meStats').addEventListener('click',e=>{if(e.target.closest('[data-first]')){close('me');return setup()}if(e.target.closest('[data-wd]')){close('me');startTraining('wd',{kind:'train'})}});
  /* ---------- il tuo profilo ---------- */
  let meTab='st';
  function showTab(t){
    meTab=t;
    $('meTabs').querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
    $('me').querySelectorAll('.tabp').forEach(p=>p.hidden=p.dataset.p!==t);
  }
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
    $('meHist').innerHTML=`<h3>Ultime ${Math.min(30,P.hist.length)||''} partite</h3>`+histHTML(P,30);
    const wasOpen=$('me').classList.contains('open');
    showTab(tab||(wasOpen?meTab:'st'));
    if(!wasOpen) open('me');
  }
  function rename(){
    const v=$('meName').value.trim(),old=SET.me,msg=$('meMsg');
    if(!v){msg.textContent='Scrivi un nome.';return}
    if(v===old){msg.textContent='È già il tuo nome.';return}
    if(/^cpu$/i.test(v)){msg.textContent='Questo nome è riservato agli avversari CPU.';return}
    if(Prof.rename(old,v)==='exists'){msg.textContent='C\'è già un profilo che si chiama '+v+': scegli un altro nome.';return}
    SET.me=v;saveSet();
    if(S){S.P.forEach(p=>{if(!p.cpu&&p.name===old)p.name=v});if(S.cfg.names)S.cfg.names=S.cfg.names.map(n=>n===old?v:n);render();save()}
    myProfile('pr');toast('Ora ti chiami '+v);Cloud.touch();
  }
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
    $('trainSub').textContent='Si gioca da soli, con il profilo di '+SET.me+'. I record restano nelle statistiche.';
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

  /* ---------- carriera ---------- */
  function career(){
    const done=me().career;$('carReset').style.display=done?'':'none';
    $('oppList').innerHTML=OPP.map((o,i)=>{
      const st=i<done?'done':i===done?'next':'lock';
      return `<button type="button" class="opp ${st}" data-i="${i}"${st==='lock'?' disabled':''}><span class="av" style="background:${o.col}">${o.n.replace(/^(Il|La|Nonno) /,'')[0]}</span><span><b>${esc(o.n)}</b><span>${st==='lock'?'Batti prima '+esc(OPP[i-1].n):esc(o.bio)}</span><span class="lv">${st==='done'?(o.f?'battuta':'battuto'):'media '+o.avg} · al meglio di ${2*o.legs-1}${Susp.live({kind:'career',opp:i})?' · <i class="ip">in corso</i>':Susp.peek({kind:'career',opp:i})?' · <i class="ip">in pausa</i>':''}</span></span></button>`;
    }).join('');
    open('career');
  }
  /* ricomincia da capo: serve un secondo tocco per confermare */
  let resetArm=0;
  $('carReset').addEventListener('click',()=>{
    const b=$('carReset');
    if(!resetArm){b.textContent='Tocca ancora per confermare';resetArm=setTimeout(()=>{resetArm=0;b.textContent='Ricomincia la carriera'},3000);return}
    clearTimeout(resetArm);resetArm=0;b.textContent='Ricomincia la carriera';
    me().career=0;Susp.drop('career');Prof.save();career();toast('Carriera azzerata');
  });
  $('oppList').addEventListener('click',e=>{const b=e.target.closest('.opp');if(b&&!b.disabled) startCareer(+b.dataset.i)});
  function startCareer(i){
    const o=OPP[i];
    if(Susp.play({mode:'501',kind:'career',opp:i,dout:true,legs:o.legs,sets:1,names:[SET.me,o.n],cpu:[false,true],darts:[myDart(),o.dart],flags:[null,'🇮🇹'],ai:[null,o],diff:SET.diff??1})!=='new') return;
    toast(o.n,true,'«'+o.bio+'»'); // al centro, su più righe: si legge tutta e sparisce appena miri al Bull
  }

  /* ---------- impostazioni ---------- */
  function settings(){
    $('env'+SET.env).checked=true;
    $('oSnd').checked=SET.snd;$('oVib').checked=SET.vib;$('oWake').checked=SET.wake;
    $('appVer').textContent='Versione '+APP_VER;
    $('newsBtn').onclick=()=>{close('settings');News.latest()};
    $('insBtn').hidden=!App.canInstall();
    Backup.open();
    open('settings');
  }
  $('settings').addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='env'){SET.env=t.value;document.body.dataset.env=t.value}
    if(t.id==='oSnd')SET.snd=t.checked;if(t.id==='oVib')SET.vib=t.checked;
    if(t.id==='oWake'){SET.wake=t.checked;App.wake()}
    saveSet();Sound.init();
  });
  $('tutBtn').addEventListener('click',()=>{close('settings');Tutorial.start()});
  $('wcBtn').addEventListener('click',()=>Tour.custom());
  $('insBtn').addEventListener('click',()=>{close('settings');App.install()});

  function closeAll(){document.querySelectorAll('.modal.open').forEach(m=>m.classList.remove('open'))}
  return {tourRecap,open,close,closeAll,playMenu,myProfile,setup,summary,pick,train,career,startCareer,startTraining,settings,myDart,statsHTML};
})();
const closeAll=()=>Screens.closeAll();
