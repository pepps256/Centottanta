/* vecchio logo «18» (non più usato per le icone: ora le genera tools/board-logo.js): node tools/make-icons.js */
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const {logoSVG}=require('./logo.js');
const root=path.join(__dirname,'..');
const font='data:font/woff2;base64,'+fs.readFileSync(path.join(root,'fonts/alfa-slab-one.woff2')).toString('base64');
const GREEN={bgA:'#16593b',bgB:'#03140c'};
const full=logoSVG({...GREEN,id:'f'});
// maskable: il disegno sta nel cerchio centrale (zona sicura dell'80%)
const inner=logoSVG({...GREEN,id:'m',nobg:true}).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
const mask=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="mbg" cx="45%" cy="38%" r="78%"><stop offset="0" stop-color="${GREEN.bgA}"/><stop offset="1" stop-color="${GREEN.bgB}"/></radialGradient></defs><rect width="512" height="512" fill="url(#mbg)"/><g transform="translate(58 58) scale(.774)">${inner}</g></svg>`;
(async()=>{
  const b=await chromium.launch();
  const out=[['icons/icon-512.png',full,512],['icons/icon-192.png',full,192],['icons/apple-touch-icon.png',full,180],['icons/icon-maskable-512.png',mask,512]];
  for(const [f,svg,n] of out){
    const p=await b.newPage({viewport:{width:n,height:n},deviceScaleFactor:1});
    await p.setContent(`<!DOCTYPE html><style>@font-face{font-family:Slab;src:url(${font})}html,body{margin:0;background:#03140c}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);
    await p.evaluate(()=>document.fonts.load('40px Slab'));await p.waitForTimeout(300);
    await p.screenshot({path:path.join(root,f),omitBackground:false});await p.close();
    console.log(f,n);
  }
  fs.writeFileSync(path.join(root,'tools/logo-torneo.svg'),full);
  await b.close();
})();
