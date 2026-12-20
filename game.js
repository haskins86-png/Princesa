'use strict';
/* =====================================================================
   La Princesa Ivet i els Unicorns
   Joc d'aventures educatiu per a tauleta (nenes i nens de ~5 anys).
   Corre amb l'unicorn, salta obstacles, recull joies i obre les portes
   màgiques resolent reptes de lletres i números.
   ===================================================================== */
const $=s=>document.querySelector(s);
const cv=$('#c'),cx=cv.getContext('2d');
const H=600,GY=470,PX=280,TAU=Math.PI*2,OL='#4a2453',GRAV=1700;
const FONT='"Baloo 2","Arial Rounded MT Bold","Avenir Next Rounded","Nunito","Trebuchet MS",sans-serif';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let W=1000,K=1;

/* ---------- Desat ---------- */
const S=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('ivet1')||'{}')}catch(e){}return Object.assign({snd:1,veu:1,stars:{},uni:0,recent:[]},s)})();
const store=()=>{try{localStorage.setItem('ivet1',JSON.stringify(S))}catch(e){}};

/* =====================================================================
   UNICORNS (es guanyen avançant: un de nou cada 3 nivells)
   ===================================================================== */
const UNIS=[
 {n:'Lluna',body:'#ffffff',mane:['#ff9fd0','#c9a8ff','#8fd8ff'],horn:'#ffcf4a',ab:''},
 {n:'Maduixa',body:'#ffc9e0',mane:['#ff4f8b','#ffffff','#ff4f8b'],horn:'#ffcf4a',ab:'dj'},
 {n:'Menta',body:'#cdf6e6',mane:['#ffe066','#2ad4c8','#ffe066'],horn:'#ffcf4a',ab:'mag'},
 {n:'Núvol',body:'#e6f4ff',mane:['#8fd8ff','#ffffff','#5fb4ff'],horn:'#ffcf4a',ab:'glide',wings:1},
 {n:'Arc de Sant Martí',body:'#ffffff',mane:['#ff6b6b','#ffa94d','#ffe066','#69db7c','#4dabf7','#9775fa'],horn:'#ffcf4a',ab:'dj'},
 {n:'Mel',body:'#ffe8a8',mane:['#ff9f43','#ffcf4a','#ff9f43'],horn:'#ffffff',ab:'mag'},
 {n:'Lila',body:'#e6d4ff',mane:['#ff7ab8','#b78cff','#ffffff'],horn:'#ffcf4a',ab:'glide',wings:1},
 {n:'Corall',body:'#ffd6c9',mane:['#ff6f61','#ffd166','#ff6f61'],horn:'#ffffff',ab:'dj'},
 {n:'Estrella',body:'#4a4690',mane:['#e0e0ff','#ffd6f5','#bfe9ff'],horn:'#ffe066',ab:'glide',wings:1,stars:1},
 {n:'Cristall',body:'#dcfbff',mane:['#9be7ff','#ffffff','#e6b3ff'],horn:'#ffffff',ab:'all',wings:1,shine:1}];
const ABN={'':'Unicorn valent','dj':'Poder: doble salt','mag':'Poder: imant de joies','glide':'Poder: vola (mantén el dit)','all':'Tots els poders!'};
const has=(u,a)=>u.ab===a||u.ab==='all';
const unlockedUnis=()=>1+Math.min(9,Object.keys(S.stars).filter(k=>+k%3===2).length);

/* =====================================================================
   MÓNS I NIVELLS (5 mons x 6 nivells = 30)
   ===================================================================== */
const WORLDS=[
 {n:'Bosc Encantat',sky:['#8fd8ff','#ffe6f4'],hill:['#b9eab0','#8fd98a'],gr:['#9be38c','#5fbf5c'],dirt:'#c9946a',tree:'#6fcf75',acc:'#ff9fd0',pool:['flor','roca','gran'],css:'linear-gradient(135deg,#7fe3c0,#ff9fd0)'},
 {n:'Prat de l\u2019Arc de Sant Martí',sky:['#a8e0ff','#fff4d6'],hill:['#ffd6a8','#ffc285'],gr:['#ffe08a','#f4b64a'],dirt:'#d9a066',tree:'#ff9f7a',acc:'#ffe066',pool:['flor','roca','bassal','gran','bolet'],css:'linear-gradient(135deg,#ffcf4a,#ff7ab8)'},
 {n:'Regne dels Núvols',sky:['#9fd2ff','#f2fbff'],hill:['#ffffff','#e6f3ff'],gr:['#ffffff','#d6ebff'],dirt:'#bfdcf5',tree:'#cfe9ff',acc:'#8fd8ff',pool:['flor','bolet','gran'],cloud:1,css:'linear-gradient(135deg,#8fd8ff,#e6f4ff)'},
 {n:'Muntanya de Cristall',sky:['#c9a8ff','#ffe6fb'],hill:['#d9c2ff','#bfa0f0'],gr:['#c4f0e8','#86d6c8'],dirt:'#9a7cc9',tree:'#9be7ff',acc:'#b78cff',pool:['roca','gran','bolet','bassal'],crystal:1,css:'linear-gradient(135deg,#b78cff,#9be7ff)'},
 {n:'Castell de les Estrelles',sky:['#2a1d5c','#9a5fc9'],hill:['#5a3f9a','#46317f'],gr:['#7fd8b0','#3f9a88'],dirt:'#4a2f6a',tree:'#6a4fb6',acc:'#ffd6f5',pool:['flor','roca','gran','bassal','bolet'],night:1,css:'linear-gradient(135deg,#4a3f9a,#ff7ab8)'}];
const LAST=29;
const D={flor:[84,56],roca:[78,64],gran:[96,150],bassal:[170,0],bolet:[96,72]};
function levelInfo(li){const wi=li/6|0,k=li%6;let pool=WORLDS[wi].pool.slice();if(li<2)pool=['flor','roca'];
 return{wi,k,pool,gates:Math.min(5,2+Math.floor(li/7)),len:li===LAST?5200:2700+li*85,d:Math.min(5,Math.floor(li/5)),speed:215+li*3}}
function build(li){
 const L=levelInfo(li),r=rng(li*977+5),items=[];let x=800,gems=0;
 const gateAt=[];for(let i=1;i<=L.gates;i++)gateAt.push(L.len*i/(L.gates+1));
 const gap=Math.max(440,600-li*5);
 while(x<L.len-600){
  if(gateAt.length&&gateAt[0]<x+150){gateAt.shift();items.push({t:'gate',x:x+80,open:0});x+=520;continue}
  const t=L.pool[Math.floor(r()*L.pool.length)],d=D[t];items.push({t,x,w:d[0],h:d[1]});
  if(t==='bolet'){[[80,240],[180,330],[280,370],[380,340],[480,250]].forEach(p=>items.push({t:'gem',x:x+d[0]/2+p[0],y:p[1]}));gems+=5;x+=d[0]+760+r()*120;continue}
  const ap=t==='bassal'?110:d[1]+85;for(let i=0;i<3;i++){const a=(i+1)/4;items.push({t:'gem',x:x+d[0]/2+(a-.5)*(d[0]+230),y:60+Math.sin(a*Math.PI)*ap*.9});gems++}
  if(r()<.45){for(let i=0;i<3;i++)items.push({t:'gem',x:x+d[0]+250+i*55,y:62});gems+=3}
  x+=d[0]+gap+r()*200}
 while(gateAt.length){gateAt.shift();items.push({t:'gate',x:x+80,open:0});x+=520}
 const len=Math.max(L.len,x+300);items.sort((a,b)=>a.x-b.x);
 return{items,len,gems,gates:items.filter(i=>i.t==='gate').length}}

/* =====================================================================
   SO, MÚSICA I VEU
   ===================================================================== */
let AC=null,master=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,type,vol,delay,f2){if(!AC||!S.snd)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.15,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
const SFX={
 tap:()=>tone(760,.07,'sine',.1),
 jump:()=>tone(420,.2,'sine',.14,0,840),
 flip:()=>{tone(600,.25,'triangle',.12,0,1300);tone(900,.2,'sine',.06,.06,1800)},
 gem:n=>{const f=1046*Math.pow(2,(n%7)/12);tone(f,.12,'triangle',.11);tone(f*1.5,.16,'sine',.06,.05)},
 bump:()=>tone(240,.25,'sine',.12,0,120),
 boing:()=>tone(200,.4,'sine',.18,0,800),
 splash:()=>tone(500,.3,'sine',.08,0,150),
 pop:n=>tone(520*Math.pow(2,(n||0)/12),.12,'triangle',.13),
 good:()=>[0,4,7,12].forEach((n,i)=>tone(659*Math.pow(2,n/12),.22,'triangle',.12,i*.08)),
 bad:()=>{tone(330,.18,'sine',.1,0,250);tone(280,.22,'sine',.08,.12,200)},
 magic:()=>[0,7,12,16,19,24].forEach((n,i)=>tone(784*Math.pow(2,n/12),.3,'sine',.08,i*.06)),
 win:()=>[0,4,7,12,7,12,16,19].forEach((n,i)=>tone(523*Math.pow(2,n/12),.25,'triangle',.11,i*.1))};
const MEL=[12,null,16,19,16,null,14,12,9,null,12,null,16,14,12,null,7,9,12,null,14,16,19,null,16,null,14,12,9,7,12,null];
let musT=0,musI=0;
function music(){if(!AC||!S.snd||AC.state!=='running')return;const now=AC.currentTime;if(musT<now)musT=now+.05;const root=[392,370,415,349,330][G?G.wi:0];
 while(musT<now+.35){const n=MEL[musI%MEL.length];if(n!==null)noteAt(root*Math.pow(2,n/12)/2,musT,.4,'triangle',.022);if(musI%8===0)noteAt(root/4,musT,.8,'sine',.045);if(musI%8===4)noteAt(root/4*1.335,musT,.7,'sine',.035);musT+=.22;musI++}}
function noteAt(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
let voices=[];const hasTTS='speechSynthesis'in window;
function loadV(){try{voices=speechSynthesis.getVoices()||[]}catch(e){}}
if(hasTTS){loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}}
function say(t){if(!S.veu||!hasTTS)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.toLowerCase());
 const v=voices.find(v=>/^ca/i.test(v.lang))||voices.find(v=>/^es/i.test(v.lang));if(v){u.voice=v;u.lang=v.lang}else u.lang='ca-ES';u.rate=.92;u.pitch=1.25;speechSynthesis.speak(u)}catch(e){}}

/* =====================================================================
   DIBUIX: utilitats
   ===================================================================== */
