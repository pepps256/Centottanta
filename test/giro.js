const {chromium,devices}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));const D='out/g_';
(async()=>{const b=await chromium.launch();const errs=[];
const go=async(n,f,t=500)=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});await c.addInitScript(()=>{if(!localStorage.getItem('fr-set'))localStorage.setItem('fr-set',JSON.stringify({tut:true,me:'Piero',seenVer:999}))});await c.route(/^https:\/\/[^/]*googleapis\.com\//,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(n+' '+e.message));await p.goto('http://127.0.0.1:8765/');await W(700);
try{await f(p)}catch(e){errs.push(n+' '+e.message.slice(0,120))}await W(t);await p.screenshot({path:D+n+'.png'});await c.close()};
const Q="closeAll();newGame({mode:'501',kind:'quick',names:['Piero','CPU'],cpu:[false,true],darts:['tricolore','laguna'],ai:[null,LVL[1]],lvl:1,first:0});";
const J=[['01home',p=>W(1)],['02gioca',p=>p.click('#playBtn')],['03setup',async p=>{await p.click('#playBtn');await p.click('[data-t=quick]')}],['04obiettivi',async p=>{await p.evaluate(()=>Screens.myProfile());await p.click('[data-tab=ob]')}],['05allen',async p=>{await p.click('#playBtn');await p.click('[data-t=train]')}],['06amici',async p=>{await p.click('#playBtn');await p.click('[data-t=amici]')}],
['07oggi',p=>p.click('#dailyBtn')],['08tornei',p=>p.click('#tourBtn')],['09profilo',p=>p.click('#meBtn')],['10opzioni',p=>p.click('#menuBtn')],
['11partita',p=>p.evaluate(Q+"S.P[0].score=170;S.start=170;for(const l of ['T20','T20']){const s=spot(l);land(s.x,s.y)}")],
['12mira',async p=>{await p.evaluate(Q);await W(1500);const r=await p.evaluate(()=>{const r=cv.getBoundingClientRect(),t=spot('T20');return [toX(t.x)+r.left,toY(t.y)+OFF()+r.top]});await p.evaluate(r=>play.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,clientX:r[0],clientY:r[1],bubbles:true,cancelable:true})),r)}],
['13cpu',p=>p.evaluate(Q+"for(const l of ['T20','5','T20']){const s=spot(l);land(s.x,s.y)}"),2600],
['14fine',p=>p.evaluate(Q+"S.P[0].score=40;S.start=40;{const s=spot('D20');land(s.x,s.y)}"),4000],
['15menu',async p=>{await p.evaluate(Q);await W(1800);await p.click('#navBtn')}],
['16sets',p=>p.evaluate("closeAll();newGame({mode:'501',kind:'quick',names:['Piero','Massimiliano'],cpu:[false,true],darts:['tricolore','laguna'],ai:[null,LVL[1]],lvl:1,first:0,legs:3,sets:3})"),1800],
['17doppi',p=>p.evaluate("Screens.startTraining(TRAIN[0].id,{kind:'train'})"),1500],
['18bull',p=>p.evaluate(`(()=>{Susp.drop('tour');Prof.get(SET.me).tour={lvl:'bar',draw:['me',OPP[0].id,...OPP.filter((_,k)=>k!==0).map(o=>o.id)],sd:{},round:0,res:[[],[],[]],out:false,done:false,start:Date.now()+Math.random()};Tour.stats();Tour.play()})()`),1500]];
let i=0;await Promise.all(Array.from({length:4},async()=>{while(i<J.length){const j=J[i++];await go(...j)}}));console.log(errs);await b.close()})();
