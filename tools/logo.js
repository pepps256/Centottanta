/* logo Centottanta: "18" + bersaglio al posto dello zero, con una freccetta nel centro */
function logoSVG(o={}){
  const bgA=o.bgA||'#3d2717',bgB=o.bgB||'#120a05',R='#e0302c',G='#12864a',C='#efe0bb',K='#161616';
  const SEG=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  const cx=o.cx??372,cy=o.cy??262,s=o.s??.94;     // centro e scala del bersaglio
  const rEdge=118*s,rNum=101*s,rD1=96*s,rD0=85*s,rT1=61*s,rT0=51*s,rOB=15*s,rB=7*s;
  const P=(r,deg)=>{const t=(deg-90)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]};
  const sector=(r0,r1,a0,a1,fill)=>{const [x0,y0]=P(r1,a0),[x1,y1]=P(r1,a1),[x2,y2]=P(r0,a1),[x3,y3]=P(r0,a0);
    return `<path d="M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z" fill="${fill}"/>`};
  let board='';
  SEG.forEach((n,i)=>{const a0=i*18-9,a1=a0+18,dark=i%2===0;
    board+=sector(rOB,rD1,a0,a1,dark?K:C);
    board+=sector(rD0,rD1,a0,a1,dark?R:G)+sector(rT0,rT1,a0,a1,dark?R:G)});
  // fili metallici
  let wire='';
  for(let i=0;i<20;i++){const a=i*18-9,[x0,y0]=P(rOB,a),[x1,y1]=P(rD1,a);wire+=`M${x0} ${y0}L${x1} ${y1}`}
  const circ=r=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none"/>`;
  const nums=o.nums===false?'':SEG.map((n,i)=>{const [x,y]=P((rEdge+rNum)/2+.5*s,i*18);return `<text x="${x}" y="${y}" font-family="Slab" font-size="${12.5*s}" fill="${C}" fill-opacity=".9" text-anchor="middle" dominant-baseline="central" transform="rotate(${i*18>90&&i*18<270?i*18+180:i*18} ${x} ${y})">${n}</text>`}).join('');
  // freccetta: punta nel Bull, corpo verso il basso a destra
  const ang=o.ang??-142,ds=o.ds??.9;
  const dart=`<g transform="translate(${cx+2*s},${cy+1*s}) rotate(${ang}) scale(${ds*s})">
    <polygon points="2,0 -22,-3 -22,3" fill="url(#tip)"/>
    <rect x="-80" y="-9.5" width="60" height="19" rx="6" fill="url(#bar)"/>
    ${[0,1,2,3,4,5,6].map(i=>`<rect x="${-74+i*7.6}" y="-9.5" width="2.6" height="19" fill="#5d646c" opacity=".75"/>`).join('')}
    <rect x="-80" y="-9.5" width="60" height="5" rx="3" fill="#fff" opacity=".35"/>
    <rect x="-122" y="-4.2" width="44" height="8.4" rx="2" fill="#efe9dc"/><rect x="-122" y="-4.2" width="44" height="2.6" fill="#fff" opacity=".6"/>
    <path d="M-114 0L-150 -32Q-162 -34 -172 -30L-152 0Z" fill="${R}"/><path d="M-114 0L-150 -32Q-162 -34 -172 -30L-152 0Z" fill="#fff" opacity=".12"/>
    <path d="M-114 0L-150 32Q-162 34 -172 30L-152 0Z" fill="${G}"/>
    <path d="M-114 0L-152 0" stroke="#0c3d24" stroke-width="2"/></g>`;
  const shadow=`<g transform="translate(${cx+10*s},${cy+14*s}) rotate(${ang}) scale(${ds*s})" opacity=".35" filter="url(#blur)"><rect x="-122" y="-6" width="102" height="12" rx="5" fill="#000"/><path d="M-114 0L-150 -30L-172 -28L-152 0L-172 28L-150 30Z" fill="#000"/></g>`;
  const t18=o.text===false?'':`<text x="${o.tx??14}" y="${o.ty??338}" font-family="Slab" font-size="${o.fs??212}" letter-spacing="-6" fill="#000" opacity=".35" transform="translate(5 7)">18</text><text x="${o.tx??14}" y="${o.ty??338}" font-family="Slab" font-size="${o.fs??212}" letter-spacing="-6" fill="url(#cream)">18</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
   <radialGradient id="bg" cx="45%" cy="38%" r="78%"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></radialGradient>
   <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0d2"/><stop offset="1" stop-color="#dcc796"/></linearGradient>
   <radialGradient id="shade" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
   <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5f66"/><stop offset=".5" stop-color="#1e1f22"/><stop offset="1" stop-color="#4a4e54"/></linearGradient>
   <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".55" stop-color="#9aa2ab"/><stop offset="1" stop-color="#5f666e"/></linearGradient>
   <linearGradient id="tip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f6"/><stop offset="1" stop-color="#8d949c"/></linearGradient>
   <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${4*s}"/></filter>
   <filter id="drop" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${7*s}"/></filter>
  </defs>
  ${o.nobg?'':'<rect width="512" height="512" fill="url(#bg)"/>'}
  ${t18}
  <circle cx="${cx+4*s}" cy="${cy+9*s}" r="${rEdge}" fill="#000" opacity=".55" filter="url(#drop)"/>
  <circle cx="${cx}" cy="${cy}" r="${rEdge+3*s}" fill="url(#rim)"/>
  <circle cx="${cx}" cy="${cy}" r="${rEdge}" fill="#101010"/>
  ${nums}
  ${board}
  <circle cx="${cx}" cy="${cy}" r="${rOB}" fill="${G}"/><circle cx="${cx}" cy="${cy}" r="${rB}" fill="${R}"/>
  <g stroke="#c4c9cf" stroke-width="${1.1*s}" stroke-opacity=".85" fill="none"><path d="${wire}"/>${[rD1,rD0,rT1,rT0,rOB,rB].map(circ).join('')}</g>
  <circle cx="${cx}" cy="${cy}" r="${rEdge}" fill="url(#shade)"/>
  ${shadow}${dart}
</svg>`.replace(/id="(\w+)"/g,`id="${o.id||'l'}$1"`).replace(/url\(#(\w+)\)/g,`url(#${o.id||'l'}$1)`);
}
if(typeof module!=='undefined') module.exports={logoSVG};
