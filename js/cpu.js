/* Avversari CPU: livelli della partita veloce e personaggi del Torneo del bar */
/* avg: media a 3 freccette, misurata con partite simulate. L'ordine non si cambia (partite salvate e storico usano l'indice):
   quello da mostrare è LVL_ORD.
   e: mira in mm già tarata sulla media scritta; non dipende dalle freccette, che la CPU pesca a caso ogni volta */
const LVL=[
  {n:'Principiante',e:27.4,dbl:1,pref:20,speed:1,avg:30},
  {n:'Medio',e:15.8,dbl:1,pref:20,speed:1,avg:50},
  {n:'Esperto',e:7.63,dbl:1,pref:20,speed:1,avg:90},
  {n:'Forte',e:10.97,dbl:1,pref:20,speed:1,avg:70},
  {n:'Campione',e:6.26,dbl:1,pref:20,speed:1,avg:100},
  {n:'Fuoriclasse',e:4.73,dbl:1,pref:20,speed:.9,avg:115}
],LVL_ORD=[0,1,3,2,4,5];
/* personaggi inventati: abilità (sig in mm), nervi sui doppi (dbl), numero preferito, velocità.
   sig è tarato con partite simulate perché la media a 3 freccette sia circa avg */
const OPP=[
  {id:'gino',n:'Nonno Gino',sig:16.1,dbl:1,pref:20,speed:1.5,dart:'scirocco',avg:45,
   bio:'Gioca al bar dal 1971. Lento, ma non molla mai.',win:'Ai miei tempi il bersaglio era più piccolo!',lose:'Bravo ragazzo, il caffè lo offro io.'},
  {id:'sara',n:'Sara la Barista',sig:14.2,dbl:1,pref:20,speed:.65,dart:'limoncello',avg:54,
   bio:'Tira tra un caffè e l\'altro: veloce e senza pensarci.',win:'Scusa, ho clienti che aspettano.',lose:'Ok, questo giro lo paghi tu però.'},
  {id:'geometra',n:'Il Geometra',sig:12.9,dbl:1,pref:19,only:1,speed:1.2,dart:'tricolore',avg:62,
   bio:'Ha calcolato che il 19 conviene: mira sempre al triplo 19.',win:'Come da progetto.',lose:'Devo aver sbagliato i calcoli.'},
  {id:'tonino',n:'Tonino Dita d\'Oro',sig:12.5,dbl:0.6,pref:20,speed:1,dart:'murano',avg:70,
   bio:'Medio in apertura, letale sui doppi.',win:'Il doppio è casa mia.',lose:'Mi hai chiuso prima tu. Rispetto.'},
  {id:'bomber',n:'Bomber',sig:9.3,dbl:1.5,pref:20,speed:.8,dart:'vesuvio',avg:80,
   bio:'Spinge forte sul 20, ma sui doppi gli trema la mano.',win:'Potenza pura!',lose:'Quel doppio… ancora quel doppio.'},
  {id:'prof',n:'La Professoressa',sig:8.2,dbl:0.85,pref:20,speed:1.25,dart:'laguna',avg:88,
   bio:'Metodica e paziente. Non regala niente.',win:'Studia di più, ci rivediamo.',lose:'Promossa la tua mira. Con merito.'},
  {id:'barone',n:'Il Barone',sig:8.5,dbl:0.8,pref:20,speed:1,dart:'mezzanotte',avg:96,
   bio:'Elegante, freddo, precisissimo.',win:'Una questione di classe.',lose:'Notevole. Davvero notevole.'}
];
/* freccette su misura per lo stile di ognuno: chi tira con calma usa freccette più pesanti, chi ha un ritmo veloce
   più leggere; chi ha nervi saldi sui doppi vuole più presa. La forza resta quella tarata: sig si corregge
   per la presa delle freccette nuove, così la media a 3 freccette non cambia */
/* presa delle freccette quando la forza degli avversari è stata tarata: se si riequilibrano le freccette
   la loro media non cambia */