const toRGB=c=>{if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}return c.match(/[\d.]+/g).slice(0,3).map(Number)};
const mix=(a,b,t)=>{const A=toRGB(a),B=toRGB(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')'};
const rgba=(c,a)=>'rgba('+toRGB(c).join()+','+a+')';
function lin(g,x0,y0,x1,y1,st){const l=g.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>l.addColorStop(i/(st.length-1),s));return l}
function rad(g,x,y,r0,r1,st){const l=g.createRadialGradient(x,y,r0,x,y,r1);st.forEach((s,i)=>l.addColorStop(i/(st.length-1),s));return l}
function fs(g,fill,w){g.fillStyle=fill;g.fill();g.strokeStyle=OL;g.lineWidth=w||3;g.stroke()}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function starP(g,x,y,r,rot){g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function heartP(g,x,y,s){g.beginPath();g.moveTo(x,y+s*.35);g.bezierCurveTo(x-s*1.1,y-s*.4,x-s*.45,y-s*1.05,x,y-s*.45);g.bezierCurveTo(x+s*.45,y-s*1.05,x+s*1.1,y-s*.4,x,y+s*.35);g.closePath()}
function txt(s,x,y,size,col,lw){cx.font='800 '+size+'px '+FONT;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=lw||size*.28;cx.strokeStyle=OL;cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}

/* =====================================================================
   LA PRINCESA IVET
   ===================================================================== */
function drawIvet(g,o){/* origen: seient de l'unicorn */
 const t=o.t,wind=Math.sin(t*6)*4,happy=o.happy;
 g.lineJoin='round';g.lineCap='round';
 /* cabell llarg que vola */
 g.beginPath();g.moveTo(-8,-70);g.bezierCurveTo(-34,-66,-40+wind,-40,-50+wind*1.5,-14);g.quadraticCurveTo(-36,-20,-30,-6+wind);g.quadraticCurveTo(-22,-30,-4,-44);g.closePath();
 fs(g,lin(g,0,-70,-40,0,['#9a5530','#7a3f20']),3);
 /* braç del darrere */
 g.save();g.translate(-4,-34);g.rotate(o.arms?-2.4:-.9);rr(g,-5,0,10,26,5);fs(g,'#e6a8f5',2.5);g.beginPath();g.arc(0,27,5.5,0,TAU);fs(g,'#ffd9c2',2.5);g.restore();
 /* faldilla del vestit sobre l'unicorn */
 g.beginPath();g.moveTo(-12,-14);g.quadraticCurveTo(-30,8,-30,26);for(let i=0;i<5;i++){const x0=-30+i*12;g.quadraticCurveTo(x0+6,32,x0+12,26)}g.quadraticCurveTo(26,6,10,-14);g.closePath();
 fs(g,lin(g,0,-14,0,30,['#d8a6ff','#b77cf0']),3);
 g.strokeStyle='#ffd6f5';g.lineWidth=3;g.beginPath();g.moveTo(-28,24);for(let i=0;i<5;i++){const x0=-30+i*12;g.quadraticCurveTo(x0+6,29,x0+12,23)}g.stroke();
 g.beginPath();g.ellipse(18,30,8,5,.2,0,TAU);fs(g,'#ff7ab8',2.5);
 /* cos */
 rr(g,-11,-42,22,30,9);fs(g,lin(g,0,-42,0,-12,['#f0c8ff','#c48cf5']),3);
 g.beginPath();g.moveTo(-7,-42);g.quadraticCurveTo(0,-34,7,-42);g.strokeStyle='#ffd6f5';g.lineWidth=3;g.stroke();
 g.fillStyle='#ff7ab8';heartP(g,0,-26,6);g.fill();
 /* braç del davant (agafa la crinera o saluda) */
 g.save();g.translate(6,-36);g.rotate(o.arms?-2.6:-1.25+Math.sin(t*8)*.05);rr(g,-5,0,10,28,5);fs(g,'#efc0fb',2.5);g.beginPath();g.arc(0,29,5.5,0,TAU);fs(g,'#ffd9c2',2.5);g.restore();
 /* cap */
 g.beginPath();g.arc(2,-60,18,0,TAU);fs(g,rad(g,-2,-66,2,22,['#ffe6d6','#ffd2b8']),3);
 /* serrell */
 g.beginPath();g.moveTo(-16,-60);g.quadraticCurveTo(-16,-82,4,-80);g.quadraticCurveTo(22,-80,20,-62);g.quadraticCurveTo(12,-72,4,-66);g.quadraticCurveTo(-4,-74,-16,-60);g.closePath();fs(g,'#8a4a28',3);
 /* corona */
 g.beginPath();g.moveTo(-9,-76);g.lineTo(-11,-90);g.lineTo(-3,-82);g.lineTo(2,-94);g.lineTo(7,-82);g.lineTo(15,-90);g.lineTo(13,-76);g.closePath();fs(g,lin(g,0,-94,0,-76,['#fff3a8','#ffcf4a','#f0a800']),2.5);
 g.beginPath();g.arc(2,-81,2.8,0,TAU);g.fillStyle='#ff4f8b';g.fill();
 /* cara */
 if(happy||o.blink){g.strokeStyle=OL;g.lineWidth=2.6;for(const ex of [-3,9]){g.beginPath();g.arc(ex,-58,3.4,Math.PI+.3,TAU-.3);g.stroke()}}
 else for(const ex of [-3,9]){g.beginPath();g.ellipse(ex,-58,3.2,4.4,0,0,TAU);g.fillStyle=OL;g.fill();g.beginPath();g.arc(ex+1.2,-59.6,1.3,0,TAU);g.fillStyle='#fff';g.fill();
  g.strokeStyle=OL;g.lineWidth=1.8;g.beginPath();g.moveTo(ex+2,-62);g.lineTo(ex+4.5,-64.5);g.stroke()}
 g.fillStyle='rgba(255,110,150,.45)';g.beginPath();g.arc(-7,-52,3.6,0,TAU);g.arc(15,-52,3.6,0,TAU);g.fill();
 g.strokeStyle=OL;g.lineWidth=2.2;g.beginPath();g.arc(4,-51,happy?5:3.4,.2,Math.PI-.2);g.stroke();
 if(happy){g.fillStyle='#ff6f91';g.beginPath();g.arc(4,-50,3.5,0,Math.PI);g.fill()}
}

/* =====================================================================
   UNICORNS
   ===================================================================== */
function legP(g,x,y,a,col,hoof){/* cama amb genoll */
 g.save();g.translate(x,y);g.rotate(a);rr(g,-6,-2,12,26,6);fs(g,col,3);g.translate(0,22);g.rotate(-a*.7+(a>0?.4:0));rr(g,-5.5,-2,11,22,5);fs(g,col,3);rr(g,-7,17,14,8,3);fs(g,hoof,2.5);g.restore()}
function drawUni(g,x,y,u,o){
 const t=o.t||0,air=o.air,run=o.run&&!air,ph=t*13,bob=run?Math.abs(Math.sin(ph))*5:Math.sin(t*3)*1.5,s=o.s||1;
 const body=u.body,dk=mix(body,'#4a2453',.22),lt=mix(body,'#ffffff',.5);
 g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';
 if(o.rot){g.translate(0,-70);g.rotate(o.rot);g.translate(0,70)}
 g.translate(0,-bob);
 /* cua */
 u.mane.forEach((c,i)=>{const yy=-78+i*(14/u.mane.length),wv=Math.sin(t*7+i)*6;g.beginPath();g.moveTo(-44,yy);g.bezierCurveTo(-70,yy-10+wv,-84,yy+20,-96-i*2,yy+34+wv);
  g.strokeStyle=OL;g.lineWidth=13;g.stroke();g.strokeStyle=c;g.lineWidth=8;g.stroke()});
 /* cames del fons */
 const A=run?[Math.sin(ph)*.75,Math.sin(ph+Math.PI)*.75,Math.sin(ph+.6)*.75,Math.sin(ph+Math.PI+.6)*.75]:air?[-.7,-.5,.9,.7]:o.stand?[.05,-.05,.05,-.05]:[0,0,0,0];
 legP(g,-26,-50,A[1],dk,'#e0a800');legP(g,30,-50,A[3],dk,'#e0a800');
 /* ala del fons */
 if(u.wings){const f=o.glide?Math.sin(t*14)*.5:air?Math.sin(t*10)*.3:-.15;g.save();g.translate(-4,-84);g.rotate(-.5+f);drawWing(g,mix(u.mane[0],'#ffffff',.3),.85);g.restore()}
 /* cos */
 g.beginPath();g.ellipse(0,-66,50,27,0,0,TAU);fs(g,lin(g,0,-93,0,-39,[lt,body,dk]),3.5);
 if(u.stars){g.fillStyle='rgba(255,255,255,.85)';[[-20,-74],[8,-58],[28,-76],[-34,-60]].forEach(p=>{starP(g,p[0],p[1],4,0);g.fill()})}
 if(u.shine){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(-12,-80,22,6,-.2,0,TAU);g.fill()}
 /* coll */
 g.beginPath();g.moveTo(22,-84);g.quadraticCurveTo(34,-120,58,-128);g.lineTo(76,-112);g.quadraticCurveTo(56,-94,46,-56);g.closePath();fs(g,lin(g,20,-128,60,-56,[lt,body,dk]),3.5);
 g.beginPath();g.ellipse(0,-66,46,23,0,0,TAU);g.fillStyle=body;g.globalAlpha=.0;g.fill();g.globalAlpha=1;
 /* cap */
 g.save();g.translate(74,-118);g.rotate(.38);g.beginPath();g.ellipse(0,0,24,17,0,0,TAU);fs(g,lin(g,0,-17,0,17,[lt,body]),3.5);
 g.beginPath();g.ellipse(17,4,12,11,0,0,TAU);fs(g,mix(body,'#ffb3cf',.45),3);g.beginPath();g.arc(22,2,2,0,TAU);g.fillStyle=OL;g.fill();g.restore();
 /* orella */
 g.beginPath();g.moveTo(58,-134);g.lineTo(60,-152);g.lineTo(70,-136);g.closePath();fs(g,body,3);g.beginPath();g.moveTo(61,-137);g.lineTo(62,-147);g.lineTo(67,-138);g.closePath();g.fillStyle='#ffb3cf';g.fill();
 /* banya */
 g.beginPath();g.moveTo(68,-136);g.lineTo(90,-176);g.lineTo(78,-132);g.closePath();fs(g,lin(g,68,-134,90,-176,[mix(u.horn,'#ffffff',.5),u.horn]),3);
 g.strokeStyle=rgba(OL,.45);g.lineWidth=2;for(let i=1;i<4;i++){const k=i/4;g.beginPath();g.moveTo(68+(90-68)*k-4+k*3,-136+(-40)*k+2);g.lineTo(78+(90-78)*k+1,-132+(-44)*k-3);g.stroke()}
 if(u.shine||o.sparkle){g.fillStyle='#fff';starP(g,92,-180,6+Math.sin(t*8)*2,t);g.fill()}
 /* ull */
 if(o.happy||o.blink){g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.arc(72,-121,5,Math.PI+.4,TAU-.2);g.stroke()}
 else{g.beginPath();g.ellipse(72,-121,5,6.4,.2,0,TAU);g.fillStyle=OL;g.fill();g.beginPath();g.arc(73.6,-123.4,2,0,TAU);g.fillStyle='#fff';g.fill();
  g.strokeStyle=OL;g.lineWidth=2;g.beginPath();g.moveTo(68,-127);g.lineTo(65,-130);g.moveTo(71,-128);g.lineTo(70,-132);g.stroke()}
 g.fillStyle='rgba(255,120,170,.4)';g.beginPath();g.arc(80,-112,4.5,0,TAU);g.fill();
 /* crinera */
 const mp=[[62,-140],[54,-132],[46,-122],[39,-110],[33,-98],[28,-87]];
 mp.forEach((p,i)=>{const c=u.mane[i%u.mane.length],wv=Math.sin(t*8+i)*2.5;g.beginPath();g.ellipse(p[0]-8+wv,p[1]+2,11,8,-.8,0,TAU);fs(g,c,3)});
 g.beginPath();g.ellipse(70,-138,8,6,-.3,0,TAU);fs(g,u.mane[0],3);
 /* cames del davant */
 legP(g,-34,-48,A[0],body,'#ffcf4a');legP(g,24,-48,A[2],body,'#ffcf4a');
 /* princesa */
 if(o.rider){g.save();g.translate(-6,-88);drawIvet(g,{t,happy:o.happy,blink:o.blink,arms:o.arms});g.restore()}
 /* ala del davant */
 if(u.wings){const f=o.glide?Math.sin(t*14+1)*.55:air?Math.sin(t*10+1)*.35:0;g.save();g.translate(-10,-80);g.rotate(-.35+f);drawWing(g,'#ffffff',1);g.restore()}
 g.restore()}
function drawWing(g,col,a){g.globalAlpha=a;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-20,-40,-60,-56,-74,-48);g.quadraticCurveTo(-60,-36,-66,-28);g.quadraticCurveTo(-48,-22,-54,-12);g.quadraticCurveTo(-34,-10,-34,0);g.closePath();
 fs(g,lin(g,0,0,-70,-48,[col,mix(col,'#c9a8ff',.35)]),3);g.globalAlpha=1}

