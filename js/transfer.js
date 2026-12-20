/* Trasferisci dati: profili, statistiche, freccette sbloccate e sfide passano da un'app all'altra
   (per esempio da claude.ai all'app installata) con un codice da copiare e incollare. */
const Transfer=(()=>{
  const KEYS=['set','prof','unl','friends','cloud'];
  const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode(...u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
  const pipe=async(u8,T)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  async function make(){
    const d={v:1};for(const k of KEYS) d[k]=store.get(k,null);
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
    try{localStorage.removeItem('fr-game')}catch(_){}
  }
  /* ---------- finestra ---------- */
  let arm=0;
  function disarm(){clearTimeout(arm);arm=0;$('xIn').textContent='Importa'}
  function count(){const n=Object.keys(store.get('prof',{})).length,h=Object.values(store.get('prof',{})).reduce((a,p)=>a+(p.hist?.length||0),0);return {n,h}}
  function openX(){
    $('xOut').value='';$('xOutBox').hidden=true;$('xMsg').textContent='';$('xPaste').value='';$('xInMsg').textContent='';disarm();
    const c=count();
    $('xHere').textContent=c.n?`Su questo telefono: ${c.n} ${c.n===1?'profilo':'profili'}, ${c.h} ${c.h===1?'partita':'partite'} in archivio.`:'Su questo telefono non ci sono ancora statistiche.';
    ready=null;make().then(c=>ready=c);
    Screens.open('xfer');
  }
  /* il codice si prepara all'apertura: così la copia avviene subito al tocco (Safari copia solo durante il tocco) */
  let ready=null;
  async function copied(code){
    try{await navigator.clipboard.writeText(code);return true}catch(_){}
    try{const t=$('xOut');t.focus();t.setSelectionRange(0,code.length);return document.execCommand('copy')}catch(_){return false}
  }
  $('xMake').addEventListener('click',async()=>{
    const code=ready||await make();
    $('xOut').value=code;$('xOutBox').hidden=false;$('xShare').hidden=!navigator.share;
    const ok=await copied(code);
    $('xOut').focus();$('xOut').setSelectionRange(0,code.length);
    $('xMsg').textContent=ok?'Codice copiato. Ora apri l\'altra app: Menu → Trasferisci dati → incolla.':'Tieni premuto sul codice, scegli Seleziona tutto e poi Copia.';
  });
  $('xShare').addEventListener('click',()=>{navigator.share({text:$('xOut').value}).catch(()=>{})});
  $('xIn').addEventListener('click',async()=>{
    let d;$('xInMsg').textContent='Controllo il codice…';
    try{d=await read($('xPaste').value)}catch(e){$('xInMsg').textContent=e.message;disarm();return}
    const n=Object.keys(d.prof||{}).length,h=Object.values(d.prof||{}).reduce((a,p)=>a+(p.hist?.length||0),0);
    if(!arm){
      $('xIn').textContent='Conferma';
      $('xInMsg').textContent=`Il codice contiene ${n} ${n===1?'profilo':'profili'} e ${h} ${h===1?'partita':'partite'}. Sostituisce i dati di questo telefono: tocca Conferma.`;
      arm=setTimeout(disarm,6000);return;
    }
    disarm();apply(d);$('xInMsg').textContent='Dati importati. Riapro l\'app…';
    setTimeout(()=>location.reload(),300);
  });
  return {open:openX,make,read};
})();
