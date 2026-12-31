/* Stato della partita, turni, leg, set e fine partita */
let S=null,timer=0;
function dartOf(i){return dById(S.P[i].dart)||DARTS[i%DARTS.length]}

function newGame(cfg){
  const parked=Susp.park(); // un torneo a metà resta da parte
  cfg=Object.assign({mode:'501',kind:'quick',dout:true,diff:SET.diff??1,legs:1,sets:1,names:[SET.me],cpu:[],darts:[],ai:[]},cfg);
  if(cfg.kind==='quick'){ // in partita veloce la CPU pesca ogni volta un set di freccette a caso, diverso dal tuo
    const pool=DARTS.filter(D=>D.id!==cfg.darts[0]);
    cfg.darts=[cfg.darts[0],pool[Math.floor(Math.random()*pool.length)].id];
  }
  S={cfg,cur:0,turn:[],start:0,pause:false,done:false,winner:null,round:1,leg:1,legStarter:0,log:[],id:Date.now(),
    P:cfg.names.map((n,i)=>({name:n,cpu:!!cfg.cpu[i],net:!!(cfg.net&&cfg.net[i]),flag:(cfg.flags||[])[i]??(cfg.cpu[i]||(cfg.net&&cfg.net[i])?'':myFlag()),ai:cfg.ai[i]||null,dart:cfg.darts[i]||DARTS[i%3].id,legs:0,sets:0,legDarts:0,
      st:{darts:0,td:0,pts:0,turns:[],best:0,t180:0,t140:0,t100:0,dAtt:0,dHit:0,hiCo:0,bestLeg:0,fish:0,nine:0,heat:[],hits:0}}))};
  const M=modeOf(S);
  S.P.forEach(p=>M.initLeg(p,S));
  if(cfg.mode!=='train'||cfg.sub!=='ladder') S.start=S.P[0].score;
  if(cfg.mode==='train') S.rec=recStart(S);
  Clock.clear(timer);stopCpu();
  // chi inizia: nei tornei e online (cfg.bull) si tira al centro, in partita veloce si sorteggia (nella rivincita tocca a chi non aveva iniziato)
  const duel=S.P.length===2&&M.x01;
  if(duel&&(cfg.kind==='tour'||cfg.bull)) S.bull={by:0};
  else if(S.P.length>1) setFirst(duel&&cfg.kind==='quick'?cfg.first??(Math.random()<.5?0:1):0);
  if(cfg.ready&&S.P[S.cur].cpu) S.wait=true; // partita preparata dall'app: la CPU non parte finché non tocchi il bersaglio
  closeAll();legClear();render();save();
  if(S.bull) toast('Tiro al centro',true,'chi va più vicino al Bull inizia');
  else if(S.P.length>1) toast(startsTxt(),true);
  else if(parked) toast('Partita in pausa',true,'contro '+parked.P[1].name+': la riprendi da Tornei');
  else if($('toast').classList.contains('big')){Clock.clear(tt);$('toast').className=''} // via la scritta della partita di prima
  emit('newgame',S);
}
function save(){store.set('game',S)}
const startsTxt=(i='I')=>i+(S.P[S.cur].name==='Tu'?'nizi tu':'nizia '+S.P[S.cur].name); // «Tu» è il nome di chi non l'ha ancora scelto
/* S.first: chi inizia la prima leg. Poi ci si alterna leg per leg e, nelle partite a set, anche set per set (vedi newLeg) */
function setFirst(i){S.first=S.legStarter=S.cur=i;S.start=S.P[i].score}
/* tiro al centro: una freccetta a testa, inizia chi va più vicino. Tutti e due nel Bull o tutti e due nel 25: si ritira, in ordine inverso.
   Queste freccette non entrano nelle statistiche */
