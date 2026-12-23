/* Suoni sintetizzati (nessun file audio) e vibrazione */
const Sound=(()=>{
  let ac=null,master=null,white=null;
  function init(){
    if(ac){if(ac.state==='suspended') ac.resume().catch(()=>{});return}
    try{
      ac=new (window.AudioContext||window.webkitAudioContext)();
      master=ac.createGain();master.gain.value=.9;master.connect(ac.destination);
      white=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      const d=white.getChannelData(0);for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    }catch(_){ac=null}
  }
  const ok=()=>ac&&SET.snd;
  function noiseBuf(sec,shape){
    const b=ac.createBuffer(1,Math.max(1,ac.sampleRate*sec|0),ac.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(shape?shape(i/d.length):1);
    return b;
  }
  function burst(sec,freq,gain,type='lowpass',shape=t=>(1-t)**3,when=0){
    const n=ac.createBufferSource();n.buffer=noiseBuf(sec,shape);
    const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;
    const g=ac.createGain();g.gain.value=gain;
    n.connect(f).connect(g).connect(master);n.start(ac.currentTime+when);
  }
  function tone(freq,dur,gain,type='sine',when=0,slide){
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;
    o.type=type;o.frequency.setValueAtTime(freq,t);if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05);
  }
  /* rumore bianco filtrato con un inviluppo secco: attacco quasi istantaneo, coda breve */
  function hitNoise(t,dur,type,freq,q,gain){
    const n=ac.createBufferSource();n.buffer=white;
    const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
    const g=ac.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.0015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    n.connect(f).connect(g).connect(master);n.start(t,Math.random()*.8);n.stop(t+dur+.02);
  }
  /* la freccetta che si conficca nel sisal: punta che buca, colpo secco delle fibre, il pannello che vibra */
  function thunk(){
    const t=ac.currentTime+.005,k=.92+Math.random()*.16;
    hitNoise(t,.012,'highpass',3200*k,.7,.55);        // la punta d'acciaio che entra
    hitNoise(t,.065,'bandpass',1050*k,1.6,1.1);       // il "toc" delle fibre di sisal
    hitNoise(t+.002,.11,'lowpass',420*k,.8,.7);       // corpo sordo del bersaglio
    tone(150*k,.09,.55,'sine',.003,82*k);             // il pannello che assorbe il colpo
    tone(255*k,.055,.12,'triangle',.008,210*k);       // il fusto che vibra un attimo
  }
  function vib(p){try{SET.vib&&navigator.vibrate&&navigator.userActivation?.hasBeenActive!==false&&navigator.vibrate(p)}catch(_){}} // prima del primo tocco il telefono non vibra comunque

  const fx={
    hit(h){
      if(h.m===0){vib(40);if(ok()){burst(.12,260,.9);tone(95,.18,.5,'sine',0,60)}return} // contro il muro
      vib(h.m===3?[16,35,16,35,16]:h.m===2?[16,40,16]:18);
      if(!ok()) return;
      thunk();
      if(h.m===3) tone(1760,.12,.16,'triangle',.03);                                  // triplo
      if(h.m===2){tone(990,.35,.14,'sine',.03);tone(1485,.35,.08,'sine',.05)}          // doppio e Bull (il 25 no: non è un doppio)
    },
    bust(){vib(90);if(!ok()) return;tone(392,.22,.22,'triangle');tone(294,.32,.22,'triangle',.18)},
    cheer(level){vib(level===3?[60,50,60,50,140]:[30,40,30])}, // 100+, 140+, 180: solo vibrazione, la scritta la mostra il gioco
    leg(){vib([40,60,40]);if(!ok()) return;[523,784].forEach((f,i)=>tone(f,.25,.16,'triangle',i*.12))},
    win(){vib([40,60,40,60,160]);if(!ok()) return;[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i>3?.45:.2,.16,'triangle',i*.13))},
    chat(){vib(30);if(!ok()) return;tone(880,.16,.1,'sine');tone(1175,.2,.08,'sine',.09)},
    /* obiettivo: il colpo nel bersaglio dopo w secondi, poi l'accordo che sale */
    medal(w){vib([0,Math.round(w*1000)||1,45,50,25,40,25]);if(!ok()) return;
      if(w){burst(.5,900,.05,'bandpass',t=>t*(1-t)*4,.1);setTimeout(()=>ok()&&thunk(),w*1000)}
      [523,784,1047,1319,1568,2093].forEach((f,i)=>{tone(f,i>4?1.1:.5,.12,'triangle',w+.1+i*.075);tone(f*2,.4,.035,'sine',w+.1+i*.075)})},
    /* lucchetto: due scatti a vuoto, poi si apre dopo w secondi */
    lock(w){vib(w?[0,Math.round(w*450),14,Math.round(w*260),14,Math.round(w*200),70]:70);if(!ok()) return;
      if(w) [.45,.75].forEach(k=>{burst(.03,2400,.35,'bandpass',undefined,w*k);tone(720,.04,.08,'square',w*k)});
      burst(.09,3200,.7,'bandpass',undefined,w);tone(180,.14,.35,'sine',w,80);
      [659,988,1319,1976].forEach((f,i)=>{tone(f,i>2?1:.42,.12,'triangle',w+.08+i*.08);tone(f*1.5,.35,.03,'sine',w+.08+i*.08)})},
    /* coppa: tre squilli e l'accordo, quando arriva in alto */
    cup(w){vib(w?[0,Math.round(w*1000),50,60,50,60,50,60,220]:[50,60,220]);if(!ok()) return;
      [[523,0,.13],[523,.15,.13],[523,.3,.13],[698,.45,.5],[659,.95,.2],[698,1.15,.2],[880,1.35,1.3]].forEach(([f,t,d])=>{tone(f,d+.1,.13,'triangle',w+t);tone(f/2,d+.1,.08,'triangle',w+t);tone(f*2,d*.8,.025,'sine',w+t)});
      tone(1047,1.4,.09,'triangle',w+1.35);tone(1397,1.5,.06,'sine',w+1.35)},
    unlock(){vib([20,30,20]);if(!ok()) return;[1047,1319,1568,2093].forEach((f,i)=>tone(f,.3,.1,'sine',i*.07))}
  };
  document.addEventListener('visibilitychange',()=>{if(!ac) return;document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
  return {init,fx,vib};
})();
