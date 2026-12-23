/* immagine di anteprima del link (WhatsApp e simili): node tools/preview.js, con il sito servito su BASE */
const {chromium}=require('playwright');const path=require('path');
const BASE=process.env.BASE||'http://127.0.0.1:8765/',OUT=process.env.OUT||path.join(__dirname,'../icons/anteprima-link.jpg');
(async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
  await p.addInitScript(()=>localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu',seenVer:999})));
  await p.route(/googleapis\.com/,r=>r.abort());
  await p.goto(BASE);await p.waitForTimeout(600);
  await p.evaluate(()=>{
    // bersaglio dell'app con tre freccette nel triplo 20
    const rad=292,c=document.createElement('canvas');c.width=c.height=700;const g=c.getContext('2d');
    g.drawImage(boardCanvas(rad,1,MARG,true),350-rad-MARG,350-rad-MARG);
    const k=rad/BR,s=spot('T20');
    document.body.innerHTML=`<div style="position:fixed;inset:0;background:radial-gradient(ellipse 70% 90% at 27% 50%,#4a2f1c,#1a100a 75%);display:flex;align-items:center;font-family:Barlow,sans-serif">
      <div id="bd" style="position:absolute;left:-10px;top:-35px"></div>
      <div style="position:absolute;left:660px;right:40px"><div style="font:400 82px/1 'Alfa Slab One',serif;font-size:74px;color:#efe0bb;letter-spacing:-.01em">Centottanta</div>
      <div style="font:600 34px/1.3 Barlow,sans-serif;color:#f3e9d2;margin-top:22px">Le freccette sul telefono</div>
      <div style="font:500 27px/1.45 Barlow,sans-serif;color:#c9b99a;margin-top:10px">Tornei dal bar al Mondiale,<br>allenamenti e sfide con gli amici</div>
      <div style="display:inline-block;margin-top:30px;background:#da2e2a;color:#fff;font:700 28px/1 Barlow,sans-serif;padding:18px 26px;border-radius:14px">Gioca subito, gratis</div></div></div>`;
    document.getElementById('bd').append(c);
    // le freccette si disegnano con lo stesso codice del gioco, su questa tela
    const old=R;R=rad;
    const X=x=>350+x*k,Y=y=>350+y*k,D=dById('tricolore');
    drawOn(g,()=>{for(const [dx,dy] of [[-9,1],[1,-2],[11,2]]) drawDart(X(s.x+dx),Y(s.y+dy),D,1.15)});
    R=old;
    function drawOn(t,f){ // drawDart scrive su ctx: si ripetono le stesse chiamate sulla tela nuova
      const props=['fillStyle','strokeStyle','lineWidth','lineCap'],meth=['save','restore','translate','scale','beginPath','ellipse','fill','moveTo','lineTo','stroke','setLineDash','closePath','arc'],bk={};
      for(const m of meth){bk[m]=1;ctx[m]=(...a)=>{for(const q of props) t[q]=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,q).get.call(ctx);return t[m](...a)}}
      f();for(const m of meth) delete ctx[m];
    }
  });
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
  await p.screenshot({path:OUT,type:'jpeg',quality:84});await b.close();console.log('ok',OUT);
})();