const bullMm=d=>Math.round(Math.hypot(d.x,d.y));
function bullLand(x,y){
  const h=hit(x,y),d={x:+x.toFixed(1),y:+y.toFixed(1),l:h.l,v:0,c:S.cur};
  if(!S.P[S.cur].cpu) S.bull.me=true;
  S.turn.push(d);S.bn=(S.bn||0)+1;Sound.fx.hit(h);
  emit('bull',{d,x,y});
  if(S.turn.length<2){S.cur=1-S.cur;render();save();return}
  const [a,b]=S.turn,A=Math.hypot(a.x,a.y),B=Math.hypot(b.x,b.y),tie=A===B||(a.l===b.l&&(a.l==='Bull'||a.l==='25'));
  S.bull.win=tie?-1:A<B?a.c:b.c;
  S.pause=true;render();save();
  Clock.clear(timer);timer=Clock.set(bullNext,2200);
}
function bullNext(){
  if(!S||!S.bull) return;
  const w=S.bull.win;S.turn=[];S.pause=false;
  if(w<0){S.bull={by:1-S.bull.by,me:S.bull.me};S.cur=S.bull.by}
  else{S.lock=true;delete S.bull;setFirst(w)}
  render();save();
  toast(w<0?'Si ritira':startsTxt(),true);
}
/* partita salvata durante una pausa: si va avanti da dove era */
function resumePause(){if(S.bull) bullNext();else if(modeOf(S).x01&&S.P[S.cur].score===0) newLeg();else nextTurn()}
on('aimstart',()=>{if(S?.bull) $('toast').className=''}); // la scritta grande sta proprio sul Bull
const dartsFree=()=>!S||S.done||(!S.lock&&!S.bull?.me&&S.log.every(l=>S.P[l.p].cpu)&&S.turn.every(d=>S.P[d.c].cpu)); // le freccette si cambiano prima del tuo primo tiro o a partita finita
/* partite di torneo lasciate a metà per giocare ad altro: restano da parte e si riprendono da dove erano */
const Susp=(()=>{
  const all=()=>store.get('susp',null)||{},put=a=>store.set('susp',a);
  const keep=g=>!!g&&!g.done&&g.cfg.kind==='tour';
  const same=(a,b)=>a.kind===b.kind&&!!a.tour&&!!b.tour&&a.tour.r===b.tour.r&&a.names[1]===b.names[1]&&(!a.tour.ts||!b.tour.ts||a.tour.ts===b.tour.ts);
  function park(){if(!keep(S)) return null;const a=all();a[S.cfg.kind]=S;put(a);return S}
  function drop(k){const a=all();if(k in a){delete a[k];put(a)}}
  const peek=cfg=>{const g=all()[cfg.kind];return g&&same(g.cfg,cfg)?g:null};
  const live=cfg=>keep(S)&&same(S.cfg,cfg); // è proprio la partita sul bersaglio
  function bring(g){
    drop(g.cfg.kind);park();
    S=g;Clock.clear(timer);stopCpu();closeAll();legClear();
    if(S.pause) resumePause();
    render();save();emit('newgame',S);
    toast('Si riprende',true,'contro '+S.P[1].name+', da dove eri rimasto');
  }
  /* avvia una partita di torneo: se è già in corso si continua, se era in pausa si riprende */
  function play(cfg){
    if(live(cfg)){closeAll();Nav.resume();return 'on'}
    const g=peek(cfg);if(g){bring(g);return 'back'}
    newGame(cfg);return 'new';
  }
  return {all,park,drop,peek,live,bring,play,same};
})();

