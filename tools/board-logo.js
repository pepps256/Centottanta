/* icone dell'app: il bersaglio del gioco con un 180 (tre freccette nel triplo 20),
   inquadratura ravvicinata su sfondo verde. node tools/board-logo.js */
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const root=path.join(__dirname,'..');
// punte delle tre freccette in mm (triplo 20: raggio 99-107, spicchio largo 18 gradi)
const HITS=[[-6.5,-102.5],[0.5,-104.5],[7,-101.5]];
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:400,height:800}});
  await p.goto('file://'+path.join(root,'index.html'));
  await p.evaluate(()=>document.fonts.load('30px "Alfa Slab One"'));await p.waitForTimeout(400);
  const png=await p.evaluate(({HITS,set})=>{
    const rad=840,marg=88,c=boardCanvas(rad,1,marg,true),g=c.getContext('2d'),k=rad/BR,o=rad+marg;
    const D=dById(set)||DARTS[0],s=rad/170;
    for(const [x,y] of HITS){ // stesso disegno di drawDart nel gioco
      g.setTransform(1,0,0,1,0,0);g.translate(o+x*k,o+y*k);g.scale(s,s);g.lineCap='round';
      g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(7,30,4,13,-.35,0,7);g.fill();
      g.strokeStyle='#cfd3d8';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(3,8);g.stroke();
      g.strokeStyle=D.bar;g.lineWidth=5;g.beginPath();g.moveTo(3,8);g.lineTo(7,20);g.stroke();
      g.strokeStyle=D.ring;g.lineWidth=5;g.setLineDash([1.2,1.6]);g.beginPath();g.moveTo(4,11);g.lineTo(6.2,17.5);g.stroke();g.setLineDash([]);
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(2.6,10);g.lineTo(5.6,18.5);g.stroke();
      g.strokeStyle=D.sh;g.lineWidth=2.2;g.beginPath();g.moveTo(7,20);g.lineTo(10.5,30);g.stroke();
      g.fillStyle=D.fl[0];g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1;
      g.beginPath();g.moveTo(9.5,27);g.lineTo(3,40);g.lineTo(10,37);g.lineTo(13,31);g.closePath();g.fill();g.stroke();
      g.fillStyle=D.fl[1];g.beginPath();g.moveTo(9.5,27);g.lineTo(19,38);g.lineTo(13,39);g.lineTo(11,32);g.closePath();g.fill();g.stroke();
    }
    // ritaglio: lato e centro in px della tela (bersaglio di raggio 840)
    const icon=(n,side,X,Y)=>{
      const e=document.createElement('canvas');e.width=e.height=n;const h=e.getContext('2d');
      const bg=h.createRadialGradient(n*.45,n*.38,0,n*.45,n*.38,n*.78);bg.addColorStop(0,'#16593b');bg.addColorStop(1,'#03140c');
      h.fillStyle=bg;h.fillRect(0,0,n,n);h.imageSmoothingQuality='high';
      h.drawImage(c,X-side/2,Y-side/2,side,side,0,0,n,n);
      return e.toDataURL('image/png');
    };
    const C=[900,936,576];           // inquadratura C
    const M=[1200,936,590];          // maskable: più largo, il 20 resta nel cerchio sicuro
    return {'icon-512':icon(512,...C),'icon-192':icon(192,...C),'apple-touch-icon':icon(180,...C),'icon-maskable-512':icon(512,...M)};
  },{HITS,set:process.env.SET||'tricolore'});
  for(const [f,u] of Object.entries(png)){fs.writeFileSync(path.join(root,'icons',f+'.png'),Buffer.from(u.split(',')[1],'base64'));console.log('icons/'+f+'.png')}
  await b.close();
})();
