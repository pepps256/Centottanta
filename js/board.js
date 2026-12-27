/* Disegno del bersaglio, delle freccette e del ciclo di animazione */
const cv=$('cv'),ctx=cv.getContext('2d'),bw=$('bw');
let W=0,H=0,dpr=1,cx=0,cy=0,R=0,sc=1,board=null;
const MARG=24;
/* festa del 180: {t0, c: colore}; FEST è la durata in ms */
let fest=null;const FEST=1100;
/* com'era il bersaglio all'ultimo disegno: se non è cambiato niente non si ridisegna, e la batteria ringrazia */
let drawn='';
const toX=x=>cx+x*sc,toY=y=>cy+y*sc;

function layout(){
  dpr=Math.min(window.devicePixelRatio||1,3);
  W=bw.clientWidth;H=bw.clientHeight;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  R=Math.max(60,Math.min(W/2-12,H/2-10));
  cx=W/2;cy=H/2;sc=R/BR;
  board=boardCanvas(R,dpr,MARG,true);drawn='';
}
document.addEventListener('visibilitychange',()=>{drawn=''}); // al ritorno nell'app il telefono può aver svuotato la tela
function wedge(g,i,r0,r1){
  const a=(-90+i*18-9)*Math.PI/180,b=a+18*Math.PI/180;
  g.beginPath();g.arc(0,0,r1,a,b);g.arc(0,0,r0,b,a,true);g.closePath();
}
/* bersaglio completo su una tela: raggio in px, margine per l'ombra */
function boardCanvas(rad,ratio,marg,shadow){
  const size=Math.ceil((2*rad+2*marg)*ratio),k=rad/BR;
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d');
  g.setTransform(ratio*k,0,0,ratio*k,(rad+marg)*ratio,(rad+marg)*ratio);
  if(shadow){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=18*ratio;g.shadowOffsetX=6*ratio;g.shadowOffsetY=10*ratio;
    g.beginPath();g.arc(0,0,BR,0,7);g.fillStyle='#151515';g.fill();g.restore()}
  const rim=g.createLinearGradient(-BR,-BR,BR,BR);rim.addColorStop(0,'#3a3a3a');rim.addColorStop(1,'#0c0c0c');
  g.beginPath();g.arc(0,0,BR,0,7);g.fillStyle=rim;g.fill();
  g.beginPath();g.arc(0,0,BR-4,0,7);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;g.stroke();
  for(let i=0;i<20;i++){
    const dark=i%2===0,single=dark?'#1b1b1b':'#ecdcb4',ring=dark?'#d0262b':'#138a4c';
    wedge(g,i,162,170);g.fillStyle=ring;g.fill();
    wedge(g,i,107,162);g.fillStyle=single;g.fill();
    wedge(g,i,99,107);g.fillStyle=ring;g.fill();
    wedge(g,i,15.9,99);g.fillStyle=single;g.fill();
  }
  g.beginPath();g.arc(0,0,15.9,0,7);g.fillStyle='#138a4c';g.fill();
  g.beginPath();g.arc(0,0,6.35,0,7);g.fillStyle='#d0262b';g.fill();
  g.strokeStyle='rgba(225,228,232,.85)';g.lineWidth=1.1;
  for(const r of [6.35,15.9,99,107,162,170]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
  for(let i=0;i<20;i++){
    const a=(-90+i*18-9)*Math.PI/180;
    g.beginPath();g.moveTo(Math.cos(a)*15.9,Math.sin(a)*15.9);g.lineTo(Math.cos(a)*170,Math.sin(a)*170);g.stroke();
  }
  const lg=g.createRadialGradient(-80,-110,10,0,0,BR);
  lg.addColorStop(0,'rgba(255,240,210,.16)');lg.addColorStop(.6,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.28)');
  g.beginPath();g.arc(0,0,170,0,7);g.fillStyle=lg;g.fill();
  g.fillStyle='#f3ead6';g.textAlign='center';g.textBaseline='middle';
  g.font='400 30px "Alfa Slab One", Georgia, serif';
  for(let i=0;i<20;i++){const a=(-90+i*18)*Math.PI/180;g.fillText(SEG[i],Math.cos(a)*197,Math.sin(a)*197+1)}
  return c;
}
/* mappa dei colpi: punti (partita) o zone colorate per frequenza (profilo) */
function mapCanvas(px,opt={}){
  const ratio=Math.min(window.devicePixelRatio||1,2),c=boardCanvas(px/2,ratio,0,false),g=c.getContext('2d'),k=px/2/BR;
  g.setTransform(ratio*k,0,0,ratio*k,px/2*ratio,px/2*ratio);
  g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(0,0,BR,0,7);g.fill();
  if(opt.heat){
    const max=Math.max(1,...Object.values(opt.heat));
    for(const [l,n] of Object.entries(opt.heat)){
      if(!n||l==='Fuori') continue;
      g.fillStyle=`rgba(255,140,30,${(.2+.75*n/max).toFixed(2)})`;
      if(l==='Bull'){g.beginPath();g.arc(0,0,6.35,0,7);g.fill();continue}
      if(l==='25'){g.beginPath();g.arc(0,0,15.9,0,7);g.arc(0,0,6.35,0,7,true);g.fill();continue}
      const m=l[0]==='T'?3:l[0]==='D'?2:1,i=SEG.indexOf(+(m>1?l.slice(1):l));
      if(m===3){wedge(g,i,99,107);g.fill()}else if(m===2){wedge(g,i,162,170);g.fill()}else{wedge(g,i,15.9,99);g.fill();wedge(g,i,107,162);g.fill()}
    }
  }
  for(const d of opt.dots||[]){
    g.beginPath();g.arc(d.x,d.y,5.5,0,7);g.fillStyle=d.c;g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(0,0,0,.8)';g.stroke();
  }
  return c;
}

function drawDart(X,Y,D,k,hl){
  const s=Math.max(.7,R/170)*k;
  if(hl){ // alone dietro la freccetta
    const x=X+8*s,y=Y+22*s,g=ctx.createRadialGradient(x,y,0,x,y,32*s);g.addColorStop(0,`rgba(${hl[0]},${(.5*hl[1]).toFixed(2)})`);g.addColorStop(1,`rgba(${hl[0]},0)`);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,32*s,0,7);ctx.fill();
  }
  ctx.save();ctx.translate(X,Y);ctx.scale(s,s);ctx.lineCap='round';
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(7,30,4,13,-.35,0,7);ctx.fill();
  ctx.strokeStyle='#cfd3d8';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(3,8);ctx.stroke();
  ctx.strokeStyle=D.bar;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(3,8);ctx.lineTo(7,20);ctx.stroke();
  ctx.strokeStyle=D.ring;ctx.lineWidth=5;ctx.setLineDash([1.2,1.6]);ctx.beginPath();ctx.moveTo(4,11);ctx.lineTo(6.2,17.5);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(2.6,10);ctx.lineTo(5.6,18.5);ctx.stroke();
  ctx.strokeStyle=D.sh;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(7,20);ctx.lineTo(10.5,30);ctx.stroke();
  ctx.fillStyle=D.fl[0];ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(9.5,27);ctx.lineTo(3,40);ctx.lineTo(10,37);ctx.lineTo(13,31);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=D.fl[1];ctx.beginPath();ctx.moveTo(9.5,27);ctx.lineTo(19,38);ctx.lineTo(13,39);ctx.lineTo(11,32);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
}
/* mirino: cerchio bianco bordato di nero e puntino giallo, visibile su ogni zona del bersaglio */
function cross(X,Y){
  ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.6)';
  ctx.beginPath();ctx.arc(X,Y,13,0,7);ctx.moveTo(X-20,Y);ctx.lineTo(X-7,Y);ctx.moveTo(X+7,Y);ctx.lineTo(X+20,Y);ctx.moveTo(X,Y-20);ctx.lineTo(X,Y-7);ctx.moveTo(X,Y+7);ctx.lineTo(X,Y+20);ctx.stroke();
  ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(X,Y,2.5,0,7);ctx.fill();
}
function wobble(t){
  const a=DIFF[S.cfg.diff??1].wob,s=t/1000;
  return [a*(Math.sin(s*1.7)+.6*Math.sin(s*3.1+1.3)+.3*Math.sin(s*7.3+.4))/1.9,
          a*(Math.sin(s*1.3+2)+.6*Math.sin(s*2.7+.2)+.3*Math.sin(s*6.1+2.2))/1.9];
}