function land(x,y){
  if(!S||S.done) return;
  if(S.bull) return bullLand(x,y);
  const M=modeOf(S),h=hit(x,y),p=S.P[S.cur],d={x:+x.toFixed(1),y:+y.toFixed(1),l:h.l,v:h.v,c:S.cur};
  p.st.darts++;p.legDarts++;p.st.heat.push([d.x,d.y]);
  const tg=dblTarget(M,p,S);
  const was=p.score,r=M.dart(p,h,d,S);
  paceMark(p,S);
  if(tg){const b=p.st.dbl||(p.st.dbl={}),e=b[tg]||(b[tg]=[0,0]);e[0]++;if(h.l===tg)e[1]++}
  if(r.v!=null) d.v=r.v;
  if(r.ok) d.ok=true;
  if(r.bust) d.bust=true;
  S.turn.push(d);
  Sound.fx.hit(h);
  emit('land',{h,d,r,x,y});
  if(r.bust){const w=bustWhy(p,h,was);toast('Sballato!',!!w,w,w?4200:0);Sound.fx.bust();return r.done?trainDone(true):endTurn(true,w?4300:0)} // sballato all'ultima freccetta dell'allenamento: finisce lì
  if(r.legWon) return legWon();
  if(r.done) return trainDone();
  if(r.next){toast('Chiuso! Ora da '+p.score);return endTurn()}
  if(r.msg) toast(r.msg);
  if(S.turn.length===3) return endTurn();
  render();save();
}
/* a chi è alle prime armi si spiega una volta cosa vuol dire sballare */
function bustWhy(p,h,was){
  if(p.cpu||p.net||S.cfg.mode==='train'||S.cfg.kind==='tutorial'||SET.bst||(Prof.get(p.name).g.games||0)>9) return '';
  SET.bst=1;saveSet();
  const l=was-h.v;
  return (l<0?`Ti restavano ${was} punti e ne hai fatti ${h.v}.`:l===1?'Resterebbe 1 punto, e con 1 non si può chiudere con un doppio.':'Sei a zero, ma l\'ultima freccetta deve prendere un doppio.')+` Il turno non conta: torni a ${p.score}.`;
}
/* il doppio a cui si sta tirando: chiusura con una freccetta, o il doppio di un allenamento sui doppi */
function dblTarget(M,p,S){
  if(S.cfg.kind==='tutorial') return null;
  if(M.dblT) return M.dblT(p,S);
  const co=S.cfg.mode!=='train'?S.cfg.dout!==false:['ladder','rc','lc','lp','sprint'].includes(S.cfg.sub);
  return co?fin(p.score)?.l||null:null;
}
/* chiude il turno: aggiorna le statistiche del giocatore */
function closeTurn(bust){
  const p=S.P[S.cur],M=modeOf(S),tot=bust?0:S.turn.reduce((a,d)=>a+(d.bust?0:d.v),0);
  p.st.td+=S.turn.length;
  if(M.x01){
    p.st.pts+=tot;p.st.turns.push(tot);p.st.best=Math.max(p.st.best,tot);
    if(tot===180)p.st.t180++;else if(tot>=140)p.st.t140++;else if(tot>=100)p.st.t100++;
    if(tot>=100&&!p.cpu&&!p.net&&!easy()) Prof.onBigTurn(p.name,tot);
    if(tot>=100){Sound.fx.cheer(tot===180?3:tot>=140?2:1);if(tot===180) party180(S.cur)}
  }
  S.log.push({p:S.cur,leg:S.leg,ds:S.turn.map(d=>d.l),tot,bust:!!bust,rem:M.x01||['ladder','lc','lp'].includes(S.cfg.sub)?p.score:null});
  return tot;
}
function endTurn(bust,ms){
  closeTurn(bust);
  S.pause=true;Clock.clear(timer);
  render();save();
  timer=Clock.set(nextTurn,ms||(S.P[S.cur].cpu?SET.fast?650:1000:S.P[S.cur].net?900:1200));
}
function nextTurn(){
  if(!S||S.done) return;
  S.turn=[];S.pause=false;
  S.cur=(S.cur+1)%S.P.length;
  if(S.cur===S.legStarter) S.round++;
  S.start=S.P[S.cur].score;
  render();save();
  if(S.P.length>1) turnFlash();
  if(!SET.nv&&S.cfg.kind!=='tutorial'){ // la prima volta che compare il 9 viola si dice cos'è
    const m=S.P.find(q=>!q.cpu&&!q.net);
    if(m&&nineOn(m)){SET.nv=1;saveSet();toast('Il 9 viola: puoi chiudere in 9 freccette',false,'',4500)}
  }
}
/* cambio turno: un lampo sulla scheda di chi tira, il bersaglio resta libero. Il testo è solo per chi usa la lettura dello schermo */
function turnFlash(){
  $('say').textContent='Tocca a '+(S.P[S.cur].name==='Tu'?'te':S.P[S.cur].name);
  const c=$('players').children[S.cur];if(!c||!c.animate) return;
  c.animate(reduce?[{boxShadow:'0 0 0 3px #ffd27a'},{boxShadow:'0 0 0 3px rgba(255,210,122,0)'}]
    :[{transform:'scale(1)',filter:'brightness(1)',boxShadow:'0 0 0 0 rgba(255,210,122,0)'},{transform:'scale(1.035)',filter:'brightness(1.45)',boxShadow:'0 0 0 4px rgba(255,210,122,.95)',offset:.25},{transform:'scale(1)',filter:'brightness(1)',boxShadow:'0 0 0 4px rgba(255,210,122,0)'}],{duration:750,easing:'ease-out'});
}
/* set decisivo ai vantaggi (cfg.tb, dalla semifinale del Mondiale): con tutti a un set dalla vittoria servono anche due leg
   di vantaggio, fino al 5–5, quando si gioca una sola leg decisiva. Come al Mondiale vero */