/* =====================================================================
   FONS I ELEMENTS DEL MÓN
   ===================================================================== */
let layers=null,layersW=-1,gemSpr=null;
function mkLayer(draw){const LK=Math.min(K,1.6),c=document.createElement('canvas');c.width=Math.ceil(1800*LK);c.height=Math.ceil(H*LK);const g=c.getContext('2d');g.scale(LK,LK);draw(g);return c}
function mkLayers(wi){const w=WORLDS[wi],TW=1800;layersW=wi;
 const hills=(g,base,amp,ph,col)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=TW;x+=12){g.lineTo(x,base-(Math.sin(x/TW*TAU*2+ph)*.5+.5)*amp-(Math.sin(x/TW*TAU*5+ph*2)*.5+.5)*amp*.3)}g.lineTo(TW,H);g.closePath();g.fillStyle=col;g.fill()};
 return[
  mkLayer(g=>{/* castells llunyans i turons */
   hills(g,350,140,1,mix(w.hill[0],w.sky[1],.45));
   for(const cx0 of [300,1200]){const col=mix(w.night?'#8a6fd0':'#ffffff',w.sky[1],.35),rf=mix(w.acc,w.sky[1],.3);
    g.fillStyle=col;g.fillRect(cx0-60,190,120,140);for(const tx of [-70,50]){g.fillRect(cx0+tx,150,26,180);g.beginPath();g.moveTo(cx0+tx-6,152);g.lineTo(cx0+tx+13,104);g.lineTo(cx0+tx+32,152);g.fillStyle=rf;g.fill();g.fillStyle=col}
    g.fillRect(cx0-14,130,28,70);g.beginPath();g.moveTo(cx0-22,132);g.lineTo(cx0,80);g.lineTo(cx0+22,132);g.fillStyle=rf;g.fill()}
   hills(g,400,110,3.1,mix(w.hill[1],w.sky[1],.25))}),
  mkLayer(g=>{/* arbres / núvols / cristalls de fons */const r=rng(wi*31+7);
   for(let i=0;i<14;i++){const x=i*TW/14+r()*60,h=160+r()*120;for(const o of [0,-TW,TW]){const X=x+o;if(X<-200||X>TW+200)continue;
    if(w.cloud){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();[[0,0,50],[40,-20,56],[85,0,46],[-40,10,36]].forEach(b=>{g.moveTo(X+b[0]+b[2],GY-60+b[1]-h*.3);g.arc(X+b[0],GY-60+b[1]-h*.3,b[2],0,TAU)});g.fill()}
    else if(w.crystal){const c=[w.tree,'#ffc9f0','#c9b8ff'][i%3];g.beginPath();g.moveTo(X-26,GY+10);g.lineTo(X-14,GY-h*.7);g.lineTo(X,GY-h);g.lineTo(X+14,GY-h*.7);g.lineTo(X+26,GY+10);g.closePath();g.fillStyle=lin(g,X-26,0,X+26,0,[mix(c,'#ffffff',.5),c,mix(c,OL,.2)]);g.fill();g.strokeStyle=rgba(OL,.35);g.lineWidth=3;g.stroke()}
    else{g.fillStyle=mix(w.dirt,OL,.2);g.fillRect(X-8,GY-h*.5,16,h*.5+12);const cc=mix(w.tree,w.sky[1],.15);g.beginPath();[[0,-h*.6,h*.24],[-h*.17,-h*.47,h*.18],[h*.17,-h*.47,h*.18]].forEach(b=>{g.moveTo(X+b[0]+b[2],GY+b[1]);g.arc(X+b[0],GY+b[1],b[2],0,TAU)});
     g.fillStyle=rad(g,X-h*.1,GY-h*.72,4,h*.4,[mix(cc,'#ffffff',.35),cc]);g.fill();g.fillStyle=w.acc;for(let k=0;k<4;k++){g.beginPath();g.arc(X+Math.cos(k*1.7)*h*.16,GY-h*.58+Math.sin(k*1.7)*h*.1,5,0,TAU);g.fill()}}}}})]}
function mkGem(){const s=Math.ceil(70*K),c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/70,s/70);
 g.fillStyle=rad(g,35,35,4,35,['rgba(255,220,250,.8)','rgba(255,220,250,0)']);g.fillRect(0,0,70,70);g.lineJoin='round';
 g.beginPath();g.moveTo(20,26);g.lineTo(28,16);g.lineTo(42,16);g.lineTo(50,26);g.lineTo(35,54);g.closePath();fs(g,lin(g,20,16,50,54,['#ffe0f4','#ff7ab8','#c2307a']),3);
 g.beginPath();g.moveTo(20,26);g.lineTo(50,26);g.moveTo(28,16);g.lineTo(32,26);g.lineTo(35,54);g.moveTo(42,16);g.lineTo(38,26);g.lineTo(35,54);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.6;g.stroke();
 g.fillStyle='#fff';starP(g,46,18,5,0);g.fill();return c}
const SKY=Array.from({length:70},(_,i)=>{const r=rng(i*13+1);return{x:r(),y:r()*.55,s:.6+r()*1.8,ph:r()*9}});
const CLOUDS=Array.from({length:6},(_,i)=>{const r=rng(i*31+5);return{x:r()*2400,y:40+r()*150,s:.6+r()*.7}});
function drawBG(cam,wi,t){const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,0,0,GY,w.sky);cx.fillRect(0,0,W,H);
 if(w.night)for(const s of SKY){cx.globalAlpha=.5+.5*Math.sin(t*2+s.ph);cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x*W,s.y*H,s.s,0,TAU);cx.fill()}cx.globalAlpha=1;
 /* arc de Sant Martí */
 if(!w.night){const rx=W*.62-cam*.02%400,ry=GY+40;['#ff9a9a','#ffc98a','#fff09a','#b4f0a8','#a8d8ff','#cdb4ff'].forEach((c,i)=>{cx.beginPath();cx.arc(rx,ry,360-i*16,Math.PI,TAU);cx.strokeStyle=rgba(c,.55);cx.lineWidth=16;cx.stroke()})}
 const sx=W*.85,sy=100;cx.fillStyle=rad(cx,sx,sy,8,150,[w.night?'#fff6d6':'#fffbe0',rgba(w.night?'#e0d6ff':'#fff2b0',.4),'rgba(255,255,255,0)']);cx.fillRect(sx-150,sy-150,300,300);cx.beginPath();cx.arc(sx,sy,w.night?32:40,0,TAU);cx.fillStyle=w.night?'#fff6d6':'#fff3a8';cx.fill();
 for(const c of CLOUDS){const x=((c.x-cam*.04-t*8)%2400+2400)%2400-200;cx.fillStyle=w.night?'rgba(220,200,255,.15)':'rgba(255,255,255,.9)';cx.beginPath();[[0,0,36],[36,-14,42],[74,0,32],[38,12,34]].forEach(b=>{cx.moveTo(x+b[0]*c.s+b[2]*c.s,c.y+b[1]*c.s);cx.arc(x+b[0]*c.s,c.y+b[1]*c.s,b[2]*c.s,0,TAU)});cx.fill()}
 const par=[.08,.35];layers.forEach((l,i)=>{const o=-((cam*par[i])%1800+1800)%1800;for(let x=o;x<W;x+=1800)cx.drawImage(l,x,0,1801,H)})}
function drawGround(cam,wi){const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,GY,0,H,[w.dirt,mix(w.dirt,OL,.35)]);cx.fillRect(0,GY,W,H-GY);
 cx.fillStyle='rgba(255,255,255,.18)';for(let x=-((cam%110)+110);x<W+110;x+=110){const i=Math.floor((x+cam)/110);heartP(cx,x+30,GY+60+(i*37%50),8);cx.fill()}
 cx.fillStyle=lin(cx,0,GY-10,0,GY+26,w.gr);cx.beginPath();cx.moveTo(0,GY-10);for(let x=-((cam%36)+36);x<W+36;x+=18){const i=Math.floor((x+cam)/18);cx.lineTo(x,GY+22+(i%2?7:0))}cx.lineTo(W,GY-10);cx.closePath();cx.fill();cx.fillRect(0,GY-10,W,26);
 if(w.cloud){cx.fillStyle='#fff';for(let x=-((cam%60)+60);x<W+60;x+=60){cx.beginPath();cx.arc(x,GY-6,22,Math.PI,TAU);cx.fill()}}
 for(let x=-((cam%120)+120);x<W+120;x+=120){const i=Math.floor((x+cam)/120);if(i%2)continue;const fx=x+30+(i*29%50);cx.strokeStyle=mix(w.gr[1],OL,.2);cx.lineWidth=3;cx.beginPath();cx.moveTo(fx,GY-8);cx.lineTo(fx,GY-26);cx.stroke();
  cx.fillStyle=['#ff7ab8','#fff','#ffe066','#b78cff'][i&3];for(let k=0;k<5;k++){cx.beginPath();cx.arc(fx+Math.cos(k*1.26)*5.5,GY-29+Math.sin(k*1.26)*5.5,4,0,TAU);cx.fill()}cx.fillStyle='#ffb300';cx.beginPath();cx.arc(fx,GY-29,2.8,0,TAU);cx.fill()}}
