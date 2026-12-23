/* Se qualcosa si rompe: un avviso con i dettagli da copiare e mandare a chi ti ha dato l'app. Niente parte da solo.
   Si carica per primo e non usa niente degli altri file, così funziona anche se uno di quelli non parte */
(()=>{
  const DAY=864e5;let box=null;
  const val=f=>{try{const v=f();return v==null?'':v}catch(_){return ''}};
  /* cose normali, non guasti: rete assente, permessi negati, risposte del server già gestite, estensioni del browser */
  const noise=(e,msg,promise)=>/ResizeObserver|^Script error\.?$/.test(msg)||/extension:\/\//.test(e?.stack||'')
    ||promise&&(!e||e.status||e instanceof DOMException||/fetch|network|load failed|connection|import/i.test(msg));
  const where=e=>[...String(e?.stack||'').matchAll(/([\w-]+\.js)[^\s:)]*:(\d+)(?::(\d+))?/g)].slice(0,6).map(m=>m[1]+':'+m[2]+(m[3]?':'+m[3]:'')).join(' < ');
  function details(msg,at){
    const g=val(()=>S.cfg.kind+' '+(S.cfg.sub||S.cfg.mode)+', leg '+S.leg+', turno '+S.round+', '+S.turn.length+' tirate, tira '+(S.P[S.cur].cpu?'la CPU':S.P[S.cur].net?'l\'altro':'chi gioca')+(S.done?', finita':''));
    const open=[...document.querySelectorAll('.modal.open')].map(m=>m.id).join(', ');
    return ['Centottanta '+(val(()=>APP_VER)||'?')+' · '+new Date().toLocaleString('it-IT'),'Errore: '+msg,'Dove: '+(at||'?'),'Partita: '+(g||'nessuna'),'Finestre: '+(open||'nessuna'),
      'Telefono: '+navigator.userAgent,'Schermo: '+innerWidth+'x'+innerHeight+' · rete '+(navigator.onLine?'sì':'no')+' · '+(val(()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone)?'installata':'nel browser')].join('\n');
  }
  /* via i nomi dei giocatori e i link: nei dettagli non deve finire niente di personale */
  function clean(t){
    t=String(t||'Errore').replace(/https?:\/\/\S+/g,'[link]').slice(0,300);
    for(const n of val(()=>[SET.me,...S.P.map(p=>p.name)])||[]) if(n&&n.length>1&&!['Tu','CPU'].includes(n)) t=t.split(n).join('[nome]');
    return t;
  }
  function report(e,msg,at,promise){
    msg=String(msg||e?.message||e||'').replace(/^Uncaught /,'');if(noise(e,msg,promise)||box) return;
    const key=(at||'')+msg.slice(0,120),seen=val(()=>JSON.parse(localStorage.getItem('fr-err')))||{};
    if(seen.k===key&&Date.now()-seen.t<DAY) return; // lo stesso guasto non si ripete per un giorno
    try{localStorage.setItem('fr-err',JSON.stringify({k:key,t:Date.now()}))}catch(_){}
    show(details((e?.name&&!msg.startsWith(e.name)?e.name+': ':'')+clean(msg),at));
  }
  function show(txt){
    box=document.createElement('div');box.id='errm';box.setAttribute('role','alert');
    box.innerHTML='<b>Qualcosa non ha funzionato</b><p>Copia i dettagli e mandali a chi ti ha dato l\'app: servono per sistemarlo. Il tuo nome non c\'è.</p><textarea readonly hidden rows="5" aria-label="Dettagli dell\'errore"></textarea><div><button type="button" class="btn main" data-e="copy">Copia i dettagli</button><button type="button" class="btn" data-e="again">Riapri l\'app</button><button type="button" class="btn" data-e="no">Chiudi</button></div>';
    box.addEventListener('click',async ev=>{
      const b=ev.target.closest('[data-e]');if(!b) return;
      if(b.dataset.e==='no'){box.remove();box=null;return}
      if(b.dataset.e==='again') return location.reload();
      let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(_){}
      if(!box) return;
      if(ok){b.textContent='Copiati';box.querySelector('p').textContent='Ora incollali in un messaggio.'}
      else{const a=box.querySelector('textarea');a.hidden=false;a.value=txt;a.focus();a.select();box.querySelector('p').textContent='Tieni premuto sul testo per copiarlo.'}
    });
    const put=()=>document.body.append(box);document.body?put():addEventListener('DOMContentLoaded',put);
  }
  addEventListener('error',ev=>{
    const t=ev.target;
    if(t&&t.tagName==='SCRIPT') return report(null,'File non caricato',(t.src||'').split('/').pop().split('?')[0]);
    if(t&&t!==window) return; // immagini e altro: non fermano l'app
    report(ev.error,ev.message,where(ev.error)||(ev.filename?ev.filename.split('/').pop().split('?')[0]+':'+ev.lineno:''));
  },true);
  addEventListener('unhandledrejection',ev=>report(ev.reason,ev.reason?.message,where(ev.reason),true));
})();
