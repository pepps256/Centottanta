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
  const fig=(v,l)=>`<div class="fig"><b>${v}</b><span>${l}</span></div>`;
  function myDailyHTML(P){
    const st=streak(P),res=Object.values(P.daily).filter(x=>x.v!=null);
    let h=`<h3>La tua serie</h3><div class="figs b3">${fig(st.cur,st.cur===1?'giorno di fila':'giorni di fila')}${fig(st.best,'serie più lunga')}${fig(st.n,'sfide giocate')}</div>`;
    h+=`<details class="achd sm"><summary>I tuoi record <em>${LAMPO.filter(t=>res.some(x=>x.t===t.id)).length} / ${LAMPO.length} giocate</em></summary><div class="lst">${LAMPO.map(t=>{const n=res.filter(x=>x.t===t.id).length;
      return `<div class="li"><span class="gr"><b>${esc(t.n)}</b><small>${t.rec===false?'bersaglio diverso ogni giorno · ':''}${n?'giocata '+(n===1?'una volta':n+' volte'):'mai giocata'}</small></span><em>${t.rec===false?'—':fmtScore(t,P.train[t.id]??null)}</em></div>`}).join('')}</div></details>`;
    return h;
  }
  /* pallino rosso sul pulsante quando la sfida di oggi è ancora da giocare */
  function dot(){const b=$('dailyBtn');if(b) b.querySelector('.dot').hidden=!!Prof.get(SET.me).daily[chalKey()]}
  setInterval(dot,60000);
  function openDaily(){
    const {day,t,par}=daily(),P=Prof.get(SET.me),mine0=P.daily[day];
    const mt=mine0&&tById(mine0.t)||t,mine=mine0&&mt===t?mine0:null,old=mine0&&mt!==t; // tentativo di oggi fatto col formato di prima
    const rows=[{name:SET.me,v:mine?mine.v:undefined,me:true},...Cloud.daily(day,t.id)]
      .filter(r=>r.v!=null).sort((a,b)=>better(t,a.v,b.v)?-1:1);
    const nr=nextReset(),left=Math.max(0,nr-Date.now()),hh=Math.floor(left/36e5),mm=Math.floor(left%36e5/6e4);
    const when=nr.getDate()===new Date().getDate()?'oggi':'domani';
    const res=old?fmtScore(mt,mine0.v):!mine?null:mine.v==null?(S&&!S.done&&S.cfg.kind==='daily'&&S.cfg.day===day?'in corso':'abbandonata'):fmtScore(t,mine.v);
    const rec=t.rec===false?null:P.train[t.id]??null;
    $('dailyTop').innerHTML=`<p class="sub">Nuova sfida ${when} alle ${RESET_H}:00 · tra ${hh?hh+' h ':''}${mm} min</p>
      <div class="figs"><div class="fig big dch"><b>${esc(tName(t.id,par))}</b><span>${esc(tDesc(t.id,par))}</span></div>
      ${res!=null?`<div class="fig"><b>${res}</b><span>${old?'il tuo risultato a '+esc(mt.n):'il tuo risultato'}</span></div>`:''}
      ${rec!=null?`<div class="fig"><b>${fmtScore(t,rec)}</b><span>il tuo record</span></div>`:''}</div>`;
    $('dailyBody').innerHTML=`${rows.length?`<h3>Classifica di oggi</h3><div class="lst">${rows.map((r,i)=>`<div class="li${r.me?' me':''}"><em>${i+1}</em><span class="gr"><b>${esc(r.name)}</b></span><em>${fmtScore(t,r.v)}</em></div>`).join('')}</div>`:''}
      ${myDailyHTML(P)}`;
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
      <p class="note"><b>${tie?'Pari! Serve la bella.':win?'Hai vinto la sfida!':'Questa volta vince '+esc(ch.from)+'.'}</b> ${esc(ch.from)} vede il risultato tra i suoi amici.</p>`;
  }

  /* ---------- immagine e testo da condividere ---------- */
  let shareTxt='',shareBlob=null;
  function card(G,rec){
    const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
    const env={pub:['#2e1d12','#1a100a','#e2332f'],garage:['#4b5054','#25282b','#f08a24'],torneo:['#0f4a31','#03140c','#e2332f']}[SET.env]||['#2e1d12','#1a100a','#e2332f'];
    const bg=g.createLinearGradient(0,0,0,1350);bg.addColorStop(0,env[0]);bg.addColorStop(1,env[1]);g.fillStyle=bg;g.fillRect(0,0,1080,1350);
    const glow=g.createRadialGradient(540,860,40,540,860,560);glow.addColorStop(0,'rgba(255,200,130,.25)');glow.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=glow;g.fillRect(0,0,1080,1350);
    const cr='#efe0bb';g.fillStyle=cr;g.textBaseline='alphabetic';
    g.font='400 64px "Alfa Slab One", Georgia, serif';g.fillText('Centottanta',72,120);
    g.font='600 34px Barlow, sans-serif';g.fillStyle='#c9b99a';g.fillText(new Date().toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}),72,172);
    let head,big,line;
    if(G.cfg.mode==='train'){const t=tById(G.cfg.sub);head=(G.cfg.kind==='daily'?'Sfida del giorno · ':'')+tName(t.id,G.cfg.par);big=fmtScore(t,rec.res);line=rec.isRecord?'Nuovo record personale':t.rec===false?'12 freccette, uguali per tutti':'Record: '+fmtScore(t,rec.best)}
    else{const w=G.P[G.winner];head=G.P.length>1?w.name+' vince':w.name+' chiude';big='media '+avg(w);line=G.P.map(p=>p.name+' '+avg(p)).join('  ·  ')+(G.cfg.kind==='career'?'  ·  carriera':'')}
    g.fillStyle=cr;g.font='400 58px "Alfa Slab One", Georgia, serif';let y=wrap(g,head,72,270,936,66);
    g.fillStyle=env[2];g.fillRect(72,y+36,936,150);g.fillStyle='#fff';g.font='400 96px "Alfa Slab One", Georgia, serif';g.fillText(big,104,y+146);
    g.fillStyle='#c9b99a';g.font='600 36px Barlow, sans-serif';y=wrap(g,line,72,y+246,936,44);
    const dots=G.P.filter(p=>!p.cpu).flatMap(p=>p.st.heat.map(([x,y])=>({x,y,c:dById(p.dart).fl[0]})));
    const sz=Math.min(620,1250-(y+40));g.drawImage(mapCanvas(sz,{dots}),540-sz/2,y+40,sz,sz);
    g.fillStyle='#c9b99a';g.font='600 30px Barlow, sans-serif';g.fillText('Riesci a fare meglio?',72,1310);
    return c;
  }
  function wrap(g,txt,x,y,w,lh){let line='',yy=y;for(const word of String(txt).split(' ')){const t=line?line+' '+word:word;if(g.measureText(t).width>w&&line){g.fillText(line,x,yy);line=word;yy+=lh}else line=t}g.fillText(line,x,yy);return yy}
  function shareResult(G,rec){
    if(G.cfg.mode==='train'){
      const t=tById(G.cfg.sub);
      shareTxt=`Ho fatto ${fmtScore(t,rec.res)} a ${tName(t.id,G.cfg.par)}${G.cfg.kind==='daily'?' (sfida del giorno)':''} su Centottanta. Riesci a battermi? ${APP_URL}`;
    }else{
      const w=G.P[G.winner];
      shareTxt=`${w.name} ${G.P.length>1?'vince':'chiude'} a ${modeLabel(G)} su Centottanta con media ${avg(w)}. ${APP_URL}`;
    }
    const c=card(G,rec);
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
