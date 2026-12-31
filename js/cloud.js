/* Amici online (Firebase, senza librerie): codice amico, richieste di amicizia, profilo degli amici
   con le statistiche e sfide dirette che arrivano anche ad app chiusa.
   Accesso anonimo (Identity Toolkit) e database Firestore via REST. Le regole di sicurezza del progetto
   fanno sì che ognuno scriva solo i propri dati e che il profilo lo vedano solo gli amici. */
const Cloud=(()=>{
  const KEY='AIzaSyDUrjFionDEfGcnXoSrYdf9fnQczlJQht8',PROJ='centottanta-154af';
  const local=/[?&]fb=local/.test(location.search); // prove con l'emulatore
  const ID=local?'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1':'https://identitytoolkit.googleapis.com/v1';
  const TK=local?'http://127.0.0.1:9099/securetoken.googleapis.com/v1':'https://securetoken.googleapis.com/v1';
  const FS=local?'http://127.0.0.1:8085':'https://firestore.googleapis.com';
  const DB=FS+`/v1/projects/${PROJ}/databases/(default)/documents`;
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  let acc=store.get('cloud',null); // {on,uid,rt,idt,exp,code,out:[],seen:[]}
  let data=store.get('cloudc',{friends:[],inReq:[],outReq:[],chIn:[],chOut:[],t:0});
  const keep=()=>store.set('cloud',acc),keepData=()=>store.set('cloudc',data);
  const on=()=>!!acc?.on;
  const fmtCode=c=>c?c.slice(0,3)+'-'+c.slice(3):'';
  const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
  const pairId=(x,y)=>x<y?x+'_'+y:y+'_'+x;

  /* ---------- valori Firestore ---------- */
  const enc=v=>v==null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v})
    :typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:encF(v)}};
  const encF=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined).map(([k,v])=>[k,enc(v)]));
  const dec=x=>!x?null:'integerValue' in x?+x.integerValue:'doubleValue' in x?x.doubleValue:'stringValue' in x?x.stringValue:'booleanValue' in x?x.booleanValue
    :'arrayValue' in x?(x.arrayValue.values||[]).map(dec):'mapValue' in x?decF(x.mapValue.fields||{}):null;
  const decF=f=>Object.fromEntries(Object.entries(f||{}).map(([k,v])=>[k,dec(v)]));
  const docOf=d=>({id:d.name.split('/').pop(),...decF(d.fields)});

  /* ---------- accesso ---------- */
  async function post(url,body,form){
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error(j.error?.message||'http '+r.status);e.status=r.status;throw e}
    return j;
  }
  async function token(force){
    if(!acc){acc={on:false,out:[],seen:[]};keep()} // anche il gioco online usa l'accesso anonimo, senza attivare gli amici
    if(!force&&acc.idt&&acc.exp>Date.now()+60000) return acc.idt;
    if(acc.rt){
      const j=await post(`${TK}/token?key=${KEY}`,'grant_type=refresh_token&refresh_token='+encodeURIComponent(acc.rt),true);
      Object.assign(acc,{idt:j.id_token,rt:j.refresh_token,uid:j.user_id,exp:Date.now()+(+j.expires_in||3600)*1000});
    }else{
      const j=await post(`${ID}/accounts:signUp?key=${KEY}`,{returnSecureToken:true});
      Object.assign(acc,{idt:j.idToken,rt:j.refreshToken,uid:j.localId,exp:Date.now()+(+j.expiresIn||3600)*1000});
    }
    keep();return acc.idt;
  }
  async function api(method,path,body,retry=true){
    const t=await token();
    const r=await fetch(DB+path,{method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
    if(r.status===401&&retry){acc.exp=0;return api(method,path,body,false)}
    const j=await r.json().catch(()=>null);
    if(!r.ok){const e=new Error(j?.error?.status||'http '+r.status);e.status=r.status;throw e}
    return j;
  }
  const getDoc=p=>api('GET','/'+p).then(docOf);
  const create=(col,id,o)=>api('POST',`/${col}?documentId=${encodeURIComponent(id)}`,{fields:encF(o)});
  const patch=(p,o,mask,must)=>api('PATCH','/'+p+(mask?'?'+mask.map(k=>'updateMask.fieldPaths='+k).join('&')+(must?'&currentDocument.exists=true':''):''),{fields:encF(o)});
  const del=p=>api('DELETE','/'+p);
  async function query(col,field,val){
    const r=await api('POST',':runQuery',{structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:enc(val)}}}});
    return (r||[]).filter(x=>x.document).map(x=>docOf(x.document));
  }

  /* ---------- il mio profilo online ---------- */
  async function ensure(){
    await token();
    if(!acc.code){
      for(let i=0;i<8&&!acc.code;i++){
        const c=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ABC[b%ABC.length]).join('');
        try{await create('codes',c,{uid:acc.uid});acc.code=c;keep()}catch(e){if(e.status!==409&&e.status!==403) throw e}
      }
      if(!acc.code) throw new Error('codice');
      await push(true);
    }
  }
  /* quello che vedono gli amici: statistiche, record, obiettivi, ultime partite, sfide del giorno recenti */
  function snapshot(){
    const P=Prof.get(SET.me),daily={};
    for(const k of Object.keys(P.daily).sort().slice(-14)){const x=P.daily[k];daily[k]={t:x.t,v:x.v??null}}
    return {created:P.created,dart:P.dart,g:P.g,train:P.train,dbl:P.dbl||{},heat:P.heat,co:P.co||null,ach:P.ach||{},pr:Ach.prog(P),
      hist:P.hist.slice(-10).map(r=>({d:r.d,m:r.m,avg:r.avg,w:r.w,darts:r.darts,pts:r.pts,da:r.da,dh:r.dh,vs:r.vs,...(r.s?{s:r.s}:{}),...(r.tl?{tl:r.tl,tr:r.tr||''}:{})})),daily};
  }
  let pushT=0;
  async function push(now){
    if(!on()) return;
    clearTimeout(pushT);
    if(!now){pushT=setTimeout(()=>push(true).catch(()=>{}),1500);return}
    await token();
    await patch('users/'+acc.uid,{name:SET.me,fl:myFlag(),code:acc.code||'',upd:Date.now(),s:JSON.stringify(snapshot())});
  }
  const touch=()=>{if(on()) push().catch(()=>{});if(typeof Backup!=='undefined') Backup.soon()};

  /* ---------- profilo di un amico: tutto ripulito prima di mostrarlo ---------- */
  const num=x=>Number.isFinite(+x)?+x:0;
  const str=(x,n=40)=>String(x??'').slice(0,n);
  function clean(f){
    let s={};try{s=JSON.parse(f.s||'{}')||{}}catch(_){}
    const o=x=>x&&typeof x==='object'?x:{};
    const P={name:str(f.name,14)||'Amico',created:num(s.created),dart:dById(s.dart)?s.dart:null,g:{},train:{},dbl:{},heat:{},hist:[],ach:{},daily:{}};
    for(const k of ['games','wins','legs','legsWon','darts','pts','best','t180','t140','t100','dAtt','dHit','hiCo','bestLeg','fish','nine']) P.g[k]=num(o(s.g)[k]);
    for(const t of ALLT){const v=o(s.train)[t.id];if(v!=null) P.train[t.id]=num(v)}
    for(const l of DBL_ALL){const v=o(s.dbl)[l];if(Array.isArray(v)) P.dbl[l]=[num(v[0]),num(v[1])]}
    for(const [k,v] of Object.entries(o(s.heat))) if(/^[A-Za-z0-9]{1,6}$/.test(k)) P.heat[k]=num(v);
    for(const a of Ach.LIST) if(a.id in o(s.ach)) P.ach[a.id]=num(s.ach[a.id]);
    if(s.co){P.co={};for(const b of CO_BANDS){const v=o(s.co)[b.id];P.co[b.id]=Array.isArray(v)?[num(v[0]),num(v[1])]:[0,0]}}
    P.pr={};for(const a of Ach.LIST) P.pr[a.id]=num(o(s.pr)[a.id]); // a che punto è ogni obiettivo
    P.hist=(Array.isArray(s.hist)?s.hist:[]).slice(-10).map(r=>({d:num(r.d),m:r.m==='301'?'301':'501',avg:num(r.avg),w:r.w?1:0,darts:num(r.darts),pts:num(r.pts),da:r.da==null?undefined:num(r.da),dh:r.dh==null?undefined:num(r.dh),vs:str(r.vs),s:Array.isArray(r.s)&&r.s.length===2?r.s.map(num):undefined,tl:Tour.LEVELS.some(l=>l.id===r.tl)?r.tl:undefined,tr:str(r.tr,20)}));
    for(const [k,v] of Object.entries(o(s.daily))) if(/^\d{8}$/.test(k)&&tById(o(v).t)) P.daily[k]={t:v.t,v:v.v==null?null:v.t==='lc'?lcN(num(v.v),lampoPar('lc',k).c):num(v.v)};
    return P;
  }
  const friend=uid=>data.friends.find(f=>f.uid===uid);
  const fName=f=>f?.name||'Amico';
  const fFlag=f=>okFlag(f?.fl);

  /* ---------- sincronizzazione ---------- */
  let busy=null,lastErr='',beat=0;
  function sync(){
    if(!on()) return Promise.resolve();
    return busy||(busy=(async()=>{
      try{
        await ensure();
        await flush();
        if(Date.now()-beat>11e4){beat=Date.now();patch('users/'+acc.uid,{upd:beat},['upd'],true).catch(()=>{})} // sono in linea
        const me=acc.uid,[A,B,CI,CO]=await Promise.all([query('friends','a',me),query('friends','b',me),query('chals','to',me),query('chals','from',me)]);
        const ids=[...A.filter(x=>x.ok).map(x=>x.b),...B.filter(x=>x.ok).map(x=>x.a)];
        const friends=(await Promise.all(ids.map(uid=>getDoc('users/'+uid).then(d=>({uid,name:str(d.name,14),fl:okFlag(d.fl),code:str(d.code,6),upd:num(d.upd),s:str(d.s,400000)})).catch(()=>({uid,name:(A.find(x=>x.b===uid)?.bn)||(B.find(x=>x.a===uid)?.an)||'Amico',fl:'',s:''})))))
          .sort((x,y)=>x.name.localeCompare(y.name,'it'));
        const was=data.chIn;data={friends,inReq:B.filter(x=>!x.ok).map(x=>({id:x.id,uid:x.a,name:str(x.an,14),fl:okFlag(x.af)})),outReq:A.filter(x=>!x.ok).map(x=>({id:x.id,uid:x.b,code:str(x.bc,6)})),
          chIn:CI.map(chal),chOut:CO.map(chal),t:Date.now()};
        track(was);keepData();lastErr='';
        // vecchie sfide: chi le ha mandate le cancella dopo 30 giorni
        for(const c of data.chOut) if(c.at<Date.now()-(c.live?15*6e4:30*864e5)&&c.id!==liveOut?.id) del('chals/'+c.id).catch(()=>{});
        notify();
      }catch(e){lastErr=e.status?'Il server non risponde ('+e.status+')':'Nessuna connessione: riprova tra poco';throw e}
      finally{busy=null;badge();if(isOpen('amici')) render();if(isOpen('fprof')&&cur) profile(cur,true)}
    })());
  }
  const chal=x=>{const c=chal0(x);if(c.t==='lc'){c.v=lcN(c.v,c.par?.c);c.rv=lcN(c.rv,c.par?.c)}return c};
  const chal0=x=>({id:x.id,from:x.from,to:x.to,fn:str(x.fn,14),t:tById(x.t)?x.t:null,par:(()=>{try{return JSON.parse(x.par||'null')}catch(_){return null}})(),v:x.v==null?null:num(x.v),at:num(x.at),rv:x.rv==null?null:num(x.rv),rat:x.rat==null?null:num(x.rat),
    live:x.k==='live'&&/^[A-Z0-9]{4}$/.test(x.code||'')?{code:x.code,mode:x.mode==='301'?'301':'501',legs:[1,2,3].includes(num(x.legs))?num(x.legs):1}:null});
  const todo=()=>data.chIn.filter(c=>c.t&&c.rat==null);
  /* sfide mandate da me a cui l'amico ha risposto: restano in «Per te» finché non si chiudono, si rilanciano o si apre la sua scheda */
  const answered=()=>data.chOut.filter(c=>c.t&&c.rat>0&&friend(c.to)&&!(acc.rd||[]).includes(c.id));
  const unread=()=>answered().filter(c=>!(acc.seen||[]).includes('v'+c.id));
  const dismiss=L=>{if(L.length){acc.rd=[...(acc.rd||[]),...L.map(c=>c.id)].slice(-200);keep();badge()}};
  const verdict=c=>({vinta:'hai vinto',persa:'hai perso',pari:'pari'})[outcome(c).res];
  const duel=c=>{const t=tById(c.t);return c.rv==null?'non l\'ha finita':c.v===c.rv?fmtScore(t,c.v):t.unit?`${c.v} a ${c.rv} ${t.unit}`:fmtScore(t,c.v)+' a '+fmtScore(t,c.rv)};
  /* inviti a una partita live: valgono 10 minuti */
  const LIVE=10*6e4,gone=id=>(acc?.seen||[]).includes('x'+id); // x: invito a cui ho già risposto, anche se il server non lo sa ancora
  const invites=()=>data.chIn.filter(c=>c.live&&c.rat==null&&c.at>Date.now()-LIVE&&!gone(c.id));
  /* inviti persi: l'amico ha rinunciato o sono passati i 10 minuti. Restano un giorno in «Per te», uno per amico: senza, la sezione
     resterebbe colorata e poi vuota */
  const missed=()=>(acc?.miss||[]).filter(m=>friend(m.uid)&&m.at>Date.now()-864e5&&!invites().some(c=>c.from===m.uid));
  const forget=id=>{acc.miss=(acc.miss||[]).filter(m=>m.id!==id);keep();badge()};
  function track(was){ // was: gli inviti che c'erano prima di aggiornare
    const now=Date.now(),L=[...was,...data.chIn].filter(c=>c.live&&c.rat==null&&c.at>now-864e5&&!gone(c.id)&&c.live.code!==Net.code());
    for(const c of L){
      const n=data.chIn.find(x=>x.id===c.id);if(n&&(n.rat!=null||n.at>now-LIVE)) continue; // risposto, o ancora valido
      acc.seen=[...(acc.seen||[]),'x'+c.id].slice(-200);acc.miss=[...(acc.miss||[]).filter(m=>m.uid!==c.from),{id:c.id,uid:c.from,at:c.at,m:c.live.mode,l:c.live.legs}].slice(-5);keep();
      if(asking===c.id&&isOpen('linv')){Screens.close('linv');toast(c.fn+' non aspetta più: l\'invito è scaduto',true)}
    }
  }
  const liveTxt=c=>c.live.mode+' · '+Net.legsName(c.live.legs).toLowerCase();
  function notify(){
    acc.seen=acc.seen||[];
    if(!acc.rd&&data.t) acc.rd=data.chOut.filter(c=>c.t&&c.rat>0&&c.rat<Date.now()-2*864e5).map(c=>c.id),keep(); // la prima volta quelle vecchie non tornano fuori
    const inv=invites().filter(c=>!acc.seen.includes('l'+c.id));
    if(inv.length){acc.seen.push(...inv.map(c=>'l'+c.id));keep();askLive(inv.at(-1))}
    const fresh=[...data.inReq.map(r=>['r'+r.id,r.name+' vuole essere tuo amico']),...todo().map(c=>['c'+c.id,c.fn+' ti sfida a '+tById(c.t).n]),...answered().map(c=>['o'+c.id,fName(friend(c.to))+' ha risposto alla sfida: '+verdict(c)])].filter(([k])=>!acc.seen.includes(k));
    if(fresh.length){toast(fresh.length===1?fresh[0][1]:fresh.length+' novità dagli amici',true);acc.seen=[...acc.seen,...fresh.map(x=>x[0])].slice(-200);keep()}
  }
  const pending=()=>on()?data.inReq.length+todo().length+invites().length+unread().length+missed().filter(m=>!(acc.seen||[]).includes('m'+m.id)).length:0;
  function badge(){const d=$('playBtn')?.querySelector('.dot');if(d) d.hidden=!pending();if(isOpen('gioca')) Screens.playTiles()} // anche la voce «Amici e online», se il menu è aperto
  const isOpen=id=>$(id)?.classList.contains('open');

  /* sfide e risposte mandate senza rete partono alla prima occasione */
  async function flush(){
    acc.out=acc.out||[];
    while(acc.out.length){
      const j=acc.out[0];
      try{
        if(j.k==='send') await create('chals',j.id,j.d);
        else if(j.k==='ans') await patch('chals/'+j.id,{rv:j.rv,rat:j.rat},['rv','rat']);
      }catch(e){if(!e.status||e.status>=500) throw e} // 4xx: non si potrà mai mandare, si lascia perdere
      acc.out.shift();keep();
    }
  }
  function queue(j){acc.out=acc.out||[];acc.out.push(j);keep();sync().catch(()=>{})}

  /* ---------- amici ---------- */
  async function add(raw){
    const code=normCode(raw),msg=$('fcMsg');
    const say=t=>{msgTxt=t;if($('fcMsg')) $('fcMsg').textContent=t};
    if(code.length===4){Screens.close('amici');return Net.openJoin(code)} // è il codice di una partita
    if(code.length!==6) return say('Il codice di un amico ha 6 caratteri, quello di una partita 4.');
    if(!on()){pendingCode=code;return say('È il codice di un amico: tocca «Attiva gli amici» e lo aggiungo.')}
    if(code===acc.code) return say('Questo è il tuo codice: mandalo a un amico.');
    say('Cerco…');
    try{
      await ensure();
      let uid;try{uid=(await getDoc('codes/'+code)).uid}catch(e){if(e.status===404||e.status===403) return say('Nessuno ha questo codice: controllalo.');throw e}
      if(friend(uid)) return say(fName(friend(uid))+' è già tra i tuoi amici.');
      const inc=data.inReq.find(r=>r.uid===uid);if(inc) return accept(inc.id);
      try{await create('friends',pairId(acc.uid,uid),{a:acc.uid,b:uid,ok:false,an:SET.me,af:myFlag(),bc:code,at:Date.now()})}
      catch(e){if(e.status!==409&&e.status!==403) throw e}
      say('Richiesta mandata: quando accetta, lo trovi qui.');$('fcIn')&&($('fcIn').value='');
      await sync();
    }catch(e){say('Non riesco a collegarmi. Riprova tra poco.')}
  }
  async function accept(id){
    try{await patch('friends/'+id,{ok:true,bn:SET.me,bf:myFlag()},['ok','bn','bf']);toast('Ora siete amici');await sync()}
    catch(e){toast('Non riesco a collegarmi. Riprova tra poco.')}
  }
  async function drop(id,txt){
    try{await del('friends/'+id);if(txt) toast(txt);await sync()}catch(e){toast('Non riesco a collegarmi. Riprova tra poco.')}
  }

  /* ---------- sfide dirette ---------- */
  const GAMES=()=>[...TRAIN.filter(t=>!t.solo),...LAMPO];
  const gDesc=t=>t.d||{lt3:'12 freccette al triplo di un numero estratto a caso',ld:'12 freccette: doppi in fila da un doppio estratto a caso',lc:'Quattro chiusure estratte a caso, un turno ciascuna'}[t.id]||t.desc({});
  function challenge(uid,tid){
    tid=newT(tid); // un formato di prima si rilancia con quello nuovo
    const t=tById(tid),f=friend(uid);if(!t||!f) return;
    const par=t.desc?lampoPar(t.id,String(Date.now()%1e8).padStart(8,'1')):undefined; // sfide lampo: bersaglio nuovo, uguale per tutti e due
    Screens.closeAll();
    Screens.startTraining(t.id,{kind:'train',par,cloud:{to:uid,name:f.name}});
    setTimeout(()=>toast('Sfida a '+f.name+': il tuo punteggio gli arriva a fine prova'),900);
  }
  /* a fine prova: chi sfida manda il punteggio, chi risponde manda il suo */
  function onResult(c,res){
    const k=c.cloud;if(!k||k.sent) return '';
    k.sent=true;save();
    if(k.id){
      queue({k:'ans',id:k.id,rv:res,rat:Date.now()});
      return '';
    }
    if(res==null) return `<p class="note">Sfida non inviata a ${esc(k.name)}: la prova non è finita.</p>`;
    const id=acc.uid+'_'+Date.now().toString(36);
    queue({k:'send',id,d:{from:acc.uid,to:k.to,fn:SET.me,ff:myFlag(),t:c.sub,par:JSON.stringify(c.par??null),v:res,at:Date.now()}});
    return `<p class="note"><b>Sfida inviata a ${esc(k.name)}</b>: la trova appena apre l'app. Quando risponde trovi il risultato in «Amici e online».</p>`;
  }
  function play(id){
    const c=data.chIn.find(x=>x.id===id);if(!c||!c.t) return;
    if(c.rat!=null){toast('Hai già risposto a questa sfida');return}
    c.rat=-1;keepData();queue({k:'ans',id,rv:null,rat:-1}); // il tentativo conta da subito, come nella sfida del giorno
    Screens.closeAll();
    Screens.startTraining(c.t,{kind:'challenge',par:c.par??undefined,chal:{from:c.fn,v:c.v,t:c.t},cloud:{id,name:c.fn,from:c.from}});
  }
  /* dopo una sfida ricevuta: la stessa prova, mandata a chi l'aveva lanciata */
  const canBack=c=>!!(on()&&c.cloud?.id&&c.cloud.from&&friend(c.cloud.from));
  const back=c=>challenge(c.cloud.from,c.sub);
  /* abbandonare una sfida ricevuta vale come sconfitta */
  function onQuit(c){if(c.cloud?.id&&!c.cloud.sent){c.cloud.sent=true;queue({k:'ans',id:c.cloud.id,rv:null,rat:Date.now()})}}

  /* esito di una sfida dal mio punto di vista */
  function outcome(c){
    const mine=c.from===acc.uid,t=tById(c.t),my=mine?c.v:c.rv,his=mine?c.rv:c.v;
    if(c.rat==null) return {txt:mine?'deve ancora giocare':'tocca a te',cls:''};
    if(c.rat===-1) return {txt:mine?'sta giocando':'in corso',cls:''};
    const tie=my===his,win=!tie&&my!=null&&(his==null||better(t,my,his));
    return {txt:`${fmtScore(t,my)} – ${fmtScore(t,his)}`,cls:tie?'':win?'win':'loss',res:tie?'pari':win?'vinta':'persa'};
  }

  /* ---------- finestre ---------- */
  const ln='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const ICO={
    live:`<circle cx="12" cy="12" r="2.6" fill="var(--ico)"/><path d="M7.4 16.6a6.5 6.5 0 010-9.2M16.6 7.4a6.5 6.5 0 010 9.2M4.6 19.4a10.5 10.5 0 010-14.8M19.4 4.6a10.5 10.5 0 010 14.8" ${ln}/>`,
    sfida:`<path d="M6 3.5h12l-2.6 4L18 11.5H6z" fill="var(--ico)"/><path d="M6 21V3.5" ${ln}/>`,
    prof:`<path d="M4 20.5h16M7 17v-5M17 17v-8" ${ln}/><path d="M12 17V5" fill="none" stroke="var(--ico)" stroke-width="2.6" stroke-linecap="round"/>`,
    code:`<path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16" ${ln}/>`
  };
  const ico=(k,t)=>`<i class="ti" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24">${(t&&Screens.TRAIN_ICO[t])||ICO[k]}</svg></i>`; // t: l'icona dell'allenamento, se c'è
  /* chi ha l'app aperta lo segna ogni due minuti (vedi sync): dopo quattro non è più in linea */
  const live4=f=>f.upd>Date.now()-4*6e4;
  function seen(f){
    const m=Math.floor((Date.now()-f.upd)/6e4),h=Math.floor(m/60),d=Math.floor(h/24);
    return !f.upd?'':live4(f)?'in linea':(m<60?m+' minuti fa':h<24?(h===1?'un\'ora fa':h+' ore fa'):d===1?'ieri':d<30?d+' giorni fa':'più di un mese fa');
  }
  /* aperta la finestra, le risposte si considerano lette: via il pallino, la riga resta */
  function viewed(){const L=[...unread().map(c=>'v'+c.id),...missed().map(m=>'m'+m.id).filter(k=>!(acc.seen||[]).includes(k))];if(L.length){acc.seen=[...(acc.seen||[]),...L].slice(-200);keep();badge()}}
  let pan=''; // il pannello aperto in fondo: 'add' (aggiungi un amico) o 'code' (partita con un codice)
  function open(){Screens.closeAll();msgTxt='';pan='';render();Screens.open('amici');if(on()) viewed(),sync().catch(()=>{})}
  const field=(ph,go,lb)=>`<div class="nr"><input class="tin ncin" id="fcIn" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ph}" aria-label="${lb}"><button class="btn" type="button" data-c="add">${go}</button></div><p class="note" id="fcMsg" role="status">${esc(msgTxt)}</p>`;
  /* partita con un codice da dettare: per chi non è tra gli amici */
  const byCode=()=>`<div class="apan"><p>Per giocare in diretta con chiunque: uno crea la partita e detta il codice all'altro.</p><button class="btn main wide" type="button" data-c="new">Crea una partita</button><p class="or">oppure entra in quella di un altro</p>${field('Codice','Entra','Codice della partita')}</div>`;
  const addPan=()=>`<div class="apan"><p>Manda il tuo codice: chi apre il link ti chiede l'amicizia, e tu accetti qui.</p>${acc.code?`<div class="mycode"><span>Il tuo codice<b>${fmtCode(acc.code)}</b></span><button class="btn main sm" type="button" data-c="share">Mandalo</button></div>`:''}<p class="or">oppure scrivi il suo</p>${field('Codice','Aggiungi','Codice di un amico')}${data.outReq.length?`<p class="note">In attesa di risposta: ${data.outReq.map(r=>`codice ${fmtCode(r.code)||'?'} <button class="lnk" type="button" data-rej="${r.id}">annulla</button>`).join(', ')}</p>`:''}</div>`;
  const no=(a,t)=>`<button class="btn ico no" type="button" ${a} aria-label="${t}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  /* tutto quello che aspetta una risposta, in un solo elenco */
  function forYou(){
    const ns=Net.status(),L=[];
    if(/^In /.test(ns)) L.push(`<div class="li hot">${ico('code')}<span class="gr"><b>La tua partita</b><small>${esc(ns)}</small></span><button class="btn main sm" type="button" data-c="net">Apri</button></div>`);
    if(on()){
      for(const c of invites()) L.push(`<div class="li hot">${ico('live')}<span class="gr"><b>${flagHTML(fFlag(friend(c.from)))}${esc(c.fn)}</b><small>ti invita: ${liveTxt(c)}</small></span><button class="btn main sm" type="button" data-lj="${c.id}">Entra</button>${no(`data-ln="${c.id}"`,'Non ora')}</div>`);
      for(const m of missed()){const f=friend(m.uid),d=new Date(m.at),o=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
        L.push(`<div class="li hot">${ico('live')}<span class="gr"><b>${flagHTML(f.fl)}${esc(f.name)}</b><small>ti ha invitato ${dayKey(d)===dayKey(new Date())?'':'ieri '}alle ${o}: l'invito è scaduto</small></span><button class="btn main sm" type="button" data-mi="${m.id}">Invita</button>${no(`data-mx="${m.id}"`,'Chiudi')}</div>`)}
      for(const c of todo()) L.push(`<div class="li hot">${ico('sfida',c.t)}<span class="gr"><b>${flagHTML(fFlag(friend(c.from)))}${esc(c.fn)}</b><small>ti sfida: ${esc(tName(c.t,c.par))}, da battere ${fmtScore(tById(c.t),c.v)}</small></span><button class="btn main sm" type="button" data-play="${c.id}">Gioca</button></div>`);
      for(const c of answered()){const f=friend(c.to),v=verdict(c);L.push(`<div class="li hot">${ico('sfida',c.t)}<span class="gr"><b>${flagHTML(f.fl)}${esc(f.name)}</b><small>ha risposto a ${esc(tName(c.t,c.par))}: <b class="${v==='hai vinto'?'win':v==='hai perso'?'loss':''}">${v}</b>${c.rv==null?', ':' '}${duel(c)}</small></span><button class="btn sm" type="button" data-rl="${c.id}">Rilancia</button>${no(`data-rd="${c.id}"`,'Chiudi')}</div>`)}
      for(const r of data.inReq) L.push(`<div class="li hot"><i class="av" aria-hidden="true">${esc((r.name||'?')[0].toUpperCase())}</i><span class="gr"><b>${flagHTML(r.fl)}${esc(r.name)}</b><small>ti chiede l'amicizia</small></span><button class="btn main sm" type="button" data-acc="${r.id}">Accetta</button>${no(`data-rej="${r.id}"`,'Rifiuta')}</div>`);
    }
    return L.length?`<h3>Per te</h3><div class="lst">${L.join('')}</div>`:'';
  }
  const pbtn=(k,i,t)=>`<button class="btn" type="button" data-pan="${k}" aria-expanded="${pan===k}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${i}</svg>${t}</button>`;
  function render(){
    const b=$('amiciBody');if(!b) return;
    let h=forYou();
    if(!on()){
      h+=`<ul class="feat"><li>${ico('live')}<b>Partite in diretta</b><span>501 o 301, ognuno sul suo telefono</span></li>
          <li>${ico('sfida')}<b>Sfide</b><span>fai un esercizio, il tuo amico prova a batterti quando vuole</span></li></ul>
        <button class="btn main wide" type="button" data-c="on">Attiva gli amici</button>
        <p class="note">Niente email né password. Solo gli amici che accetti vedono le tue statistiche e quando sei in linea.</p>
        <div class="apb">${pbtn('code',ICO.code,'Partita a codice')}</div>`+(pan==='code'?byCode():'');
    }else{
      const F=[...data.friends].sort((x,y)=>live4(y)-live4(x)||(y.upd||0)-(x.upd||0));
      if(F.length) h+=(h?'<h3>I tuoi amici</h3>':'')+`<div class="lst">${F.map(f=>{const [w,l]=h2hRec(f),s=seen(f);
          return `<button type="button" class="li fr" data-f="${f.uid}"><i class="av${live4(f)?' on':''}" aria-hidden="true">${esc((f.name||'?')[0].toUpperCase())}</i><span class="gr"><b>${flagHTML(f.fl)}${esc(f.name)}</b>${s?`<small${live4(f)?' class="onl"':''}>${s}</small>`:''}</span>${w+l?`<span class="tv"><b>${w}–${l}</b><small>tra voi</small></span>`:''}</button>`}).join('')}</div>`;
      else h+=`<h3>Aggiungi il primo amico</h3>`;
      const p=F.length?pan:pan||'add';
      if(!F.length&&p==='add') h+=addPan();
      h+=`<div class="apb">${F.length?pbtn('add','<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>','Nuovo amico'):p==='code'?pbtn('add','<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>','Nuovo amico'):''}${pbtn('code',ICO.code,'Partita a codice')}</div>`;
      if(p==='code') h+=byCode();else if(F.length&&p==='add') h+=addPan();
      if(lastErr) h+=`<p class="note">${esc(lastErr)}</p>`;else if(!acc.code) h+='<p class="note">Mi collego…</p>';
    }
    if(b._h===h) return; // niente di nuovo: non si tocca, così la tastiera resta aperta
    if(on()&&isOpen('amici')) viewed();
    const i=$('fcIn'),v=i?.value||'',f=i&&document.activeElement===i;b._h=h;b.innerHTML=h;
    if(v&&$('fcIn')){$('fcIn').value=v;if(f) $('fcIn').focus({preventScroll:true})}
  }
  let cur=null,dropArm=0,msgTxt='';
  /* testa a testa: le partite live con questo amico, dallo storico di questo telefono.
     Dalla v79 si riconosce l'amico dal suo account; prima solo dal nome (« (online)»). */
  const h2hList=f=>(Prof.get(SET.me).hist||[]).filter(x=>x.ou?x.ou===f.uid:x.vs===f.name+' (online)');
  const h2hRec=f=>{const H=h2hList(f),w=H.filter(x=>x.w).length;return [w,H.length-w]};
  function h2h(f){
    const H=h2hList(f).reverse();
    if(!H.length) return '';
    const w=H.filter(x=>x.w).length,l=H.length-w,mean=a=>a.length?(a.reduce((s,v)=>s+v,0)/a.length).toFixed(1):'–';
    const R=H.slice(0,5),oa=R.filter(x=>x.oa!=null).map(x=>x.oa),dt=x=>new Date(x.d).toLocaleDateString('it-IT',{day:'numeric',month:'short'});
    return `<h3>Testa a testa</h3>
      <div class="v180 h2h"><div class="${w>=l?'top':''}"><b>${w}</b><span>Tu</span><small>media ${mean(R.map(x=>x.avg))}</small></div><em>–</em><div class="${l>=w?'top':''}"><b>${l}</b><span>${esc(f.name)}</span>${oa.length?`<small>media ${mean(oa)}</small>`:''}</div></div>
      <div class="lst">${R.map(x=>`<div class="li"><span class="gr"><b class="${x.w?'win':'loss'}">${x.w?'Vinta':'Persa'}${x.l&&x.l[0]+x.l[1]>1?' '+x.l[0]+'–'+x.l[1]:''}</b><small>${x.m} · media ${x.avg}${x.oa!=null?' contro '+x.oa:''}</small></span><small>${dt(x)}</small></div>`).join('')}</div>`;
  }
  const lv=()=>({m:SET.lv?.m||'501',l:SET.lv?.l||1}),lvTxt=L=>L.m+' · '+Net.legsName(L.l).toLowerCase();
  function profile(uid,refresh){
    const f=friend(uid);if(!f){Screens.close('fprof');return}
    cur=uid;const P=clean(f);
    const mine=[...data.chIn,...data.chOut].filter(c=>c.t&&(c.from===uid||c.to===uid)).sort((a,b)=>b.at-a.at).slice(0,10);
    const sc=mine.filter(c=>c.rat>0).map(outcome),w=sc.filter(o=>o.res==='vinta').length,l=sc.filter(o=>o.res==='persa').length;
    $('fpT').innerHTML=flagHTML(f.fl)+esc(f.name);
    const L=lv(),op=refresh?['fpLive','fpGames'].filter(i=>$(i)&&!$(i).hidden):[]; // aggiornando, quello che era aperto resta aperto
    let h=seen(f)?`<p class="sub${live4(f)?' onl':''}">${live4(f)?'In linea adesso':'Ultimo accesso '+seen(f)}</p>`:'';
    h+=`<button class="btn main wide two" type="button" data-linv>Invita a giocare<small id="fpFmt">${lvTxt(L)}</small></button>
      <p class="note fmt">${live4(f)?'Giocate in diretta.':'Non è in linea: l\'invito vale 10 minuti, meglio avvisare prima.'} <button class="lnk" type="button" data-live aria-expanded="false">Cambia gioco o lunghezza</button></p>`;
    h+=`<div id="fpLive" hidden><fieldset><legend>Gioco</legend><div class="seg">${['501','301'].map(v=>`<label><input type="radio" name="lmode" value="${v}"${L.m===v?' checked':''}>${v}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Lunghezza</legend><div class="seg">${[1,2,3].map(v=>`<label><input type="radio" name="llegs" value="${v}"${L.l===v?' checked':''}>${Net.legsName(v)}</label>`).join('')}</div></fieldset></div>`;
    h+=`<button class="btn wide two" type="button" data-sfida aria-expanded="false">Manda una sfida<small>fai un esercizio adesso, ${esc(f.name)} risponde quando vuole</small></button>`;
    h+=`<div class="lst" id="fpGames" hidden>${GAMES().map(t=>`<button type="button" class="li" data-g="${t.id}">${ico('sfida',t.id)}<span class="gr"><b>${esc(t.n)}</b><small>${esc(gDesc(t))}</small></span><em>Gioca</em></button>`).join('')}</div>`;
    const hh=h2h(f);h+=hh;
    if(!hh&&!mine.length) h+='<p class="note" style="margin-top:14px">Non avete ancora giocato insieme.</p>';
    else h+=`<h3>Le vostre sfide${sc.length?` <small class="note">vinte ${w} · perse ${l}</small>`:''}</h3>`;
    h+=!hh&&!mine.length?'':mine.length?`<div class="lst">${mine.map(c=>{const o=outcome(c),me=c.from!==uid;
        return `<div class="li"${c.to===acc.uid&&c.rat==null?` data-play="${c.id}" role="button" tabindex="0"`:''}><span class="gr"><b>${esc(tName(c.t,c.par))}</b><small>${me?'sfida tua':'sfida sua'} · ${new Date(c.at).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}${o.res?' · '+o.res:''}</small></span><em class="${o.cls}">${o.txt}</em></div>`}).join('')}</div>`
      :'<p class="note">Ancora nessuna sfida tra voi.</p>';
    h+=`<h3>Le statistiche di ${esc(f.name)}</h3>`+Screens.statsHTML(P,'fr');
    h+=`<div class="row" style="margin-top:16px"><button class="btn" type="button" data-drop>Togli dagli amici</button></div>`;
    $('fpBody').innerHTML=h;for(const i of op) $(i).hidden=false;
    if(!refresh){Screens.open('fprof');const L=answered().filter(c=>c.to===uid);if(L.length){dismiss(L);render()}}
  }
  /* ---------- partita live con un amico ---------- */
  let liveOut=null; // il mio invito in attesa: {id,uid,name}
  async function liveInvite(uid,mode,legs){
    const f=friend(uid);if(!f) return;
    acc.miss=(acc.miss||[]).filter(m=>m.uid!==uid);keep();
    const code=await Net.invite(mode,legs,f.name);if(!code) return;
    const id=acc.uid+'_L'+Date.now().toString(36);
    try{await create('chals',id,{k:'live',from:acc.uid,to:uid,fn:SET.me,ff:myFlag(),code,mode,legs,at:Date.now()});liveOut={id,uid,name:f.name}}
    catch(e){toast('Invito non arrivato: manda il link a '+f.name)}
  }
  function liveCancel(){if(liveOut){const id=liveOut.id;liveOut=null;del('chals/'+id).catch(()=>{})}}
  function liveJoin(id){
    const c=data.chIn.find(x=>x.id===id);if(!c?.live){Screens.close('linv');return toast('Invito scaduto: lo trovi in «Amici e online»')}
    acc.miss=(acc.miss||[]).filter(m=>m.uid!==c.from);c.rat=Date.now();acc.seen=[...(acc.seen||[]),'x'+id].slice(-200);keepData();queue({k:'ans',id,rv:null,rat:c.rat});
    Screens.closeAll();badge();
    if(c.at<Date.now()-10*6e4) return toast('Invito scaduto: chiedi a '+c.fn+' di rifarlo');
    Net.openJoin(c.live.code);
  }
  function liveNo(id){
    const c=data.chIn.find(x=>x.id===id);if(!c) return;
    c.rat=-2;acc.seen=[...(acc.seen||[]),'x'+id].slice(-200);keepData();queue({k:'ans',id,rv:null,rat:-2});
    Screens.close('linv');badge();if(isOpen('amici')) render();
  }
  /* l'invito appare subito sopra tutto, tranne durante una partita online già in corso */
  let asking=null;
  function askLive(c){
    if(Net.live()){toast(c.fn+' ti invita a una partita live: lo trovi negli Amici',true);return}
    asking=c.id;
    $('linvT').innerHTML=flagHTML(fFlag(friend(c.from)))+esc(c.fn)+' ti invita';
    $('linvBody').innerHTML=`<p class="sub">Partita live · ${liveTxt(c)}</p><p class="note">Giocate in diretta, ognuno sul suo telefono. L'invito vale 10 minuti.</p>`;
    Screens.open('linv');Sound.fx?.unlock?.();
  }
  $('linvGo').addEventListener('click',()=>{if(asking) liveJoin(asking)});
  $('linvNo').addEventListener('click',()=>{if(asking) liveNo(asking)});
  /* controllo veloce, ogni 5 secondi ad app aperta: inviti e sfide in arrivo, e se l'amico ha detto di no */
  let qBusy=false;
  async function quick(){
    if(!on()||document.hidden||busy||qBusy||!acc.uid) return;
    qBusy=true;
    try{
      const now=(await query('chals','to',acc.uid)).map(chal),was=data.chIn;data.chIn=now;track(was);keepData();notify();badge();
      if(isOpen('amici')) render();
      if(liveOut){const d=await getDoc('chals/'+liveOut.id).catch(()=>null);if(d&&num(d.rat)===-2){Net.declined(liveOut.name);liveCancel()}}
    }catch(_){}
    qBusy=false;
  }
  setInterval(quick,5000);

  /* le sfide del giorno degli amici, per la classifica della settimana */
  const week=()=>on()?data.friends.map(f=>({name:f.name,daily:clean(f).daily})):[];
  /* classifica della sfida del giorno: anche i risultati degli amici */
  function daily(day,tid){
    if(!on()) return [];
    return data.friends.map(f=>{const d=clean(f).daily[day];return d&&d.t===tid&&d.v!=null?{name:f.name,v:d.v,fl:f.fl}:null}).filter(Boolean);
  }

  /* ---------- eventi ---------- */
  $('amiciBody').addEventListener('click',e=>{
    const q=s=>e.target.closest(s);
    if(q('[data-c=on]')){pan='';acc={...(acc||{}),on:true,out:acc?.out||[],seen:acc?.seen||[]};keep();render();sync().then(()=>{toast('Amici attivati');if(pendingCode){const c=pendingCode;pendingCode='';pan='add';render();$('fcIn').value=fmtCode(c);add(c)}}).catch(()=>render());return}
    if(q('[data-c=add]')) return add($('fcIn').value);
    if(q('[data-c=net]')){Screens.close('amici');return Net.open()}
    if(q('[data-c=new]')){Screens.close('amici');return Net.create()}
    const pb=q('[data-pan]');if(pb){pan=pan===pb.dataset.pan?'':pb.dataset.pan;msgTxt='';render();$('amiciBody').lastElementChild.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'});return}
    if(q('[data-c=share]')){
      const link=APP_URL+'#amico-'+acc.code,txt=`Aggiungimi su Centottanta: il mio codice amico è ${fmtCode(acc.code)}. ${link}`;
      if(navigator.share) navigator.share({text:txt}).catch(()=>{});
      else navigator.clipboard?.writeText(txt).then(()=>toast('Codice copiato'),()=>toast(fmtCode(acc.code)));
      return;
    }
    let x;
    if(x=q('[data-mx]')){forget(x.dataset.mx);return render()}
    if(x=q('[data-mi]')){const m=missed().find(m=>m.id===x.dataset.mi);if(m){liveInvite(m.uid,m.m,m.l)}return}
    if(x=q('[data-rd]')){dismiss(answered().filter(c=>c.id===x.dataset.rd));return render()}
    if(x=q('[data-rl]')){const c=answered().find(c=>c.id===x.dataset.rl);if(c){dismiss([c]);challenge(c.to,c.t)}return}
    if(x=q('[data-acc]')) return accept(x.dataset.acc);
    if(x=q('[data-rej]')) return drop(x.dataset.rej);
    if(x=q('[data-play]')) return play(x.dataset.play);
    if(x=q('[data-lj]')) return liveJoin(x.dataset.lj);
    if(x=q('[data-ln]')) return liveNo(x.dataset.ln);
    if(x=q('[data-f]')) return profile(x.dataset.f);
  });
  $('amiciBody').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fcIn'){e.preventDefault();add(e.target.value)}});
  $('fpBody').addEventListener('change',()=>{ // la prossima volta propone le stesse scelte
    const v=n=>$('fpBody').querySelector(`[name=${n}]:checked`).value;SET.lv={m:v('lmode'),l:+v('llegs')};saveSet();$('fpFmt').textContent=lvTxt(lv());
  });
  $('fpBody').addEventListener('click',e=>{
    const q=s=>e.target.closest(s);let x;
    if(q('[data-sfida]')){const g=$('fpGames');g.hidden=!g.hidden;$('fpLive').hidden=true;if(!g.hidden) g.scrollIntoView({behavior:'smooth',block:'nearest'});return}
    if(q('[data-live]')){const g=$('fpLive');g.hidden=!g.hidden;$('fpGames').hidden=true;if(!g.hidden) g.scrollIntoView({behavior:'smooth',block:'nearest'});return}
    if(q('[data-linv]')) return liveInvite(cur,lv().m,lv().l);
    if(x=q('[data-g]')) return challenge(cur,x.dataset.g);
    if(x=q('[data-play]')) return play(x.dataset.play);
    if(x=q('[data-drop]')){
      if(!dropArm){x.textContent='Tocca ancora per confermare';dropArm=setTimeout(()=>{dropArm=0;x.textContent='Togli dagli amici'},3000);return}
      clearTimeout(dropArm);dropArm=0;const f=friend(cur);Screens.close('fprof');
      return drop(pairId(acc.uid,cur),fName(f)+' non è più tra i tuoi amici');
    }
  });
  /* link #amico-CODICE: apre gli amici con il codice già scritto */
  function openAdd(code){
    open();
    if(!on()){toast('Attiva gli amici per aggiungere '+fmtCode(normCode(code)));pendingCode=normCode(code);return}
    pan='add';render();setTimeout(()=>{$('fcIn').value=fmtCode(normCode(code));add(code)},300);
  }
  let pendingCode='';
  const onNow=()=>data.friends.filter(live4);
  const status=()=>!on()?'Partite live e sfide con i tuoi amici':pending()?pending()+' novità per te':onNow().length?(onNow().length===1?onNow()[0].name+' è in linea':onNow().length+' amici in linea'):data.friends.length?(data.friends.length===1?'1 amico':data.friends.length+' amici')+' · partite live e sfide':'Aggiungi il primo amico';
  function resume(){if(on()){badge();setTimeout(()=>sync().catch(()=>{}),1500)}}
  setInterval(()=>{if(on()&&!document.hidden) sync().catch(()=>{})},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on()) sync().catch(()=>{})});
  /* tavolo per il gioco online: una stanza per partita, ognuno scrive solo i suoi messaggi (a = chi crea, b = chi entra) */
  /* canale in tempo reale su un documento: il server avvisa appena cambia, senza chiedere di continuo. È il protocollo di Firestore
     (una richiesta apre la sessione, una seconda resta aperta e riceve i messaggi). Se non va, il gioco online continua a controllare
     ogni poco come prima. cb riceve il documento, oppure null se è stato cancellato */
  function watch(path,cb){
    const db=`projects/${PROJ}/databases/(default)`,U=FS+'/google.firestore.v1.Firestore/Listen/channel?VER=8&database='+encodeURIComponent(db);
    const zx=()=>'&t=1&zx='+Math.random().toString(36).slice(2);
    let dead=false,ctl=null,up=false,fails=0,idle=0,nap=null;
    const beat=()=>{clearTimeout(idle);idle=setTimeout(()=>ctl?.abort(),50000)}; // il server si fa vivo almeno ogni 30 s
    /* i messaggi arrivano a pezzi: lunghezza, a capo, testo */
    async function read(r,on){
      if(!r.ok||!r.body) throw new Error('canale '+r.status);
      const rd=r.body.getReader(),td=new TextDecoder();let buf='',n=0;
      for(;;){
        const {done,value}=await rd.read();if(done) return n;
        beat();buf+=td.decode(value,{stream:true});
        for(;;){
          const i=buf.indexOf('\n');if(i<0) break;
          const len=+buf.slice(0,i);if(!(len>=0)) throw new Error('canale: formato');
          if(buf.length<i+1+len) break;
          for(const m of JSON.parse(buf.slice(i+1,i+1+len))){n++;on(m[0],m[1])}
          buf=buf.slice(i+1+len);
        }
      }
    }
    async function session(){
      const t=await token();if(dead) return;
      ctl=new AbortController();beat();
      const signal=ctl.signal,body=new URLSearchParams({headers:`Authorization:Bearer ${t}\r\n`,count:'1',ofs:'0',
        req0___data__:JSON.stringify({database:db,addTarget:{documents:{documents:[db+'/documents/'+path]},targetId:2}})});
      let sid='',aid=0,end=false;
      const r=await fetch(U+'&CVER=22&X-HTTP-Session-Id=gsessionid&RID='+Math.floor(Math.random()*9e4+1e4)+zx(),{method:'POST',body,signal}),g=r.headers.get('x-http-session-id');
      await read(r,(_,m)=>{if(m[0]==='c') sid=m[1]});
      if(!sid) throw new Error('canale: sessione');
      const got=(id,m)=>{
        aid=id;if(!Array.isArray(m)) throw new Error('canale: rifiutato');
        for(const x of m){
          if(x==='close'||x==='stop'||x?.targetChange?.targetChangeType==='REMOVE'||x?.error){end=true;continue}
          if(dead||typeof x!=='object') continue;
          if(x.documentChange){up=true;fails=0;cb(docOf(x.documentChange.document))}
          else if(x.documentDelete||x.documentRemove) cb(null);
        }
      };
      while(!dead&&!end) if(!await read(await fetch(U+(g?'&gsessionid='+encodeURIComponent(g):'')+'&RID=rpc&CI=0&TYPE=xmlhttp&SID='+encodeURIComponent(sid)+'&AID='+aid+zx(),{signal}),got)) break;
    }
    (async()=>{
      while(!dead){
        try{await session()}catch(_){}
        up=false;clearTimeout(idle);ctl?.abort();
        if(!dead) await new Promise(r=>{nap=r;setTimeout(r,Math.min(30000,500*2**Math.min(fails++,6)))});
      }
    })();
    return {ok:()=>up,again(){ctl?.abort()},stop(){dead=true;up=false;clearTimeout(idle);ctl?.abort();nap?.()}};
  }
  const room={
    watch:(code,cb)=>watch('rooms/'+code,cb),
    uid:async()=>{await token();return acc.uid},
    create:async code=>{await token();return create('rooms',code,{h:acc.uid,g:null,a:[],b:[],v:2,at:Date.now()})},
    get:code=>getDoc('rooms/'+code),
    join:async(code,b)=>{await token();return patch('rooms/'+code,{g:acc.uid,b},['g','b'],true)},
    put:(code,f,arr)=>patch('rooms/'+code,{[f]:arr},[f],true),
    del:code=>del('rooms/'+code)
  };
  /* backup automatico: un documento per chiave (vedi Backup in transfer.js) */
  const bk={get:k=>api('GET','/backups/'+k).then(docOf),put:(k,o)=>patch('backups/'+k,o)};
  return {canBack,back,bk,room,open,openAdd,sync,touch,liveCancel,onResult,onQuit,resume,daily,week,status,pending,fmtCode,_dbg:()=>({acc,data})};
})();