const CAL_GRIP={tricolore:.6,laguna:.5,scirocco:.3,vesuvio:.8,limoncello:.4,murano:.6,mezzanotte:.9,dolomiti:.7,riviera:.45,etna:.6,barolo:.8,corona:.85,capri:.4,carrara:.85,maestrale:.6,perla:.75};
function fitDart(o){
  const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
  const gt=18+8*cl((o.speed-.65)/.75,0,1),rt=cl(.6+(1-o.dbl)*2,.3,.9);
  let best=null,bs=1e9;
  for(const d of DARTS){const sc=((d.g-gt)/8)**2+((d.grip-rt)/.6)**2;if(sc<bs){bs=sc;best=d}}
  if(best&&CAL_GRIP[o.dart]!=null){o.sig=+(o.sig*(1.2-.4*CAL_GRIP[o.dart])/feel(best).sm).toFixed(3);o.dart=best.id}
  return o;
}
OPP.forEach(fitDart);
let cpuT=0,cpuAim=null;
function stopCpu(){Clock.clear(cpuT);cpuT=0;cpuAim=null;fly=null}
/* mira vera della CPU, da quella tarata (E0, in mm) e dai nervi sui doppi (q). La media a 3 freccette resta quella dichiarata, ma i doppi
   centrati sono quelli dei giocatori veri (circa 38% con 90 di media, 45% con 105, 52% con 120) e i 180 arrivano a mucchi:
   metà dei turni è calda e metà fredda (HOT). Formule ricavate dal calcolo esatto di media, doppi e 180 per ogni mira */
const HOT=[.7,1.3],CPU_E=[.06,.098,.015,.095,.1],CPU_D=[.015,-.156,.217,.728,.016];
function cpuSkill(E0,q){
  const x=Math.log(Math.min(E0,19)/9),y=Math.log(q),f=k=>Math.exp(k[0]+k[1]*x+k[2]*x*x+k[3]*y+k[4]*x*y);
  return {e:E0*f(CPU_E),d:E0*f(CPU_D)};
}
/* chi preferisce il 19 lo alterna al 20 da un turno all'altro; only: tira sempre al suo */
const cpuPref=ai=>!ai||ai.pref!==19||ai.only?ai?.pref||20:(S.round*7+S.leg*5)%4<2?19:20;
function cpuPlan(p){
  const M=modeOf(S);
  if(S.bull) return 'Bull';
  if(!M.x01) return 'T20';
  const s=p.score,left=3-S.turn.length,pref='T'+cpuPref(p.ai);
  if(S.cfg.dout){
    if(s>230) return pref;
    const c=checkout(s,left),a=c?c[0]:CO.setup(s,left).aim; // chiude se può, altrimenti prepara il turno dopo (come il suggerimento)
    // chi preferisce il 19 lo tira al posto del 20, ma non se così perde la chiusura che ha in mano
    return a==='T20'&&s>100&&(!c||left>1&&checkout(s-labelValue(pref),left-1))?pref:a;
  }
  if(s===50||s===25) return s===50?'Bull':'25';
  for(let n=20;n>=1;n--){if(3*n===s) return 'T'+n;if(2*n===s) return 'D'+n;if(n===s) return ''+n}
  return s>60?pref:''+Math.min(20,s);
}
function cpuTick(){
  if(cpuT||cpuAim||fly||!S||S.done||S.pause||S.wait||!S.P[S.cur].cpu) return;
  const ai=S.P[S.cur].ai||LVL[1],sp=reduce?.3:ai.speed*(SET.fast?.3:1); // «Avversari CPU veloci»: cambiano solo le attese, non la mira
  cpuT=Clock.set(()=>{
    cpuT=0;if(fly||S.pause||S.done||!S.P[S.cur].cpu) return;
    const p=S.P[S.cur],lab=cpuPlan(p),a=spot(lab);
    const onFinish=!S.bull&&modeOf(S).x01&&fin(p.score)&&(lab[0]==='D'||lab==='Bull');
    cpuAim={x0:a.x*.4,y0:60,x:a.x,y:a.y,t0:Clock.now(),sp};
    cpuT=Clock.set(()=>{
      cpuT=0;cpuAim=null;
      const E0=ai.e||ai.sig*feel(dartOf(S.cur)).sm,k=cpuSkill(E0,ai.dbl);
      if(!S.turn.length||!S.form) S.form=HOT[Math.random()<.5?0:1];
      const sig=S.bull?E0:onFinish?k.d:k.e*S.form*(ai.pref===19&&!ai.only?1.065:1);
      fly={x0:W/2,y0:H+40,tx:a.x+gs()*sig,ty:a.y+gs()*sig,t0:Clock.now(),d:reduce?0:240};
    },700*sp);
  },(S.turn.length?450:750)*sp);
}
