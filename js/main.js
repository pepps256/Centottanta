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
      ?`<p>Da qui l'app non si può installare: la pagina gira dentro claude.ai, che non lo permette.</p><p>Apri <b>${PAGES_URL.replace('https://','')}</b> con il browser del telefono (Safari su iPhone) e installala da lì.</p><p class="note">Per portarti dietro le statistiche: qui apri Impostazioni (l'ingranaggio) e copia il codice di recupero, poi nell'app installata Impostazioni → Riprendi i dati da un altro telefono.</p>`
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
    const a=Susp.all(),g=a.tour&&Tour.isCur(a.tour.cfg)?a.tour:a.career; // prima il torneo, se è ancora quello in corso
    if(a.tour&&g!==a.tour) Susp.drop('tour');
    if(g){Susp.bring(g);return}
    newGame({mode:'501',kind:'quick',names:[SET.me,'CPU'],cpu:[false,true],ai:[null,LVL[1]],lvl:1,darts:[Screens.myDart(),'laguna']});
  }
  return {canInstall,install,wake,defaultGame,lockPortrait};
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
    else{const j=store.get('game',null);if(j&&j.P&&j.cfg&&j.P[0].st&&j.cfg.mode!=='clock') S=j}
    bwObs.observe(bw);layout();
    if(!S) App.defaultGame();
    else{
      if(S.pause&&!S.done){
        const p=S.P[S.cur],legOver=modeOf(S).x01&&p.score===0;
        legOver?newLeg():nextTurn();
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
  if('serviceWorker' in navigator&&!inSandbox){navigator.serviceWorker.register('sw.js').catch(()=>{})}
  window.claude?.hot?.snapshot?.(()=>S);
  window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
