/* Centottanta: costanti, utilità e dati condivisi */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bus=new EventTarget();
const emit=(n,d)=>bus.dispatchEvent(new CustomEvent(n,{detail:d}));
const on=(n,f)=>bus.addEventListener(n,e=>f(e.detail));

/* salvataggio locale: può mancare o fallire, il gioco funziona lo stesso */
const store={
  get(k,def){try{const v=localStorage.getItem('fr-'+k);return v==null?def:JSON.parse(v)}catch(_){return def}},
  set(k,v){try{localStorage.setItem('fr-'+k,JSON.stringify(v))}catch(_){}}
};

/* orologio di gioco: mira, freccette in volo, attese tra i turni e scritte seguono questo. In pausa si ferma tutto e poi riparte
   dallo stesso istante. live: attese che non si fermano mai (messaggi mostrati mentre la partita è in pausa) */
const Clock=(()=>{
  let off=0,at=0,n=0,anims=[];const q=new Map(),real=()=>performance.now();
  const go=(id,e)=>{e.t=real();e.h=setTimeout(()=>{q.delete(id);e.fn()},e.ms)};
  return {
    get paused(){return at>0},
    now:()=>(at||real())-off,
    at:t=>(at||t)-off, // istante di un fotogramma
    set(fn,ms,live){const id=++n,e={fn,ms,live,h:0};q.set(id,e);if(live||!at) go(id,e);return id},
    clear(id){const e=q.get(id);if(e){clearTimeout(e.h);q.delete(id)}},
    pause(){
      if(at) return;
      at=real();
      for(const e of q.values()) if(!e.live){clearTimeout(e.h);e.h=0;e.ms=Math.max(0,e.ms-(at-e.t))}
      anims=(document.getAnimations?.()||[]).filter(a=>a.playState==='running'&&a.effect?.target?.closest?.('#players,#bw,#slots'));
      anims.forEach(a=>a.pause());
    },
    resume(){
      if(!at) return;
      off+=real()-at;at=0;
      for(const [id,e] of q) if(!e.h) go(id,e);
      anims.forEach(a=>{try{if(a.playState==='paused') a.play()}catch(_){}});anims=[];
    }
  };
})();

/* bersaglio: misure in mm */
const SEG=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const BR=225;
function hit(x,y){
  const r=Math.hypot(x,y);
  if(r<=6.35) return {v:50,m:2,n:25,l:'Bull'};
  if(r<=15.9) return {v:25,m:1,n:25,l:'25'};
  if(r>170) return {v:0,m:0,n:0,l:'Fuori'};
  const a=((Math.atan2(x,-y)*180/Math.PI)+9+360)%360;
  const n=SEG[Math.floor(a/18)];
  const m=r>=162?2:(r>=99&&r<=107)?3:1;
  return {v:n*m,m,n,l:(m===3?'T':m===2?'D':'')+n,inner:m===1&&r<99};
}
/* punto da mirare per un'etichetta (T20, D16, 19, 25, Bull) */
function spot(l){
  if(l==='Bull') return {x:0,y:0};
  if(l==='25') return {x:0,y:-11};
  const m=l[0]==='T'?3:l[0]==='D'?2:1,n=+(m>1?l.slice(1):l),a=SEG.indexOf(n)*18*Math.PI/180,r=m===3?103:m===2?166:135;
  return {x:r*Math.sin(a),y:-r*Math.cos(a)};
}
const labelValue=l=>l==='Bull'?50:l==='25'?25:l==='Fuori'?0:l[0]==='T'?3*+l.slice(1):l[0]==='D'?2*+l.slice(1):+l;

/* chiusure */
const PREF=[20,16,18,12,10,8,14,6,4,2,19,17,15,13,11,9,7,5,3,1];
function fin(r){
  if(r===50) return {l:'Bull',rank:20};
  if(r%2===0&&r>=2&&r<=40) return {l:'D'+r/2,rank:PREF.indexOf(r/2)};
  return null;
}
/* caso */
const gs=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return (u-2)*1.73};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

/* date locali */
const pad=n=>String(n).padStart(2,'0');
function dayKey(d=new Date()){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())}
/* la sfida del giorno cambia alle 20: prima delle 20 vale ancora quella iniziata la sera prima */
const RESET_H=20;
function chalKey(d=new Date()){const x=new Date(d);if(x.getHours()<RESET_H) x.setDate(x.getDate()-1);return dayKey(x)}
function nextReset(d=new Date()){const x=new Date(d);x.setHours(RESET_H,0,0,0);if(d>=x) x.setDate(x.getDate()+1);return x}
function dayLabel(k){const d=new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8));return d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}