function dFlor(x,w,h){const wd=WORLDS[G.wi];cx.beginPath();[[.25,.55,.32],[.55,.35,.4],[.8,.6,.3],[.5,.75,.38]].forEach(b=>{cx.moveTo(x+w*b[0]+w*b[2],GY-h*b[1]);cx.arc(x+w*b[0],GY-h*b[1],w*b[2],0,TAU)});
 fs(cx,lin(cx,0,GY-h,0,GY,[wd.cloud?'#ffffff':'#8fe08a',wd.cloud?'#cfe6ff':'#4fae55']),3.5);
 for(let k=0;k<5;k++){const fx=x+w*(.18+k*.16),fy=GY-h*(.45+((k*37)%30)/100);cx.fillStyle=['#ff7ab8','#ffe066','#fff','#b78cff','#ff9f7a'][k];for(let j=0;j<5;j++){cx.beginPath();cx.arc(fx+Math.cos(j*1.26)*4,fy+Math.sin(j*1.26)*4,3.4,0,TAU);cx.fill()}}}
function dRoca(x,w,h){const wd=WORLDS[G.wi];if(wd.crystal){[[.2,.7,'#9be7ff'],[.5,1,'#e6b3ff'],[.8,.65,'#ffc9f0']].forEach(([px,ph,c])=>{const cx0=x+w*px,ch=h*ph;cx.beginPath();cx.moveTo(cx0-14,GY);cx.lineTo(cx0-10,GY-ch*.75);cx.lineTo(cx0,GY-ch);cx.lineTo(cx0+10,GY-ch*.75);cx.lineTo(cx0+14,GY);cx.closePath();fs(cx,lin(cx,cx0-14,0,cx0+14,0,[mix(c,'#ffffff',.5),c,mix(c,OL,.15)]),3)});return}
 cx.beginPath();cx.moveTo(x,GY);cx.bezierCurveTo(x-6,GY-h*.7,x+w*.15,GY-h,x+w*.5,GY-h);cx.bezierCurveTo(x+w*.85,GY-h,x+w+6,GY-h*.5,x+w,GY);cx.closePath();fs(cx,lin(cx,x,GY-h,x+w,GY,['#e8e0f0','#b4a8c8','#8a7ca3']),3.5);
 cx.beginPath();cx.ellipse(x+w*.34,GY-h*.7,w*.13,h*.09,-.5,0,TAU);cx.fillStyle='rgba(255,255,255,.7)';cx.fill();cx.fillStyle='#ff7ab8';heartP(cx,x+w*.6,GY-h*.45,7);cx.fill()}
function dGran(x,w,h){const wd=WORLDS[G.wi];
 if(wd.crystal||wd.night){cx.beginPath();cx.moveTo(x,GY);cx.lineTo(x+8,GY-h*.8);cx.lineTo(x+w/2,GY-h);cx.lineTo(x+w-8,GY-h*.8);cx.lineTo(x+w,GY);cx.closePath();fs(cx,lin(cx,x,0,x+w,0,['#f2e6ff','#c9a8ff','#8a6fd0']),3.5);
  cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=3;cx.beginPath();cx.moveTo(x+w/2,GY-h+8);cx.lineTo(x+w/2-6,GY-12);cx.stroke();return}
 /* pastís gegant de núvol de sucre / tronc */
 rr(cx,x,GY-h,w,h,16);fs(cx,lin(cx,0,GY-h,0,GY,['#ffe0f0','#ffb3d6','#ff8fc2']),3.5);
 for(let i=0;i<3;i++){cx.fillStyle=['#fff','#b4f0e0','#fff3a8'][i];cx.fillRect(x+4,GY-h+30+i*40,w-8,10)}
 cx.beginPath();cx.moveTo(x-4,GY-h+14);for(let i=0;i<6;i++){const px=x-4+i*(w+8)/6;cx.quadraticCurveTo(px+(w+8)/12,GY-h+30,px+(w+8)/6,GY-h+14)}cx.lineTo(x+w+4,GY-h+4);cx.quadraticCurveTo(x+w/2,GY-h-12,x-4,GY-h+4);cx.closePath();fs(cx,'#fff',3);
 cx.beginPath();cx.arc(x+w/2,GY-h-8,9,0,TAU);fs(cx,'#ff4f6b',2.5)}
function dBassal(x,w,t){cx.save();rr(cx,x,GY-2,w,70,26);cx.clip();cx.fillStyle=lin(cx,0,GY,0,GY+70,['#bfefff','#6fc6f0','#4a9ad0']);cx.fillRect(x,GY-2,w,72);
 cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=3;for(let i=0;i<3;i++){const yy=GY+10+i*15;cx.beginPath();for(let k=0;k<=w;k+=10)cx.lineTo(x+k,yy+Math.sin(k*.08+t*3+i)*3);cx.stroke()}cx.restore();
 rr(cx,x,GY-2,w,70,26);cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();cx.beginPath();cx.ellipse(x+w*.6,GY+16+Math.sin(t*2)*1.5,22,7,0,0,TAU);fs(cx,'#7fe3a0',2.5);
 cx.fillStyle='#ff9fd0';cx.beginPath();cx.ellipse(x+w*.6+6,GY+11,6,4,0,0,TAU);cx.fill()}
function dBolet(x,w,h,it,t){const sq=it.sq||0,sy=1-sq*.35*Math.cos(sq*9);it.sq=Math.max(0,sq-.03);cx.save();cx.translate(x+w/2,GY);cx.scale(1+(1-sy)*.6,sy);
 rr(cx,-15,-h*.62,30,h*.62,12);fs(cx,lin(cx,-15,0,15,0,['#fffaf2','#f3e4d6','#d9c2b0']),3);
 cx.beginPath();cx.moveTo(-w/2,-h*.52);cx.bezierCurveTo(-w/2,-h*1.25,w/2,-h*1.25,w/2,-h*.52);cx.quadraticCurveTo(0,-h*.36,-w/2,-h*.52);cx.closePath();fs(cx,rad(cx,-w*.2,-h*.95,3,w*.7,['#ffd6ec','#ff7ab8','#d94a8f']),3.5);
 cx.fillStyle='#fff';[[-.25,-.8,9],[.12,-.92,7],[.3,-.68,6],[-.05,-.62,5]].forEach(p=>{cx.beginPath();cx.ellipse(w*p[0],h*p[1],p[2],p[2]*.8,0,0,TAU);cx.fill()});cx.restore()}
function dGem(x,y,t,i){const p=1+Math.sin(t*5+i)*.1,s=52*p;cx.save();cx.translate(x,y);cx.rotate(Math.sin(t*2+i)*.15);cx.drawImage(gemSpr,-s*.67,-s*.67,s*1.34,s*1.34);cx.restore()}
function dGate(x,it,t){/* porta màgica: arc de flors amb cortina brillant */
 const w=130,h=240,op=it.open;
 for(const px of [x,x+w-26]){rr(cx,px,GY-h+40,26,h-40,10);fs(cx,lin(cx,px,0,px+26,0,['#ffffff','#f3e0ff']),3.5);
  cx.strokeStyle='#ff9fd0';cx.lineWidth=4;for(let k=0;k<6;k++){cx.beginPath();cx.moveTo(px+2,GY-h+60+k*30);cx.lineTo(px+24,GY-h+44+k*30);cx.stroke()}}
 cx.beginPath();cx.arc(x+w/2,GY-h+52,w/2,Math.PI,TAU);cx.lineWidth=26;cx.strokeStyle=OL;cx.stroke();cx.lineWidth=19;cx.strokeStyle='#fff';cx.stroke();
 for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;cx.fillStyle=['#ff7ab8','#ffe066','#b78cff','#7fe3c0'][k%4];const fx=x+w/2+Math.cos(a)*w/2,fy=GY-h+52+Math.sin(a)*w/2;for(let j=0;j<5;j++){cx.beginPath();cx.arc(fx+Math.cos(j*1.26)*5,fy+Math.sin(j*1.26)*5,4.4,0,TAU);cx.fill()}cx.fillStyle='#fff';cx.beginPath();cx.arc(fx,fy,3,0,TAU);cx.fill()}
 if(op<1){cx.save();cx.beginPath();cx.rect(x+26,GY-h+52-w/2+10,w-52,(h-52+w/2-10)*(1-op));cx.arc(x+w/2,GY-h+52,w/2-12,Math.PI,TAU);cx.clip();
  cx.fillStyle=lin(cx,0,GY-h,0,GY,['rgba(200,160,255,.85)','rgba(255,150,210,.75)']);cx.fillRect(x+26,GY-h-20,w-52,h+20);
  for(let k=0;k<12;k++){const sx=x+30+((k*37+t*40)%(w-60)),sy=GY-h+30+((k*53+t*25)%(h-40));cx.fillStyle='rgba(255,255,255,.85)';starP(cx,sx,sy,3+k%3,t+k);cx.fill()}cx.restore();
  if(op===0){const p=1+Math.sin(t*5)*.08;cx.save();cx.translate(x+w/2,GY-h*.45);cx.scale(p,p);cx.fillStyle='#ffcf4a';heartP(cx,0,0,30);fs(cx,lin(cx,0,-30,0,12,['#fff3a8','#ffcf4a']),3.5);txt('?',0,4,30,'#ff4f8b',6);cx.restore()}}}
function dCastle(x,t){const wd=WORLDS[G.wi];const wall=wd.night?'#e6dcff':'#ffffff',roof='#ff7ab8';
 for(const tx of [x-20,x+240]){rr(cx,tx,GY-230,60,230,6);fs(cx,lin(cx,tx,0,tx+60,0,[wall,'#f0e0ff']),3.5);cx.beginPath();cx.moveTo(tx-10,GY-226);cx.lineTo(tx+30,GY-310);cx.lineTo(tx+70,GY-226);cx.closePath();fs(cx,lin(cx,0,GY-310,0,GY-226,['#ffb3d6',roof]),3.5);
  cx.strokeStyle=OL;cx.lineWidth=3;cx.beginPath();cx.moveTo(tx+30,GY-310);cx.lineTo(tx+30,GY-345);cx.stroke();cx.beginPath();cx.moveTo(tx+30,GY-345);for(let k=0;k<=5;k++)cx.lineTo(tx+30+k*7,GY-342+Math.sin(t*6+k)*3+k);for(let k=5;k>=0;k--)cx.lineTo(tx+30+k*7,GY-326+Math.sin(t*6+k)*3+k);cx.closePath();fs(cx,'#b78cff',2.5);
  rr(cx,tx+20,GY-190,20,30,10);fs(cx,'#8fd8ff',2.5)}
 rr(cx,x+40,GY-190,200,190,6);fs(cx,lin(cx,0,GY-190,0,GY,[wall,'#f3e6ff']),3.5);for(let k=0;k<6;k++){rr(cx,x+40+k*34,GY-206,24,20,3);fs(cx,wall,3)}
 rr(cx,x+105,GY-110,70,110,35);fs(cx,lin(cx,0,GY-110,0,GY,['#c48cf5','#8a5fd0']),3.5);cx.fillStyle='#ffcf4a';heartP(cx,x+140,GY-150,16);fs(cx,'#ffcf4a',3);
 cx.beginPath();cx.moveTo(x+90,GY-190);cx.lineTo(x+140,GY-290);cx.lineTo(x+190,GY-190);cx.closePath();fs(cx,lin(cx,0,GY-290,0,GY-190,['#ffd6ec',roof]),3.5)}

