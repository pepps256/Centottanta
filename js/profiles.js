/* Profili, statistiche nel tempo, record e freccette da sbloccare */
const Prof=(()=>{
  const key=n=>String(n).trim().toLowerCase();
  let all=store.get('prof',{});
  let unl=store.get('unl',['tricolore','laguna','scirocco']);
  let fresh=store.get('unew',[]); // sbloccate e non ancora festeggiate
  const persist=()=>{store.set('prof',all);store.set('unl',unl)};
  for(const P of Object.values(all)){delete P.cop;const g=P.g;if(g.fish==null)g.fish=g.hiCo===170?1:0;if(g.nine==null)g.nine=g.bestLeg===9?1:0}
  /* sfida del giorno azzerata una volta (dicembre 2026): via i risultati dei formati vecchi, si riparte dalla sfida del 19/12 */
  const DR=1;
  if((SET.dr||0)<DR){
    for(const P of Object.values(all)){P.daily={};for(const id of ['lt','lb','ld','lc','lp','ladder']) delete P.train[id];if(P.ach) delete P.ach.daily7}
    SET.dr=DR;saveSet();setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000); // gli amici vedono subito i dati azzerati
  }
  /* palmares (dicembre 2026): si riparte da zero, contano solo i tornei da quando c'è l'elenco dei vinti */
  for(const P of Object.values(all)){const t=P.tours;if(t&&!t.pv){
    const L=t.list||[],run=P.tour&&!P.tour.done?1:0; // un torneo in corso resta tra i giocati
    P.tours={played:L.length+run,won:L.length,finals:L.length,semis:L.length,best:Math.max(0,...L.map(x=>['bar','reg','mondo'].indexOf(x.l)+1)),list:L,pv:1}}}
  /* via dal palmares i tornei vinti prima che gli avversari del Mondiale diventassero più forti (v89, 21/12/2026 alle 17:52 italiane).
     Comprende quelli prima del cambio di formato (v85), quando il Mondiale era a 8 giocatori con la finale a 2 set.
     Vale a ogni avvio, così anche un backup vecchio si ripulisce. Restano da parte in t.old; obiettivi e freccette non si toccano */
  const FMT=Date.UTC(2026,11,21,16,52),oldFmt=x=>x.d<FMT||x.l==='mondo'&&x.s&&x.s[0]!==4&&!x.k?.fm; // il nazionale è nato con il formato nuovo: per lui basta la data. fm: formati dalla v151, finale del Mondiale a 3 set
  /* dalla v117 alla v135 la pulizia toglieva per errore anche i nazionali vinti con il formato giusto: da t.old tornano nel palmares, con i conti e le strisce */
  for(const P of Object.values(all)){const t=P.tours,isNaz=x=>(x.l==='naz'||x.k?.fm)&&!oldFmt(x),id=x=>x.l+x.d;if(!t?.old?.some(isNaz)) continue;
    const L=t.list=t.list||[],had=new Set(L.map(id)),n0=L.length;
    for(const x of t.old) if(isNaz(x)&&!had.has(id(x))){had.add(id(x));L.push(x)}
    t.old=t.old.filter(x=>!isNaz(x));const n=L.length-n0;if(!n) continue;
    L.sort((a,b)=>a.d-b.d);for(const k of ['played','won','finals','semis']) t[k]=(t[k]||0)+n;
    t.best=Math.max(t.best||0,...L.map(x=>({bar:1,reg:2,naz:2,mondo:3})[x.l]||0));
    // vittorie di fila: quelle dopo l'ultimo torneo perso o lasciato
    const T=P.tour,since=up=>{const no=(P.hist||[]).filter(h=>h.tl&&!h.w&&(!up||h.tl!=='bar')).map(h=>h.d);if(T?.done&&!T.champ&&(!up||T.lvl!=='bar')) no.push(T.start);
      const d=Math.max(0,...no);return L.filter(x=>x.d>d&&(!up||x.l!=='bar')).length};
    t.row=Math.max(t.row||0,since(false));t.bestRow=Math.max(t.bestRow||0,t.row,1);
    t.rowUp=Math.max(t.rowUp||0,since(true));t.bestRowUp=Math.max(t.bestRowUp||0,t.rowUp,1);
    setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000)}
  for(const P of Object.values(all)){const t=P.tours,out=(t?.list||[]).filter(oldFmt),n=out.length;if(!n) continue;
    t.list=t.list.filter(x=>!oldFmt(x));t.old=[...(t.old||[]),...out];
    for(const k of ['played','won','finals','semis']) t[k]=Math.max(t.list.length,(t[k]||0)-n);
    t.best=Math.max(0,...t.list.map(x=>({bar:1,reg:2,naz:2,mondo:3})[x.l]||0));
    const up=t.list.filter(x=>x.l!=='bar').length;
    for(const [k,m] of [['row',t.list.length],['bestRow',t.list.length],['rowUp',up],['bestRowUp',up]]) if(t[k]) t[k]=Math.min(t[k],m);
    setTimeout(()=>{if(typeof Cloud!=='undefined') Cloud.touch()},3000)} // gli amici vedono i numeri aggiornati
  persist();
  const DV=2,TOUR_DART={bar:'etna',reg:'barolo',naz:'azzurra',mondo:'corona'}; // DV 2: le Azzurra a chi ha già vinto il nazionale
  if((SET.dv||0)<DV) addEventListener('DOMContentLoaded',()=>{ // dopo tutti gli script (serve Social)
    const got=[],add=id=>{if(id&&!unl.includes(id)){unl.push(id);got.push(dById(id).n)}};
    for(const P of Object.values(all)){
      if(P.g.fish) add('maestrale');if(P.g.nine) add('perla');if(P.g.hiCo>=100) add('carrara');if(P.x?.onw) add('capri');
      for(const c of P.tours?.list||[]) add(TOUR_DART[c.l]);
      if(Social.streak(P).best>=7) add('riviera');
    }
    SET.dv=DV;saveSet();persist();
    if(got.length) setTimeout(()=>toast('Freccette nuove già tue: '+got.join(', '),true),2500);
  });
  function get(name,create=true){
    const k=key(name);
    if(!all[k]&&create) all[k]={name:String(name).trim(),created:Date.now(),dart:null,
      g:{games:0,wins:0,legs:0,legsWon:0,darts:0,pts:0,best:0,t180:0,t140:0,t100:0,dAtt:0,dHit:0,hiCo:0,bestLeg:0,fish:0,nine:0},
      train:{},daily:{},heat:{},hist:[],ach:{},achv:2}; // achv: versione della lista degli obiettivi (Ach.VER)
    return all[k];
  }
  function list(){return Object.values(all).sort((a,b)=>(b.hist.at(-1)?.d||b.created)-(a.hist.at(-1)?.d||a.created))}
  function remove(name){delete all[key(name)];persist()}
  /* cambia nome portandosi dietro statistiche e record */
  function rename(oldName,newName){
    const ko=key(oldName),kn=key(newName);
    if(kn!==ko&&all[kn]) return 'exists';
    const P=all[ko]||get(oldName);delete all[ko];
    P.name=String(newName).trim();all[kn]=P;persist();
    return 'ok';
  }
  const isUnlocked=id=>unl.includes(id);
  function unlock(id){
    if(isUnlocked(id)) return false;
    unl.push(id);persist();fresh.push(id);store.set('unew',fresh);
    const D=dById(id);
    if(S&&!S.done) setTimeout(()=>{if(S.done) return;Sound.fx.unlock();toast('Nuove freccette: '+D.n+'!',true)},900); // mentre si tira solo un avviso: la festa arriva a fine partita
    return true;
  }
  /* le freccette sbloccate dall'ultima festa, una volta sola */
  function takeNew(){const L=fresh.filter(id=>dById(id)&&isUnlocked(id));fresh=[];store.set('unew',fresh);return L}
  function onBigTurn(name,tot){
    if(tot>=100) unlock('murano');
    if(tot===180) unlock('dolomiti');
  }
  /* tiri ai doppi, uno per uno: {D16:[tentativi,centrati]} */
  function addDbl(P,d){if(!d) return;P.dbl=P.dbl||{};for(const [l,[a,k]] of Object.entries(d)){const e=P.dbl[l]||(P.dbl[l]=[0,0]);e[0]+=a;e[1]+=k}}
  function addHeat(P,labels){for(const l of labels) P.heat[l]=(P.heat[l]||0)+1}
  function rememberDart(P,dart){if(dart) P.dart=dart}

  /* fine di una partita a 501/301 */
  /* come si chiama l'avversario nello storico: per la CPU anche il livello */
  const LV=['principiante','media','esperta','forte','campione','fuoriclasse'];
  function vsName(q,c){
    if(q.net) return q.name+' (online)';
    if(!q.cpu) return q.name;
    if(c.kind==='tour') return q.name+' (torneo)';
    const lv='CPU '+(LV[c.lvl??1]||'media');
    return q.name==='CPU'?lv:q.name+' ('+lv+')';
  }
  const HV=['td','pts','best','t180','t140','dAtt','dHit','hiCo','bestLeg'];
  const histP=(v,name)=>({name,dart:v[0],st:Object.fromEntries(HV.map((k,i)=>[k,+v[i+1]||0]))});
  /* partite veloci di fila vinte (+) o perse (−) allo stesso livello, anche con la mano ferma o tremante: servono solo a proporre un livello diverso */
  function streak(S){
    const c=S.cfg;if(c.kind!=='quick'||!S.P[1]?.cpu||!LVL[c.lvl]) return null;
    const P=get(S.P[0].name),k=c.lvl+'/'+(c.diff??1),w=S.winner===0,x=P.sk?.k===k?P.sk.n:0;
    P.sk={k,n:w?Math.max(x,0)+1:Math.min(x,0)-1};persist();
    const i=LVL_ORD.indexOf(c.lvl)+(w?1:-1),n=P.sk.n;
    return n%3===0&&LVL[LVL_ORD[i]]?{n,lvl:LVL_ORD[i]}:null; // ogni tre: chi va avanti lo stesso non se lo ritrova a ogni partita
  }
  /* bilancio contro ogni livello della CPU: vinte, perse, punti e freccette. La prima volta si ricava dalle partite conservate */
  const tally=(x,r)=>{r.w?x.w++:x.l++;x.p=(x.p||0)+(+r.pts||0);x.d=(x.d||0)+(+r.darts||0)};
  function cpuBook(P){
    if(P.cv) return P.cv;
    P.cv={};
    for(const r of P.hist||[]){const i=LV.indexOf(/^CPU (\S+)$|\((\S+)\)$/.exec(r.vs||'')?.slice(1).find(Boolean));if(i>=0) tally(P.cv[i]=P.cv[i]||{w:0,l:0},r)}
    return P.cv;
  }
  function recordMatch(S){
    const out={unlocked:[]},c=S.cfg;
    S.P.forEach((p,i)=>{
      if(p.cpu||p.net) return; // CPU e amico online non hanno statistiche su questo telefono
      const P=get(p.name),won=S.winner===i,st=p.st;
      rememberDart(P,p.dart);
      const labels=S.log.filter(l=>l.p===i).flatMap(l=>l.ds);
      addHeat(P,labels);addDbl(P,st.dbl);
      {
        const g=P.g;
        g.games++;if(won)g.wins++;
        g.legs+=S.leg;g.legsWon+=S.P[i].legsTotal||0;
        g.darts+=st.td;g.pts+=st.pts;g.best=Math.max(g.best,st.best);
        g.t180+=st.t180;g.t140+=st.t140;g.t100+=st.t100;g.dAtt+=st.dAtt;g.dHit+=st.dHit;
        g.hiCo=Math.max(g.hiCo,st.hiCo);g.fish=(g.fish||0)+(st.fish||0);g.nine=(g.nine||0)+(st.nine||0);
        if(st.bestLeg&&c.mode==='501') g.bestLeg=g.bestLeg?Math.min(g.bestLeg,st.bestLeg):st.bestLeg;
        const x=P.x=P.x||{},opp=S.P.filter((_,k)=>k!==i),mine=p.legsTotal||0;
        Ach.match(P,S,i);
        if(won&&c.kind==='online') x.onw=(x.onw||0)+1;
        const h={d:Date.now(),m:c.mode,avg:st.td?+(st.pts/st.td*3).toFixed(1):0,w:won?1:0,darts:st.td,pts:st.pts,da:st.dAtt,dh:st.dHit,vs:S.P.filter((_,k)=>k!==i).map(q=>vsName(q,c)).join(', ')};
        if(c.kind==='online'&&opp[0]){const q=opp[0].st;h.ou=c.ou||'';h.oa=q.td?+(q.pts/q.td*3).toFixed(1):0;h.l=[mine,opp[0].legsTotal||0]} // per il testa a testa con l'amico
        // risultato per l'elenco delle partite: set se si giocava a set, altrimenti leg; per i tornei anche livello e turno
        if(opp[0]){const n=q=>c.sets>1?q.sets||0:q.legsTotal||0;h.s=[n(p),n(opp[0])]}
        if(c.kind==='tour'&&P.tour){h.tl=P.tour.lvl;h.tr=Tour.rsh(c.tour);if(opp[0]?.ai?.id) Tour.addVs(P,opp[0].ai.id,h)}
        else if(c.kind!=='tour'&&opp[0]?.cpu&&LVL[c.lvl]){const B=cpuBook(P);tally(B[c.lvl]=B[c.lvl]||{w:0,l:0},h)}
        // le cifre dei due giocatori, per riaprire la partita dall'elenco (dalla v133)
        if(opp[0]) h.v=[p,opp[0]].map(q=>[q.dart,...HV.map(k=>q.st[k]||0)]);
        P.hist.push(h);
        if(P.hist.length>200) P.hist.shift();
      }
      if(won&&c.mode==='301') out.unlocked.push(unlock('limoncello')&&'limoncello');
      if(won&&c.kind==='online') out.unlocked.push(unlock('capri')&&'capri');
      if(c.dout!==false&&st.hiCo>=100) out.unlocked.push(unlock('carrara')&&'carrara');
      if(st.fish) out.unlocked.push(unlock('maestrale')&&'maestrale');
      if(st.nine) out.unlocked.push(unlock('perla')&&'perla');
      if(won&&S.P.some(q=>q.cpu)) out.unlocked.push(unlock('vesuvio')&&'vesuvio');
      if(won&&c.kind==='quick'&&LVL[c.lvl]?.avg>=90&&(p.legsTotal||0)>=3) out.unlocked.push(unlock('mezzanotte')&&'mezzanotte');
    });
    out.unlocked=out.unlocked.filter(Boolean);
    persist();
    return out;
  }
  /* fine di un allenamento, di una sfida del giorno o di una sfida tra amici */
  function recordTraining(S,res){
    const p=S.P[0],P=get(p.name),t=tById(S.cfg.sub),out={res,type:t};
    rememberDart(P,p.dart);
    addHeat(P,S.log.flatMap(l=>l.ds));
    if(S.cfg.diff!==0) addDbl(P,p.st.dbl); // con la mano ferma i doppi non contano
    out.prev=P.train[t.id]??null;
    if(t.rec!==false&&better(t,res,out.prev)){P.train[t.id]=res;out.isRecord=out.prev!=null;out.first=out.prev==null&&res!=null;
      P.pace=P.pace||{};if(PACE[t.id]&&p.cv) P.pace[t.id]={v:res,c:p.cv.slice()};else delete P.pace[t.id]} // con il record si salva com'è arrivato, per il confronto dal vivo // la prima volta non è un record battuto: è quello da battere // niente record dove il bersaglio cambia ogni giorno
    out.best=t.rec===false?null:P.train[t.id]??null;
    if(t.rec!==false&&res!=null){ // ultimi tentativi di ogni esercizio (dalla v124), per la linea dei progressi
      const x=P.tries=P.tries||{},l=x[t.id]=Array.isArray(x[t.id])?x[t.id]:[];
      l.push(res);if(l.length>20) l.shift();out.tries=l.slice();
    }
    if(t.id==='rc'&&p.res){ // chiusure a caso: tentativi e chiusure per fascia
      P.co=P.co||{lo:[0,0],mid:[0,0],hi:[0,0]};
      for(const x of p.res){const b=P.co[coBand(x.r)];b[0]++;if(x.ok)b[1]++}
    }
    if(S.cfg.kind==='daily'){
      const k=S.cfg.day,prev=P.daily[k];
      out.dailyPrev=prev?.v??null;
      if(!prev||prev.v==null) P.daily[k]={t:t.id,v:res}; // un solo tentativo: vale il primo risultato
      if(Social.streak(P).cur>=7) unlock('riviera');
    }
    persist();
    return out;
  }
  return {cpuBook,histP,TOUR_DART,get,list,remove,rename,isUnlocked,unlock,takeNew,onBigTurn,recordMatch,streak,recordTraining,save:persist};
})();