const setTie=(c,P)=>!!c.tb&&c.sets>1&&P.every(q=>q.sets===c.sets-1);
/* leg che servono per vincere il set in corso */
const legsNeed=(c,P)=>setTie(c,P)?Math.min(2*c.legs,Math.max(c.legs,Math.min(...P.map(q=>q.legs))+2)):c.legs;
function legWon(){
  const p=S.P[S.cur],M=modeOf(S);
  closeTurn(false);
  let wow=''; // tiro da festeggiare in grande
  if(M.x01){
    p.st.hiCo=Math.max(p.st.hiCo,S.start);p.st.bestLeg=p.st.bestLeg?Math.min(p.st.bestLeg,p.legDarts):p.legDarts;
    // Big Fish: chiusura da 170 (T20 T20 Bull). 9 darter: leg da 501 chiusa in doppio con 9 freccette
    if(S.start===170&&S.cfg.dout!==false){p.st.fish=(p.st.fish||0)+1;wow='Big Fish'}
    if(S.cfg.mode==='501'&&S.cfg.dout!==false&&p.legDarts===9){p.st.nine=(p.st.nine||0)+1;wow='9 darter'}
  }
  p.legs++;p.legsTotal=(p.legsTotal||0)+1;
  // quante leg sotto si è stati al massimo (per la rimonta)
  S.P.forEach(q=>{const d=Math.max(...S.P.filter(o=>o!==q).map(o=>o.legsTotal||0))-(q.legsTotal||0);q.st.def=Math.max(q.st.def||0,d)});
  let msg=isTu(p.name)?'Leg tua':'Leg a '+p.name;
  if(p.legs>=legsNeed(S.cfg,S.P)){
    p.sets++;
    if(p.sets>=S.cfg.sets) return matchWon(wow);
    msg=isTu(p.name)?'Set tuo':'Set a '+p.name;S.P.forEach(q=>q.legs=0);
  }
  Sound.fx.leg();
  S.pause=true;render();save();
  if(wow) bigFx(S.cur,wow);
  legCard(msg,wow,S.cur);
  Clock.clear(timer);timer=Clock.set(newLeg,wow&&!reduce?2900:1900);
}
/* leg o set vinto: il risultato che cambia, con il pallino nuovo che si accende. Sta nella pausa tra una leg e l'altra */
function legClear(){$('legc').className='';$('legc').innerHTML=''}
function legCard(msg,wow,w){
  const c=S.cfg,set=msg.startsWith('Set'),val=q=>set?q.sets:q.legs,need=set?c.sets:legsNeed(c,S.P),e=$('legc');
  $('toast').className='big';
  const num=(q,i)=>i===w?`<b class="w"><span><i>${val(q)-1}</i><i>${val(q)}</i></span></b>`:`<b>${val(q)}</b>`;
  const dots=(q,i)=>`<u>${Array.from({length:need},(_,k)=>`<s class="${k<val(q)?'on':''}${i===w&&k===val(q)-1?' new':''}"></s>`).join('')}</u>`;
  e.innerHTML=`<p>${wow&&reduce?wow+' · ':''}${esc(msg)}</p><div class="r">${S.P.map((q,i)=>`<div class="${i===w?'w':''}"><span>${esc(q.name)}</span>${dots(q,i)}</div>`).join(`<div class="n">${S.P.map(num).join('<em>–</em>')}</div>`)}</div>`+
    (c.sets>1&&!set?`<small>set ${S.P.map(q=>q.sets).join('–')}</small>`:'');
  e.style.setProperty('--d',wow&&!reduce?'1.05s':'0s');e.className='on'+(S.P[w].cpu||S.P[w].net?' opp':'');
  $('say').textContent=(wow?wow+'! ':'')+msg+'. '+S.P.map(q=>q.name+' '+val(q)).join(', ');
}
function newLeg(){
  legClear();
  const M=modeOf(S);
  const n=S.P.length;
  S.leg++; // dentro al set ci si alterna; un set nuovo lo inizia chi non aveva iniziato quello prima
  S.legStarter=S.P.every(q=>!q.legs)?((S.first||0)+S.P.reduce((a,q)=>a+q.sets,0))%n:(S.legStarter+1)%n;
  S.P.forEach(q=>{M.initLeg(q,S);q.legDarts=0});
  S.cur=S.legStarter;S.turn=[];S.round=1;S.start=S.P[S.cur].score;S.pause=false;
  render();save();
  const k=S.cfg.legs,lv=setTie(S.cfg,S.P)&&S.P.every(q=>q.legs===S.P[0].legs)?S.P[0].legs:0; // set decisivo in parità
  toast('Leg '+S.leg+' · '+startsTxt('i'),true,lv===2*k-1?'leg decisiva: chi la vince, vince la partita':lv===k-1?'da qui servono 2 leg di vantaggio':undefined);
}
/* chi ha giocato meno di 3 partite vede ancora come si tira */
const newbie=()=>{const P=Prof.get(SET.me);return (P.g.games||0)+Object.keys(P.train||{}).length<3};
/* mano ferma o tremante: partita per divertirsi, non conta per statistiche, obiettivi e freccette da sbloccare.
   La tremante si sceglie solo in Partita veloce: altrove (tornei, allenamenti, online) può esserci solo da una vecchia impostazione, e lì si conta */