/* ---------- Partícules ---------- */
const fxc=$('#fx'),fg=fxc.getContext('2d');let parts=[],ovParts=[],ovOn=false,ovLast=0;
function spawn(n,x,y,o){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(o.sp||120)*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s-(o.up||0),g:o.g===undefined?400:o.g,l:o.l||.7,m:o.l||.7,c:Array.isArray(o.c)?o.c[i%o.c.length]:o.c,s:o.s||5,k:o.k||'c',r:Math.random()*6})}}
function drawParts(cam,dt){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.r+=dt*6;cx.globalAlpha=Math.min(1,p.l/p.m*1.5);cx.fillStyle=p.c;
 if(p.k==='s'){starP(cx,p.x-cam,p.y,p.s,p.r);cx.fill()}else if(p.k==='h'){heartP(cx,p.x-cam,p.y,p.s);cx.fill()}else{cx.beginPath();cx.arc(p.x-cam,p.y,p.s*(.4+p.l/p.m*.6),0,TAU);cx.fill()}}cx.globalAlpha=1}
/* confeti a sobre de les finestres */
function fxSize(){const d=Math.min(devicePixelRatio||1,2);fxc.width=innerWidth*d;fxc.height=innerHeight*d;fg.setTransform(d,0,0,d,0,0)}
function confetti(x,y,n){const C=['#ff7ab8','#ffcf4a','#7fe3c0','#8fd8ff','#b78cff','#fff'];for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,s=300+Math.random()*450;ovParts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:Math.random()*6,vr:(Math.random()-.5)*10,c:C[i%C.length],l:1.5+Math.random(),w:7+Math.random()*6,h:Math.random()<.35})}
 if(!ovOn){ovOn=true;requestAnimationFrame(ovLoop)}}
function ovLoop(ts){const dt=Math.min(.033,(ts-ovLast)/1000||.016);ovLast=ts;fg.clearRect(0,0,innerWidth,innerHeight);ovParts=ovParts.filter(p=>(p.l-=dt)>0);
 for(const p of ovParts){p.vy+=850*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;fg.save();fg.translate(p.x,p.y);fg.rotate(p.r);fg.globalAlpha=Math.min(1,p.l);fg.fillStyle=p.c;if(p.h){heartP(fg,0,0,p.w*.8);fg.fill()}else fg.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);fg.restore()}
 if(ovParts.length)requestAnimationFrame(ovLoop);else{ovOn=false;fg.clearRect(0,0,innerWidth,innerHeight)}}
function burstAt(el,n){const r=el.getBoundingClientRect();confetti(r.left+r.width/2,r.top+r.height/2,n||30)}

/* =====================================================================
   PARAULES I OBJECTES PER ALS REPTES
   ===================================================================== */
const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LN={A:'a',B:'be',C:'ce',D:'de',E:'e',F:'efa',G:'ge',H:'hac',I:'i',J:'jota',K:'ca',L:'ela',M:'ema',N:'ena',O:'o',P:'pe',Q:'cu',R:'erra',S:'essa',T:'te',U:'u',V:'ve baixa',W:'ve doble',X:'ics',Y:'i grega',Z:'zeta'};
const NUMW=['zero','un','dos','tres','quatre','cinc','sis','set','vuit','nou','deu','onze','dotze','tretze','catorze','quinze','setze','disset','divuit','dinou','vint'];
const numw=n=>NUMW[n]||String(n);
/* Paraules separades per síl·labes (en MAJÚSCULES i sense accents) */
const WRAW=`OU🥚 PA🍞 SOL☀️ GAT🐱 GOS🐶 NAS👃 MAR🌊 NEU❄️ DAU🎲 PEU🦶 COR❤️ PI🌲 PEIX🐟 FLOR🌸 TREN🚂 DRAC🐉 CLAU🔑 LLUM💡 POP🐙
 PO-MA🍎 VA-CA🐮 MI-CO🐵 CA-SA🏠 RO-SA🌹 LLU-NA🌙 TI-GRE🐯 ZE-BRA🦓 AR-BRE🌳 PE-RA🍐 GO-TA💧 FA-DA🧚 GE-LAT🍨 BO-LET🍄 PO-LLET🐥 CO-NILL🐰 CA-VALL🐴
 LLI-BRE📚 SO-PA🍲 FU-LLA🍃 RE-GAL🎁 CAS-TELL🏰 NI-NOT⛄ GUI-NEU🦊 MUS-SOL🦉 BRUI-XA🧙 CO-RO-NA👑 SI-RE-NA🧜 PI-LO-TA⚽ BA-LE-NA🐳 A-BE-LLA🐝
 O-VE-LLA🐑 GA-LLI-NA🐔 GRA-NO-TA🐸 E-LE-FANT🐘 JI-RA-FA🦒 TOR-TU-GA🐢 U-NI-CORN🦄 CA-DI-RA🪑 MA-DUI-XA🍓 GA-LE-TA🍪 CA-RA-MEL🍬 ES-TRE-LLA⭐
 PA-RAI-GUA☂️ SA-BA-TA👟 GUI-TA-RRA🎸 CAM-PA-NA🔔 PA-PA-LLO-NA🦋 MA-RI-E-TA🐞 XO-CO-LA-TA🍫 BI-CI-CLE-TA🚲 PRIN-CE-SA👸 VES-TIT👗 ARC🌈 PAS-TIS🎂 MAG-DA-LE-NA🧁 DIA-MANT💎 LLA-ÇO🎀`;
const WORDS=WRAW.trim().split(/\s+/).map(t=>{const m=t.match(/^([A-ZÇ-]+)(.+)$/);return{w:m[1].replace(/-/g,''),syl:m[1].split('-'),pic:m[2]}});
const OBJS=[['💎','diamant','diamants',0],['👑','corona','corones',1],['🌸','flor','flors',1],['🧁','magdalena','magdalenes',1],['🍓','maduixa','maduixes',1],['⭐','estrella','estrelles',1],
 ['🦋','papallona','papallones',1],['🎀','llaç','llaços',0],['🍭','piruleta','piruletes',1],['🦄','unicorn','unicorns',0],['🍎','poma','pomes',1],['🐞','marieta','marietes',1]];
const qn=o=>o[3]?'Quantes':'Quants';
const TILE_COLORS=['#ffd96b','#ffb3d6','#a8e0ff','#b4f0d6','#d9c2ff','#ffc9a8'];
function fresh(list,key){let cand=list.filter(x=>!S.recent.includes(key(x)));if(!cand.length)cand=list.slice().sort((a,b)=>S.recent.lastIndexOf(key(a))-S.recent.lastIndexOf(key(b))).slice(0,Math.max(1,list.length>>1));
 const p=pick(cand);S.recent.push(key(p));if(S.recent.length>80)S.recent.splice(0,S.recent.length-80);return p}
function freshOp(gen){let o;for(let i=0;i<25;i++){o=gen();if(!S.recent.includes(o.k))break}S.recent.push(o.k);if(S.recent.length>80)S.recent.shift();return o}

/* =====================================================================
   PORTES MÀGIQUES: reptes de lletres i números
   ===================================================================== */
