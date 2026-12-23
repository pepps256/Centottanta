/* Avvio: installazione, schermo acceso, link in arrivo, ripresa della partita */
const App=(()=>{
  let deferred=null,lock=null;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
  addEventListener('appinstalled',()=>{deferred=null;toast('App installata')});
  function canInstall(){return !standalone()}
  async function install(){
    if(deferred){deferred.prompt();try{await deferred.userChoice}catch(_){}deferred=null;return}
    $('insBody').innerHTML=inSandbox
      ?`<p>Da qui l'app non si può installare: la pagina gira dentro claude.ai, che non lo permette.</p><p>Apri <b>${PAGES_URL.replace('https://','')}</b> con il browser del telefono (Safari su iPhone) e installala da lì.</p><p class="note">Per portarti dietro le statistiche: qui apri Opzioni (l'ingranaggio) e copia il codice di recupero, poi nell'app installata Impostazioni → Riprendi i dati da un altro telefono.</p>`
      :isIOS?`<p>Su iPhone e iPad, in Safari:</p><ol><li>Tocca il pulsante <b>Condividi</b> in basso (il quadrato con la freccia in su).</li><li>Scegli <b>Aggiungi alla schermata Home</b>.</li><li>Tocca <b>Aggiungi</b>.</li></ol><p class="note">L'app si apre a schermo intero e funziona anche senza internet.</p>`
      :`<p>Apri il menu del browser (i tre puntini) e scegli <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.</p><p class="note">L'app si apre a schermo intero e funziona anche senza internet.</p>`;
    Screens.open('install');
  }
  /* schermo sempre acceso mentre si gioca */
  async function wake(){
    try{
      const want=SET.wake&&!document.hidden&&S&&!S.done;
      if(want&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}
      else if(!want&&lock){await lock.release();lock=null}
    }catch(_){lock=null}
  }
  document.addEventListener('visibilitychange',wake);
  on('newgame',wake);on('matchend',wake);
  function lockPortrait(){try{if(standalone()&&screen.orientation?.lock) screen.orientation.lock('portrait').catch(()=>{})}catch(_){}}
  function defaultGame(){
    const a=Susp.all(),g=a.tour&&Tour.isCur(a.tour.cfg)?a.tour:null; // solo se è ancora il torneo in corso
    if(a.tour&&!g) Susp.drop('tour');
    if(g){Susp.bring(g);Nav.focus(false);return}
    const q=Screens.quick();newGame({kind:'quick',names:[SET.me,'CPU'],cpu:[false,true],ai:[null,LVL[q.lvl]],...q,darts:[Screens.myDart(),'laguna'],ready:true}); // con le scelte dell'ultima partita veloce
  }
  /* chiede al browser di non cancellare i dati quando fa spazio: una volta per apertura, quando c'è qualcosa da conservare */
  let kept=false;
  async function keepData(){
    if(kept||inSandbox) return;kept=true;
    try{if(!(await navigator.storage.persisted())) await navigator.storage.persist()}catch(_){}
  }
  return {canInstall,install,wake,defaultGame,lockPortrait,keepData,isIOS};
})();