const easy=()=>S&&(S.cfg.diff===0||S.cfg.diff===2&&S.cfg.kind==='quick');
function matchWon(wow){
  S.done=true;S.winner=S.cur;S.pause=false;
  stopCpu();render();save();
  Sound.fx.win();
  if(wow) reduce?toast(wow+'!',true):bigFx(S.cur,wow);
  const wait=wow?600:0,me=S.P.find(p=>!p.cpu&&!p.net),was=me&&Ach.prog(Prof.get(me.name)); // con Big Fish e 9 darter il riepilogo aspetta la scritta
  const rec=S.cfg.kind==='tutorial'||easy()?{easy:easy()}:Prof.recordMatch(S);
  rec.sk=Prof.streak(S);
  if(S.cfg.kind==='tour') rec.tour=Tour.onMatch(S); // il torneo va avanti anche con la mano ferma
  if(S.cfg.kind!=='tutorial'&&me) Ach.finish(rec,Prof.get(me.name),was,1100+wait);
  emit('matchend',S);
  if(S.cfg.kind!=='tutorial') setTimeout(()=>Screens.summary(S,rec),700+wait);
}
function trainDone(bust){
  closeTurn(!!bust);
  S.done=true;S.winner=0;S.pause=false;
  render();save();
  const res=TRAINING[S.cfg.sub].result(S.P[0]);
  const P=Prof.get(S.P[0].name),was=Ach.prog(P),rec=Prof.recordTraining(S,res);
  Ach.finish(rec,P,was);
  rec.isRecord?Sound.fx.win():Sound.fx.leg();
  setTimeout(()=>Screens.summary(S,rec),600);
}

