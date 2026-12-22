/* Avversari CPU: livelli veloci e personaggi della carriera */
/* avg: media a 3 freccette, misurata con partite simulate. L'ordine non si cambia (partite salvate e storico usano l'indice):
   quello da mostrare è LVL_ORD */
const LVL=[
  {n:'Principiante',sig:30,dbl:1,pref:20,speed:1,avg:30},
  {n:'Medio',sig:16,dbl:1,pref:20,speed:1,avg:50},
  {n:'Esperto',sig:8,dbl:1,pref:20,speed:1,avg:90},
  {n:'Forte',sig:11.3,dbl:1,pref:20,speed:1,avg:70}
],LVL_ORD=[0,1,3,2];
/* personaggi inventati: abilità (sig in mm), nervi sui doppi (dbl), numero preferito, velocità.
   sig è tarato con partite simulate perché la media a 3 freccette sia circa avg */
const OPP=[
  {id:'gino',n:'Nonno Gino',sig:16.1,dbl:1,pref:20,speed:1.5,dart:'scirocco',legs:2,avg:45,col:'#8a6420',
   bio:'Gioca al bar dal 1971. Lento, ma non molla mai.',win:'Ai miei tempi il bersaglio era più piccolo!',lose:'Bravo ragazzo, il caffè lo offro io.'},
  {id:'sara',f:1,n:'Sara la Barista',sig:14.2,dbl:1,pref:20,speed:.65,dart:'limoncello',legs:2,avg:54,col:'#d4a017',
   bio:'Tira tra un caffè e l\'altro: veloce e senza pensarci.',win:'Scusa, ho clienti che aspettano.',lose:'Ok, questo giro lo paghi tu però.'},
  {id:'geometra',n:'Il Geometra',sig:12.9,dbl:1,pref:19,speed:1.2,dart:'tricolore',legs:3,avg:62,col:'#2f6f9f',
   bio:'Ha calcolato che il 19 conviene: mira sempre al triplo 19.',win:'Come da progetto.',lose:'Devo aver sbagliato i calcoli.'},
  {id:'tonino',n:'Tonino Dita d\'Oro',sig:12.5,dbl:0.6,pref:20,speed:1,dart:'murano',legs:3,avg:70,col:'#b8860b',
   bio:'Medio in apertura, letale sui doppi.',win:'Il doppio è casa mia.',lose:'Mi hai chiuso prima tu. Rispetto.'},
  {id:'bomber',n:'Bomber',sig:9.3,dbl:1.5,pref:20,speed:.8,dart:'vesuvio',legs:3,avg:80,col:'#c0392b',
   bio:'Spinge forte sul 20, ma sui doppi gli trema la mano.',win:'Potenza pura!',lose:'Quel doppio… ancora quel doppio.'},
  {id:'prof',f:1,n:'La Professoressa',sig:8.2,dbl:0.85,pref:20,speed:1.25,dart:'laguna',legs:4,avg:88,col:'#6c5b7b',
   bio:'Metodica e paziente. Non regala niente.',win:'Studia di più, ci rivediamo.',lose:'Promossa la tua mira. Con merito.'},
  {id:'barone',n:'Il Barone',sig:8.5,dbl:0.8,pref:20,speed:1,dart:'mezzanotte',legs:4,avg:96,col:'#1f2a44',
   bio:'Elegante, freddo, precisissimo.',win:'Una questione di classe.',lose:'Notevole. Davvero notevole.'},
  {id:'leggenda',f:1,n:'La Leggenda del Bar Sport',sig:6.4,dbl:0.75,pref:20,speed:.9,dart:'dolomiti',legs:5,avg:106,col:'#111',
   bio:'Nessuno l\'ha mai battuta. Per ora.',win:'Torna quando sarai pronto.',lose:'Il bar ha una nuova leggenda.'}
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
function stopCpu(){clearTimeout(cpuT);cpuT=0;cpuAim=null;fly=null}
function cpuPlan(p){
  const M=modeOf(S);
  if(S.bull) return 'Bull';
  if(!M.x01) return 'T20';
  const s=p.score,left=3-S.turn.length,pref='T'+(p.ai?.pref||20);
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
  const ai=S.P[S.cur].ai||LVL[1],sp=reduce?.3:ai.speed;
  cpuT=setTimeout(()=>{
    cpuT=0;if(fly||S.pause||S.done||!S.P[S.cur].cpu) return;
    const p=S.P[S.cur],lab=cpuPlan(p),a=spot(lab);
    const onFinish=!S.bull&&modeOf(S).x01&&fin(p.score)&&(lab[0]==='D'||lab==='Bull');
    cpuAim={x0:a.x*.4,y0:60,x:a.x,y:a.y,t0:performance.now(),sp};
    cpuT=setTimeout(()=>{
      cpuT=0;cpuAim=null;
      const sig=ai.sig*feel(dartOf(S.cur)).sm*(onFinish?ai.dbl:1);
      fly={x0:W/2,y0:H+40,tx:a.x+gs()*sig,ty:a.y+gs()*sig,t0:performance.now(),d:reduce?0:240};
    },700*sp);
  },(S.turn.length?450:750)*sp);
}