/* mano */
const DIFF=[{wob:2,sig:2},{wob:5,sig:4},{wob:9,sig:6}];

/* set di freccette: peso e presa cambiano il lancio. In ordine di difficoltà per sbloccarle:
   più è difficile averle, più sono forti (le tre di partenza si equivalgono) */
const DARTS=[
 {id:'tricolore',n:'Tricolore',g:20,grip:.45,bar:'#c9ced4',ring:'#138a4c',sh:'#f4efe4',fl:['#138a4c','#e2332f'],d:'Le tuttofare: nessun punto debole, nessun punto di forza.'},
 {id:'laguna',n:'Laguna',g:19,grip:.55,bar:'#c9ced4',ring:'#1b8fa8',sh:'#e6e9ec',fl:['#1fb5c9','#1d5fd1'],d:'Leggere e veloci, perdonano un lancio piano.'},
 {id:'scirocco',n:'Scirocco',g:18,grip:.65,bar:'#d8b04a',ring:'#8a6420',sh:'#5a3d12',fl:['#f2c230','#e07a1f'],d:'Leggerissime con una buona presa: si spingono con poco.'},
 {id:'vesuvio',n:'Vesuvio',g:21,grip:.5,bar:'#2b2b2e',ring:'#e2332f',sh:'#151515',fl:['#e2332f','#ff8a2a'],d:'Barile nero, un filo più pesante: tiene la linea meglio delle prime.',req:'Vinci una partita contro la CPU'},
 {id:'limoncello',n:'Limoncello',g:19,grip:.7,bar:'#e8d36a',ring:'#6aa53a',sh:'#f4efe4',fl:['#fff04a','#8fd14f'],d:'Leggere ma con una bella presa, per chi tira di polso.',req:'Vinci una partita a 301'},
 {id:'murano',n:'Murano',g:21,grip:.6,bar:'#4a6fb5',ring:'#a8c4ff',sh:'#20335c',fl:['#a052d6','#ff6fb0'],d:'Barile in titanio blu, equilibrio da vetro soffiato.',req:'Fai 100 o più in un turno'},
 {id:'capri',n:'Capri',g:20,grip:.75,bar:'#cfe9ec',ring:'#18b3b0',sh:'#f4efe4',fl:['#18b3b0','#f2e14a'],d:'Leggere e brillanti, con una presa sicura: partono con un colpo di polso.',req:'Vinci una partita online contro un amico'},
 {id:'riviera',n:'Riviera',g:22,grip:.6,bar:'#dfe7ee',ring:'#2f7fd1',sh:'#f4f7fa',fl:['#2f7fd1','#f4f7fa'],d:'Pulite come il mare d\'estate: peso medio, vanno dritte senza sforzo.',req:'Gioca la sfida del giorno 7 giorni di fila'},
 {id:'etna',n:'Etna',g:23,grip:.6,bar:'#3a2a26',ring:'#ff5a1f',sh:'#1a1210',fl:['#e2332f','#1a1210'],d:'Barile scuro con anelli color lava: il peso giusto per spingere forte.',req:'Vinci il Torneo del bar'},
 {id:'carrara',n:'Carrara',g:22,grip:.75,bar:'#eceae6',ring:'#8d8f93',sh:'#d8d6d2',fl:['#f4f2ee','#9a9da2'],d:'Grip fitto su un barile bianco marmo: presa sicura, mano ferma.',req:'Chiudi una leg da 100 o più'},
 {id:'dolomiti',n:'Dolomiti',g:26,grip:.45,bar:'#8b9096',ring:'#45494e',sh:'#2a2a2a',fl:['#f4f1ea','#9aa1a8'],d:'Pesantissime: ferme come la roccia, vogliono un lancio deciso.',req:'Fai 180'},
 {id:'mezzanotte',n:'Mezzanotte',g:25,grip:.65,bar:'#1c1d22',ring:'#3a68ff',sh:'#0a0a0a',fl:['#2a2d38','#3a68ff'],d:'Barile pesante e grip deciso: ferme in mano, vogliono un lancio sicuro.',req:'Batti la CPU Esperto, o una più forte, in una partita da almeno 3 leg'},
 {id:'barolo',n:'Barolo',g:24,grip:.8,bar:'#6b1f2e',ring:'#d9b45a',sh:'#3a0f18',fl:['#7a1d33','#d9b45a'],d:'Corpo pieno e presa fitta: tengono la linea quando conta.',req:'Vinci il Torneo regionale'},
 {id:'azzurra',n:'Azzurra',g:25,grip:.75,bar:'#1f5fbf',ring:'#f4efe4',sh:'#0f2f66',fl:['#2b6fd6','#f4efe4'],d:'Azzurre come la maglia della nazionale: 25 g pesanti e stabili, per chi è il migliore d\'Italia.',req:'Vinci il Torneo nazionale'},
 {id:'maestrale',n:'Maestrale',g:24,grip:.9,bar:'#1d2a44',ring:'#c9ced4',sh:'#0f1626',fl:['#1d2a44','#c9ced4'],d:'Grip fittissimo su un barile da 24 g: precise anche sotto pressione.',req:'Fai un Big Fish (chiusura da 170)'},
 {id:'corona',n:'Corona',g:25,grip:.9,bar:'#d9b45a',ring:'#1a1a1a',sh:'#111111',fl:['#f5c542','#1a1a1a'],d:'Le freccette dei campioni del mondo: pesanti, ferme, precise.',req:'Vinci il Mondiale'},
 {id:'perla',n:'Perla nera',g:26,grip:.95,bar:'#141416',ring:'#e8e2f0',sh:'#0a0a0a',fl:['#141416','#e8e2f0'],d:'Le più forti del gioco: 26 g e il grip più fitto che esista. Per chi ha già fatto la leg perfetta.',req:'Fai un 9 darter'}
];
const dById=id=>DARTS.find(d=>d.id===id);
function feel(D){return {wm:1.3-(D.g-18)*.06,sm:1.25-D.grip*.4,lo:.75+(D.g-18)*.06,hi:3+(D.g-18)*.08}}
const swatch=D=>`linear-gradient(135deg,${D.fl[0]} 50%,${D.fl[1]} 50%)`;
function dartSVG(D){
  const y=28,bx=42,bw=50+(D.g-18)*3,bh=12+(D.g-18)*.8,sx=bx+bw,fx=sx+40,nr=Math.round(4+D.grip*8),gap=(bw-24)/nr;
  let rings='';for(let k=0;k<nr;k++){const x=bx+12+k*gap;rings+=`<rect x="${x.toFixed(1)}" y="${y-bh/2}" width="${(gap*.45).toFixed(1)}" height="${bh}" fill="${D.ring}" opacity=".8"/>`}
  return `<svg viewBox="0 0 250 56" aria-hidden="true"><polygon points="4,${y} ${bx},${y-2.5} ${bx},${y+2.5}" fill="#cfd3d8"/><rect x="${bx}" y="${y-bh/2}" width="${bw}" height="${bh}" rx="${bh/2}" fill="${D.bar}"/>${rings}<rect x="${bx+5}" y="${y-bh/2+2}" width="${bw-10}" height="2" rx="1" fill="rgba(255,255,255,.4)"/><rect x="${sx}" y="${y-3.5}" width="40" height="7" rx="2" fill="${D.sh}" stroke="rgba(255,255,255,.25)"/><path d="M${fx-4} ${y}L${fx+14} ${y-25}L${fx+62} ${y-26}L${fx+58} ${y}Z" fill="${D.fl[0]}" stroke="rgba(255,255,255,.3)"/><path d="M${fx-4} ${y}L${fx+14} ${y+25}L${fx+62} ${y+26}L${fx+58} ${y}Z" fill="${D.fl[1]}" stroke="rgba(255,255,255,.3)"/></svg>`;
}