/* interfaccia di gioco */
function avg(p){return p.st.td?(p.st.pts/p.st.td*3).toFixed(1):'–'}
/* freccette minime per chiudere r con il doppio in uscita: serve a capire se un 9 darter è ancora possibile */
const MIND=(()=>{
  const V=new Set([25,50]);for(let n=1;n<=20;n++){V.add(n);V.add(2*n);V.add(3*n)}
  const m=new Array(502).fill(99);
  for(let r=2;r<=501;r++){if(fin(r)){m[r]=1;continue}for(const v of V) if(v<r&&m[r-v]+1<m[r]) m[r]=m[r-v]+1}
  return m;
})();
/* in corsa per il 9 darter: leg da 501 con doppio in uscita, almeno un turno tirato e il punteggio ancora chiudibile entro la nona freccetta */
const nineOn=p=>S.cfg.mode==='501'&&S.cfg.dout!==false&&p.legDarts>=3&&p.score>1&&MIND[p.score]<=9-p.legDarts;
function render(){
  const M=modeOf(S),c=S.cfg,many=c.legs>1||c.sets>1;
  // in alto cosa serve per vincere; nelle schede i set e le leg vinti (pieni) su quelli che servono
  const LN=legsNeed(c,S.P),low=Math.min(...S.P.map(q=>q.legs));
  const goal=S.bull?'tiro al centro':setTie(c,S.P)?(low===2*c.legs-1?'leg decisiva':low>=c.legs-1?'set decisivo · 2 leg di vantaggio':'set decisivo · '+c.legs+' leg, 2 di vantaggio'):c.sets>1?c.sets+' set per vincere · set a '+c.legs+' leg':c.legs>1?c.legs+' leg per vincere':'turno '+S.round;
  const lab=c.kind==='tour'?Tour.rsh(c.tour).replace(/^./,m=>m.toUpperCase()):modeLabel(S); // corto: il resto della riga serve per i set
  $('mode').innerHTML='<span>'+esc(lab)+'</span><span>'+goal+'</span>';
  const dots=(n,w)=>Array.from({length:n},(_,k)=>`<u class="${k<w?'w':''}"></u>`).join('');
  $('players').innerHTML=S.P.map((p,i)=>{
    const D=dartOf(i);
    // punti rimasti in grande con la media accanto; negli allenamenti sotto c'è una riga con quello che manca
    const pc=M.small&&S.rec?paceNow(p,S):null;
    const av=M.small?(S.rec?`<span class="av3"><small>record</small>${S.rec.v}</span>`:''):`<span class="av3"><small>media</small>${avg(p)}</span>`;
    const tag=p.cpu&&p.ai&&c.kind==='quick'?`<span class="dn lvn">${p.ai.n}</span>`:many?'':`<span class="dn">${D.n}</span>`; // della CPU in partita veloce si dice il livello
    const legs=many?`<span class="cnt" aria-label="${c.sets>1?'set '+p.sets+' su '+c.sets+', ':''}leg ${p.legs} su ${LN}">${c.sets>1?`<span><em>set</em>${dots(c.sets,p.sets)}</span>`:''}${c.legs>1?`<span><em>leg</em>${dots(LN,p.legs)}</span>`:''}</span>`:'';
    const nine=nineOn(p)?`<span class="nine" title="In corsa per il 9 darter" aria-label="in corsa per il 9 darter">9</span>`:'';

    return `<button type="button" class="pl${i===S.cur&&!S.done?' on':''}" data-i="${i}" aria-label="${esc(p.name)}${p.cpu||p.net||!dartsFree()?'':': cambia freccette'}"><b><span class="nx"><i style="background:${swatch(D)}"></i>${flagHTML(p.flag)}${esc(p.name)}</span>${tag}</b>${nine}<span class="ln"><strong>${M.big(p,S)}</strong>${av}</span>${legs}${M.small?`<small class="pc"><span>${M.small(p,S)}</span>${pc?`<em>${pc[0]?`<i aria-hidden="true">${pc[0]>0?'▲':'▼'}</i> `:''}${pc[1]}</em>`:''}</small>`:''}</button>`;
  }).join('');
  // nomi lunghi: prima sparisce il nome delle freccette (in tutte le schede), poi il nome si rimpicciolisce,
  // poi va a capo su due righe e solo come ultima cosa si spezza una parola
  const nxs=[...$('players').querySelectorAll('.nx')],wide=el=>{const r=document.createRange();r.selectNodeContents(el);return el.scrollWidth>el.clientWidth||r.getBoundingClientRect().width>el.getBoundingClientRect().width-.5},tall=el=>el.scrollHeight>el.clientHeight+1;
  if(nxs.some(wide)) for(const d of $('players').querySelectorAll('.dn:not(.lvn)')) d.hidden=true;
  for(const el of nxs){
    let fs=14;while(wide(el)&&fs>11){fs-=.5;el.style.fontSize=fs+'px'}
    if(!wide(el)) continue;
    el.classList.add('two');fs=13;el.style.fontSize=fs+'px';
    while((wide(el)||tall(el))&&fs>10){fs-=.5;el.style.fontSize=fs+'px'}
    if(wide(el)||tall(el)){el.classList.add('brk');fs=13;el.style.fontSize=fs+'px';while(tall(el)&&fs>10){fs-=.5;el.style.fontSize=fs+'px'}}
  }
  const t=S.turn,hits=['dbl','ld','wd','lt3','lb2'].includes(c.sub),cells=[0,1,2].map(i=>{ // hits: esercizi sui doppi, sui tripli e sul centro, contano i centri e non i punti
    const d=t[i];
    if(!d) return `<div class="sl${i===t.length&&!S.pause&&!S.done?' next':''}"><small>${i+1}ª</small></div>`;
    const cls=d.bust?' bust':d.ok?' ok':'';
    const sub=M.slot?M.slot(d):d.bust?'sballato':d.ok?'centro':hits?'mancato':(d.v||0)+' pt';
    return `<div class="sl${cls}"><em>${d.l}</em><small>${sub}</small></div>`;
  });
  const tot=hits?t.filter(d=>d.ok).length:M.total?M.total(t):t.reduce((a,d)=>a+(d.bust?0:(d.v||0)),0);
  cells.push(`<div class="sl tot"><em>${tot}</em><small>${hits?tot===1?'centro':'centri':'turno'}</small></div>`);
  $('slots').innerHTML=!S.bull?cells.join(''):S.P.map((p,i)=>{ // tiro al centro: la distanza di ognuno dal Bull
    const d=t.find(d=>d.c===i),nm=`<small>${esc(p.name)}</small>`;
    return `<div class="sl bo${d?S.bull.win===i?' ok':'':i===S.cur?' next':''}">${d?`<em>${bullMm(d)} mm</em>`:''}${nm}</div>`}).join('');
  const p=S.P[S.cur];let h='';
  if(S.done){
    const q=Susp.all().tour; // a partita finita si resta qui: dove si va dopo
    h=(c.mode==='train'?'Allenamento finito.':isTu(S.P[S.winner].name)?'<b>Hai vinto!</b>':`<b>${esc(S.P[S.winner].name)}</b> ha vinto.`)+
      (q?` Contro ${esc(q.P[1].name)} sei in pausa: riprendi da Tornei.`:' Per un\'altra partita tocca <b>Gioca</b>.');
  }
  else if(S.bull){const w=S.bull.win;
    h=w==null?(p.net?Net.hint(p,'tira al centro…'):p.cpu?'<b>'+esc(p.name)+'</b> tira al centro…':'Tira al centro: chi va più vicino al <b>Bull</b> inizia.')
      :w<0?`Pari: tutti e due nel <b>${t[0].l==='25'?'25':'Bull'}</b>. Si ritira.`:`Più vicino al Bull: <b>${esc(S.P[w].name)}</b>.`}
  else if(S.wait) h=`Inizia la CPU: <b>tocca il bersaglio</b> quando vuoi.`;
  else if(p.cpu||p.net) h=(p.cpu?'<b>'+esc(p.name)+'</b> sta tirando…':Net.hint(p))+waitHint();
  else h=M.hint(p,S)||(newbie()?'Tieni premuto per mirare, <b>scorri in alto</b> e lascia.':''); // la spiegazione del tiro solo nelle prime partite
  $('hint').innerHTML=h;
  $('quitBtn').hidden=!canQuit()||(c.ready&&!S.log.length&&!t.length); // una partita preparata dall'app e mai toccata non c'è da abbandonarla
  Nav.sync();
  if(typeof Net!=='undefined') Net.chatUI();
  cpuTick();
}
/* mentre tira l'altro: cosa hai da chiudere tu, appena tocca di nuovo a te */
function waitHint(){
  const q=S.P.find(p=>!p.cpu&&!p.net),c=q&&modeOf(S)===X01&&S.cfg.dout!==false&&!S.P.some(p=>!p.score)&&q.score<=170&&checkout(q.score,3);
  return c?`<span class="alt">poi tu, da <b>${q.score}</b>: ${c.join(' · ')}</span>`:'';
}
let tt=0;
/* 180: la scritta entra di colpo sotto le freccette, che si illuminano insieme al bordo del bersaglio (fest, in board.js).
   Dura quanto la pausa di fine turno, quindi non rallenta il gioco. Oro per te, avorio per l'avversario */
