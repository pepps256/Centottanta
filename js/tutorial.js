/* Tutorial interattivo: aspetta i gesti veri del giocatore */
const Tutorial=(()=>{
  let step=-1,lands=0,lastMsg='';
  const hand=$('hand');
  function coach(t,s,btns=[],last){
    $('coach').classList.add('on');$('coachT').textContent=t;$('coachS').textContent=s||'';
    if(!last) btns=[...btns,['Salta',end,true]];
    $('coachB').innerHTML=btns.map((b,i)=>`<button type="button" class="btn${b[2]?' ghost':''}" data-i="${i}">${b[0]}</button>`).join('');
    $('coachB').onclick=e=>{const b=e.target.closest('button');if(b) btns[+b.dataset.i][1]()};
  }
  function showHand(kind){
    hand.className=kind?'on'+(kind==='flick'?' flick':''):'';
    hand.style.top=(cy-28)+'px';
  }
  function go(n,d){
    step=n;if(S) S.hl=n===6?1:0;
    if(n===0) coach('Benvenuto al bancone!','Ti insegno a lanciare in tre mosse.',[['Inizia',()=>go(1)]]);
    if(n===1){coach('Appoggia il dito sul bersaglio e tienilo giù.','Puoi toccare in qualsiasi punto della zona di gioco.');showHand('press')}
    if(n===2){coach('Vedi il mirino sopra il dito? Portalo sul 20, in alto.','Trema un po’: è la tua mano. Le freccette pesanti tremano meno.');showHand(null)}
    if(n===3){coach('Ora scorri veloce verso l’alto e lascia andare.','La freccetta parte da dove mira il mirino quando inizi a scorrere.');showHand('flick')}
    if(n===4){
      showHand(null);
      const fb=lastMsg==='Lancio debole'?'Era un po’ piano: la prossima scorri più veloce.':lastMsg==='Troppo forte'?'Era troppo forte: scorri un po’ più piano.':'Lancio perfetto.';
      coach(d.l==='Fuori'?'Fuori bersaglio, capita!':'Preso: '+d.l+'!',fb+' Tira le altre freccette del turno.');
    }
    if(n===5) coach('Ogni turno sono 3 freccette.','Tocca il tuo nome in alto per cambiare freccette. Se alzi il dito senza scorrere in alto, la freccetta non parte.',[['Avanti',()=>go(6)]]);
    if(n===6) coach('Si parte da 501 e si scende: vince chi arriva a zero.','L\'anello interno vale il triplo. L\'ultima freccetta deve prendere un doppio, cioè l\'anello acceso, o il centro rosso.',[['Avanti',()=>go(7)]]);
    if(n===7) coach('In «Gioca» trovi partita veloce, allenamenti e amici. In «Oggi» la sfida del giorno, in «Tornei» si va dal bar al Mondiale.','Buon divertimento!',[['Gioca',end]],true);
  }
  on('aimstart',()=>{if(step===1) go(2)});
  on('aimmove',()=>{if(step===2) go(3)});
  on('nothrow',x=>{if(step>=1&&step<=3){go(3);$('coachS').textContent=x?.slow?'La direzione è giusta, ma era troppo piano: scorri più veloce.':'Devi scorrere verso l’alto prima di staccare il dito.'}});
  on('throw',d=>{lastMsg=d.msg});
  on('land',({d})=>{
    if(!S||S.cfg.kind!=='tutorial'||step<1||step>4) return;
    lands++;
    if(lands>=3) setTimeout(()=>go(5),900);
    else go(4,d);
  });
  on('newgame',G=>{if(G.cfg.kind!=='tutorial'&&step>=0){step=-1;$('coach').classList.remove('on');showHand(null)}});
  function start(){
    lands=0;lastMsg='';
    newGame({mode:'501',kind:'tutorial',names:[SET.me],darts:[Screens.myDart()]});
    go(0);
  }
  function end(){
    step=-1;$('coach').classList.remove('on');showHand(null);
    SET.tut=true;saveSet();
    if(S&&S.cfg.kind==='tutorial') App.defaultGame();
  }
  return {start,end};
})();
