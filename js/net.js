/* Gioco online: due telefoni collegati direttamente con un codice partita (WebRTC, tramite la libreria PeerJS).
   Ogni telefono calcola i propri tiri e manda all'altro solo dove è finita la freccetta (pochi byte):
   la partita è identica sui due telefoni perché ogni tiro viene applicato nello stesso ordine.
   Tutti i tiri della partita stanno in un registro numerato: dopo una caduta di linea i due telefoni
   si scambiano il registro e recuperano i tiri mancanti, così si riprende dal punto esatto. */
const Net=(()=>{
  const PROTO=1,PRE='centottanta-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const LEGS=[{v:1,n:'Leg secca'},{v:2,n:'Al meglio di 3'},{v:3,n:'Al meglio di 5'}];
  let peer=null,conn=null,libP=null,view='menu',msg='',lastRx=0,retryT=0,joinT=0,inv=null; // inv: nome dell'amico invitato dagli Amici
  let ses=store.get('net',null); // {role,code,token,opp:{name,dart},gid,me,log:[[giocatore,x,y]…],start}
  const keep=()=>store.set('net',ses);
  const sel={mode:'501',legs:1};
  /* per le prove: ?peer=local usa un server di aggancio sul computer invece di quello pubblico */
  const opts=()=>/[?&]peer=local/.test(location.search)?{host:location.hostname,port:9000,path:'/c180',secure:false,debug:0}:{debug:0};
  const pid=code=>PRE+code.toLowerCase();
  const rnd=n=>Array.from({length:n},()=>ABC[Math.floor(Math.random()*ABC.length)]).join('');
  const oppName=()=>ses?.opp?.name||'il tuo amico';
  const online=()=>!!(S&&S.cfg.kind==='online'&&ses&&S.cfg.gid===ses.gid);
  const live=()=>online()&&!S.done;

  function lib(){
    if(window.Peer) return Promise.resolve();
    return libP||(libP=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='js/lib/peerjs.min.js';s.onload=ok;s.onerror=()=>{libP=null;ko(new Error('lib'))};document.head.appendChild(s)}));
  }
  function send(m){if(conn&&conn.open){try{conn.send(m)}catch(_){}}}
  function setMsg(t){msg=t;if($('net').classList.contains('open')) ui()}
  function kill(){
    clearTimeout(retryT);clearTimeout(joinT);
    try{conn&&conn.close()}catch(_){}conn=null;
    try{peer&&peer.destroy()}catch(_){}peer=null;
  }
  const ERR={
    'peer-unavailable':'Nessuna partita con questo codice: controlla di averlo scritto giusto e che il tuo amico sia ancora nella schermata del codice.',
    'browser-incompatible':'Questo browser non permette il gioco online.',
    'network':'Non riesco a raggiungere il servizio di collegamento. Controlla la connessione e riprova.',
    'server-error':'Il servizio di collegamento non risponde. Riprova tra poco.',
    'socket-error':'Il servizio di collegamento non risponde. Riprova tra poco.',
    'socket-closed':'Il servizio di collegamento non risponde. Riprova tra poco.'
  };
  function newPeer(id){
    peer=id?new Peer(id,opts()):new Peer(opts());
    peer.on('disconnected',()=>{const p=peer;setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected) try{p.reconnect()}catch(_){}},2000)});
    return peer;
  }

  /* ---------- chi crea la partita ---------- */
  async function host(resume){
    try{await lib()}catch(_){return setMsg('Non riesco a caricare il gioco online. Controlla la connessione e riprova.')}
    kill();
    if(!resume){ses={role:'host',code:rnd(4),token:rnd(10),opp:null,gid:0,me:0,log:[],mode:sel.mode,legs:sel.legs};keep()}
    const p=newPeer(pid(ses.code));
    p.on('open',()=>{if(!resume){view='wait';setMsg('In attesa del tuo amico…')}});
    p.on('connection',c=>{c.on('data',m=>onData(c,m));c.on('close',()=>{if(conn===c){conn=null;lost()}})});
    p.on('error',e=>{
      if(e.type==='unavailable-id'){
        if(resume||ses.gid){retryT=setTimeout(()=>host(true),4000);return} // dopo un ricaricamento il vecchio collegamento si libera da solo
        ses.code=rnd(4);keep();return host(true);
      }
      if(live()){retryT=setTimeout(()=>host(true),4000);return}
      setMsg(ERR[e.type]||'Qualcosa non va con il collegamento. Riprova.');
    });
  }
  function startGame(){
    if(!ses||ses.role!=='host'||!ses.opp) return;
    const gid=(ses.gid||0)+1,hi=(gid-1)%2; // a ogni rivincita si alterna chi inizia
    const names=[],darts=[],flags=[];names[hi]=SET.me;darts[hi]=Screens.myDart();flags[hi]=myFlag();names[1-hi]=ses.opp.name;darts[1-hi]=ses.opp.dart;flags[1-hi]=ses.opp.fl||'';
    const m={t:'start',gid,token:ses.token,mode:ses.mode,legs:ses.legs,names,darts,flags,hi};
    ses.start=m;send(m);begin(m);
  }

  /* ---------- chi entra con il codice ---------- */
  async function join(code,resume){
    code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(code.length!==4) return setMsg('Il codice ha 4 caratteri.');
    try{await lib()}catch(_){return setMsg('Non riesco a caricare il gioco online. Controlla la connessione e riprova.')}
    kill();
    if(!resume){ses={role:'guest',code,token:null,opp:null,gid:0,me:1,log:[]};keep();setMsg('Mi collego…')}
    const p=newPeer();
    p.on('open',()=>connect());
    p.on('error',e=>{
      if(live()||(resume&&ses)){retryT=setTimeout(()=>join(ses.code,true),4000);return}
      clearTimeout(joinT);setMsg(ERR[e.type]||'Qualcosa non va con il collegamento. Riprova.');
    });
  }
  function connect(){
    if(!peer||peer.destroyed||!ses) return;
    const c=peer.connect(pid(ses.code),{reliable:true});
    c.on('open',()=>{bind(c);send({t:'hello',proto:PROTO,name:SET.me,dart:Screens.myDart(),fl:myFlag(),token:ses.token})});
    c.on('data',m=>onData(c,m));
    c.on('close',()=>{if(conn===c){conn=null;lost()}});
    clearTimeout(joinT);
    joinT=setTimeout(()=>{if(conn!==c){try{c.close()}catch(_){}if(live()) retry();else setMsg('Non riesco a collegarmi al telefono del tuo amico. Provate tutti e due con il Wi-Fi, oppure riprovate.')}},15000);
  }

  /* ---------- messaggi ---------- */
  function bind(c){
    if(conn&&conn!==c){try{conn.close()}catch(_){}}
    const again=!conn&&live();conn=c;lastRx=Date.now();clearTimeout(joinT);clearTimeout(retryT);
    if(again){render();toast('Di nuovo collegati')}
  }
  function onData(c,m){
    if(!m||typeof m!=='object') return;
    lastRx=Date.now();
    if(m.t==='hello'){ // arriva a chi ha creato la partita
      if(m.proto!==PROTO){c.send({t:'old'});return}
      const back=ses.token&&m.token===ses.token;
      if(ses.opp&&!back&&live()){c.send({t:'full'});setTimeout(()=>{try{c.close()}catch(_){}},500);return}
      bind(c);
      ses.opp={name:String(m.name||'Amico').slice(0,14),dart:dById(m.dart)?m.dart:'laguna',fl:okFlag(m.fl)};keep();
      if(back&&ses.start) send({t:'resume',start:ses.start,log:ses.log});
      else startGame();
      return;
    }
    if(c!==conn) return;
    switch(m.t){
      case 'start':ses.token=m.token;ses.opp={name:m.names[m.hi],dart:m.darts[m.hi]};begin(m);break;
      case 'resume':
        ses.token=m.start.token;ses.opp={name:m.start.names[m.start.hi],dart:m.start.darts[m.start.hi]};
        if(ses.gid!==m.start.gid||!online()) begin(m.start);
        merge(m.log);send({t:'sync',g:ses.gid,log:ses.log});toast('Di nuovo collegati');render();break;
      case 'sync':if(m.g===ses.gid) merge(m.log);break;
      case 'd':
        if(m.g!==ses.gid) return;
        if(m.n===ses.log.length){ses.log.push([m.p,m.x,m.y]);keep()}
        else if(m.n>ses.log.length) send({t:'need'});
        break;
      case 'need':send({t:'sync',g:ses.gid,log:ses.log});break;
      case 'again':
        if(ses.role==='host'&&(!S||S.done||!online())){toast(oppName()+' vuole la rivincita',true);setTimeout(startGame,900)}
        break;
      case 'bye':{
        const was=live();toast(oppName()+' ha lasciato la partita',true);
        kill();ses=null;keep();
        if(was) setTimeout(()=>App.defaultGame(),1500);
        if($('net').classList.contains('open')){view='menu';setMsg('')}
        break;
      }
      case 'full':kill();ses=null;keep();setMsg('Questa partita ha già due giocatori.');break;
      case 'old':kill();ses=null;keep();setMsg('Uno dei due ha una versione vecchia dell\'app: aggiornatela tutti e due e riprovate.');break;
    }
  }
  /* registro dell'altro telefono: si aggiungono i tiri che qui mancano */
  function merge(log){
    if(!Array.isArray(log)||log.length<=ses.log.length) return;
    for(let i=0;i<ses.log.length;i++) if(log[i][1]!==ses.log[i][1]||log[i][2]!==ses.log[i][2]) return; // registri diversi: non si tocca nulla
    ses.log=log.slice();keep();
  }
  function begin(m){
    ses.gid=m.gid;ses.start=m;ses.log=[];ses.me=ses.role==='host'?m.hi:1-m.hi;keep();
    if(inv){inv=null;typeof Cloud!=='undefined'&&Cloud.liveCancel()} // l'invito agli amici ha fatto il suo lavoro
    Screens.close('net');
    newGame({mode:m.mode,kind:'online',gid:m.gid,legs:m.legs,sets:1,dout:true,names:m.names,darts:m.darts,flags:(m.flags||[]).map(okFlag),cpu:[false,false],net:m.names.map((_,i)=>i!==ses.me)});
    setTimeout(()=>toast('Collegato con '+oppName()+' · inizia '+m.names[0],true),300);
  }

  /* ---------- i tiri ---------- */
  on('land',({d,x,y})=>{ // un tuo tiro: va nel registro e all'altro telefono
    if(!online()||S.P[d.c].net) return;
    const n=ses.log.length;ses.log.push([d.c,x,y]);keep();
    send({t:'d',g:ses.gid,n,p:d.c,x,y});
  });
  /* i tiri dell'avversario si applicano quando qui tocca davvero a lui (dopo la pausa tra un turno e l'altro) */
  function pump(){
    if(!online()||S.done||S.pause||fly) return;
    const done=S.P.reduce((a,p)=>a+p.st.darts,0);if(done>=ses.log.length) return;
    const [p,x,y]=ses.log[done];
    if(p!==S.cur) return;
    fly={x0:W/2,y0:-40,tx:x,ty:y,t0:performance.now(),d:reduce?0:260};
  }
  setInterval(pump,120);

  /* ---------- linea persa e ripresa ---------- */
  function lost(){
    if(!online()) return;
    render();
    if(!S.done) toast('Connessione persa con '+oppName()+': riconnessione…');
    retry();
  }
  function retry(){
    clearTimeout(retryT);
    if(!ses||conn||!online()) return;
    if(ses.role==='guest'){
      if(!peer||peer.destroyed) return join(ses.code,true);
      if(peer.disconnected){try{peer.reconnect()}catch(_){}}
      connect();
    }else if(!peer||peer.destroyed) return host(true);
    else if(peer.disconnected){try{peer.reconnect()}catch(_){}}
    retryT=setTimeout(retry,5000);
  }
  setInterval(()=>{ // battito: se l'altro tace da troppo, la linea è caduta anche se nessuno l'ha detto
    if(!conn) return;
    send({t:'ping'});
    if(Date.now()-lastRx>14000){const c=conn;conn=null;try{c.close()}catch(_){}lost()}
  },4000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&online()&&!conn) retry()});
  /* all'avvio: una partita online lasciata a metà (app chiusa o ricaricata) riprende da sola */
  function resume(){
    if(!live()) return;
    ses.role==='host'?host(true):join(ses.code,true);
  }
  /* lasciare la partita: avvisa l'altro e chiude tutto */
  function leave(){
    if(!ses) return;
    send({t:'bye'});
    const c=conn;setTimeout(()=>{try{c&&c.close()}catch(_){}try{peer&&peer.destroy()}catch(_){}},300);
    clearTimeout(retryT);clearTimeout(joinT);conn=null;ses=null;keep();
    inv=null;typeof Cloud!=='undefined'&&Cloud.liveCancel();
  }
  on('newgame',s=>{if(ses&&ses.gid&&s.cfg.kind!=='online') leave()}); // un'altra partita chiude quella online
  function rematch(){
    if(!conn) return toast(oppName()+' non è più collegato');
    if(ses.role==='host') startGame();
    else{send({t:'again'});toast('Rivincita chiesta a '+oppName())}
  }

  /* ---------- testi per la partita ---------- */
  const hint=p=>conn?'<b>'+esc(p.name)+'</b> sta tirando…':'Connessione con <b>'+esc(p.name)+'</b> persa: riconnessione…';
  const status=()=>ses&&!ses.gid&&peer&&!peer.destroyed?'In attesa: codice '+ses.code:live()?'In corso contro '+oppName():'Contro un amico, ognuno sul suo telefono';

  /* ---------- finestra ---------- */
  function ui(){
    let h='';
    if(view==='menu') h=`<p class="sub">Contro un amico, ognuno sul suo telefono: uno crea la partita, l'altro entra con il codice.</p>
      <div class="col"><button class="btn main" type="button" data-n="create">Crea partita</button><button class="btn" type="button" data-n="joinv">Entra con un codice</button></div>`+
      (inSandbox?`<p class="note">Dentro claude.ai il gioco online potrebbe non funzionare: usalo dall'app su <b>${PAGES_URL.replace('https://','')}</b>.</p>`:'');
    else if(view==='create') h=`<fieldset><legend>Gioco</legend><div class="seg">${['501','301'].map(v=>`<label><input type="radio" name="nmode" value="${v}"${sel.mode===v?' checked':''}>${v}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Lunghezza</legend><div class="seg">${LEGS.map(l=>`<label><input type="radio" name="nlegs" value="${l.v}"${sel.legs===l.v?' checked':''}>${l.n}</label>`).join('')}</div></fieldset>
      <div class="col"><button class="btn main" type="button" data-n="host">Crea il codice</button><button class="btn" type="button" data-n="menu">Indietro</button></div>`;
    else if(view==='wait') h=`<p class="sub">Il codice della partita:</p><div class="ncode" aria-label="Codice ${ses?.code.split('').join(' ')}">${ses?.code||'…'}</div>
      <p class="note">${inv?`<b>Invito mandato a ${esc(inv)}</b>: quando lo accetta, la partita parte da sola. Se non lo vede, mandagli il link.`:'Il tuo amico apre Centottanta, tocca Gioca → Gioca online → Entra con un codice e scrive questo codice. Oppure mandagli il link.'}</p>
      <div class="col"><button class="btn main" type="button" data-n="share">Manda il link</button><button class="btn" type="button" data-n="cancel">Annulla</button></div>`;
    else if(view==='join') h=`<p class="sub">Scrivi il codice che vedi sul telefono del tuo amico.</p>
      <div class="nr"><input class="tin ncin" id="nCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Codice della partita" value="${esc(sel.code||'')}"><button class="btn main" type="button" data-n="join">Entra</button></div>
      <div class="col"><button class="btn" type="button" data-n="menu">Indietro</button></div>`;
    $('netBody').innerHTML=h+`<p class="note" id="netMsg" role="status">${msg}</p>`;
  }
  $('netBody').addEventListener('click',e=>{
    const b=e.target.closest('[data-n]');if(!b) return;
    const a=b.dataset.n;
    if(a==='create'){view='create';msg='';ui()}
    else if(a==='joinv'){view='join';msg='';ui();setTimeout(()=>$('nCode')?.focus(),50)}
    else if(a==='menu'){view='menu';msg='';ui()}
    else if(a==='host'){
      sel.mode=$('netBody').querySelector('[name=nmode]:checked').value;sel.legs=+$('netBody').querySelector('[name=nlegs]:checked').value;
      setMsg('Creo la partita…');host(false);
    }
    else if(a==='join'){sel.code=$('nCode').value;join(sel.code,false)}
    else if(a==='cancel'){leave();kill();view='menu';setMsg('')}
    else if(a==='share') shareLink();
  });
  $('netBody').addEventListener('input',e=>{if(e.target.id==='nCode'){e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4)}});
  $('netBody').addEventListener('keydown',e=>{if(e.target.id==='nCode'&&e.key==='Enter'){e.preventDefault();sel.code=e.target.value;join(sel.code,false)}});
  async function shareLink(){
    const url=APP_URL+'#online-'+ses.code,text=SET.me+' ti sfida a Centottanta: entra con il codice '+ses.code;
    try{if(navigator.share){await navigator.share({text,url});return}}catch(_){return}
    try{await navigator.clipboard.writeText(text+' '+url);toast('Link copiato')}catch(_){toast('Codice: '+ses.code)}
  }
  function open(){
    if(ses&&!ses.gid&&peer&&!peer.destroyed) view='wait';
    else if(!live()){view='menu';msg=''}
    ui();Screens.open('net');
  }
  /* invito dagli Amici: crea la partita e restituisce il codice da mandare all'amico */
  async function invite(mode,legs,name){
    if(live()){toast('Sei già in una partita online');return null}
    if(ses) leave();
    sel.mode=mode;sel.legs=legs;inv=name;view='wait';msg='Creo la partita…';
    Screens.closeAll();ui();Screens.open('net');
    await host(false);
    return ses&&ses.role==='host'?ses.code:null;
  }
  function declined(name){if(ses&&!ses.gid&&inv){setMsg(esc(name)+' non può giocare adesso.')}}
  const legsName=v=>(LEGS.find(l=>l.v===v)||LEGS[0]).n;
  /* link ricevuto: #online-K7Q2 */
  function openJoin(code){view='join';sel.code=code;msg='';ui();Screens.open('net');join(code,false)}
  return {open,openJoin,invite,declined,legsName,resume,leave,rematch,hint,status,online:()=>online(),live:()=>live()};
})();
