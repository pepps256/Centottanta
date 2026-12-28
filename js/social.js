/* Sfida del giorno, confronto delle sfide tra amici, immagine da condividere. */
const Social=(()=>{
  try{localStorage.removeItem('fr-friends')}catch(_){} // i vecchi amici dei link di sfida (tolti nella v79)
  /* ---------- sfida del giorno: stessa per tutti, scelta dalla data ---------- */
  function daily(dk=chalKey()){
    const d=new Date(+dk.slice(0,4),+dk.slice(4,6)-1,+dk.slice(6,8)),n=Math.round(d.getTime()/864e5),L=LAMPO.length;
    // sfide lampo: ogni blocco di 5 giorni usa tutti i formati in ordine casuale, mai lo stesso due giorni di fila
    const block=b=>{const o=[...LAMPO],r=rng(b*31+7);for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
    const order=block(Math.floor(n/L)),prev=block(Math.floor(n/L)-1);
    if(order[0]===prev[L-1]) [order[0],order[1]]=[order[1],order[0]];
    const t=order[n%L];
    return {day:dk,t,par:lampoPar(t.id,dk)};
  }
  /* serie: giorni di sfida di fila con un risultato. Se oggi non hai ancora giocato la serie resta viva fino alle RESET_H */
  const prevDay=k=>dayKey(new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8)-1));
  function streak(P){
    const has=k=>P.daily[k]&&P.daily[k].v!=null;
    let k=chalKey(),cur=0;if(!has(k)) k=prevDay(k);
    while(has(k)){cur++;k=prevDay(k)}
    let best=0,run=0,last=null;
    for(const d of Object.keys(P.daily).filter(has).sort()){run=last&&prevDay(d)===last?run+1:1;best=Math.max(best,run);last=d}
    return {cur,best,n:Object.keys(P.daily).filter(has).length};
  }
  for(const P of Prof.list()) for(const [k,x] of Object.entries(P.daily||{})) if(x?.t==='lc'&&x.v>4){x.v=lcN(x.v,lampoPar('lc',k).c);Prof.save()} // dalla somma al numero di chiusure (v154)
  /* tripli e bull del giorno: ora contano i centri e non i punti. Dai punti non si torna indietro, ma l'ultima prova è salvata
     freccetta per freccetta: se è quella, passa al formato nuovo (anche lasciata a metà). Le sfide tra amici restano com'erano */
  (function(){
    const G=store.get('game',null),c=G?.cfg,was=c?.sub,id=NEWT[was];if(c?.mode!=='train'||!id||(was==='lt'&&!c.par?.n)||c.cloud||c.chal) return;
    const T=was==='lt'?['T'+c.par.n]:['25','Bull'],cv=[0];
    for(const l of [...G.log.flatMap(l=>l.ds),...(G.done||G.pause?[]:G.turn.map(d=>d.l))]) cv.push(cv.at(-1)+(T.includes(l)?1:0));
    const n=cv.at(-1);c.sub=id;G.P[0].hits=n;G.P[0].cv=cv;delete G.rec;store.set('game',G);
    const P=Prof.get(G.P[0].name),x=c.kind==='daily'&&P.daily[c.day];if(x?.t!==was) return;
    x.t=id;if(x.v!=null){x.v=n;if(tById(id).rec!==false) P.train[id]=Math.max(n,P.train[id]||0)}
    Prof.save();setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000);
  })();
  const same=(a,b)=>newT(a)===b; // stesso gioco, anche nel formato di prima
  const fig=(v,l)=>`<div class="fig"><b>${v}</b><span>${l}</span></div>`;
  function myDailyHTML(P){
    const st=streak(P),res=Object.values(P.daily).filter(x=>x.v!=null);
    let h=`<h3>La tua serie</h3><div class="figs b3">${fig(st.cur,st.cur===1?'giorno di fila':'giorni di fila')}${fig(st.best,'serie più lunga')}${fig(st.n,'sfide giocate')}</div>`;
    h+=`<details class="achd sm"><summary>I tuoi record <em>${LAMPO.filter(t=>res.some(x=>same(x.t,t.id))).length} / ${LAMPO.length} giocate</em></summary><div class="lst">${LAMPO.map(t=>{const n=res.filter(x=>same(x.t,t.id)).length;
      return `<div class="li"><span class="gr"><b>${esc(t.n)}</b><small>${t.rec===false?'bersaglio diverso ogni giorno · ':''}${n?'giocata '+(n===1?'una volta':n+' volte'):'mai giocata'}</small></span><em>${t.rec===false?'—':fmtScore(t,P.train[t.id]??null)}</em></div>`}).join('')}</div></details>`;
    return h;
  }
  /* classifica della settimana tra amici: dal lunedì alle RESET_H. Ogni giorno 3 punti al primo, 2 al secondo, 1 a chi gioca; a pari risultato gli stessi punti */
  function week(P,back=0){
    const k=chalKey(),d=new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8)-back*7),dow=(d.getDay()+6)%7,days=[];
    for(let i=0;i<(back?7:dow+1);i++) days.push(dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-dow+i)));
    const R=[{name:SET.me,me:true,daily:P.daily},...Cloud.week()].map(x=>({...x,p:0,n:0,w:0}));
    for(const q of days){
      const t=daily(q).t,L=R.filter(x=>same(x.daily[q]?.t,t.id)&&x.daily[q].v!=null);
      for(const x of L){const M=L.filter(y=>y.daily[q].t===x.daily[q].t),up=M.filter(y=>better(t,y.daily[q].v,x.daily[q].v)).length;x.n++;x.p+=up===0?3:up===1?2:1;if(!up&&M.length>1) x.w++}
    }
    return R.filter(x=>x.n).sort((a,b)=>b.p-a.p||b.w-a.w||a.n-b.n);
  }
  function weekHTML(P){
    if(!Cloud.week().length) return ''; // da soli non è una classifica
    const L=week(P),O=week(P,1),win=O.filter(x=>x.p===O[0].p),pt=n=>n+(n===1?' punto':' punti');
    const last=O.length>1?`<p class="note">Settimana scorsa: ${win.length>1?'pari tra '+win.map(x=>x.me?'te':esc(x.name)).join(' e '):win[0].me?'hai vinto tu':'ha vinto '+esc(win[0].name)}, ${pt(O[0].p)}.</p>`:'';
    if(!L.length&&!last) return '';
    return '<h3>Classifica della settimana</h3>'+(L.length?`<div class="lst">${L.map(x=>`<div class="li${x.me?' me':''}"><em>${1+L.filter(y=>y.p>x.p).length}</em><span class="gr"><b>${esc(x.name)}</b><small>${x.n===1?'una sfida':x.n+' sfide'}${x.w?' · '+(x.w===1?'una vinta':x.w+' vinte'):''}</small></span><em>${pt(x.p)}</em></div>`).join('')}</div>`:'')+
      `<p class="note">Ogni giorno 3 punti al primo, 2 al secondo, 1 a chi gioca. Si riparte lunedì alle ${RESET_H}:00.</p>`+last;
  }
  /* pallino rosso sul pulsante quando la sfida di oggi è ancora da giocare */
  function dot(){const b=$('dailyBtn');if(b) b.querySelector('.dot').hidden=!!Prof.get(SET.me).daily[chalKey()]}
  setInterval(dot,60000);
  function openDaily(){
    const {day,t,par}=daily(),P=Prof.get(SET.me),mine0=P.daily[day];
    const mt=mine0&&tById(mine0.t)||t,mine=mine0&&mt===t?mine0:null,old=mine0&&mt!==t; // tentativo di oggi fatto col formato di prima
    const rows=[{name:SET.me,v:mine0?.v,me:true},...Cloud.daily(day,mt.id)] // se il mio è nel formato di prima, il confronto è con quello
      .filter(r=>r.v!=null).sort((a,b)=>better(mt,a.v,b.v)?-1:1);
    const nr=nextReset(),left=Math.max(0,nr-Date.now()),hh=Math.floor(left/36e5),mm=Math.floor(left%36e5/6e4);
    const when=nr.getDate()===new Date().getDate()?'oggi':'domani';
    const res=old?fmtScore(mt,mine0.v):!mine?null:mine.v==null?(S&&!S.done&&S.cfg.kind==='daily'&&S.cfg.day===day?'in corso':'abbandonata'):fmtScore(t,mine.v);
    const rec=t.rec===false?null:P.train[t.id]??null;
    $('dailyTop').innerHTML=`<p class="sub">Nuova sfida ${when} alle ${RESET_H}:00 · tra ${hh?hh+' h ':''}${mm} min</p>
      <div class="figs"><div class="fig big dch"><b>${esc(tName(t.id,par))}</b><span>${esc(tDesc(t.id,par))}</span></div>
      ${res!=null?`<div class="fig"><b>${res}</b><span>${old?'il tuo risultato a '+esc(mt.n):'il tuo risultato'}</span></div>`:''}
      ${rec!=null?`<div class="fig"><b>${fmtScore(t,rec)}</b><span>il tuo record</span></div>`:''}</div>`;
    $('dailyBody').innerHTML=`${rows.length?`<h3>Classifica di oggi</h3><div class="lst">${rows.map(r=>`<div class="li${r.me?' me':''}"><em>${1+rows.filter(q=>better(mt,q.v,r.v)).length}</em><span class="gr"><b>${esc(r.name)}</b></span><em>${fmtScore(mt,r.v)}</em></div>`).join('')}</div>`:''}
      ${weekHTML(P)}${myDailyHTML(P)}`;
    const live=mine&&mine.v==null&&S&&!S.done&&S.cfg.kind==='daily'&&S.cfg.day===day;
    $('dailyPlay').textContent=live?'Continua':mine0?'Già giocata':'Gioca';$('dailyPlay').disabled=!!mine0&&!live;$('dailyOne').hidden=!!mine0;
    Screens.open('daily');
  }
  function playDaily(){
    const {day,t,par}=daily(),P=Prof.get(SET.me);
    if(S&&!S.done&&S.cfg.kind==='daily'&&S.cfg.day===day){Screens.close('daily');return} // la sta già giocando
    if(P.daily[day]){toast('Hai già usato il tentativo di oggi: nuova sfida alle '+RESET_H+':00');openDaily();return}
    P.daily[day]={t:t.id,v:null,start:Date.now()};Prof.save();dot(); // il tentativo conta da subito
    Screens.close('daily');Screens.startTraining(t.id,{kind:'daily',day,par});
  }
  $('dailyPlay').addEventListener('click',playDaily);
  function dailyNote(rec){
    const st=streak(Prof.get(SET.me));
    return `<p class="note">Risultato salvato${st.cur>1?': <b>'+st.cur+' giorni di fila</b>':''}. Nuova sfida alle ${RESET_H}:00.</p>`;
  }

  /* ---------- sfida di un amico (dal profilo Amici): il confronto nel riepilogo ---------- */
  function compare(t,res,ch){
    const win=better(t,res,ch.v)&&res!=null,tie=res===ch.v;
    return `<div class="figs"><div class="fig"><b>${fmtScore(t,res)}</b><span>tu</span></div><div class="fig"><b>${fmtScore(t,ch.v)}</b><span>${esc(ch.from)}</span></div></div>
      <p class="note"><b>${tie?'Pari! Serve la bella.':win?'Hai vinto la sfida!':'Questa volta vince '+esc(ch.from)+'.'}</b> ${esc(ch.from)} riceve il risultato.</p>`;
  }

  /* ---------- immagine e testo da condividere ---------- */
  let shareTxt='',shareBlob=null;
  const SLAB='"Alfa Slab One", Georgia, serif',SANS='Barlow, sans-serif';
  const loadImg=svg=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  async function card(G,rec){
    const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
    const env={pub:['#2e1d12','#1a100a'],garage:['#4b5054','#25282b'],torneo:['#0f4a31','#03140c']}[SET.env]||['#2e1d12','#1a100a'];
    const cr='#efe0bb',dim='#c9b99a',gold='#ffca4a',X=72,W=936;
    const bg=g.createLinearGradient(0,0,0,1350);bg.addColorStop(0,env[0]);bg.addColorStop(1,env[1]);g.fillStyle=bg;g.fillRect(0,0,1080,1350);
    /* testo su una riga: rimpicciolisce finché entra nella larghezza, poi taglia */
    const txt=(s,x,y,sz,o={})=>{
      const f=o.f||SLAB,w=o.w||W;s=String(s);g.textAlign=o.a||'left';g.fillStyle=o.c||cr;let k=sz;const set=()=>g.font=(f===SLAB?'400 ':'600 ')+k+'px '+f;
      set();while(k>sz*.5&&g.measureText(s).width>w){k-=2;set()}
      if(g.measureText(s).width>w){while(s&&g.measureText(s+'…').width>w) s=s.slice(0,-1);s+='…'}
      g.fillText(s,x,y);return g.measureText(s).width;
    };
    const box=(x,y,w,h,r,fill,line)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=2;g.stroke()}};
    const pills=(L,y,sz=44)=>{g.font='400 '+sz+'px '+SLAB;const ws=L.map(l=>g.measureText(l).width+44);let x=540-(ws.reduce((a,b)=>a+b,0)+(L.length-1)*14)/2;L.forEach((l,i)=>{box(x,y,ws[i],sz*1.75,14,cr);txt(l,x+ws[i]/2,y+sz*1.23,sz,{a:'center',c:'#24170f'});x+=ws[i]+14})};
    g.textBaseline='alphabetic';
    txt('Centottanta',X,120,54);txt(new Date().toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}),1008,118,34,{a:'right',f:SANS,c:dim});
    const foot=s=>txt(s,540,1296,34,{a:'center',f:SANS,c:dim});
    const cup=rec?.tour?.champ&&rec.tour.recap;
    if(cup) await cupCard();else if(G.cfg.mode==='train') trainCard();else matchCard();
    return c;

    async function cupCard(){ // torneo vinto: la coppa con il nome e il percorso
      const R=rec.tour.recap,[,c2]=Ach.METAL[rec.tour.champ],nm=G.P.find(p=>!p.cpu&&!p.net).name;
      const gl=g.createRadialGradient(540,460,30,540,460,620);gl.addColorStop(0,c2+'66');gl.addColorStop(1,c2+'00');g.fillStyle=gl;g.fillRect(0,0,1080,1350);
      const im=await loadImg(Ach.cupSVG(rec.tour.champ));
      if(im){g.drawImage(im,310,190,460,488);txt(nm,540,190+187.5*2.3+15,44,{a:'center',w:250,c:'#24160a'})} // la targhetta della coppa
      txt(isTu(nm)?'Ho vinto il':nm+' ha vinto il',540,772,46,{a:'center',c:c2});txt(rec.tour.n,540,868,92,{a:'center',c:'#fff'});
      const L=R.path,n=L.length>4?4:L.length,bw=L.length>4?210:Math.min(240,(W-(n-1)*16)/n);
      for(let i=0;i<L.length;i+=n){const row=L.slice(i,i+n);let x=540-(row.length*bw+(row.length-1)*16)/2;
        for(const p of row){const y=918+i/n*132;box(x,y,bw,118,18,'rgba(0,0,0,.35)','rgba(243,233,210,.2)');txt(p.s[0]+'–'+p.s[1],x+bw/2,y+58,46,{a:'center',c:'#fff'});txt(Tour.shortR(p.n,L.length>4),x+bw/2,y+98,30,{a:'center',f:SANS,c:dim,w:bw-20});x+=bw+16}}
      txt([R.avg!=='–'&&'media '+R.avg,R.t180&&R.t180+' × 180',R.co&&'chiusura max '+R.co].filter(Boolean).join('  ·  '),540,L.length>4?1232:1130,40,{a:'center',f:SANS,c:c2});
      if(L.length<=4) txt('finale contro '+L.at(-1).o,540,1192,36,{a:'center',f:SANS,c:dim});
      foot('Riesci a fare meglio?');
    }
    function trainCard(){ // allenamento, sfida del giorno: il risultato in grande e il record
      const t=tById(G.cfg.sub),p=G.P[0];
      txt((G.cfg.kind==='daily'?'Sfida del giorno':G.cfg.kind==='challenge'?'Sfida tra amici':'Allenamento'),540,250,42,{a:'center',f:SANS,c:dim});
      txt(tName(t.id,G.cfg.par),540,336,80,{a:'center'});
      box(X,390,W,320,28,'rgba(0,0,0,.35)',rec.isRecord?gold:'rgba(243,233,210,.2)');
      txt(p.name,540,460,42,{a:'center',f:SANS,c:dim});txt(fmtScore(t,rec.res),540,610,140,{a:'center',c:rec.isRecord?gold:cr,w:W-60});
      txt(rec.isRecord?'Nuovo record personale':t.rec===false?'Freccette contate, uguali per tutti':'Record: '+fmtScore(t,rec.best),540,674,38,{a:'center',f:SANS,c:rec.isRecord?gold:dim});
      g.drawImage(mapCanvas(500),290,744,500,500);
      foot('Riesci a fare meglio?');
    }
    function matchCard(){ // partita: risultato, statistiche affiancate e come si è chiusa
      const c=G.cfg,w=G.P[G.winner],P=G.P.slice().sort((a,b)=>(a.cpu||a.net?1:0)-(b.cpu||b.net?1:0)),sets=c.sets>1,T=rec?.tour;
      txt(T?.n?T.n+' · '+T.rn:(c.kind==='online'?'Online':'Partita veloce')+' · '+c.mode,540,250,42,{a:'center',f:SANS,c:dim});
      txt(isTu(w.name)?(P.length>1?'Ho vinto!':'Ho chiuso!'):w.name+(P.length>1?' vince':' chiude'),540,346,92,{a:'center'});
      box(X,392,W,300,28,'rgba(0,0,0,.35)','rgba(243,233,210,.2)');
      const nm=p=>p.name+(p.cpu&&p.ai&&c.kind==='quick'?' '+p.ai.n:'');
      P.forEach((p,i)=>{const x=i?774:306;txt(sets?p.sets:p.legsTotal||0,x,588,190,{a:'center',c:p===w?gold:dim});txt(nm(p),x,654,42,{a:'center',f:SANS,c:p===w?cr:dim,w:400})});
      box(482,494,116,64,16,cr);txt(sets?'set':'leg',540,539,40,{a:'center',c:'#24170f'});
      const pc=s=>s.dAtt?Math.round(s.dHit/s.dAtt*100):-1,rows=[['media',p=>avg(p),p=>+avg(p)||0],['180',p=>p.st.t180,p=>p.st.t180],['doppi',p=>pc(p.st)<0?'–':pc(p.st)+'%',p=>pc(p.st)],['chiusura max',p=>p.st.hiCo||'–',p=>p.st.hiCo]];
      rows.forEach(([l,v,n],i)=>{const y=776+i*92;if(i){g.fillStyle='rgba(243,233,210,.14)';g.fillRect(X,y-62,W,2)}
        txt(l,540,y,38,{a:'center',f:SANS,c:dim});P.forEach((p,k)=>{const top=P.length>1&&n(p)>n(P[1-k]);txt(v(p),k?774:306,y+4,56,{a:'center',c:top?cr:dim});if(top){g.fillStyle='#5fd08a';g.fillRect((k?774:306)-28,y+16,56,5)}})});
      const L=G.log.at(-1),ds=L&&!L.bust&&L.rem===0?L.ds.filter(l=>l!=='Fuori'):[];
      if(ds.length){txt('Chiusa con '+L.tot,540,1136,38,{a:'center',f:SANS,c:dim});pills(ds,1158)}
      foot('Riesci a fare meglio?');
    }
  }
  async function shareResult(G,rec){
    if(G.cfg.mode==='train'){
      const t=tById(G.cfg.sub);
      shareTxt=`Ho fatto ${fmtScore(t,rec.res)} a ${tName(t.id,G.cfg.par)}${G.cfg.kind==='daily'?' (sfida del giorno)':''} su Centottanta. Riesci a battermi? ${APP_URL}`;
    }else{
      const w=G.P[G.winner];
      const l=G.P.find(p=>p!==w),n=p=>G.cfg.sets>1?p.sets:p.legsTotal||0,T=rec?.tour;
      shareTxt=(T?.champ?`${isTu(w.name)?'Ho':w.name+' ha'} vinto il ${T.n} su Centottanta! In finale ${n(w)}–${n(l)} contro ${l.name}`:
        l?`${isTu(w.name)?'Ho battuto '+l.name:isTu(l.name)?w.name+' mi ha battuto':w.name+' batte '+l.name} ${n(w)}–${n(l)} su Centottanta${T?.n?' ('+T.n+', '+T.rn.toLowerCase()+')':''}`:`${isTu(w.name)?'Ho chiuso':w.name+' chiude'} a ${modeLabel(G)} su Centottanta`)+`, con media ${avg(w)}. ${APP_URL}`;
    }
    const c=await card(G,rec);
    $('shareImg').src=c.toDataURL('image/png');
    shareBlob=null;c.toBlob(b=>{shareBlob=b;sync()},'image/png');
    const sync=()=>{
      let can=false;
      try{can=!!(navigator.share&&navigator.canShare&&shareBlob&&navigator.canShare({files:[new File([shareBlob],'freccette.png',{type:'image/png'})]}))}catch(_){}
      $('shNative').style.display=can?'':'none';
    };
    sync();
    $('shDl').style.display=inSandbox?'none':'';
    Screens.open('share');
  }
  $('shNative').addEventListener('click',async()=>{
    try{await navigator.share({files:[new File([shareBlob],'freccette.png',{type:'image/png'})],text:shareTxt})}catch(_){}
  });
  $('shCopy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(shareTxt);toast('Copiato: incollalo dove vuoi')}catch(_){toast('Copia non riuscita: tieni premuto sul link per copiarlo')}
  });
  $('shDl').addEventListener('click',()=>{const a=document.createElement('a');a.href=$('shareImg').src;a.download='freccette.png';a.click()});

  return {daily,dot,streak,openDaily,playDaily,dailyNote,compare,shareResult};
})();