const CH={};let chPrompt='',chDone=null,chMiss=0,chLock=false;
function ask(text,speak){chPrompt=speak||text.replace(/<[^>]+>/g,'');$('#gq').innerHTML=text;say(chPrompt)}
function ok(el,msg){if(chLock)return;chLock=true;SFX.good();if(el)burstAt(el,36);const m=msg||pick(['Molt bé!','Genial!','Fantàstic!','Bravo, Ivet!','Perfecte!']);$('#gq').innerHTML=m;say(m);setTimeout(()=>{chLock=false;const f=chDone;chDone=null;f&&f(chMiss)},1500)}
function bad(el,msg){chMiss++;SFX.bad();if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}say(msg||'Gairebé! Torna-ho a provar.')}
function tileBtn(ch,i,cls){return'<button class="tile '+(cls||'')+'" style="--c:'+TILE_COLORS[i%TILE_COLORS.length]+'" data-v="'+ch+'">'+ch+'</button>'}
function fly(from,to,html){return new Promise(res=>{const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.innerHTML=html;
 Object.assign(f.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',fontSize:getComputedStyle(from).fontSize});document.body.appendChild(f);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transform='translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px)'}));setTimeout(()=>{f.remove();res()},560)})}
function answers(st,correct,opts,onOk,sayBad){const row=document.createElement('div');row.className='row ans';row.innerHTML=shuffle(opts).map((n,i)=>tileBtn(n,i)).join('');st.appendChild(row);
 row.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{if(chLock)return;audio();const v=b.dataset.v;if(v==String(correct)){b.classList.add('ok');onOk&&onOk(b);ok(b)}else bad(b,sayBad?sayBad(v):null)});
 CH.auto=()=>[...row.querySelectorAll('.tile')].find(b=>b.dataset.v==String(correct)).click()}
function numOpts(n,min,max){const s=new Set([n]);let t=0;while(s.size<3&&t++<60){const d=n+pick([-2,-1,1,2]);if(d>=min&&d<=max)s.add(d)}let x=min;while(s.size<3)s.add(x++);return[...s]}
function letterOpts(t,k,pool){const s=new Set([t]);for(const c of shuffle((pool||ALPHA).split('')).concat(shuffle(ALPHA.split('')))){if(s.size>=k)break;s.add(c)}return[...s]}
const LENS=[[2,4],[3,4],[3,5],[4,6],[4,7],[5,9]];
function pickWord(d,f){const r=LENS[Math.min(5,d)];let ws=WORDS.filter(x=>x.w.length>=r[0]&&x.w.length<=r[1]&&(!f||f(x)));if(!ws.length)ws=WORDS.filter(f||(()=>1));return fresh(ws,x=>'W:'+x.w)}
function objsHTML(n,e){return'<div class="objs" style="grid-template-columns:repeat('+Math.min(5,n)+',auto)">'+Array.from({length:n},()=>'<button class="ob">'+e+'</button>').join('')+'</div>'}
function countable(box){let c=0;box.querySelectorAll('.ob').forEach(o=>o.onclick=()=>{if(o.querySelector('b')||o.classList.contains('ghost'))return;c++;o.insertAdjacentHTML('beforeend','<b>'+c+'</b>');SFX.pop(c%12);say(numw(c))})}
function seqTiles(st,items,guide,onDone,sayItem,label,syl){const correct=items.map(String);let pos=0;
 st.insertAdjacentHTML('beforeend','<div class="row slots">'+correct.map((c,i)=>'<div class="slot'+(syl?' syl':'')+(guide?' guide':'')+(i?'':' next')+'">'+(guide?c:'')+'</div>').join('')+'</div>');
 const tap=async b=>{if(chLock||b.classList.contains('gone'))return;const v=b.dataset.v,slots=st.querySelectorAll('.slots .slot');
  if(v===correct[pos]){const s=slots[pos];pos++;b.classList.add('gone');sayItem&&say(sayItem(v));s.classList.remove('next');if(slots[pos])slots[pos].classList.add('next');await fly(b,s,v);s.textContent=v;s.className='slot fill'+(syl?' syl':'');SFX.pop(pos);if(pos===correct.length)onDone(st.querySelector('.slots'))}
  else bad(b,label(v,correct[pos]))};
 CH.auto=async()=>{while(pos<correct.length&&!chLock){const b=[...st.querySelectorAll('.row:not(.slots) .tile:not(.gone)')].find(x=>x.dataset.v===correct[pos]);if(!b)break;await tap(b)}};return tap}
const POOLS=['AEIOU','AEIOUMPSL','AEIOUMPSLTNR','AEIOUMPSLTNRGCBD',ALPHA,ALPHA];
CH.lletra=(st,d)=>{const pool=POOLS[d],t=fresh(pool.split(''),c=>'L:'+c);st.innerHTML='<div class="pic" style="animation:none">🔍</div>';
 const row=document.createElement('div');row.className='row';row.innerHTML=shuffle(letterOpts(t,Math.min(7,3+d),pool)).map((c,i)=>tileBtn(c,i)).join('');st.appendChild(row);
 ask(d<2?'On és la lletra <b>'+t+'</b>?':'On és la lletra… 🔊','On és la lletra '+LN[t]+'?');
 row.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{if(chLock)return;const v=b.dataset.v;if(v===t){b.classList.add('ok');ok(b,'Molt bé! És la '+LN[t]+'!')}else bad(b,'Aquesta és la '+LN[v]+'. Busca la '+LN[t]+'!')});
 CH.auto=()=>[...row.querySelectorAll('.tile')].find(b=>b.dataset.v===t).click()};
CH.inicial=(st,d)=>{const x=pickWord(d+1),w=x.w,t=w[0],hide=d>=3;
 st.innerHTML='<div class="pic">'+x.pic+'</div><div class="row">'+(hide?'<div class="slot next"></div><div style="font-size:clamp(30px,6vmin,58px)">…</div>':[...w].map((c,i)=>'<div class="slot '+(i?'fixed':'next')+'">'+(i?c:'')+'</div>').join(''))+'</div>';
 if(w.length>6)st.classList.add('long');ask(hide?'Amb quina lletra comença? 🔊':'Amb quina lletra comença <b>'+w+'</b>?','Amb quina lletra comença '+w+'?');
 answers(st,t,letterOpts(t,d>=3?4:3,'AEIOUMPSLTGCNRBDF'),()=>{const s=st.querySelector('.slot');s.textContent=t;s.className='slot fill';say(w)},v=>'Aquesta és la '+LN[v]+'. '+w+' comença amb la '+LN[t]+'!')};
CH.falta=(st,d)=>{const x=pickWord(d+1,y=>y.w.length>=3),w=x.w,nm=d<3?1:2;const idx=shuffle([...w].map((_,i)=>i)).slice(0,Math.min(nm,w.length-1)).sort((a,b)=>a-b),miss=idx.map(i=>w[i]);
 st.innerHTML='<div class="pic">'+x.pic+'</div><div class="row slots">'+[...w].map((c,i)=>'<div class="slot '+(idx.includes(i)?(i===idx[0]?'next':''):'fixed')+'">'+(idx.includes(i)?'':c)+'</div>').join('')+'</div>';if(w.length>6)st.classList.add('long');
 const shown=[...w].map((c,i)=>idx.includes(i)?'_':c).join('');ask((nm>1?'Quines lletres falten a ':'Quina lletra falta a ')+'<b>'+shown+'</b>?',(nm>1?'Quines lletres falten a ':'Quina lletra falta a ')+w+'?');
 const letters=shuffle(miss.concat(letterOpts(miss[0],8).filter(c=>!miss.includes(c)).slice(0,d<3?2:3)));const row=document.createElement('div');row.className='row';row.innerHTML=letters.map((c,i)=>tileBtn(c,i)).join('');st.appendChild(row);
 let k=0;const slots=st.querySelectorAll('.slots .slot');const tap=async b=>{if(chLock||b.classList.contains('gone'))return;const v=b.dataset.v;
  if(v===miss[k]){const s=slots[idx[k]];k++;b.classList.add('gone');s.classList.remove('next');if(k<idx.length)slots[idx[k]].classList.add('next');await fly(b,s,v);s.textContent=v;s.className='slot fill';SFX.pop(k);if(k===idx.length){say(w);ok(st.querySelector('.slots'),'Molt bé! '+w+'!')}}
  else bad(b,'Aquesta és la '+LN[v]+'. Torna-ho a provar!')};
 row.querySelectorAll('.tile').forEach(b=>b.onclick=()=>tap(b));CH.auto=async()=>{while(k<miss.length&&!chLock){const b=[...row.querySelectorAll('.tile:not(.gone)')].find(x=>x.dataset.v===miss[k]);await tap(b)}}};
CH.munta=(st,d)=>{const x=pickWord(d),w=x.w,extra=d<3?0:d<5?1:2;if(w.length+extra>7)st.classList.add('long');st.innerHTML='<div class="pic">'+x.pic+'</div>';
 const tap=seqTiles(st,[...w],d<2,el=>ok(el,'Molt bé! '+w+'!'),v=>LN[v]||v,(v,n)=>'Aquesta és la '+(LN[v]||v)+'. Busca la '+(LN[n]||n)+'!');
 let letters=[...w];for(let i=0;i<extra;i++)letters.push(pick(ALPHA.split('').filter(c=>!w.includes(c))));const row=document.createElement('div');row.className='row';row.innerHTML=shuffle(letters).map((c,i)=>tileBtn(c,i)).join('');st.appendChild(row);
 row.querySelectorAll('.tile').forEach(b=>b.onclick=()=>tap(b));ask(d>=4?'Munta la paraula… 🔊':'Munta la paraula <b>'+w+'</b>!','Munta la paraula '+w+'!')};
CH.sil=(st,d)=>{const x=pickWord(Math.max(2,d),y=>y.syl.length>=2);st.innerHTML='<div class="pic">'+x.pic+'</div>';
 const tap=seqTiles(st,x.syl,d<3,el=>{say(x.w);ok(el,'Molt bé! '+x.syl.join('-')+'!')},v=>v,(v,n)=>'Aquesta és '+v+'. Busca '+n+'!',1);
 let parts=x.syl.slice();if(d>=4){const o=pick(WORDS.filter(y=>y.syl.length>1&&y.w!==x.w)).syl.filter(p=>!x.syl.includes(p));if(o.length)parts.push(pick(o))}
 const row=document.createElement('div');row.className='row';row.innerHTML=shuffle(parts).map((c,i)=>tileBtn(c,i,'syl')).join('');st.appendChild(row);row.querySelectorAll('.tile').forEach(b=>b.onclick=()=>tap(b));
 ask('Munta <b>'+x.w+'</b> amb síl·labes!','Munta '+x.syl.join(', ')+'. '+x.w+'!')};
CH.llegeix=(st,d)=>{const x=pickWord(Math.max(1,d)),k=d<4?3:4;let others=WORDS.filter(y=>y.w!==x.w&&y.pic!==x.pic);if(d>=4){const sim=others.filter(y=>y.w[0]===x.w[0]);if(sim.length>=k-1)others=sim}
 const opts=shuffle([x,...shuffle(others).slice(0,k-1)]);st.innerHTML='<div class="wordbig">'+x.w+'</div><div class="row">'+opts.map(y=>'<button class="tile pict" style="--c:#fff" data-v="'+y.w+'">'+y.pic+'</button>').join('')+'</div>';
 ask('Llegeix la paraula i toca el dibuix!');st.querySelectorAll('.pict').forEach(b=>b.onclick=()=>{if(chLock)return;const v=b.dataset.v;if(v===x.w){b.classList.add('ok');say(x.w);ok(b,'Molt bé! Diu '+x.w+'!')}else bad(b,'Això és '+v+'. Llegeix-la a poc a poc!')});
 CH.auto=()=>st.querySelector('.pict[data-v="'+x.w+'"]').click()};
const NMAX=[5,7,10,10,12,15];
CH.compta=(st,d)=>{const o=fresh(OBJS,x=>'O:'+x[0]),max=NMAX[d],n=freshOp(()=>{const v=rnd(Math.max(2,Math.ceil(max/2)),max);return{v,k:'C:'+v}}).v;if(n>10)st.classList.add('many');
 st.innerHTML=objsHTML(n,o[0]);countable(st);ask(qn(o)+' <b>'+o[2]+'</b> hi ha?',qn(o)+' '+o[2]+' hi ha?');answers(st,n,numOpts(n,1,20),null,()=>'Compta-les tocant-les una a una!')};
CH.suma=(st,d)=>{const o=fresh(OBJS,x=>'O:'+x[0]),max=NMAX[d],{a,b}=freshOp(()=>{const t=rnd(3,max),a=rnd(1,t-1);return{a,b:t-a,k:'S:'+a+'+'+(t-a)}}),tot=a+b;if(tot>10)st.classList.add('many');
 st.innerHTML='<div class="plates"><div class="plate">'+objsHTML(a,o[0]).replace('repeat('+Math.min(5,a),'repeat('+Math.min(3,a))+'</div><div class="op">+</div><div class="plate">'+objsHTML(b,o[0]).replace('repeat('+Math.min(5,b),'repeat('+Math.min(3,b))+'</div></div><div class="eq"><span>'+a+'</span>+<span>'+b+'</span>=<span class="q">?</span></div>';countable(st);
 ask(a+' '+(a>1?o[2]:o[1])+' i '+b+' més. '+qn(o)+' n\u2019hi ha en total?',numw(a)+' '+(a>1?o[2]:o[1])+' i '+numw(b)+' més. '+qn(o)+' n\u2019hi ha en total?');
 answers(st,tot,numOpts(tot,1,20),()=>{const q=st.querySelector('.q');q.textContent=tot;q.classList.remove('q')},()=>'Compta-les totes juntes!')};
CH.resta=async(st,d)=>{const o=fresh(OBJS,x=>'O:'+x[0]),max=NMAX[d],{n,m}=freshOp(()=>{const n=rnd(3,max),m=rnd(1,n-1);return{n,m,k:'R:'+n+'-'+m}}),left=n-m;if(n>10)st.classList.add('many');
 st.innerHTML=objsHTML(n,o[0])+'<div class="eq" style="visibility:hidden"><span>'+n+'</span>−<span>'+m+'</span>=<span class="q">?</span></div>';const myD=chDone;
 ask('Hi ha <b>'+n+'</b> '+o[2]+'.','Hi ha '+numw(n)+' '+o[2]+'.');await sleep(1800);if(chDone!==myD)return;
 ask('L\u2019Ivet en regala <b>'+m+'</b> als unicorns!','L\u2019Ivet en regala '+numw(m)+' als unicorns!');const obs=[...st.querySelectorAll('.ob')];
 for(let i=0;i<m;i++){obs[n-1-i].classList.add('ghost');SFX.pop(i);await sleep(420)}await sleep(400);if(chDone!==myD)return;
 st.querySelector('.eq').style.visibility='visible';countable(st);ask(qn(o)+' en queden?',numw(n)+' menys '+numw(m)+'. '+qn(o)+' en queden?');
 answers(st,left,numOpts(left,0,20),()=>{const q=st.querySelector('.q');q.textContent=left;q.classList.remove('q')},()=>'Compta les que queden de colors!')};
CH.mes=(st,d)=>{const o=fresh(OBJS,x=>'O:'+x[0]),max=NMAX[d];let a,b;do{a=rnd(1,max);b=rnd(1,max)}while(a===b||Math.abs(a-b)>(d<2?6:3));const less=d>=3&&Math.random()<.4;
 st.innerHTML='<div class="plates">'+[a,b].map(n=>'<div class="plate tap" data-v="'+n+'">'+objsHTML(n,o[0]).replace('repeat('+Math.min(5,n),'repeat('+Math.min(4,n))+'</div>').join('<div class="op">?</div>')+'</div>';
 if(Math.max(a,b)>8)st.classList.add('many');ask(less?'On n\u2019hi ha <b>menys</b>?':'On n\u2019hi ha <b>més</b>?',(less?'On n\u2019hi ha menys ':'On n\u2019hi ha més ')+o[2]+'?');
 const good=less?Math.min(a,b):Math.max(a,b);st.querySelectorAll('.plate.tap').forEach(p=>p.onclick=()=>{if(chLock)return;audio();if(+p.dataset.v===good){p.classList.add('ok');ok(p)}else bad(p,'Compta-les bé!')});
 CH.auto=()=>st.querySelector('.plate.tap[data-v="'+good+'"]').click()};
CH.serie=(st,d)=>{const step=d<5?1:pick([1,2]),g=freshOp(()=>{const s0=rnd(step===2?0:1,(d<4?10:15)-step*4),seq=Array.from({length:5},(_,i)=>s0+i*step),mi=rnd(1,4);return{seq,mi,k:'F:'+seq.join()+mi}});
 st.innerHTML='<div class="pic" style="animation:none">🦄</div><div class="row slots">'+g.seq.map((v,i)=>'<div class="slot '+(i===g.mi?'next':'fixed')+'">'+(i===g.mi?'':v)+'</div>').join('')+'</div>';
 ask('Quin número falta?',(step===2?'Comptem de dos en dos. ':'')+'Quin número falta?');const ans=g.seq[g.mi];
 answers(st,ans,numOpts(ans,0,20),()=>{const s=st.querySelectorAll('.slots .slot')[g.mi];s.textContent=ans;s.className='slot fill'},()=>'Mira el número d\u2019abans i el de després!')};
const CHL=[['lletra','inicial','munta'],['lletra','inicial','munta','falta'],['inicial','munta','falta','sil','llegeix'],['munta','falta','sil','llegeix','inicial'],['falta','sil','llegeix','munta'],['falta','sil','llegeix','munta']];
const CHN=[['compta','mes'],['compta','suma','mes'],['suma','resta','compta','mes'],['suma','resta','serie','mes'],['suma','resta','serie'],['suma','resta','serie']];
function openGate(gi,cb){const L=levelInfo(G.li),d=L.d,pool=gi%2?CHN[d]:CHL[d],type=fresh(pool,x=>'T:'+x);
 const st=$('#gc');st.innerHTML='';st.className='';chMiss=0;chLock=false;CH.auto=null;chDone=cb;show('gate');CH[type](st,d)}

/* =====================================================================
   JOC
   ===================================================================== */
let G=null,state='menu',T=0,hold=false;
function begin(li){const b=build(li),u=UNIS[Math.min(S.uni,unlockedUnis()-1)];
 G={li,wi:li/6|0,u,items:b.items,len:b.len,totG:b.gems,totGates:b.gates,wx:0,py:0,vx:0,vy:0,flip:false,spin:0,spinDur:.8,dbl:false,glide:false,t:0,gems:0,gatesOk:0,gatesFirst:0,
  state:'run',inv:0,stun:0,paused:false,blink:0,tip:null,said:{},endT:0,gateN:0,tutor:li===0?2:0};
 parts=[];state='play';show(null);$('#pb').classList.add('on');musI=0;
 const L=levelInfo(li);say(li===0?'Hola! Sóc la princesa Ivet. Toca la pantalla per saltar i obre les portes màgiques!':'Nivell '+(li+1)+'. '+WORLDS[G.wi].n+'. Hi ha '+numw(b.gates)+' portes màgiques!')}
function speed(){return levelInfo(G.li).speed}
function tip(s,d,v){G.tip={s,t:d||3};if(v)say(s)}
function nextOb(range){for(const it of G.items){if(!it.w||it.t==='bolet')continue;if(it.x+it.w<G.wx-10)continue;if(it.x-G.wx>range)return null;return it}return null}
function startFlip(d){G.flip=true;G.spin=0;G.spinDur=d}
function act(){
 if(!G||G.paused||state!=='play'||G.state!=='run'||G.stun>0)return;
 if(G.py<=0){const ob=nextOb(430);
  if(ob){const oc=ob.x+ob.w/2,Dd=Math.max(2*(oc-G.wx),ob.w+250),ap=ob.t==='bassal'?110:ob.h+85,Tt=Math.max(Math.sqrt(8*ap/GRAV),Dd/650,.72);G.vx=Dd/Tt;G.vy=GRAV*Tt/2;if(ob.h>100){startFlip(Tt*.9);SFX.flip()}else SFX.jump()}
  else{G.vx=speed();G.vy=720;SFX.jump()}
  G.py=.01;G.dbl=false;if(G.tutor>0)G.tutor--;spawn(6,G.wx,GY,{c:'#fff',sp:70,g:200,l:.4,s:4})}
 else if(!G.dbl&&has(G.u,'dj')){G.dbl=true;G.vy=Math.max(G.vy,0)*.3+760;startFlip(.8);SFX.flip();spawn(14,G.wx,GY-G.py-70,{c:G.u.mane,sp:160,g:0,l:.6,s:6,k:'s'})}}
function hurt(){G.vx=-260;G.vy=420;G.py=.01;G.flip=false;G.spin=0;G.inv=1.4;G.stun=.6;SFX.bump();if(!G.said.hurt){G.said.hurt=1;tip('Ups! Torna-ho a provar!',2,1)}}
function update(dt){
 G.t+=dt;G.blink=(G.t%3.4)<.14?1:0;if(G.inv>0)G.inv-=dt;if(G.stun>0)G.stun-=dt;if(G.tip&&(G.tip.t-=dt)<=0)G.tip=null;
 for(const it of G.items)if(it.t==='gate'&&it.opening){it.open=Math.min(1,it.open+dt*1.4)}
 if(G.state==='run'){let sl=1;if(G.tutor>0&&G.py<=0&&nextOb(330)){sl=.3;if(!G.tip)tip('Toca per saltar!',1.5)}
  const d=dt*sl,sp=speed();
  if(G.py>0||G.vy>0){G.vy-=GRAV*d;G.glide=false;
   if(hold&&has(G.u,'glide')&&G.vy<0&&G.stun<=0){G.vy=Math.max(G.vy,-90);G.glide=true;if(Math.random()<.5)spawn(1,G.wx-40,GY-G.py-60,{c:['#fff','#ffd6f5'],sp:20,g:0,l:.5,s:4,k:'s'})}
   G.py+=G.vy*d;if(G.py<=0){G.py=0;G.vy=0;G.glide=false;if(G.flip||G.dbl)spawn(10,G.wx,GY,{c:['#fff','#ffd6f5'],sp:120,g:300,l:.5,s:5,k:'h'});G.flip=false;G.spin=0;G.dbl=false;if(G.vx<0)G.vx=0}}
  if(G.py<=0){G.vx+=(sp-G.vx)*Math.min(1,d*(G.stun>0?3:7));if(Math.random()<.25)spawn(1,G.wx-50,GY-4,{c:G.u.mane,sp:30,g:-30,l:.5,s:4,vx:-80,k:'s'})}
  G.wx+=G.vx*d;if(G.flip)G.spin=Math.min(TAU,G.spin+d*TAU/G.spinDur);
  for(const it of G.items){if(it.x>G.wx+340)break;
   if(it.t==='gate'){if(it.open<1&&!it.opening&&G.wx>=it.x-150){G.wx=it.x-150;if(G.vx>0)G.vx=0;if(G.py<=0){G.state='gate';G.gateN++;const gi=G.gateN-1;
     setTimeout(()=>{if(!G||G.state!=='gate')return;openGate(gi,m=>{G.gatesOk++;if(!m)G.gatesFirst++;show(null);it.opening=true;SFX.magic();spawn(40,it.x+65,GY-130,{c:['#fff','#ffd6f5','#ffe066','#b78cff'],sp:260,g:100,l:1.2,s:6,k:'s'});
      setTimeout(()=>{if(G)G.state='run'},600)})},500);say('Una porta màgica!')}}}
   else if(it.t==='gem'){const mag=has(G.u,'mag');if(!it.got&&mag&&Math.abs(it.x-G.wx)<190&&!it.pull)it.pull=1;
    if(it.pull&&!it.got){it.x+=(G.wx-it.x)*Math.min(1,dt*6);it.y+=((G.py+70)-it.y)*Math.min(1,dt*6)}
    if(!it.got&&Math.abs(it.x-G.wx)<50&&Math.abs(it.y-(G.py+70))<64){it.got=1;G.gems++;SFX.gem(G.gems);spawn(8,it.x,GY-it.y,{c:['#ffd6f5','#fff'],sp:130,g:0,l:.5,s:5,k:'s'})}}
   else if(it.t==='bolet'){if(G.wx+26>it.x+8&&G.wx-26<it.x+it.w-8&&G.py<it.h+4&&G.vy<=0){G.vy=1060;G.py=Math.max(G.py,.01);G.vx=sp*1.25;G.dbl=false;startFlip(.9);it.sq=1;SFX.boing();spawn(14,it.x+it.w/2,GY-it.h,{c:['#fff','#ffd6f5','#ffe066'],sp:180,g:300,l:.6,s:5,k:'h'})}}
   else if(it.t==='bassal'){if(G.py<=0&&G.wx>it.x+30&&G.wx<it.x+it.w-30&&G.inv<=0){spawn(18,G.wx,GY,{c:['#bfefff','#fff'],sp:200,up:260,g:700,l:.8,s:5});SFX.splash();hurt()}}
   else if(it.w&&G.inv<=0&&G.wx+22>it.x+8&&G.wx-22<it.x+it.w-8&&G.py<it.h-14){spawn(10,G.wx+20,GY-G.py-50,{c:['#fff','#ffd6f5'],sp:150,g:300,l:.5,s:5,k:'s'});hurt()}}
  if(G.wx>=G.len)finish()}
 else if(G.state==='end'){G.endT+=dt;G.py=Math.abs(Math.sin(G.endT*5))*50}}
function finish(){G.state='end';G.endT=0;SFX.win();
 const gemOk=G.gems>=G.totG*.6,allFirst=G.gatesFirst>=G.totGates,n=1+(gemOk?1:0)+(allFirst?1:0),first=!S.stars[G.li];
 if((S.stars[G.li]||0)<n)S.stars[G.li]=n;const newU=first&&G.li%3===2&&G.li<29?UNIS[Math.min(9,(G.li+1)/3)]:null;store();
 $('#e-t').textContent=G.li===LAST?'Ets la reina del Regne Màgic!':pick(['Molt bé, Ivet!','Fantàstic!','Genial!','Bravo!']);
 $('#e-s').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.3+i*.25)+'s">★</span>').join('');
 $('#e-m').textContent='💎 '+G.gems+'/'+G.totG+'   ·   ✨ portes a la primera: '+G.gatesFirst+'/'+G.totGates;
 const nu=$('#newu');nu.classList.toggle('on',!!newU);$('#e-u').textContent=newU?'Nou unicorn: '+newU.n+'! '+ABN[newU.ab]:'';
 if(newU){const c=$('#newuc'),g=c.getContext('2d');g.clearRect(0,0,500,400);drawUni(g,215,360,newU,{t:1,s:1.9,happy:true,stand:true})}
 $('#e-nx').style.display=G.li<LAST?'':'none';
 setTimeout(()=>{if(state==='play'&&G&&G.state==='end'){show('end');$('#pb').classList.remove('on');confetti(innerWidth/2,innerHeight*.35,110);
  say(newU?'Molt bé! Has guanyat un unicorn nou: '+newU.n+'!':G.li===LAST?'Has completat tot el regne màgic! Ets fantàstica!':'Molt bé! Nivell completat!')}},1300)}