const party180=i=>bigFx(i,'180');
/* la scritta grande sul bersaglio: 180, Big Fish, 9 darter */
function bigFx(i,txt){
  const p=S.P[i],e=$('big180'),opp=!!(p.cpu||p.net);
  Clock.set(()=>{
    if($('toast').classList.contains('big')) $('toast').className='big';
    fest={t0:Clock.now(),c:opp?'239,224,187':'255,202,74'};
    e.className=(opp?'opp':'')+(txt==='180'?'':' txt');e.firstChild.textContent=txt;e.lastChild.textContent=p.name;$('say').textContent=txt+'! '+p.name;
    e.animate(reduce?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}]
      :[{opacity:0,transform:'translate(-50%,-50%) scale(2.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(.92)',offset:.17},{transform:'translate(-50%,-50%) scale(1.04)',offset:.26},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.34},
        {opacity:1,transform:'translate(-50%,-50%) scale(1.02)',offset:.8},{opacity:0,transform:'translate(-50%,-50%) scale(1.12)'}],{duration:FEST,easing:'ease-out'});
  },90);
}
function toast(msg,big,small,ms){
  const e=$('toast');e.textContent=msg;e.className='show'+(big?' big':'');
  if(small){const s=document.createElement('small');s.textContent=small;e.append(s)} // riga piccola sotto il titolo
  Clock.clear(tt);tt=Clock.set(()=>e.className=big?'big':'',ms||Math.max(big?1300:1400,(msg+(small||'')).length*40),Clock.paused);
}

