/* Amici online (Firebase, senza librerie): codice amico, richieste di amicizia, profilo degli amici
   con le statistiche e sfide dirette che arrivano anche ad app chiusa.
   Accesso anonimo (Identity Toolkit) e database Firestore via REST. Le regole di sicurezza del progetto
   fanno sì che ognuno scriva solo i propri dati e che il profilo lo vedano solo gli amici. */
const Cloud=(()=>{
  const KEY='AIzaSyDUrjFionDEfGcnXoSrYdf9fnQczlJQht8',PROJ='centottanta-154af';
  const local=/[?&]fb=local/.test(location.search); // prove con l'emulatore
  const ID=local?'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1':'https://identitytoolkit.googleapis.com/v1';
  const TK=local?'http://127.0.0.1:9099/securetoken.googleapis.com/v1':'https://securetoken.googleapis.com/v1';
  const DB=(local?'http://127.0.0.1:8085':'https://firestore.googleapis.com')+`/v1/projects/${PROJ}/databases/(default)/documents`;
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
    for(const [k,v] of Object.entries(o(s.daily))) if(/^\d{8}$/.test(k)&&tById(o(v).t)) P.daily[k]={t:v.t,v:v.v==null?null:num(v.v)};
    return P;
  }
  const friend=uid=>data.friends.find(f=>f.uid===uid);
  const fName=f=>f?.name||'Amico';
  const fFlag=f=>okFlag(f?.fl);

  /* ---------- sincronizzazione ---------- */
  let busy=null,lastErr='';
  function sync(){
    if(!on()) return Promise.resolve();
    return busy||(busy=(async()=>{
      try{
        await ensure();
        await flush();
        const me=acc.uid,[A,B,CI,CO]=await Promise.all([query('friends','a',me),query('friends','b',me),query('chals','to',me),query('chals','from',me)]);
        const ids=[...A.filter(x=>x.ok).map(x=>x.b),...B.filter(x=>x.ok).map(x=>x.a)];
        const friends=(await Promise.all(ids.map(uid=>getDoc('users/'+uid).then(d=>({uid,name:str(d.name,14),fl:okFlag(d.fl),code:str(d.code,6),upd:num(d.upd),s:str(d.s,400000)})).catch(()=>({uid,name:(A.find(x=>x.b===uid)?.bn)||(B.find(x=>x.a===uid)?.an)||'Amico',fl:'',s:''})))))
          .sort((x,y)=>x.name.localeCompare(y.name,'it'));
        data={friends,inReq:B.filter(x=>!x.ok).map(x=>({id:x.id,uid:x.a,name:str(x.an,14),fl:okFlag(x.af)})),outReq:A.filter(x=>!x.ok).map(x=>({id:x.id,uid:x.b,code:str(x.bc,6)})),
          chIn:CI.map(chal),chOut:CO.map(chal),t:Date.now()};
        keepData();lastErr='';
        // vecchie sfide: chi le ha mandate le cancella dopo 30 giorni
        for(const c of data.chOut) if(c.at<Date.now()-(c.live?15*6e4:30*864e5)&&c.id!==liveOut?.id) del('chals/'+c.id).catch(()=>{});
        notify();
      }catch(e){lastErr=e.status?'Il server non risponde ('+e.status+')':'Nessuna connessione: riprova tra poco';throw e}
      finally{busy=null;badge();if(isOpen('amici')) render();if(isOpen('fprof')&&cur) profile(cur,true)}
    })());
  }
  const chal=x=>({id:x.id,from:x.from,to:x.to,fn:str(x.fn,14),t:tById(x.t)?x.t:null,par:(()=>{try{return JSON.parse(x.par||'null')}catch(_){return null}})(),v:x.v==null?null:num(x.v),at:num(x.at),rv:x.rv==null?null:num(x.rv),rat:x.rat==null?null:num(x.rat),
    live:x.k==='live'&&/^[A-Z0-9]{4}$/.test(x.code||'')?{code:x.code,mode:x.mode==='301'?'301':'501',legs:[1,2,3].includes(num(x.legs))?num(x.legs):1}:null});
  const todo=()=>data.chIn.filter(c=>c.t&&c.rat==null);
  /* inviti a una partita live: valgono 10 minuti */
  const invites=()=>data.chIn.filter(c=>c.live&&c.rat==null&&c.at>Date.now()-10*6e4);
  const liveTxt=c=>c.live.mode+' · '+Net.legsName(c.live.legs).toLowerCase();
  function notify(){
    acc.seen=acc.seen||[];
    const inv=invites().filter(c=>!acc.seen.includes('l'+c.id));
    if(inv.length){acc.seen.push(...inv.map(c=>'l'+c.id));keep();askLive(inv.at(-1))}
    const fresh=[...data.inReq.map(r=>['r'+r.id,r.name+' vuole essere tuo amico']),...todo().map(c=>['c'+c.id,c.fn+' ti sfida a '+tById(c.t).n])].filter(([k])=>!acc.seen.includes(k));
    if(fresh.length){toast(fresh.length===1?fresh[0][1]:fresh.length+' novità dagli amici',true);acc.seen=[...acc.seen,...fresh.map(x=>x[0])].slice(-200);keep()}
  }
  const pending=()=>on()?data.inReq.length+todo().length+invites().length:0;
  function badge(){const d=$('playBtn')?.querySelector('.dot');if(d) d.hidden=!pending()}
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
    if(code.length!==6) return say('Il codice ha 6 caratteri, per esempio K7Q-2MX.');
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
  const gDesc=t=>t.d||{lt:'12 freccette su un numero estratto a caso',ld:'12 freccette: doppi in fila da un doppio estratto a caso',lc:'Quattro chiusure estratte a caso, un turno ciascuna'}[t.id]||t.desc({});
  function challenge(uid,tid){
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
    return `<p class="note"><b>Sfida inviata a ${esc(k.name)}</b>: la trova appena apre l'app. Vedrai il risultato tra i tuoi amici.</p>`;
  }
  function play(id){
    const c=data.chIn.find(x=>x.id===id);if(!c||!c.t) return;
    if(c.rat!=null){toast('Hai già risposto a questa sfida');return}
    c.rat=-1;keepData();queue({k:'ans',id,rv:null,rat:-1}); // il tentativo conta da subito, come nella sfida del giorno
    Screens.closeAll();
    Screens.startTraining(c.t,{kind:'challenge',par:c.par??undefined,chal:{from:c.fn,v:c.v,t:c.t},cloud:{id,name:c.fn}});
  }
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
  function open(){Screens.closeAll();msgTxt='';render();Screens.open('amici');if(on()) sync().catch(()=>{})}
  function render(){
    const b=$('amiciBody');if(!b) return;
    if(!on()){
      b.innerHTML=`<p class="sub">Gioca con i tuoi amici, ognuno sul suo telefono.</p>
        <ul class="feat">
          <li>${ico('live')}<b>Partite live</b><span>501 o 301 in diretta, con i messaggi rapidi</span></li>
          <li>${ico('sfida')}<b>Sfide</b><span>fai un allenamento: il tuo amico deve batterti</span></li>
          <li>${ico('prof')}<b>Profili</b><span>le sue statistiche e il vostro testa a testa</span></li>
        </ul>
        <button class="btn main wide" type="button" data-c="on">Attiva gli amici</button>
        <p class="note">Niente email né password: le tue statistiche le vedono solo gli amici che accetti.</p>`+byCode();
      return;
    }
    const fl=f=>flagHTML(f);
    let h='';
    if(!acc.code) h+=`<p class="note">${lastErr?esc(lastErr):'Mi collego…'}</p>`;
    /* prima le novità: richieste, inviti e sfide */
    if(data.inReq.length) h+=`<h3>Richieste di amicizia</h3><div class="lst">${data.inReq.map(r=>`<div class="li hot"><span class="gr"><b>${fl(r.fl)}${esc(r.name)}</b><small>vuole essere tuo amico</small></span><button class="btn main sm" type="button" data-acc="${r.id}">Accetta</button><button class="btn sm" type="button" data-rej="${r.id}" aria-label="Rifiuta">No</button></div>`).join('')}</div>`;
    const lv=invites();
    if(lv.length) h+=`<h3>Inviti a giocare</h3><div class="lst">${lv.map(c=>`<div class="li hot">${ico('live')}<span class="gr"><b>${fl(fFlag(friend(c.from)))}${esc(c.fn)}</b><small>partita live · ${liveTxt(c)}</small></span><button class="btn main sm" type="button" data-lj="${c.id}">Entra</button><button class="btn sm" type="button" data-ln="${c.id}" aria-label="Non ora">No</button></div>`).join('')}</div>`;
    const td=todo();
    if(td.length) h+=`<h3>Sfide da giocare</h3><div class="lst">${td.map(c=>`<button type="button" class="li hot" data-play="${c.id}">${ico('sfida',c.t)}<span class="gr"><b>${fl(fFlag(friend(c.from)))}${esc(c.fn)}</b><small>${esc(tName(c.t,c.par))} · da battere: ${fmtScore(tById(c.t),c.v)}</small></span><em>Gioca</em></button>`).join('')}</div>`;
    const add=`<div class="addc"><h3>Aggiungi un amico</h3>
      <div class="nr"><input class="tin ncin" id="fcIn" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="Il suo codice" aria-label="Codice di un amico"><button class="btn main" type="button" data-c="add">Aggiungi</button></div>
      <p class="note" id="fcMsg" role="status">${esc(msgTxt)}</p>
      ${acc.code?`<div class="mycode"><span>Il tuo codice<b>${fmtCode(acc.code)}</b></span><button class="btn sm" type="button" data-c="share">Mandalo</button></div>`:''}
      ${data.outReq.length?`<p class="note">In attesa di risposta: ${data.outReq.map(r=>`codice ${fmtCode(r.code)||'?'} <button class="lnk" type="button" data-rej="${r.id}">annulla</button>`).join(', ')}</p>`:''}</div>`;
    if(data.friends.length){
      h+=`<h3>I tuoi amici</h3><div class="lst">${data.friends.map(f=>{
        const P=clean(f),a=P.g.darts?(P.g.pts/P.g.darts*3).toFixed(1):'–',n=td.filter(c=>c.from===f.uid).length,[w,l]=h2hRec(f);
        return `<div class="li fr"><button type="button" class="gr frb" data-f="${f.uid}" aria-label="Profilo di ${esc(f.name)}"><i class="av" aria-hidden="true">${esc((f.name||'?')[0].toUpperCase())}</i><span><b>${fl(f.fl)}${esc(f.name)}</b><small>${P.g.games?'media '+a:'nessuna partita'}${w+l?` · tu ${w}–${l}`:''}${n?' · <b>'+n+(n===1?' sfida':' sfide')+' per te</b>':''}</small></span></button><button class="btn main sm" type="button" data-lp="${f.uid}" aria-label="Partita live con ${esc(f.name)}">Live</button></div>`}).join('')}</div>
        <p class="note">Tocca un nome per profilo, sfide e testa a testa.</p>`+add;
    }else h+=add.replace('<h3>Aggiungi un amico</h3>','<h3>Aggiungi il primo amico</h3><p class="note" style="margin-top:0">Scrivi il suo codice qui sotto, oppure mandagli il tuo.</p>');
    h+=byCode()+(lastErr&&acc.code?`<p class="note">${esc(lastErr)}</p>`:'');
    const v=$('fcIn')?.value||'';b.innerHTML=h;if(v) $('fcIn').value=v;
  }
  /* partita online con un codice da dettare: per chi non è tra gli amici (prima era la voce «Gioca online») */
  function byCode(){
    const ns=Net.status(),busy=/^In /.test(ns);
    return `<div class="bycode${busy?' hot':''}">${ico('code')}<span><b>Gioca con un codice</b><small>${busy?esc(ns):'Con chi non è tra i tuoi amici'}</small></span><button class="btn${busy?' main':''} sm" type="button" data-c="net">${busy?'Apri':'Crea o entra'}</button></div>`;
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
      <div class="v180 h2h"><div class="${w>=l?'top':''}"><b>${w}</b><span>Tu</span></div><em>–</em><div class="${l>=w?'top':''}"><b>${l}</b><span>${esc(f.name)}</span></div></div>
      <div class="figs"><div class="fig"><b>${mean(R.map(x=>x.avg))}</b><span>la tua media${R.length>1?' nelle ultime '+R.length:''}</span></div>${oa.length?`<div class="fig"><b>${mean(oa)}</b><span>la sua media${oa.length>1?' nelle ultime '+oa.length:''}</span></div>`:''}</div>
      <div class="lst">${R.map(x=>`<div class="li"><span class="gr"><b class="${x.w?'win':'loss'}">${x.w?'Vinta':'Persa'}${x.l&&x.l[0]+x.l[1]>1?' '+x.l[0]+'-'+x.l[1]:''}</b><small>${dt(x)} · ${x.m} · media tu ${x.avg}${x.oa!=null?', '+esc(f.name)+' '+x.oa:''}</small></span></div>`).join('')}</div>`;
  }
  function profile(uid,refresh){
    const f=friend(uid);if(!f){Screens.close('fprof');return}
    cur=uid;const P=clean(f);
    const mine=[...data.chIn,...data.chOut].filter(c=>c.t&&(c.from===uid||c.to===uid)).sort((a,b)=>b.at-a.at).slice(0,10);
    const sc=mine.filter(c=>c.rat>0).map(outcome),w=sc.filter(o=>o.res==='vinta').length,l=sc.filter(o=>o.res==='persa').length;
    $('fpT').innerHTML=flagHTML(f.fl)+esc(f.name);
    let h=`<p class="sub">Codice ${fmtCode(f.code)}${f.upd?' · aggiornato '+new Date(f.upd).toLocaleDateString('it-IT',{day:'numeric',month:'long'}):''}</p>`;
    h+=`<div class="row" style="margin-top:4px"><button class="btn main" type="button" data-sfida>Sfida</button><button class="btn main" type="button" data-live>Partita live</button></div>`;
    h+=`<div id="fpLive" hidden><fieldset><legend>Gioco</legend><div class="seg">${['501','301'].map(v=>`<label><input type="radio" name="lmode" value="${v}"${(SET.lv?.m||'501')===v?' checked':''}>${v}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Lunghezza</legend><div class="seg">${[1,2,3].map(v=>`<label><input type="radio" name="llegs" value="${v}"${(SET.lv?.l||1)===v?' checked':''}>${Net.legsName(v)}</label>`).join('')}</div></fieldset>
      <div class="row"><button class="btn main" type="button" data-linv>Invita ${esc(f.name)}</button></div>
      <p class="note">Gli arriva subito un invito: quando accetta giocate in diretta. Conta nelle tue statistiche.</p></div>`;
    h+=`<div class="lst" id="fpGames" hidden>${GAMES().map(t=>`<button type="button" class="li" data-g="${t.id}">${ico('sfida',t.id)}<span class="gr"><b>${esc(t.n)}</b><small>${esc(gDesc(t))}</small></span><em>Gioca</em></button>`).join('')}</div>`;
    const hh=h2h(f);h+=hh;
    if(!hh&&!mine.length) h+='<p class="note" style="margin-top:14px">Non avete ancora giocato insieme: inizia con una partita live o una sfida.</p>';
    else h+=`<h3>Le vostre sfide${sc.length?` <small class="note">vinte ${w} · perse ${l}</small>`:''}</h3>`;
    h+=!hh&&!mine.length?'':mine.length?`<div class="lst">${mine.map(c=>{const o=outcome(c),me=c.from!==uid;
        return `<div class="li"${c.to===acc.uid&&c.rat==null?` data-play="${c.id}" role="button" tabindex="0"`:''}><span class="gr"><b>${esc(tName(c.t,c.par))}</b><small>${me?'sfida tua':'sfida sua'} · ${new Date(c.at).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}${o.res?' · '+o.res:''}</small></span><em class="${o.cls}">${o.txt}</em></div>`}).join('')}</div>`
      :'<p class="note">Ancora nessuna sfida tra voi.</p>';
    h+=`<h3>Le statistiche di ${esc(f.name)}</h3>`+Screens.statsHTML(P,'fr');
    h+=`<div class="row" style="margin-top:16px"><button class="btn" type="button" data-drop>Togli dagli amici</button></div>`;
    $('fpBody').innerHTML=h;
    if(!refresh) Screens.open('fprof');
  }
  /* ---------- partita live con un amico ---------- */
  let liveOut=null; // il mio invito in attesa: {id,uid,name}
  async function liveInvite(uid,mode,legs){
    const f=friend(uid);if(!f) return;
    const code=await Net.invite(mode,legs,f.name);if(!code) return;
    const id=acc.uid+'_L'+Date.now().toString(36);
    try{await create('chals',id,{k:'live',from:acc.uid,to:uid,fn:SET.me,ff:myFlag(),code,mode,legs,at:Date.now()});liveOut={id,uid,name:f.name}}
    catch(e){toast('Invito non arrivato: manda il link a '+f.name)}
  }
  function liveCancel(){if(liveOut){const id=liveOut.id;liveOut=null;del('chals/'+id).catch(()=>{})}}
  function liveJoin(id){
    const c=data.chIn.find(x=>x.id===id);if(!c?.live) return;
    c.rat=Date.now();keepData();queue({k:'ans',id,rv:null,rat:c.rat});
    Screens.closeAll();badge();
    if(c.at<Date.now()-10*6e4) return toast('Invito scaduto: chiedi a '+c.fn+' di rifarlo');
    Net.openJoin(c.live.code);
  }
  function liveNo(id){
    const c=data.chIn.find(x=>x.id===id);if(!c) return;
    c.rat=-2;keepData();queue({k:'ans',id,rv:null,rat:-2});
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
      data.chIn=(await query('chals','to',acc.uid)).map(chal);keepData();notify();badge();
      if(isOpen('amici')) render();
      if(liveOut){const d=await getDoc('chals/'+liveOut.id).catch(()=>null);if(d&&num(d.rat)===-2){Net.declined(liveOut.name);liveCancel()}}
    }catch(_){}
    qBusy=false;
  }
  setInterval(quick,5000);

  /* classifica della sfida del giorno: anche i risultati degli amici */
  function daily(day,tid){
    if(!on()) return [];
    return data.friends.map(f=>{const d=clean(f).daily[day];return d&&d.t===tid&&d.v!=null?{name:f.name,v:d.v,fl:f.fl}:null}).filter(Boolean);
  }

  /* ---------- eventi ---------- */
  $('amiciBody').addEventListener('click',e=>{
    const q=s=>e.target.closest(s);
    if(q('[data-c=on]')){acc={...(acc||{}),on:true,out:acc?.out||[],seen:acc?.seen||[]};keep();render();sync().then(()=>{toast('Amici attivati');if(pendingCode){const c=pendingCode;pendingCode='';$('fcIn').value=fmtCode(c);add(c)}}).catch(()=>render());return}
    if(q('[data-c=add]')) return add($('fcIn').value);
    if(q('[data-c=net]')){Screens.close('amici');return Net.open()}
    if(q('[data-c=share]')){
      const link=APP_URL+'#amico-'+acc.code,txt=`Aggiungimi su Centottanta: il mio codice amico è ${fmtCode(acc.code)}. ${link}`;
      if(navigator.share) navigator.share({text:txt}).catch(()=>{});
      else navigator.clipboard?.writeText(txt).then(()=>toast('Codice copiato'),()=>toast(fmtCode(acc.code)));
      return;
    }
    let x;
    if(x=q('[data-acc]')) return accept(x.dataset.acc);
    if(x=q('[data-rej]')) return drop(x.dataset.rej);
    if(x=q('[data-play]')) return play(x.dataset.play);
    if(x=q('[data-lj]')) return liveJoin(x.dataset.lj);
    if(x=q('[data-ln]')) return liveNo(x.dataset.ln);
    if(x=q('[data-lp]')){profile(x.dataset.lp);const g=$('fpLive');if(g){g.hidden=false;setTimeout(()=>g.scrollIntoView({behavior:'smooth',block:'nearest'}),250)}return} // Gioca: profilo con la partita live già aperta
    if(x=q('[data-f]')) return profile(x.dataset.f);
  });
  $('amiciBody').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fcIn'){e.preventDefault();add(e.target.value)}});
  $('fpBody').addEventListener('click',e=>{
    const q=s=>e.target.closest(s);let x;
    if(q('[data-sfida]')){const g=$('fpGames');g.hidden=!g.hidden;$('fpLive').hidden=true;if(!g.hidden) g.scrollIntoView({behavior:'smooth',block:'nearest'});return}
    if(q('[data-live]')){const g=$('fpLive');g.hidden=!g.hidden;$('fpGames').hidden=true;if(!g.hidden) g.scrollIntoView({behavior:'smooth',block:'nearest'});return}
    if(q('[data-linv]')){
      const m=$('fpBody').querySelector('[name=lmode]:checked').value,l=+$('fpBody').querySelector('[name=llegs]:checked').value;
      SET.lv={m,l};saveSet(); // la prossima volta propone le stesse scelte
      return liveInvite(cur,m,l);
    }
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
    setTimeout(()=>{$('fcIn').value=fmtCode(normCode(code));add(code)},300);
  }
  let pendingCode='';
  const status=()=>!on()?'Partite live e sfide con i tuoi amici':pending()?pending()+' novità per te':data.friends.length?(data.friends.length===1?'1 amico':data.friends.length+' amici')+' · partite live e sfide':'Aggiungi il primo amico';
  function resume(){if(on()){badge();setTimeout(()=>sync().catch(()=>{}),1500)}}
  setInterval(()=>{if(on()&&!document.hidden) sync().catch(()=>{})},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on()) sync().catch(()=>{})});
  /* tavolo per il gioco online: una stanza per partita, ognuno scrive solo i suoi messaggi (a = chi crea, b = chi entra) */
  const room={
    uid:async()=>{await token();return acc.uid},
    create:async code=>{await token();return create('rooms',code,{h:acc.uid,g:null,a:[],b:[],v:2,at:Date.now()})},
    get:code=>getDoc('rooms/'+code),
    join:async(code,b)=>{await token();return patch('rooms/'+code,{g:acc.uid,b},['g','b'],true)},
    put:(code,f,arr)=>patch('rooms/'+code,{[f]:arr},[f],true),
    del:code=>del('rooms/'+code)
  };
  /* backup automatico: un documento per chiave (vedi Backup in transfer.js) */
  const bk={get:k=>api('GET','/backups/'+k).then(docOf),put:(k,o)=>patch('backups/'+k,o)};
  return {bk,room,open,openAdd,sync,touch,liveCancel,onResult,onQuit,resume,daily,status,pending,fmtCode,_dbg:()=>({acc,data})};
})();