/* ---------- HUD ---------- */
function hud(){const pill=(x,w)=>{rr(cx,x,16,w,52,26);cx.fillStyle='rgba(255,248,253,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke()};
 pill(18,150);cx.drawImage(gemSpr,22,14,56,56);cx.fillStyle=OL;cx.font='800 30px '+FONT;cx.textAlign='left';cx.fillText(G.gems+'/'+G.totG,78,53);
 pill(180,130);cx.font='28px serif';cx.fillText('✨',190,52);cx.font='800 30px '+FONT;cx.fillStyle=OL;cx.fillText(G.gatesOk+'/'+G.totGates,228,53);
 const bw=Math.min(340,W*.3),bx=Math.max(330,W/2-bw/2);rr(cx,bx,30,bw,22,11);cx.fillStyle='rgba(255,248,253,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 const p=Math.min(1,G.wx/G.len);if(p>.01){rr(cx,bx+3,33,Math.max(16,(bw-6)*p),16,8);cx.fillStyle='#ff9fd0';cx.fill()}
 cx.font='30px serif';cx.textAlign='center';cx.fillText('🏰',bx+bw+20,52);cx.fillText('🦄',bx+8+(bw-16)*p,48);
 txt(WORLDS[G.wi].n+' · '+(G.li%6+1),bx+bw/2,86,21,'#fff');
 if(G.tip){cx.globalAlpha=Math.min(1,G.tip.t*2);txt(G.tip.s,W/2,150,36,'#ffcf4a',9);cx.globalAlpha=1}}
function render(dt){
 cx.setTransform(K,0,0,K,0,0);const wi=state==='menu'||!G?0:G.wi;
 if(!layers||layersW!==wi)layers=mkLayers(wi);if(!gemSpr)gemSpr=mkGem();
 if(state==='menu'){T+=dt;const cam=T*90;drawBG(cam,0,T);drawGround(cam,0);
  const u=UNIS[Math.min(S.uni,unlockedUnis()-1)],s=Math.min(1.7,W/700);cx.beginPath();cx.ellipse(W/2,GY+8,90*s,14*s,0,0,TAU);cx.fillStyle='rgba(74,36,83,.2)';cx.fill();
  drawUni(cx,W/2-10,GY+4-Math.abs(Math.sin(T*2.2))*10,u,{t:T,run:true,rider:true,s,blink:(T%3)<.12,arms:Math.sin(T*1.3)>.6});
  for(let i=0;i<3;i++){const x=(W/2-180*s-((T*200+i*90)%260)),y=GY-60*s-i*18;cx.fillStyle=u.mane[i%u.mane.length];cx.globalAlpha=.6;starP(cx,x,y,6,T*3+i);cx.fill();cx.globalAlpha=1}
  return}
 if(!G)return;const cam=G.wx-PX,t=G.t;
 drawBG(cam,G.wi,t);drawGround(cam,G.wi);
 for(const it of G.items){const sx=it.x-cam;if(sx<-340||sx>W+340)continue;
  if(it.t==='flor')dFlor(sx,it.w,it.h);else if(it.t==='roca')dRoca(sx,it.w,it.h);else if(it.t==='gran')dGran(sx,it.w,it.h);else if(it.t==='bassal')dBassal(sx,it.w,t);
  else if(it.t==='bolet')dBolet(sx,it.w,it.h,it,t);else if(it.t==='gate')dGate(sx,it,t);else if(it.t==='gem'&&!it.got)dGem(sx,GY-it.y,t,it.x)}
 if(G.len-cam<W+400)dCastle(G.len-cam+60,t);
 const sh=Math.max(.3,1-G.py/420);cx.beginPath();cx.ellipse(PX,GY+6,70*sh,11*sh,0,0,TAU);cx.fillStyle='rgba(74,36,83,.22)';cx.fill();
 if(!(G.inv>0&&G.stun<=0&&Math.floor(G.inv*10)%2))
  drawUni(cx,PX,GY-G.py,G.u,{t,run:G.state==='run',air:G.py>0,rot:G.flip?-G.spin:(G.stun>0?.2:0),glide:G.glide,rider:true,happy:G.state==='end'||G.stun<=0&&G.state==='gate'&&false,blink:G.blink,stand:G.state==='gate',arms:G.state==='end',s:.95});
 drawParts(cam,dt);hud()}
let last=0;
function frame(ts){const dt=Math.min((ts-last)/1000||0,.033);last=ts;if(state==='play'&&G&&!G.paused)update(dt);render(dt);music();requestAnimationFrame(frame)}
function resize(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);K=cv.height/H;W=cv.width/K;layers=null;gemSpr=null;fxSize()}
addEventListener('resize',resize);

