const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone 13','iPhone SE']){
const c=await b.newContext({...devices[dev],deviceScaleFactor:2});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Tu'}))});
await p.goto('http://localhost:8765/');await p.waitForTimeout(900);
const vis=()=>p.evaluate(()=>!document.getElementById('quitBtn').hidden);
const stats=()=>p.evaluate(()=>{const P=Prof.get('Tu');return JSON.stringify({g:P.g.games,t180:P.g.t180,hist:P.hist.length,darts:P.g.darts})});
await p.evaluate(()=>Screens.closeAll());
console.log(dev,'| partita iniziale (501 vs CPU):',await vis());
if(dev==='iPhone 13'){
const before=await stats();
// io tiro un 180, poi abbandono
await p.evaluate(()=>{for(let i=0;i<3;i++){const s=spot('T20');land(s.x,s.y)}});await p.waitForTimeout(300);
await p.screenshot({path:'out/quit-head.png',clip:{x:0,y:520,width:390,height:144}});
await p.evaluate(()=>$('quitBtn').click());await p.waitForTimeout(200);
console.log(' 1° tocco:',await p.evaluate(()=>document.getElementById('quitBtn').textContent),'| punteggio',await p.evaluate(()=>S.P[0].score));
await p.screenshot({path:'out/quit-arm.png',clip:{x:0,y:520,width:390,height:144}});
await p.waitForTimeout(3200);console.log(' dopo 3 s:',await p.evaluate(()=>document.getElementById('quitBtn').textContent),'| partita ancora in corso:',await p.evaluate(()=>S.P[0].score));
await p.evaluate(()=>$('quitBtn').click());await p.waitForTimeout(150);await p.evaluate(()=>$('quitBtn').click());await p.waitForTimeout(600);
console.log(' dopo conferma: punteggio',await p.evaluate(()=>S.P.map(q=>q.score).join('/')),'| toast:',await p.evaluate(()=>document.getElementById('toast').textContent));
console.log(' statistiche prima',before,'dopo',await stats());
// partita veloce tra due persone
await p.evaluate(()=>newGame({mode:'501',kind:'quick',names:['Tu','Anna'],cpu:[false,false],ai:[],dout:true,diff:1,legs:1,sets:1}));await p.waitForTimeout(100);console.log(' due persone:',await vis());
await p.evaluate(()=>Screens.startTraining('bull'));await p.waitForTimeout(100);console.log(' allenamento:',await vis());
await p.evaluate(()=>(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})());await p.waitForTimeout(100);console.log(' carriera:',await vis(),await p.evaluate(()=>S.cfg.kind));
await p.evaluate(()=>{Screens.closeAll();newGame({mode:'301',kind:'quick',names:['Tu','CPU','CPU 2'],cpu:[false,true,true],ai:[null,LVL[0],LVL[2]],lvl:1,dout:true,diff:1,legs:1,sets:1})});await p.waitForTimeout(100);console.log(' 301 contro 2 CPU:',await vis());
}else{await p.screenshot({path:'out/quit-se.png',clip:{x:0,y:430,width:320,height:138}})}
console.log(' errori',errs);await c.close()}
await b.close()})();
