/* Gioco online: due telefoni collegati tramite un "tavolo" su Firebase, aperto con un codice partita.
   Ogni telefono calcola i propri tiri e scrive sul tavolo solo dove finisce la freccetta (pochi byte), appena la lanci:
   la partita è identica sui due telefoni perché ogni tiro viene applicato nello stesso ordine.
   Il tavolo tiene tutti i messaggi della partita, numerati: se cade la linea o si chiude l'app,
   alla riapertura si rilegge da dove ci si era fermati e si riprende dal punto esatto.
   Il tavolo avvisa in tempo reale quando cambia (Cloud.room.watch); in più lo si rilegge ogni tanto, più spesso se il canale non va.
   Niente collegamento diretto tra i telefoni: funziona con qualsiasi rete, anche dati mobili. */
const Net=(()=>{
  const PROTO=2,ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const LEGS=[{v:1,n:'Leg secca'},{v:2,n:'Al meglio di 3'},{v:3,n:'Al meglio di 5'}];
  let view='menu',msg='',inv=null; // inv: nome dell'amico invitato dagli Amici
  let pollT=0,polling=false,lastOk=0,lostShown=false,writing=false,again=false;
  let ses=store.get('net',null); // {v,role,code,opp:{name,dart,fl},gid,me,log:[[giocatore,x,y]…],start,mode,legs,tx:[messaggi miei],rx:messaggi suoi già letti}
  if(ses&&ses.v!==PROTO) ses=null; // partita della versione precedente
  if(ses) lastOk=Date.now(); // all'avvio non si dà la linea per persa prima di aver provato
  let chan=null,chanN=0; // canale in tempo reale e quanti messaggi dell'altro ha portato
  const keep=()=>store.set('net',ses);
  const sel={mode:'501',legs:1};
  const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ABC[b%ABC.length]).join('');
  const oppName=()=>ses?.opp?.name||'il tuo amico';
  const online=()=>!!(S&&S.cfg.kind==='online'&&ses&&S.cfg.gid===ses.gid);
  const live=()=>online()&&!S.done;
  const linkOk=()=>Date.now()-lastOk<12000;
  const mine=()=>ses.role==='host'?'a':'b';

  function setMsg(t){msg=t;if($('net').classList.contains('open')) ui()}
  const errTxt=e=>e&&e.status===403?'Il gioco online non è disponibile in questo momento. Riprova più tardi.'
    :'Non riesco a raggiungere il servizio online. Controlla la connessione e riprova.';

  /* ---------- il tavolo: si scrivono i propri messaggi e si leggono quelli dell'altro ---------- */
  function send(m){if(!ses) return;ses.tx.push(m);keep();flush()}
  async function flush(){
    if(writing){again=true;return}
    const s=ses;if(!s) return;
    writing=true;again=false;
    try{await Cloud.room.put(s.code,mine(),s.tx.map(x=>JSON.stringify(x)));good()}
    catch(e){if(ses===s){if(e.status===404){writing=false;return gone()}again=true;bad();await new Promise(r=>setTimeout(r,2000))}}
    writing=false;
    if(again&&ses===s) flush();
  }
  function start(){listen();if(ses&&!polling){polling=true;poll()}}
  function hang(){chan?.stop();chan=null}
  function stop(){hang();clearTimeout(pollT);polling=false}
  function listen(){
    const s=ses;if(chan||!s||!s.code||document.hidden) return;
    chanN=0;
    chan=Cloud.room.watch(s.code,d=>{
      if(ses!==s) return;
      if(!d){clearTimeout(pollT);polling=true;return poll()} // cancellato: lo conferma la lettura normale
      chanN=theirs(s,d).length;good();take(s,d);
    });
  }
  /* con il canale aperto si rilegge solo per sicurezza; senza, più spesso quando si aspetta un tiro dell'altro. Ferma ad app nascosta */
  const delay=()=>chan?.ok()?4000:!ses.gid?1200:live()?(S.P[S.cur].net?400:2500):3000;
  const theirs=(s,d)=>(s.role==='host'?d.b:d.a)||[];
  function take(s,d){
    const ou=s.role==='host'?d.g:d.h;if(ou&&s.ou!==ou){s.ou=ou;keep()} // l'account dell'altro: serve al testa a testa tra amici
    const other=theirs(s,d);
    while(ses===s&&s.rx<other.length){
      let m=null;try{m=JSON.parse(other[s.rx])}catch(_){}
      s.rx++;keep();onData(m);
    }
  }
  async function poll(){
    clearTimeout(pollT);
    const s=ses;
    if(!s||document.hidden){polling=false;return}
    try{
      const d=await Cloud.room.get(s.code);
      if(ses!==s) return;
      good();
      const n=theirs(s,d).length,c=chan;
      if(c?.ok()&&n>chanN) setTimeout(()=>{if(chan===c&&chanN<n) c.again()},1500); // il canale è rimasto indietro (rete cambiata): si riapre
      take(s,d);
    }catch(e){
      if(ses!==s) return;
      if(e.status===404) return gone();
      bad();
    }
    if(ses===s&&polling) pollT=setTimeout(poll,delay());
    else if(ses!==s) polling=false;
  }
  function good(){
    const was=linkOk();lastOk=Date.now();
    if(lostShown){lostShown=false;if(online()){render();toast('Di nuovo collegati')}}
    else if(!was&&online()) render();
  }
  function bad(){
    if(!lostShown&&live()&&!linkOk()){lostShown=true;render();toast('Connessione persa: riconnessione…')}
  }
  /* il tavolo non c'è più: l'altro ha lasciato la partita */
  function gone(){
    const name=oppName(),was=live(),had=!!(ses&&(ses.opp||ses.gid||ses.role==='guest'));
    stop();ses=null;keep();
    if(inv){inv=null;typeof Cloud!=='undefined'&&Cloud.liveCancel()}
    if(had) toast(name+' ha lasciato la partita',true);
    if(was) setTimeout(()=>App.defaultGame(),1500);
    if($('net').classList.contains('open')){view='menu';setMsg(had?'':'La partita non c\'è più: creane una nuova.')}
  }

  /* ---------- chi crea la partita ---------- */
  async function host(){
    stop();
    const s={v:PROTO,role:'host',code:'',opp:null,gid:0,me:0,log:[],mode:sel.mode,legs:sel.legs,tx:[],rx:0};ses=s;
    let err=null;
    for(let i=0;i<6&&!s.code;i++){
      const c=rnd(4);
      try{await Cloud.room.create(c);s.code=c}
      catch(e){err=e;if(e.status!==409&&e.status!==403) break} // codice già usato: se ne prova un altro
    }
    if(ses!==s) return;
    if(!s.code){ses=null;keep();view=inv?'menu':'create';return setMsg(errTxt(err))}
    keep();view='wait';setMsg(inv?'':'In attesa del tuo amico…');start();
  }
  function startGame(){
    if(!ses||ses.role!=='host'||!ses.opp) return;
    const gid=(ses.gid||0)+1,hi=(gid-1)%2; // a ogni rivincita si alterna chi inizia
    const names=[],darts=[],flags=[];names[hi]=SET.me;darts[hi]=Screens.myDart();flags[hi]=myFlag();names[1-hi]=ses.opp.name;darts[1-hi]=ses.opp.dart;flags[1-hi]=ses.opp.fl||'';
    const m={t:'start',gid,mode:ses.mode,legs:ses.legs,names,darts,flags,hi,bull:ses.opp.b?1:0}; // tiro al centro solo se ce l'hanno tutti e due (dalla v158)
    ses.start=m;send(m);begin(m);
  }

  /* ---------- chi entra con il codice ---------- */
  async function join(code){
    code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(code.length!==4) return setMsg('Il codice ha 4 caratteri.');
    if(ses&&ses.role==='guest'&&ses.code===code){view='joining';if(!ses.gid) setMsg(msg||'Mi collego…');start();return} // già dentro questa partita: un secondo «Entra» non deve chiuderla
    if(ses) leave();
    view='joining';
    setMsg('Mi collego…');
    const s={v:PROTO,role:'guest',code,opp:null,gid:0,me:1,log:[],tx:[],rx:0};ses=s;
    try{
      const d=await Cloud.room.get(code);
      if(ses!==s) return;
      const uid=await Cloud.room.uid();
      if(d.v!==PROTO) throw {txt:'Uno dei due ha una versione vecchia dell\'app: aggiornatela tutti e due e riprovate.'};
      if(d.h===uid) throw {txt:'Questo è il codice della tua partita: mandalo al tuo amico.'};
      if(d.g&&d.g!==uid) throw {txt:'Questa partita ha già due giocatori.'};
      s.ou=d.h;
      s.tx=[{t:'hello',proto:PROTO,b:1,name:SET.me,dart:Screens.myDart(),fl:myFlag()}];
      if(d.g) await Cloud.room.put(code,'b',s.tx.map(x=>JSON.stringify(x)));
      else await Cloud.room.join(code,s.tx.map(x=>JSON.stringify(x)));
      if(ses!==s) return;
      keep();good();setMsg('Collegato: la partita sta per iniziare…');start();
    }catch(e){
      if(ses!==s) return;
      ses=null;keep();view='join';
      setMsg(e.txt||(e.status===404?'Nessuna partita con questo codice: controlla di averlo scritto giusto e che il tuo amico sia ancora nella schermata del codice.'
        :e.status===403?'Questa partita ha già due giocatori.':errTxt(e)));
    }
  }

  /* ---------- messaggi ---------- */
  function onData(m){
    if(!m||typeof m!=='object'||!ses) return;
    switch(m.t){
      case 'hello': // arriva a chi ha creato la partita
        if(ses.role!=='host') return;
        if(m.proto!==PROTO){send({t:'old'});return}
        ses.opp={name:String(m.name||'Amico').slice(0,14),dart:dById(m.dart)?m.dart:'laguna',fl:okFlag(m.fl),b:m.b?1:0};keep();
        if(!ses.gid) startGame();
        break;
      case 'start':
        if(ses.role!=='guest') return;
        ses.opp={name:String(m.names[m.hi]||'Amico').slice(0,14),dart:m.darts[m.hi]};begin(m);break;
      case 'd':
        if(m.g!==ses.gid) return;
        if(m.n===ses.log.length){ses.log.push([m.p,m.x,m.y]);keep();pump()}
        break;
      case 'again':
        if(ses.opp&&dById(m.dart)) ses.opp.dart=m.dart; // può averle cambiate dopo la partita
        if(ses.role==='host'&&(!S||S.done||!online())){toast(oppName()+' vuole la rivincita',true);setTimeout(startGame,900)}
        break;
      case 'chat':if(online()&&m.g===ses.gid&&Number.isInteger(m.i)&&CHAT[m.i]) incoming(m.i);break;
      case 'bye':gone();break;
      case 'old':{const s=ses;stop();ses=null;keep();Cloud.room.del(s.code).catch(()=>{});setMsg('Uno dei due ha una versione vecchia dell\'app: aggiornatela tutti e due e riprovate.');break}
    }
  }
  function begin(m){
    ses.gid=m.gid;ses.start=m;ses.log=[];ses.me=ses.role==='host'?m.hi:1-m.hi;keep();
    if(inv){inv=null;typeof Cloud!=='undefined'&&Cloud.liveCancel()} // l'invito agli amici ha fatto il suo lavoro
    Screens.close('net');
    newGame({mode:m.mode,kind:'online',gid:m.gid,legs:m.legs,sets:1,dout:true,names:m.names,darts:m.darts,flags:(m.flags||[]).map(okFlag),cpu:[false,false],net:m.names.map((_,i)=>i!==ses.me),ou:ses.ou||'',bull:m.bull?1:0});
    setTimeout(()=>{if(!m.bull) toast('Collegato con '+oppName()+' · inizia '+m.names[0],true);else if(S.bull&&!aiming) toast('Tiro al centro',true,'contro '+oppName()+': chi va più vicino al Bull inizia')},300);
  }

  /* ---------- i tiri ---------- */
  const thrown=()=>(S.bn||0)+S.P.reduce((a,p)=>a+p.st.darts,0); // freccette già arrivate sul bersaglio, tiri al centro compresi
  function mineOut(c,x,y){ // un tuo tiro: va nel registro e sul tavolo
    const n=ses.log.length;ses.log.push([c,x,y]);keep();
    send({t:'d',g:ses.gid,n,p:c,x,y});
  }
  on('fly',({x,y})=>{if(live()&&!S.P[S.cur].net&&thrown()===ses.log.length) mineOut(S.cur,x,y)});
  for(const ev of ['land','bull']) on(ev,({d,x,y})=>{if(online()&&!S.P[d.c].net&&thrown()>ses.log.length) mineOut(d.c,x,y)}); // se non era già partito
  /* i tiri dell'avversario si applicano quando qui tocca davvero a lui (dopo la pausa tra un turno e l'altro) */
  function pump(){
    if(!online()||S.done||S.pause||fly) return;
    const done=thrown();if(done>=ses.log.length) return;
    const [p,x,y]=ses.log[done];
    if(p!==S.cur) return;
    fly={x0:W/2,y0:H+40,tx:x,ty:y,t0:Clock.now(),d:reduce?0:240}; // dal basso, come i tuoi tiri e quelli della CPU
  }
  setInterval(pump,120);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) hang();else if(ses){start();if(again) flush()}});
  addEventListener('online',()=>{if(ses){chan?.again();start();flush()}});
  /* all'avvio: una partita online lasciata a metà (app chiusa o ricaricata) riprende da sola */
  function resume(){if(ses&&ses.code){lastOk=Date.now();start()}}
  /* lasciare la partita: si chiude il tavolo e l'altro lo vede */
  function leave(){
    if(!ses) return;
    const s=ses;stop();ses=null;keep();
    Cloud.room.del(s.code).catch(()=>{});
    inv=null;typeof Cloud!=='undefined'&&Cloud.liveCancel();
  }
  on('newgame',s=>{if(ses&&ses.gid&&s.cfg.kind!=='online') leave()}); // un'altra partita chiude quella online
  function rematch(){
    if(!ses) return toast(oppName()+' ha lasciato la partita');
    if(ses.role==='host'){if(ses.opp) startGame()}
    else{send({t:'again',dart:Screens.myDart()});toast('Rivincita chiesta a '+oppName())}
  }

  /* ---------- messaggi rapidi: solo frasi di questa lista (si manda il numero, non il testo). In fondo le nuove, mai cambiare l'ordine ---------- */
  const CHAT=['THEY\'RE BOTH ON NINES','CENTOTTANTAA','MA CHE ROBA È, LA PLAYSTATION?','CHE CIPOLLA CHE HA TIRATO'];
  const CHAT_GAP=3000; // tra un messaggio e l'altro
  let chatAt=0,late=null;
  function chat(i){
    if(!live()||!CHAT[i]) return;
    if(Date.now()-chatAt<CHAT_GAP) return toast('Un attimo, poi puoi mandarne un altro');
    chatAt=Date.now();send({t:'chat',g:ses.gid,i});bubble(i,true);
  }
  /* un messaggio dell'amico: niente se è silenziato; durante il tuo turno aspetta che tu abbia finito di tirare */
  const myTurn=()=>aiming||!!fly||!!S&&!S.done&&!S.pause&&!S.P[S.cur]?.net;
  function incoming(i){
    if(ses.mute) return;
    clearInterval(late);late=null;
    if(!myTurn()) return bubble(i,false);
    const g=ses.gid;late=setInterval(()=>{
      if(online()&&ses.gid===g&&myTurn()) return;
      clearInterval(late);late=null;
      if(online()&&ses.gid===g&&!ses.mute) bubble(i,false);
    },150);
  }
  /* fumetto sopra la scheda di chi l'ha mandato: il bersaglio resta libero */
  function bubble(i,me){
    const k=S.P.findIndex(p=>!!p.net!==me),card=$('players').children[k];if(!card) return;
    const el=$('chatMsg'),r=card.getBoundingClientRect(),right=r.left+r.width/2>innerWidth/2;
    el.innerHTML=`<span class="sr">${esc(me?'Tu':oppName())}: </span>${esc(CHAT[i])}`;
    el.style.bottom=(innerHeight-r.top+1)+'px';
    el.style.left=right?'auto':r.left+'px';el.style.right=right?(innerWidth-r.right)+'px':'auto';
    el.className='show'+(me?' me':'')+(right?' rt':'');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),me?2200:4000);
    if(!me) Sound.fx.chat();
  }
  function pick(open){
    const p=$('chatPick'),b=$('chatBtn');
    p.hidden=!open;b.setAttribute('aria-expanded',open);
    if(open) p.innerHTML=CHAT.map((t,i)=>`<button type="button" class="btn" data-ch="${i}">${esc(t)}</button>`).join('')+
      `<button type="button" class="mute" data-mute role="switch" aria-checked="${!ses?.mute}"><span>Ricevi i messaggi di ${esc(oppName())}</span><i aria-hidden="true"></i></button>`;
  }
  function mute(){
    ses.mute=!ses.mute;keep();
    if(ses.mute){clearInterval(late);late=null;const el=$('chatMsg');if(!el.classList.contains('me')) el.classList.remove('show')}
    chatUI();$('chatPick').querySelector('[data-mute]')?.setAttribute('aria-checked',!ses.mute);
  }
  function chatUI(){const on=live(),b=$('chatBtn');b.hidden=!on;b.classList.toggle('muted',!!(on&&ses.mute));if(!on&&!$('chatPick').hidden) pick(false)}
  $('chatBtn').addEventListener('click',()=>pick($('chatPick').hidden));
  document.addEventListener('pointerdown',e=>{if(!$('chatPick').hidden&&!e.target.closest('#chatPick,#chatBtn')) pick(false)},true); // un tocco altrove la chiude
  $('chatPick').addEventListener('click',e=>{if(e.target.closest('[data-mute]'))return mute();const b=e.target.closest('[data-ch]');if(b){chat(+b.dataset.ch);pick(false)}});

  /* ---------- testi per la partita ---------- */
  const hint=(p,t='sta tirando…')=>linkOk()?'<b>'+esc(p.name)+'</b> '+t:'Connessione con <b>'+esc(p.name)+'</b> persa: riconnessione…';
  const status=()=>ses&&!ses.gid&&ses.role==='host'&&ses.code?'In attesa: codice '+ses.code:live()?'In corso contro '+oppName():'Contro un amico, ognuno sul suo telefono';

  /* ---------- finestra ---------- */
  function ui(){
    let h='';
    if(view==='menu') h=`<div class="col"><button class="btn main" type="button" data-n="menu">Torna agli amici</button></div>`; // solo dopo un avviso: rifiuto, errore, partita chiusa
    else if(view==='create') h=`<fieldset><legend>Gioco</legend><div class="seg">${['501','301'].map(v=>`<label><input type="radio" name="nmode" value="${v}"${sel.mode===v?' checked':''}>${v}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Lunghezza</legend><div class="seg">${LEGS.map(l=>`<label><input type="radio" name="nlegs" value="${l.v}"${sel.legs===l.v?' checked':''}>${l.n}</label>`).join('')}</div></fieldset>
      <div class="col"><button class="btn main" type="button" data-n="host">Crea il codice</button><button class="btn" type="button" data-n="menu">Indietro</button></div>`;
    else if(view==='wait'&&inv) h=`<p class="sub"><b>Invito mandato a ${esc(inv)}</b></p>
      <p class="note">Aspetto che accetti: quando tocca «Entra», la partita parte da sola. L'invito vale 10 minuti.</p>
      <div class="col"><button class="btn" type="button" data-n="cancel">Annulla</button></div>
      ${ses?.code?'<p class="note">Non gli arriva? <button class="lnk" type="button" data-n="share">Mandagli il link</button></p>':''}`;
    else if(view==='wait') h=`<p class="sub">Il codice della partita:</p><div class="ncode" aria-label="Codice ${ses?.code.split('').join(' ')}">${ses?.code||'…'}</div>
      <p class="note">Il tuo amico apre Gioca → Amici e online → Partita a codice e scrive questo. Oppure mandagli il link.</p>
      <div class="col"><button class="btn main" type="button" data-n="share">Manda il link</button><button class="btn" type="button" data-n="cancel">Annulla</button></div>`;
    else if(view==='joining') h=`<p class="sub">Partita <b>${esc(ses?.code||sel.code||'')}</b></p>
      <div class="col"><button class="btn" type="button" data-n="cancel">Annulla</button></div>`;
    else if(view==='join') h=`<p class="sub">Scrivi il codice che vedi sul telefono del tuo amico.</p>
      <div class="nr"><input class="tin ncin" id="nCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Codice della partita" value="${esc(sel.code||'')}"><button class="btn main" type="button" data-n="join">Entra</button></div>
      <div class="col"><button class="btn" type="button" data-n="menu">Indietro</button></div>`;
    const m=`<p class="note" id="netMsg" role="status">${msg}</p>`;$('netBody').innerHTML=view==='menu'?m+h:h+m;
  }
  $('netBody').addEventListener('click',e=>{
    const b=e.target.closest('[data-n]');if(!b) return;
    const a=b.dataset.n;
    if(a==='menu'){Screens.close('net');Cloud.open()}
    else if(a==='host'){
      sel.mode=$('netBody').querySelector('[name=nmode]:checked').value;sel.legs=+$('netBody').querySelector('[name=nlegs]:checked').value;
      setMsg('Creo la partita…');host();
    }
    else if(a==='join'){sel.code=$('nCode').value;join(sel.code)}
    else if(a==='cancel'){leave();Screens.close('net');Cloud.open()}
    else if(a==='share') shareLink();
  });
  $('netBody').addEventListener('input',e=>{if(e.target.id==='nCode'){e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4)}});
  $('netBody').addEventListener('keydown',e=>{if(e.target.id==='nCode'&&e.key==='Enter'){e.preventDefault();sel.code=e.target.value;join(sel.code)}});
  async function shareLink(){
    const url=APP_URL+'#online-'+ses.code,text=(isTu(SET.me)?'Ti sfido':SET.me+' ti sfida')+' a Centottanta: entra con il codice '+ses.code;
    try{if(navigator.share){await navigator.share({text,url});return}}catch(_){return}
    try{await navigator.clipboard.writeText(text+' '+url);toast('Link copiato')}catch(_){toast('Codice: '+ses.code)}
  }
  function open(){
    if(ses&&!ses.gid&&ses.code) view=ses.role==='host'?'wait':'joining';
    else if(!live()){view='create';msg=''}
    ui();Screens.open('net');
  }
  /* invito dagli Amici: crea la partita e restituisce il codice da mandare all'amico */
  async function invite(mode,legs,name){
    if(live()){toast('Sei già in una partita online');return null}
    if(ses) leave();
    sel.mode=mode;sel.legs=legs;inv=name;view='wait';msg='Mando l\'invito…';
    Screens.closeAll();ui();Screens.open('net');
    await host();
    return ses&&ses.role==='host'?ses.code:null;
  }
  function declined(name){if(ses&&!ses.gid&&inv){leave();view='menu';setMsg(esc(name)+' non può giocare adesso.')}} // invito rifiutato: si chiude la partita in attesa
  const legsName=v=>(LEGS.find(l=>l.v===v)||LEGS[0]).n;
  /* link ricevuto: #online-K7Q2 */
  function openJoin(code){view='join';sel.code=code;msg='';ui();Screens.open('net');join(code)}
  const create=()=>{if(live()) return toast('Sei già in una partita online');open()};
  return {code:()=>ses?.code||'',chatUI,create,open,openJoin,invite,declined,legsName,resume,leave,rematch,hint,status,online:()=>online(),live:()=>live()};
})();