function frame(t){
  requestAnimationFrame(frame);
  if(!board||!S) return;
  t=Clock.at(t);
  const p=S.P[S.cur],gl=S.done?null:modeOf(S).glow(p,S);
  const now=fest||fly||cpuAim||aiming?'':JSON.stringify([gl,S.hl,S.turn.map(d=>[d.x,d.y,dartOf(d.c).id])]);
  if(now&&now===drawn) return;
  drawn=now;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  ctx.drawImage(board,cx-R-MARG,cy-R-MARG,2*(R+MARG),2*(R+MARG));
  if(S.hl){ // tutorial: l'anello dei doppi e il centro rosso accesi
    ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.shadowColor='rgba(255,214,90,1)';ctx.shadowBlur=14*dpr;ctx.strokeStyle='rgba(255,214,90,.95)';ctx.lineWidth=9;
    ctx.beginPath();ctx.arc(0,0,166,0,7);ctx.stroke();ctx.fillStyle='rgba(255,214,90,.95)';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.restore();
  }
  if(gl){
    ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.fillStyle='rgba(255,214,90,.4)';
    if(gl.bull){ctx.beginPath();ctx.arc(0,0,15.9,0,7);ctx.fill()}
    else if(gl.ring==='d'){wedge(ctx,SEG.indexOf(gl.n),160,172);ctx.fill()}
    else if(gl.ring==='t'){wedge(ctx,SEG.indexOf(gl.n),97,109);ctx.fill()}
    else{wedge(ctx,SEG.indexOf(gl.n),15.9,170);ctx.fill()}
    ctx.restore();
  }
  let glow=0;
  if(fest){
    const k=(t-fest.t0)/FEST;
    if(k>=1) fest=null;
    else if(k>=0){
      glow=k<.12?k/.12:k<.6?1:(1-k)/.4;
      // onda che parte dal centro e si ferma sul bordo, poi il bordo resta acceso
      ctx.save();ctx.lineWidth=5*sc;
      if(!reduce&&k<.35){const w=k/.35;ctx.strokeStyle=`rgba(${fest.c},${(.55*(1-w)).toFixed(2)})`;ctx.beginPath();ctx.arc(cx,cy,R*w,0,7);ctx.stroke()}
      ctx.shadowColor=`rgba(${fest.c},1)`;ctx.shadowBlur=26*dpr*glow;ctx.strokeStyle=`rgba(${fest.c},${glow.toFixed(2)})`;
      ctx.beginPath();ctx.arc(cx,cy,R-2.5*sc,0,7);ctx.stroke();ctx.restore();
    }
  }
  for(const d of S.turn) drawDart(toX(d.x),toY(d.y),dartOf(d.c),1,glow&&fest?[fest.c,glow]:null);
  if(fly){
    const k=fly.d?Math.min(1,(t-fly.t0)/fly.d):1,e=1-Math.pow(1-k,2);
    const X=fly.x0+(toX(fly.tx)-fly.x0)*e,Y=fly.y0+(toY(fly.ty)-fly.y0)*e;
    drawDart(X,Y,dartOf(S.cur),2.4-1.4*e);
    if(k>=1&&!Clock.paused){const f=fly;fly=null;land(f.tx,f.ty)}
  }
  if(cpuAim){
    const k=Math.min(1,(t-cpuAim.t0)/(450*cpuAim.sp)),e=1-(1-k)**3,[wx,wy]=wobble(t);
    cross(toX(cpuAim.x0+(cpuAim.x-cpuAim.x0)*e+wx*.6),toY(cpuAim.y0+(cpuAim.y-cpuAim.y0)*e+wy*.6));
  }
  if(aiming){
    sample(t);
    const a=aimAt(t);cross(toX(a.x),toY(a.y));
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(px,py,16,0,7);ctx.fill();
  }
}