/* le barre di peso e presa di un set */
const dartBars=D=>{const bar=(l,v)=>`<span>${l}</span><i><b style="width:${Math.round(v)}%"></b></i>`;return `<div class="st">${bar('Stabilità',30+(D.g-18)/8*70)}${bar('Presa',D.grip*100)}</div>`};

/* impostazioni */
/* «Tu» è il nome di chi non l'ha ancora scelto: le frasi si scrivono in seconda persona */
const isTu=n=>n==='Tu';
const SET=Object.assign({snd:true,vib:true,wake:true,env:'pub',me:'Tu',tut:false},store.get('set',{}));
const saveSet=()=>store.set('set',SET);
/* nazionalità: solo bandiere di questa lista (anche quelle che arrivano da un avversario online) */
/* l'Irlanda del Nord non ha un'emoji: si salva come sequenza di tag (🏴 + gbnir) e si disegna in SVG */
const NIR='\u{1F3F4}\u{E0067}\u{E0062}\u{E006E}\u{E0069}\u{E0072}\u{E007F}';
const FLAGS=[['🇮🇹','Italia'],['🇦🇱','Albania'],['🇦🇷','Argentina'],['🇦🇺','Australia'],['🇦🇹','Austria'],['🇧🇪','Belgio'],['🇧🇷','Brasile'],['🇨🇦','Canada'],['🇨🇳','Cina'],['🇭🇷','Croazia'],['🇩🇰','Danimarca'],['🇪🇪','Estonia'],['🇵🇭','Filippine'],['🇫🇮','Finlandia'],['🇫🇷','Francia'],['🏴󠁧󠁢󠁷󠁬󠁳󠁿','Galles'],['🇩🇪','Germania'],['🇯🇵','Giappone'],['🇬🇷','Grecia'],['🇭🇰','Hong Kong'],['🇮🇳','India'],['🏴󠁧󠁢󠁥󠁮󠁧󠁿','Inghilterra'],['🇮🇪','Irlanda'],[NIR,'Irlanda del Nord'],['🇰🇪','Kenya'],['🇱🇻','Lettonia'],['🇱🇹','Lituania'],['🇲🇴','Macao'],['🇲🇦','Marocco'],['🇳🇴','Norvegia'],['🇳🇿','Nuova Zelanda'],['🇳🇱','Paesi Bassi'],['🇵🇱','Polonia'],['🇵🇹','Portogallo'],['🇬🇧','Regno Unito'],['🇨🇿','Repubblica Ceca'],['🇷🇴','Romania'],['🇸🇲','San Marino'],['🏴󠁧󠁢󠁳󠁣󠁴󠁿','Scozia'],['🇸🇬','Singapore'],['🇪🇸','Spagna'],['🇺🇸','Stati Uniti'],['🇿🇦','Sudafrica'],['🇸🇪','Svezia'],['🇨🇭','Svizzera'],['🇹🇷','Turchia'],['🇺🇦','Ucraina'],['🇭🇺','Ungheria']];
const okFlag=f=>FLAGS.some(x=>x[0]===f)?f:'';
const myFlag=()=>okFlag(SET.fl)||'🇮🇹';
const NIR_SVG='<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M12 0h6v20h-6zM0 7h30v6H0z" fill="#cf142b"/><path d="M15 4.6l4.7 8.1h-9.4zM15 15.4l-4.7-8.1h9.4z" fill="#fff"/><path d="M13.9 8.4h2.2v3.6h-2.2z" fill="#cf142b"/><path d="M12.9 3.9h4.2l.5-2.3-1.2.9-1.4-1.6-1.4 1.6-1.2-.9z" fill="#f6c343"/><rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.25)"/></svg>';
const flagHTML=f=>!f?'':f===NIR?`<span class="fl svgf" aria-hidden="true">${NIR_SVG}</span>`:`<span class="fl" aria-hidden="true">${f}</span>`;
const flagOpt=([f,n])=>`<option value="${f}">${f===NIR?'Nord Irlanda':f+' '+n}</option>`; // nei menu a tendina un SVG non si può mettere, e «Irlanda…» tagliato si confonderebbe con l'Irlanda

/* indirizzo da cui condividere i link: l'app ospitata (anche quando gira dentro claude.ai) */
const ARTIFACT_URL='https://claude.ai/artifact/TyV65Bn9vZgtA98YeN17d2';
const APP_VER=141; // stesso numero della cache in sw.js
const PAGES_URL='https://pepps256.github.io/Centottanta/';
const inFrame=(()=>{try{return window.top!==window}catch(_){return true}})();
const inSandbox=inFrame||/claudeusercontent|claude\.ai|claude\.site/.test(location.hostname)||location.protocol==='file:'||location.protocol==='blob:';
const APP_URL=inSandbox?PAGES_URL:location.origin+location.pathname; // da claude.ai i link portano al sito pubblico: l'artifact è privato