/* abbandona: in partita veloce contro la CPU, online e negli allenamenti; non entra nelle statistiche */
const isTrain=()=>S.cfg.mode==='train'&&['train','challenge'].includes(S.cfg.kind);
const canQuit=()=>!!S&&!S.done&&(S.cfg.kind==='quick'&&S.P.some(p=>p.cpu)||S.cfg.kind==='online'||isTrain());
let quitArm=0;
function disarmQuit(){clearTimeout(quitArm);quitArm=0;const b=$('quitBtn');b.textContent='Abbandona';b.classList.remove('arm')}
$('quitBtn').addEventListener('click',()=>{
  if(!canQuit()) return disarmQuit();
  const b=$('quitBtn'),train=isTrain();
  if(!quitArm){b.textContent='Conferma';b.classList.add('arm');if(!Clock.paused) toast(train?'Tocca ancora per abbandonare l\'allenamento':'Tocca ancora per abbandonare la partita');quitArm=setTimeout(disarmQuit,3000);return}
  disarmQuit();stopCpu();Cloud.onQuit(S.cfg);
  const net=S.cfg.kind==='online';if(net) Net.leave();
  if(!train&&!easy()&&(net||(S.P[1].ai?.avg||0)>=90)){const P=Prof.get(SET.me);if(P.o?.fila){P.o.fila=0;Prof.save()}} // chi abbandona contro un avversario forte interrompe la serie di vittorie
  App.defaultGame();
  if(train){Screens.train();setTimeout(()=>toast('Allenamento abbandonato: non conta nelle statistiche'),300);return}
  setTimeout(()=>toast(net?'Hai lasciato la partita online: non conta nelle statistiche':'Partita abbandonata: non conta nelle statistiche'),300);
});