/* =====================================================================
   PANTALLES
   ===================================================================== */
const SCR=['title','map','stable','gate','end','pause'];
function show(id){SCR.forEach(s=>$('#'+s).classList.toggle('on',s===id))}
const unlocked=i=>i===0||!!S.stars[i-1];
function openMap(){state='menu';G=null;$('#pb').classList.remove('on');let nf=false;
 $('#grid').innerHTML=WORLDS.map((w,wi)=>'<div class="w" style="background:'+w.css+'"><h3>'+w.n+'</h3><div class="lvs">'+Array.from({length:6},(_,k)=>{const i=wi*6+k,s=S.stars[i]||0,lock=!unlocked(i);let cls='lvb';if(!lock&&!s&&!nf){cls+=' next';nf=true}
  return'<button class="'+cls+'" data-i="'+i+'"'+(lock?' disabled':'')+'>'+((i%3===2&&i<29)?'<span class="u">🦄</span>':i===29?'<span class="u">👑</span>':'')+(lock?'🔒':i+1)+'<small>'+'★'.repeat(s)+'☆'.repeat(3-s)+'</small></button>'}).join('')+'</div></div>').join('');
 $('#grid').querySelectorAll('.lvb').forEach(b=>b.onclick=()=>{audio();SFX.tap();begin(+b.dataset.i)});show('map');const nx=$('#grid .next');if(nx)setTimeout(()=>nx.scrollIntoView({block:'center',behavior:'smooth'}),60)}
let stabT=0;
function openStable(){const n=unlockedUnis();$('#s-n').textContent='Tens '+n+' de '+UNIS.length+' unicorns. Toca\u2019n un per cavalcar-lo!';
 $('#stab').innerHTML=UNIS.map((u,i)=>'<button class="uni'+(i>=n?' lk':'')+(i===S.uni?' sel':'')+'" data-i="'+i+'"><canvas width="250" height="200"></canvas><span>'+(i<n?u.n:'???')+'</span><small>'+(i<n?ABN[u.ab]:'Nivell '+(i*3))+'</small></button>').join('');
 const draw=()=>{$('#stab').querySelectorAll('.uni').forEach((b,i)=>{const g=b.querySelector('canvas').getContext('2d');g.clearRect(0,0,250,200);if(i>=n){g.globalAlpha=.25;g.filter='brightness(0)'}
  drawUni(g,108,185,UNIS[i],{t:stabT+i,s:.95,stand:true,blink:((stabT+i)%3)<.12,happy:i===S.uni});g.globalAlpha=1;g.filter='none'})};draw();
 $('#stab').querySelectorAll('.uni').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;audio();if(i>=n){SFX.bad();say('Aquest unicorn el guanyaràs al nivell '+numw(i*3)+'!');return}
  S.uni=i;store();SFX.magic();say('Cavalquem amb '+UNIS[i].n+'!');$('#stab').querySelectorAll('.uni').forEach(x=>x.classList.toggle('sel',+x.dataset.i===i));draw()});show('stable')}
function togUI(){$('#t-snd').textContent=S.snd?'🔊':'🔇';$('#t-snd').classList.toggle('off',!S.snd);$('#t-veu').classList.toggle('off',!S.veu)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();hold=true;act()});
addEventListener('pointerup',()=>{hold=false});addEventListener('pointercancel',()=>{hold=false});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat){audio();hold=true;act()}}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp')hold=false});
$('#t-go').onclick=()=>{audio();SFX.tap();openMap();if(document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})};
$('#t-stab').onclick=$('#m-stab').onclick=()=>{audio();SFX.tap();openStable()};
$('#s-back').onclick=()=>{SFX.tap();$('#map').dataset.from?openMap():show('title')};
$('#m-back').onclick=()=>{SFX.tap();state='menu';show('title')};
$('#m-stab').addEventListener('click',()=>{$('#map').dataset.from=1});$('#t-stab').addEventListener('click',()=>{delete $('#map').dataset.from});
$('#g-rep').onclick=()=>{audio();say(chPrompt)};
$('#e-map').onclick=()=>{SFX.tap();openMap()};$('#e-re').onclick=()=>{SFX.tap();begin(G.li)};$('#e-nx').onclick=()=>{SFX.tap();begin(G.li+1)};
const pause=()=>{if(G&&state==='play'&&G.state==='run'&&!G.paused){G.paused=true;show('pause')}};
$('#pb').onclick=e=>{e.stopPropagation();pause()};$('#p-go').onclick=()=>{G.paused=false;show(null)};$('#p-map').onclick=()=>openMap();
$('#t-snd').onclick=()=>{S.snd=S.snd?0:1;store();togUI();audio();SFX.tap()};
$('#t-veu').onclick=()=>{S.veu=S.veu?0:1;store();togUI();if(S.veu)say('Hola!');else if(hasTTS)speechSynthesis.cancel()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
togUI();resize();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layers=null});requestAnimationFrame(frame);
