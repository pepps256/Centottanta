/* Mira con il dito e lancio con uno scorrimento verso l'alto */
const play=$('play');
let aiming=false,px=0,py=0,hist=[],fly=null,downAt=null;
/* filtro sul dito: il mirino segue (fx,fy), non il dito nudo. Vicino al punto segue piano e assorbe i tremolii sotto il pixel,
   appena ti sposti davvero segue subito. L'oscillazione del gioco si somma dopo e resta com'è */
let fx=0,fy=0,ft=0;
function follow(t){
  const dt=Math.max(0,t-ft)/1000,d2=(px-fx)**2+(py-fy)**2,k=1-Math.exp(-dt*(4+10*d2));
  fx+=(px-fx)*k;fy+=(py-fy)*k;ft=Math.max(ft,t);
}
const OFF=()=>Math.min(80,Math.max(48,R*.42));
function aimAt(t){
  const [wx,wy]=wobble(t),m=feel(dartOf(S.cur)).wm;
  return {x:(fx-cx)/sc+wx*m,y:(fy-OFF()-cy)/sc+wy*m};
}
function sample(t){
  follow(t);
  const a=aimAt(t);hist.push({t,ax:a.x,ay:a.y,py});
  while(hist.length&&hist[0].t<t-500) hist.shift();
}
function pos(e){const r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top}
play.addEventListener('pointerdown',e=>{
  Sound.init();
  if(S?.wait&&!e.target.closest('button')){delete S.wait;render();save();return} // la CPU inizia: aspettava te
  if(e.target.closest('button')||!S||S.pause||S.done||fly||S.P[S.cur].cpu||S.P[S.cur].net) return;
  e.preventDefault();
  try{play.setPointerCapture(e.pointerId)}catch(_){}
  pos(e);aiming=true;hist=[];downAt={x:px,y:py};fx=px;fy=py;ft=Clock.now();sample(ft);
  emit('aimstart');
});
play.addEventListener('pointermove',e=>{
  if(!aiming) return;
  follow(Clock.now());pos(e);sample(Clock.now());
  if(downAt&&Math.hypot(px-downAt.x,py-downAt.y)>25){emit('aimmove');downAt=null}
});
play.addEventListener('pointercancel',()=>{aiming=false});
play.addEventListener('pointerup',e=>{
  if(!aiming) return;
  pos(e);aiming=false;
  const now=Clock.now();sample(now);
  // inizio dello scorrimento: si risale finché il dito saliva; la mira è quella di quell'istante
  let j=hist.length-1;
  while(j>0){let k=j;while(k>0&&hist[j].t-hist[k].t<40)k--;if(hist[k].py-hist[j].py>3)j=k;else break}
  const s0=hist[j],dt=Math.max(16,now-s0.t),vy=(s0.py-py)/dt;
  if(vy<0.4){ // salito davvero ma piano: serve più velocità. Fermo o verso il basso: non è un lancio
    const slow=s0.py-py>=18&&vy>=.1;
    toast(slow?'Troppo piano: scorri più veloce':'Scorri verso l\'alto per lanciare');emit('nothrow',{slow});return}
  const F=feel(dartOf(S.cur));let dy=0,msg='';
  if(vy<F.lo){dy=(F.lo-vy)*45;msg='Lancio debole'}
  else if(vy>F.hi){dy=-Math.min(40,(vy-F.hi)*15);msg='Troppo forte'}
  const sig=DIFF[S.cfg.diff??1].sig*F.sm;
  const tx=s0.ax+gs()*sig,ty=s0.ay+dy+gs()*sig;
  if(msg){const a=hit(tx,ty-dy),b=hit(tx,ty);if(a.l!==b.l&&b.v<a.v) toast(msg)} // si dice solo se senza l'errore di forza sarebbe andata meglio
  emit('throw',{msg});
  fly={x0:px,y0:H+40,tx,ty,t0:now,d:reduce?0:240};
  emit('fly',{x:tx,y:ty}); // online il tiro parte subito, mentre la freccetta è ancora in volo
});
