/* Dati in un codice: profili, statistiche, freccette sbloccate e amici. Lo usa il backup
   (e legge ancora i vecchi codici lunghi C180-… di «Trasferisci dati»). */
const Transfer=(()=>{
  const KEYS=['set','prof','unl','cloud'];
  const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode(...u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
  const pipe=async(u8,T)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  const collect=()=>{const d={v:1};for(const k of KEYS) d[k]=store.get(k,null);return d};
  async function make(d=collect()){
    const raw=new TextEncoder().encode(JSON.stringify(d));
    if(window.CompressionStream){try{return 'C180-'+b64(await pipe(raw,new CompressionStream('deflate-raw')))}catch(_){}}
    return 'C180U-'+b64(raw);
  }
  async function read(code){
    const m=/C180(U?)-([A-Za-z0-9_-]+)/.exec(code.replace(/\s+/g,''));
    if(!m) throw new Error('Il codice non è valido: copia tutto il testo, da C180 in poi.');
    let raw=unb64(m[2]);
    if(!m[1]){
      if(!window.DecompressionStream) throw new Error('Questo browser è troppo vecchio per leggere il codice.');
      raw=await pipe(raw,new DecompressionStream('deflate-raw'));
    }
    const d=JSON.parse(new TextDecoder().decode(raw));
    if(!d||d.v!==1||typeof d.prof!=='object') throw new Error('Il codice non contiene dati di Centottanta.');
    return d;
  }
  function apply(d){
    try{stopCpu();S=null}catch(_){}   // niente salvataggi della partita in corso sopra i dati nuovi
    for(const k of KEYS) if(d[k]!=null) store.set(k,d[k]);
    try{localStorage.removeItem('fr-game');localStorage.removeItem('fr-susp')}catch(_){}
  }
  return {make,read,apply,collect};
})();

/* Backup automatico: dopo ogni partita (e all'apertura) i dati (in un codice, vedi Transfer) vanno su Firebase,
   in un documento la cui chiave è il codice di recupero. Su un telefono nuovo, col codice si riprende tutto,
   amici compresi (nel backup c'è anche l'accesso anonimo). Se i dati vengono ripresi su un altro telefono,
   questo smette di salvare per non sovrascriverli, finché non lo si sceglie di nuovo. */
const Backup=(()=>{
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const dev=store.get('dev',null)||(()=>{const d=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>ABC[b%32]).join('');store.set('dev',d);return d})();
  const B=()=>SET.bk||(SET.bk={});
  const fmt=k=>k?k.match(/.{5}/g).join('-'):'';
  const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const has=()=>Object.values(store.get('prof',{})).some(P=>P.g?.games||P.hist?.length||Object.keys(P.train||{}).length||Object.keys(P.daily||{}).length);
  /* impronta dei dati, senza lo stato del backup e il permesso d'accesso che si rinnova da solo: se non è cambiato niente non si salva */
  function hash(d){const s=JSON.stringify({...d,set:{...(d.set||{}),bk:undefined},cloud:d.cloud&&{...d.cloud,idt:undefined,exp:undefined}});let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+s.length}
  let busy=false,tm=0;
  async function run(force){
    if(busy||!navigator.onLine||!has()) return;
    const b=B();if(b.st==='other'&&!force) return;
    busy=true;
    try{
      const d=Transfer.collect(),h=hash(d);
      if(!force&&b.k&&h===b.h&&b.st==='ok') return;
      if(!b.k){b.k=Array.from(crypto.getRandomValues(new Uint8Array(20)),x=>ABC[x%32]).join('');saveSet()}
      let doc=null;try{doc=await Cloud.bk.get(b.k)}catch(e){if(e.status!==404) throw e}
      if(doc&&doc.dev!==dev&&+doc.t>(b.t||0)&&!force){b.st='other';saveSet();return} // ripreso su un altro telefono
      const t=Date.now();
      await Cloud.bk.put(b.k,{d:await Transfer.make(Transfer.collect()),t,dev,v:1});
      Object.assign(b,{t,h,st:'ok',err:0});saveSet();
    }catch(e){b.st=b.st==='other'?'other':'err';b.err=e.status||1;saveSet()}
    finally{busy=false;paint()}
  }
  const soon=()=>{clearTimeout(tm);tm=setTimeout(()=>run(),3000)};
  /* ripristino: codice di recupero (20 caratteri) oppure un vecchio codice lungo di Trasferisci dati (C180-…) */
  async function fetchCode(input){
    if(/C180U?-/.test(input)) return {d:await Transfer.read(input)};
    const k=norm(input);
    if(k.length!==20) throw new Error('Il codice di recupero ha 20 caratteri, a gruppi di 5.');
    if(k===B().k) throw new Error('Questo è il codice di questo telefono.');
    let doc;try{doc=await Cloud.bk.get(k)}catch(e){throw new Error(e.status===404?'Nessun backup con questo codice: controlla di averlo scritto giusto.':'Non riesco a raggiungere il server: riprova tra poco.')}
    return {k,t:+doc.t,d:await Transfer.read(doc.d)};
  }
  function restore(r){
    Transfer.apply(r.d);
    const set=store.get('set',{})||{};
    set.bk=r.k?{k:r.k,t:r.t,st:'ok'}:{};  // da ora il backup di quel codice lo fa questo telefono
    store.set('set',set);
  }
  /* ---------- in Impostazioni ---------- */
  const when=t=>{const d=new Date(t),today=new Date().toDateString()===d.toDateString();return (today?'oggi':d.toLocaleDateString('it-IT',{day:'numeric',month:'short'}))+' alle '+d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})};
  function paint(){
    if(!$('bkSt')) return;
    const b=B();
    $('bkSt').innerHTML=b.st==='other'?'<b>Fermo su questo telefono</b>: i tuoi dati sono stati ripresi su un altro telefono e il backup ora lo fa quello.'
      :b.st==='err'&&!b.t?'Il backup non è ancora riuscito: riprovo da solo dopo la prossima partita.'
      :b.t?`Ultimo salvataggio: <b>${when(b.t)}</b>.${b.st==='err'?' L\'ultimo tentativo non è riuscito: riprovo da solo.':''}`
      :has()?'Salvo i tuoi dati…':'Parte da solo dopo la tua prima partita o il primo allenamento.';
    $('bkCodeBox').hidden=!b.k||!b.t;$('bkCode').textContent=fmt(b.k);
    $('bkHere').hidden=b.st!=='other';
  }
  let arm=0,pend=null;
  function disarm(){clearTimeout(arm);arm=0;pend=null;$('bkGo').textContent='Ripristina'}
  function open(){disarm();$('bkMsg').textContent='';$('bkIn').value='';paint();if(B().st!=='other') run()}
  /* copia il codice di recupero; chi l'ha già fatto non vede il promemoria */
  async function copy(msg){
    let ok=false;try{await navigator.clipboard.writeText(fmt(B().k));ok=true}catch(_){}
    if(ok){SET.bkc=1;saveSet()}
    msg.textContent=ok?'Copiato: incollalo in una nota o mandalo a te stesso.':'Tieni premuto sul codice per copiarlo.';
  }
  $('bkCopy').addEventListener('click',()=>copy($('bkCopyMsg')));
  /* il backup è automatico, ma senza codice non si riprende: si ricorda una volta sola, dalla decima partita, quando il codice c'è */
  function remind(){
    const b=B();
    if(SET.bkr||SET.bkc||!b.k||!b.t||b.st==='other'||(Prof.get(SET.me).g.games||0)<10) return '';
    SET.bkr=1;saveSet();
    return `<div class="nmq" id="bkRem"><b>Salva il tuo codice di recupero</b><p>Se cambi o perdi il telefono, è l'unico modo per riprendere statistiche, tornei e freccette.</p><div class="nr"><div class="code">${fmt(b.k)}</div><button class="btn main" type="button" data-bkc>Copia</button></div><p class="note" role="status">Lo ritrovi quando vuoi in Opzioni.</p></div>`;
  }
  $('sumBody').addEventListener('click',e=>{if(e.target.closest('[data-bkc]')) copy($('bkRem').querySelector('.note'))});
  $('bkHere').addEventListener('click',()=>{B().st='ok';saveSet();run(true)});
  $('bkGo').addEventListener('click',async()=>{
    if(pend&&arm){const r=pend;disarm();restore(r);$('bkMsg').textContent='Dati ripresi. Riapro l\'app…';setTimeout(()=>location.reload(),300);return}
    $('bkMsg').textContent='Cerco il backup…';
    let r;try{r=await fetchCode($('bkIn').value)}catch(e){$('bkMsg').textContent=e.message;return}
    const P=r.d.prof||{},n=Object.keys(P).length,h=Object.values(P).reduce((a,p)=>a+(p.g?.games||0),0),name=Object.values(P)[0]?.name;
    $('bkMsg').innerHTML=`Trovato${r.t?' (salvato '+when(r.t)+')':''}: ${n===1?(name&&!isTu(name)?'il profilo di <b>'+esc(name)+'</b>':'il tuo profilo'):n+' profili'}, ${h} ${h===1?'partita':'partite'}. <b>Sostituisce i dati di questo telefono</b>: tocca Conferma.`;
    pend=r;$('bkGo').textContent='Conferma';arm=setTimeout(disarm,10000);
  });
  setTimeout(()=>run(),8000);setInterval(()=>run(),10*60000);
  addEventListener('online',()=>run());
  return {remind,run,soon,open,paint,fmt,_dev:dev};
})();
