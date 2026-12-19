/* Finestre: menu, partita veloce, freccette, riepilogo, statistiche, allenamento, carriera, impostazioni */
const Screens=(()=>{
  const open=id=>{$(id).classList.add('open');const f=$(id).querySelector('.sheet');f&&(f.scrollTop=0)};
  const close=id=>$(id).classList.remove('open');
  document.addEventListener('click',e=>{
    const c=e.target.closest('[data-close]');if(c){c.closest('.modal').classList.remove('open');return}
    if(e.target.classList.contains('modal')&&!['sum','chal'].includes(e.target.id)) e.target.classList.remove('open');
  });
  const me=()=>Prof.get(SET.me);
  const myDart=()=>{const d=me().dart;return d&&Prof.isUnlocked(d)?d:'tricolore'};

  /* ---------- gioca e menu ---------- */
  const tileHTML=ts=>ts.map(t=>`<button type="button" class="tile${t.hot?' hot':''}" data-t="${t.id}"><b>${t.b}</b><span>${esc(t.s)}</span></button>`).join('');
  function playMenu(){
    const today=Social.daily(),played=me().daily[today.day];
    $('playTiles').innerHTML=tileHTML([
      {id:'quick',b:'Partita veloce',s:'501 o 301, con amici o CPU'},
      {id:'career',b:'Carriera',s:`${me().career} di ${OPP.length} avversari battuti`},
      {id:'train',b:'Allenamento',s:'Tripli, doppi, chiusure e Bull'},
      {id:'daily',b:'Sfida del giorno',s:played?(played.v==null?(S&&!S.done&&S.cfg.kind==='daily'&&S.cfg.day===today.day?'In corso':'Tentativo usato'):'Fatta: '+fmtScore(tById(played.t)||today.t,played.v))+' · nuova alle '+RESET_H+':00':tName(today.t.id,today.par)+' · 12 freccette, un tentativo',hot:!played}
    ]);
    open('gioca');
  }
  function menu(){
    const tiles=[
      {id:'friend',b:'Sfida un amico',s:'Un link con il punteggio da battere'},
      {id:'stats',b:'Tutti i giocatori',s:'Le statistiche degli altri profili'},
      {id:'darts',b:'Le tue freccette',s:`${DARTS.filter(d=>Prof.isUnlocked(d.id)).length} di ${DARTS.length} sbloccate`},
      {id:'settings',b:'Impostazioni',s:'Ambientazione, suoni, tutorial'},
      {id:'xfer',b:'Trasferisci dati',s:'Statistiche da un\'app all\'altra'}
    ];
    if(App.canInstall()) tiles.push({id:'install',b:'Installa l\'app',s:'Icona sulla schermata Home'});
    $('tiles').innerHTML=tileHTML(tiles);
    open('menu');
  }
  $('menuBtn').addEventListener('click',()=>{Sound.init();closeAll();menu()});
  $('playBtn').addEventListener('click',()=>{Sound.init();closeAll();playMenu()});
  $('meBtn').addEventListener('click',()=>{Sound.init();closeAll();myProfile()});
  const onTile=e=>{
    const t=e.target.closest('.tile')?.dataset.t;if(!t) return;
    close('menu');close('gioca');
    ({me:myProfile,quick:setup,career,train,daily:Social.openDaily,friend:Social.openFriend,stats:profiles,
      darts:()=>pick(myDart(),SET.me,id=>{me().dart=id;Prof.save();if(S&&!S.done){const i=S.P.findIndex(p=>!p.cpu&&p.name===SET.me);if(i>=0){S.P[i].dart=id;render();save()}}}),
      settings,install:App.install,xfer:()=>Transfer.open()})[t]();
  };
  $('tiles').addEventListener('click',onTile);$('playTiles').addEventListener('click',onTile);

  /* ---------- partita veloce ---------- */
  function drawNames(){
    const n=+document.querySelector('input[name=np]:checked').value;
    const old=[...$('names').querySelectorAll('.nm')].map(i=>i.value),oc=[...$('names').querySelectorAll('.cb')].map(i=>i.checked),od=[...$('names').querySelectorAll('.dbtn')].map(b=>b.dataset.d);
    const base=S&&S.cfg.kind==='quick'?S:null,cur=base?base.cfg.names:[SET.me,'CPU'],cc=base?base.cfg.cpu:[false,true],cd=base?base.P.map(p=>p.dart):[myDart(),'laguna'];
    $('names').innerHTML=Array.from({length:n},(_,i)=>{
      const D=dById(od[i]??cd[i])||DARTS[i%3];
      return `<div class="nr"><input class="nm" id="name${i}" maxlength="14" aria-label="Nome giocatore ${i+1}" value="${esc(old[i]??cur[i]??'Giocatore '+(i+1))}"><button type="button" class="dbtn" id="dart${i}" data-d="${D.id}" style="background:${swatch(D)}" title="Freccette: ${D.n}" aria-label="Freccette del giocatore ${i+1}: ${D.n}"></button><label class="chk"><input type="checkbox" class="cb" id="cpu${i}"${(oc[i]??cc[i])?' checked':''}>CPU</label></div>`;
    }).join('');
    for(let i=0;i<n;i++) rndDart(i);
    sync();
  }
  /* la CPU in partita veloce pesca le freccette a caso: il suo pulsante mostra un punto di domanda */
  function rndDart(i){
    const b=$('dart'+i),on=$('cpu'+i).checked,D=dById(b.dataset.d);
    b.classList.toggle('rnd',on);b.disabled=on;b.textContent=on?'?':'';
    b.style.background=on?'':swatch(D);
    b.title=on?'Freccette a caso a ogni partita':'Freccette: '+D.n;
    b.setAttribute('aria-label',on?'Freccette della CPU: a caso a ogni partita':'Freccette del giocatore '+(i+1)+': '+D.n);
  }
  function sync(){
    $('diffNote').hidden=!$('d0').checked;
    $('lvlF').style.display=$('names').querySelector('.cb:checked')?'':'none';
    const lg=+document.querySelector('input[name=legs]:checked').value,st=+document.querySelector('input[name=sets]:checked').value;
    $('fmtNote').textContent=st>1?`Ogni set va a chi vince prima ${lg} leg; la partita a chi vince prima ${st} set.`:lg>1?`Vince chi arriva prima a ${lg} leg (al meglio di ${2*lg-1}).`:'Una sola leg: chi chiude per primo vince.';
  }
  function setup(){
    const c=S&&S.cfg.kind==='quick'?S.cfg:{mode:'501',names:[SET.me,'CPU'],dout:true,diff:1,lvl:1,legs:1,sets:1};
    $(c.mode==='301'?'m301':'m501').checked=true;
    $('np'+c.names.length).checked=true;$('dout').checked=c.dout!==false;$('d'+(c.diff??1)).checked=true;$('l'+(c.lvl??1)).checked=true;
    $('lg'+(c.legs||1)).checked=true;$('st'+(c.sets||1)).checked=true;
    $('names').innerHTML='';drawNames();
    open('setup');
  }
  $('npl').addEventListener('change',drawNames);
  $('sf').addEventListener('change',sync);
  $('names').addEventListener('change',e=>{
    const c=e.target;if(!c.classList.contains('cb')) return;
    const i=+c.id.slice(3),nm=$('name'+i);rndDart(i);
    if(c.checked&&/^Giocatore \d$/.test(nm.value)) nm.value='CPU';
    else if(!c.checked&&nm.value==='CPU') nm.value='Giocatore '+(i+1);
  });
  $('names').addEventListener('click',e=>{
    const b=e.target.closest('.dbtn');if(!b) return;
    const i=+b.id.slice(4);
    pick(b.dataset.d,$('name'+i).value.trim()||'Giocatore '+(i+1),id=>{const D=dById(id);b.dataset.d=id;b.style.background=swatch(D);b.title='Freccette: '+D.n;b.setAttribute('aria-label','Freccette del giocatore '+(i+1)+': '+D.n)},{cpu:$('cpu'+i).checked});
  });
  $('sf').addEventListener('submit',e=>{
    e.preventDefault();
    const q=s=>[...$('names').querySelectorAll(s)];
    const names=q('.nm').map((i,k)=>i.value.trim()||'Giocatore '+(k+1)),cpu=q('.cb').map(c=>c.checked),darts=q('.dbtn').map(b=>b.dataset.d);
    const val=n=>+document.querySelector(`input[name=${n}]:checked`).value,lvl=val('lvl');
    newGame({mode:document.querySelector('input[name=mode]:checked').value,kind:'quick',names,cpu,darts,ai:cpu.map(c=>c?LVL[lvl]:null),lvl,
      legs:val('legs'),sets:val('sets'),dout:$('dout').checked,diff:val('diff')});
  });

  /* ---------- scelta freccette ---------- */
  let pickCb=null;
  function pick(cur,who,cb,opt={}){
    pickCb=cb;$('pickFor').textContent='Per '+who+'.';
    const bar=(l,v)=>`<span>${l}</span><i><b style="width:${Math.round(v)}%"></b></i>`;
    $('plist').innerHTML=DARTS.map(D=>{
      const lock=!opt.cpu&&!Prof.isUnlocked(D.id);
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
    const i=+b.dataset.i,p=S.P[i];
    pick(p.dart,p.name,id=>{p.dart=id;if(!p.cpu){Prof.get(p.name).dart=id;Prof.save()}render();save();toast(p.name+': '+dById(id).n)},{cpu:p.cpu});
  });

  /* ---------- riepilogo di fine partita ---------- */
  const fig=(v,l,big)=>`<div class="fig${big?' big':''}"><b>${v}</b><span>${l}</span></div>`;
  const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
  let lastRec=null;
  function summary(G,rec){
    lastRec=rec;
    const c=G.cfg;let body='',title,sub='';
    const dots=G.P.flatMap((p,i)=>p.st.heat.map(([x,y])=>({x,y,c:dById(p.dart).fl[0]})));
    if(c.mode==='train'){
      const t=tById(c.sub),p=G.P[0];
      title=tName(t.id,c.par);sub=rec.isRecord?'Nuovo record personale!':rec.best!=null?'Il tuo record: '+fmtScore(t,rec.best):'';
      body+=`<div class="figs">${fig(fmtScore(t,rec.res),c.kind==='daily'?'risultato di oggi':'risultato',true)}${fig(p.st.darts,'freccette')}${t.rec===false?'':fig(fmtScore(t,rec.best),'record')}</div>`;
      if(c.kind==='challenge'&&c.chal) body+=Social.compare(t,rec.res,c.chal);
      if(c.kind==='daily') body+=Social.dailyNote(rec);
    }else{
      const w=G.P[G.winner];
      title=w.name+(G.P.length>1?' vince!':' ha chiuso!');
      if(c.kind==='career'){const o=OPP[c.opp];sub=w.cpu?'«'+o.win+'»':'«'+o.lose+'»'}
      else if(c.legs>1||c.sets>1) sub=G.P.map(p=>esc(p.name)+' '+(c.sets>1?p.sets+' set':p.legsTotal||0)).join(' · ')+(c.sets>1?'':' leg');
      for(const [i,p] of G.P.entries()){
        const st=p.st,D=dById(p.dart);
        body+=`<div class="pblock"><h3><i style="background:${swatch(D)}"></i>${esc(p.name)}</h3><div class="figs">`;
        body+=fig(avg(p),'media 3 freccette')+fig(st.best,'miglior turno')+fig(st.t180,'180')+fig(st.t140+st.t180,'140+')+fig(pct(st.dHit,st.dAtt),'doppi ('+st.dHit+'/'+st.dAtt+')')+fig(st.hiCo||'–','chiusura max')+fig(st.td,'freccette');
        body+='</div></div>';
      }
      if(rec.careerUp&&c.opp+1<OPP.length) body+=`<p class="note">Hai battuto ${esc(OPP[c.opp].n)}. Prossimo avversario: <b>${esc(OPP[c.opp+1].n)}</b>.</p>`;
      if(rec.careerUp&&c.opp+1===OPP.length) body+='<p class="note"><b>Hai battuto la Leggenda: la carriera è tua!</b></p>';
      body+=turnTable(G);
    }
    if(rec.unlocked?.length) body+=`<p class="note">Freccette sbloccate: <b>${rec.unlocked.map(id=>dById(id).n).join(', ')}</b>.</p>`;
    body+='<h3>Dove sono finite le freccette</h3><canvas class="heat" id="sumHeat" width="10" height="10"></canvas>';
    if(rec.easy) body='<p class="note">Partita con la <b>mano ferma</b>: non conta nelle statistiche e non sblocca freccette.</p>'+body;
    $('sumT').textContent=title;$('sumSub').innerHTML=sub;$('sumBody').innerHTML=body;
    $('sumAgain').style.display=c.kind==='daily'?'none':'';
    $('sumAgain').textContent=c.mode==='train'?'Riprova':c.kind==='career'&&rec.careerUp&&c.opp+1<OPP.length?'Prossimo avversario':'Rivincita';
    open('sum');
    const hc=$('sumHeat'),img=mapCanvas(Math.round(hc.clientWidth||300),{dots});
    hc.replaceWith(Object.assign(img,{className:'heat',id:'sumHeat'}));
  }
  function turnTable(G){
    const n=G.P.length,rows=[];let leg=0,row=null,k=0;
    for(const l of G.log){
      if(l.leg!==leg){leg=l.leg;if(row)rows.push(row);row=null;if(G.leg>1)rows.push(`<tr><th colspan="${n+1}">Leg ${leg}</th></tr>`);k=0}
      if(!row||row.filled.has(l.p)){if(row)rows.push(row);row={k:++k,cells:Array(n).fill(''),filled:new Set()}}
      row.cells[l.p]=`<td${l.bust?' class="bust"':''}>${l.bust?'sballato':l.tot}${l.rem!=null?' <span style="opacity:.6">('+l.rem+')</span>':''}</td>`;row.filled.add(l.p);
    }
    if(row) rows.push(row);
    const html=rows.map(r=>typeof r==='string'?r:`<tr><td>${r.k}</td>${r.cells.map(c=>c||'<td></td>').join('')}</tr>`).join('');
    return `<h3>Turno per turno</h3><div class="scroll"><table><thead><tr><th>Turno</th>${G.P.map(p=>`<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${html}</tbody></table></div>`;
  }
  $('sumAgain').addEventListener('click',()=>{
    const c=S.cfg;
    if(c.kind==='career'&&lastRec?.careerUp&&c.opp+1<OPP.length) return startCareer(c.opp+1);
    newGame(JSON.parse(JSON.stringify(c)));
  });
  /* esci: chiude il riepilogo e torna al bersaglio con una partita pronta, come all'apertura dell'app */
  $('sumMenu').addEventListener('click',()=>{close('sum');App.defaultGame()});
  $('sumX').addEventListener('click',()=>$('sumMenu').click());
  $('sumShare').addEventListener('click',()=>Social.shareResult(S,lastRec));

  /* ---------- statistiche ---------- */
  function profiles(){
    /* il tuo profilo ha il suo tasto in alto: qui solo gli altri giocatori */
    const me=SET.me.toLowerCase(),L=Prof.list().filter(P=>P.name.toLowerCase()!==me);
    $('profList').innerHTML=L.length?L.map(P=>{
      const g=P.g,a=g.darts?(g.pts/g.darts*3).toFixed(1):'–',D=dById(P.dart)||DARTS[0];
      return `<button type="button" class="li" data-n="${esc(P.name)}"><i style="width:14px;height:14px;border-radius:50%;flex:none;background:${swatch(D)}"></i><span class="gr"><b>${esc(P.name)}</b><span>${g.games} partite · ${g.wins} vinte · ${g.t180} da 180</span></span><em>${a}</em></button>`;
    }).join(''):'<p class="note">Ancora nessun altro giocatore. Quando giochi con un amico sullo stesso telefono, qui trovi il suo profilo. Le tue statistiche sono nel tuo profilo, con l\'icona in alto.</p>';
    open('prof');
  }
  $('profList').addEventListener('click',e=>{const b=e.target.closest('.li');if(b) detail(b.dataset.n)});
  let detName='';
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
  function statsHTML(P,pre){
    const g=P.g;
    const a=g.darts?(g.pts/g.darts*3).toFixed(1):'–';
    const hist=P.hist.slice(-30),heatTot=Object.values(P.heat).reduce((s,n)=>s+n,0);
    const top=Object.entries(P.heat).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([l,n])=>`${l} (${Math.round(n/heatTot*100)}%)`).join(', ');
    let h=`<div class="figs">${fig(a,'media 3 freccette in carriera',true)}${fig(g.games+' / '+g.wins,'partite / vinte')}${fig(g.t180,'180')}${fig(g.t140,'140+')}${fig(g.t100,'100+')}${fig(pct(g.dHit,g.dAtt),'doppi centrati')}${fig(g.hiCo||'–','chiusura max')}${fig(g.bestLeg||'–','miglior leg a 501 (freccette)')}${fig(g.best||'–','miglior turno')}</div>`;
    h+=last5(P,g);
    h+=`<h3>Colpi da leggenda</h3><div class="figs legend">${fig(g.fish||0,'Big Fish<br><small>chiusura da 170: T20 · T20 · Bull</small>')}${fig(g.nine||0,'9 darter<br><small>leg da 501 in 9 freccette</small>')}</div>`;
    h+=`<h3>La tua media, partita per partita</h3>`;
    h+=hist.length>1?`<svg class="chart" id="${pre}Chart" role="img" aria-label="Media 3 freccette nelle ultime ${hist.length} partite"></svg><p class="note" id="${pre}Tip">Tocca il grafico per vedere ogni partita.</p>`:'<p class="note">Il grafico compare dopo due partite a 501 o 301.</p>';
    h+=`<h3>Dove colpisci</h3>`+(heatTot?`<canvas class="heat" id="${pre}Heat" width="10" height="10"></canvas><p class="note">Più è acceso, più spesso colpisci lì. I settori più colpiti: ${esc(top)}.</p>`:'<p class="note">Nessun tiro registrato.</p>');
    h+=`<h3>Allenamenti</h3><div class="lst">${TRAIN.map(t=>`<div class="li"><span class="gr"><b>${t.n}</b></span><em>${fmtScore(t,P.train[t.id]??null)}</em></div>`).join('')}</div>`;
    const dn=Object.values(P.daily).filter(x=>x.v!=null).length;
    h+=`<h3>Sfide del giorno</h3><div class="figs">${fig(dn,'sfide giocate')}${LAMPO.filter(t=>t.rec!==false).map(t=>fig(fmtScore(t,P.train[t.id]??null),'record '+t.n)).join('')}</div>`;
    h+=`<h3>Carriera</h3><div class="figs">${fig(P.career+' / '+OPP.length,'avversari battuti')}</div>`;
    if(P.hist.length) h+=`<h3>Ultime partite</h3><div class="scroll"><table class="hist"><thead><tr><th>Data</th><th>Esito</th><th>Gioco</th><th>Contro</th><th>Media</th></tr></thead><tbody>${P.hist.slice(-10).reverse().map(r=>`<tr class="${r.w?'w':'l'}"><td>${new Date(r.d).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}</td><td class="${r.w?'win':'loss'}">${r.w?'Vinta':'Persa'}</td><td>${r.m}</td><td class="vs">${esc(r.vs||'—')}</td><td>${r.avg}</td></tr>`).join('')}</tbody></table></div>`;
    return h;
  }
  /* grafico e mappa vanno disegnati quando la finestra è aperta e ha una larghezza */
  function mountStats(P,pre){
    const hc=$(pre+'Heat');if(hc) hc.replaceWith(Object.assign(mapCanvas(Math.round(hc.clientWidth||300),{heat:P.heat}),{className:'heat',id:pre+'Heat'}));
    const svg=$(pre+'Chart');if(svg) chart(svg,P.hist.slice(-30),$(pre+'Tip'));
  }
  function detail(name){
    const P=Prof.get(name);detName=P.name;
    if(P.name.toLowerCase()===SET.me.toLowerCase()){close('prof');return myProfile()}
    $('pdName').textContent=P.name;$('pdBody').innerHTML=statsHTML(P,'pd');
    $('pdDel').textContent='Elimina profilo';$('pdDel').dataset.armed='';
    close('prof');open('pdet');mountStats(P,'pd');
  }
  function chart(svg,hist,tip){
    const draw=()=>{
      const w=svg.clientWidth||320,h=180,l=34,r=10,t=14,b=22;
      const vals=hist.map(x=>x.avg),lo=Math.max(0,Math.floor((Math.min(...vals)-5)/10)*10),hi=Math.ceil((Math.max(...vals)+5)/10)*10;
      const X=i=>l+(hist.length===1?0:i*(w-l-r)/(hist.length-1)),Y=v=>t+(1-(v-lo)/(hi-lo||1))*(h-t-b);
      const ticks=[lo,(lo+hi)/2,hi];
      let s=ticks.map(v=>`<line x1="${l}" x2="${w-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end">${Math.round(v)}</text>`).join('');
      s+=`<text x="${l}" y="${h-4}">${hist.length} partite fa</text><text x="${w-r}" y="${h-4}" text-anchor="end">ultima</text>`;
      s+=`<polyline fill="none" stroke="var(--cream)" stroke-width="2" stroke-linejoin="round" points="${hist.map((x,i)=>X(i)+','+Y(x.avg)).join(' ')}"/>`;
      s+=hist.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.avg)}" r="4" fill="${x.w?'var(--win)':'var(--loss)'}" stroke="var(--sheet)" stroke-width="2"/>`).join('');
      s+=`<line id="cx" y1="${t}" y2="${h-b}" stroke="var(--dim)" stroke-dasharray="3 3" visibility="hidden"/>`;
      svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=s;
      svg.onpointermove=svg.onpointerdown=e=>{
        const rc=svg.getBoundingClientRect(),xx=(e.clientX-rc.left)*w/rc.width;
        const i=Math.max(0,Math.min(hist.length-1,Math.round((xx-l)/((w-l-r)/Math.max(1,hist.length-1)))));
        const ln=svg.querySelector('#cx');ln.setAttribute('x1',X(i));ln.setAttribute('x2',X(i));ln.setAttribute('visibility','visible');
        const x=hist[i];tip.className='note '+(hist[i].w?'win':'loss');tip.textContent=`${new Date(x.d).toLocaleDateString('it-IT',{day:'numeric',month:'long'})} · ${x.m} contro ${x.vs||'nessuno'} · media ${x.avg} · ${x.w?'vinta':'persa'}`;
      };
    };
    draw();
    const chartObs=new ResizeObserver(draw);chartObs.observe(svg);
  }
  /* ---------- il tuo profilo ---------- */
  function myProfile(){
    const P=me(),D=dById(myDart())||DARTS[0];
    $('meAv').textContent=(P.name[0]||'?').toUpperCase();$('meAv').style.background=D.fl[0];$('meAv').style.color=D.id==='dolomiti'?'#24170f':'#fff';
    $('meTitle').textContent=P.name;
    $('meSince').textContent='Giochi dal '+new Date(P.created).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
    $('meName').value=P.name;$('meMsg').textContent='';
    $('meDart').innerHTML=`<span style="width:150px;flex:none">${dartSVG(D)}</span><span><b style="font:400 18px var(--slab);color:var(--cream)">${D.n}</b><br><span class="note" style="margin:0">${D.g} g · ${esc(D.d)}</span></span>`;
    $('meStats').innerHTML='<h3>Le tue statistiche</h3>'+statsHTML(P,'me');
    open('me');mountStats(P,'me');
  }
  function rename(){
    const v=$('meName').value.trim(),old=SET.me,msg=$('meMsg');
    if(!v){msg.textContent='Scrivi un nome.';return}
    if(v===old){msg.textContent='È già il tuo nome.';return}
    if(/^cpu$/i.test(v)){msg.textContent='Questo nome è riservato agli avversari CPU.';return}
    if(Prof.rename(old,v)==='exists'){msg.textContent='C\'è già un profilo che si chiama '+v+': scegli un altro nome.';return}
    SET.me=v;saveSet();
    if(S){S.P.forEach(p=>{if(!p.cpu&&p.name===old)p.name=v});if(S.cfg.names)S.cfg.names=S.cfg.names.map(n=>n===old?v:n);render();save()}
    myProfile();toast('Ora ti chiami '+v);
  }
  $('meSave').addEventListener('click',rename);
  $('meName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rename()}});
  $('meDartBtn').addEventListener('click',()=>pick(myDart(),SET.me,id=>{
    me().dart=id;Prof.save();
    if(S&&!S.done){const i=S.P.findIndex(p=>!p.cpu&&p.name===SET.me);if(i>=0){S.P[i].dart=id;render();save()}}
    myProfile();
  }));
  $('pdBack').addEventListener('click',()=>{close('pdet');profiles()});
  $('pdDel').addEventListener('click',e=>{
    const b=e.currentTarget;
    if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Tocca di nuovo per eliminare';return}
    Prof.remove(detName);close('pdet');profiles();
  });

  /* ---------- allenamento ---------- */
  function train(){
    const P=me();
    $('trainSub').textContent='Si gioca da soli, con il profilo di '+SET.me+'. I record restano nelle statistiche.';
    $('trainList').innerHTML=TRAIN.map(t=>`<button type="button" class="li" data-t="${t.id}"><span class="gr"><b>${t.n}</b><span>${t.d}</span></span><em>${fmtScore(t,P.train[t.id]??null)}</em></button>`).join('');
    open('train');
  }
  $('trainList').addEventListener('click',e=>{const b=e.target.closest('.li');if(b) startTraining(b.dataset.t,{kind:'train'})});
  function startTraining(sub,extra){newGame(Object.assign({mode:'train',sub,names:[SET.me],darts:[myDart()],diff:SET.diff??1},extra))}

  /* ---------- carriera ---------- */
  function career(){
    const done=me().career;$('carReset').style.display=done?'':'none';
    $('oppList').innerHTML=OPP.map((o,i)=>{
      const st=i<done?'done':i===done?'next':'lock';
      return `<button type="button" class="opp ${st}" data-i="${i}"${st==='lock'?' disabled':''}><span class="av" style="background:${o.col}">${o.n.replace(/^(Il|La|Nonno) /,'')[0]}</span><span><b>${esc(o.n)}</b><span>${st==='lock'?'Batti prima '+esc(OPP[i-1].n):esc(o.bio)}</span></span><span class="lv">${st==='done'?(o.f?'battuta':'battuto'):'media '+o.avg}<br>al meglio di ${2*o.legs-1}</span></button>`;
    }).join('');
    open('career');
  }
  /* ricomincia da capo: serve un secondo tocco per confermare */
  let resetArm=0;
  $('carReset').addEventListener('click',()=>{
    const b=$('carReset');
    if(!resetArm){b.textContent='Tocca ancora per confermare';resetArm=setTimeout(()=>{resetArm=0;b.textContent='Ricomincia la carriera'},3000);return}
    clearTimeout(resetArm);resetArm=0;b.textContent='Ricomincia la carriera';
    me().career=0;Prof.save();career();toast('Carriera azzerata');
  });
  $('oppList').addEventListener('click',e=>{const b=e.target.closest('.opp');if(b&&!b.disabled) startCareer(+b.dataset.i)});
  function startCareer(i){
    const o=OPP[i];
    newGame({mode:'501',kind:'career',opp:i,dout:true,legs:o.legs,sets:1,names:[SET.me,o.n],cpu:[false,true],darts:[myDart(),o.dart],ai:[null,o],diff:SET.diff??1});
    setTimeout(()=>toast(o.n+': «'+o.bio+'»'),1400);
  }

  /* ---------- impostazioni ---------- */
  function settings(){
    $('env'+SET.env).checked=true;
    $('oSnd').checked=SET.snd;$('oVib').checked=SET.vib;$('oWake').checked=SET.wake;
    $('appVer').textContent='Versione '+APP_VER;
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

  function closeAll(){document.querySelectorAll('.modal.open').forEach(m=>m.classList.remove('open'))}
  return {open,close,closeAll,menu,playMenu,myProfile,setup,summary,pick,profiles,train,career,startCareer,startTraining,settings,myDart};
})();
const closeAll=()=>Screens.closeAll();