{
  document.body.dataset.env=SET.env;
  const bwObs=new ResizeObserver(()=>layout());
  /* un link aperto da fuori: amico, partita online o un vecchio link di sfida */
  function readHash(){
    const h=decodeURIComponent(location.hash||'');
    const on=h.match(/online-([A-Za-z0-9]{4})/),am=h.match(/amico-([A-Za-z0-9]{6})/);
    if(!on&&!am&&!/sfida-/.test(h)) return;
    try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
    if(am) setTimeout(()=>Cloud.openAdd(am[1]),400); // link con il codice amico
    else if(on) setTimeout(()=>Net.openJoin(on[1].toUpperCase()),400); // link per entrare in una partita online
    else setTimeout(()=>toast('I link di sfida non ci sono più: sfida i tuoi amici da Gioca → Amici e online'),300);
  }
  function start(d){
    if(d&&d.P&&d.cfg) S=d;
    else{const j=store.get('game',null);if(j&&j.P&&j.cfg&&j.P[0].st&&j.cfg.mode!=='clock'&&j.cfg.kind!=='career') S=j} // carriera: tolta nella v119
    bwObs.observe(bw);layout();
    if(!S) App.defaultGame();
    else{
      Nav.restore();
      if(S.pause&&!S.done){
        resumePause();
      }
      render();
    }
    document.fonts&&document.fonts.ready.then(()=>layout());
    requestAnimationFrame(frame);
    App.lockPortrait();App.wake();
    const hasChallenge=/sfida-|online-/.test(location.hash);
    Net.resume();
    readHash();
    if(!SET.tut&&!hasChallenge) setTimeout(()=>Tutorial.start(),400);
    News.check();Social.dot();Cloud.resume();
  }
  addEventListener('hashchange',readHash);
  if('serviceWorker' in navigator&&!inSandbox){
    const sw=navigator.serviceWorker;let used=false,fresh=false,last=Date.now();
    for(const t of ['pointerdown','keydown']) addEventListener(t,()=>{used=true},{capture:true,once:true});
    const ready=w=>{if(!w) return;if(w.state==='installed') w.postMessage('skip');else w.addEventListener('statechange',()=>{if(w.state==='installed') w.postMessage('skip')})};
    const calm=()=>!document.querySelector('.modal.open')&&S?.cfg.kind!=='online';
    sw.register('sw.js').then(reg=>{
      ready(reg.waiting);ready(reg.installing);reg.addEventListener('updatefound',()=>ready(reg.installing));
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden) return;
        if(fresh&&calm()) return location.reload(); // si torna nell'app dopo un po': si riparte già aggiornati, la partita è salvata
        if(Date.now()-last>6e5){last=Date.now();reg.update().catch(()=>{})}
      });
    }).catch(()=>{});
    /* versione nuova pronta: se non hai ancora toccato niente si passa subito, se no alla prossima apertura */
    sw.addEventListener('controllerchange',async()=>{
      try{
        fresh=(await caches.keys()).some(k=>+(k.match(/^freccette-v(\d+)$/)||[])[1]>APP_VER);
        if(fresh&&!used&&calm()) location.reload();
      }catch(_){}
    });
  }
  /* tasto indietro di Android: chiude la finestra aperta, in partita mette in pausa, dalla pausa esce dall'app. Per riceverlo serve una
     voce in più nella cronologia, che c'è solo quando c'è qualcosa da chiudere. Su iPhone il tasto non esiste e lo scorrimento dal bordo darebbe fastidio mentre si tira */
  if(!inSandbox&&!App.isIOS){
    const ms=[...document.querySelectorAll('.modal')],nav=$('nav');let ord=[],armed=history.state?.fr===1,quiet=false,tm=0;
    const top=()=>{ord=ord.filter(m=>m.classList.contains('open'));for(const m of ms) if(m.classList.contains('open')&&!ord.includes(m)) ord.push(m);return ord.filter(m=>m.classList.contains('top')).at(-1)||ord.at(-1)};
    const inGame=()=>Nav.begun()||document.body.classList.contains('playing')&&!!S&&!S.done&&!nav.classList.contains('open');
    const need=()=>!!top()||inGame();
    function back(){
      const md=$('medal'),m=top();
      if(md) return md.click();
      if(m){const x=m.querySelector('.x,#linvNo');x?x.click():m.classList.remove('open');return}
      if(inGame()) Nav.pause();
    }
    function sync(){
      if(quiet) return;
      const n=need();
      if(n&&!armed){history.pushState({fr:1},'');armed=true}
      else if(!n&&armed){clearTimeout(tm);tm=setTimeout(()=>{if(!quiet&&armed&&!need()){quiet=true;history.back()}},400)}
    }
    addEventListener('popstate',e=>{
      if(quiet){quiet=false;armed=false;return sync()}
      if(e.state?.fr===1){armed=true;return sync()} // tasto avanti
      if(!armed) return;
      armed=false;if(!/amico-|online-|sfida-/.test(location.hash)) back();
      sync();
    });
    on('land',sync);on('newgame',sync); // la prima freccetta non cambia lo schermo, ma da lì c'è una partita da fermare
    const ob=new MutationObserver(sync);for(const e of [...ms,nav,document.body]) ob.observe(e,{attributes:true,attributeFilter:['class']});
  }
  window.claude?.hot?.snapshot?.(()=>S);
  window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
