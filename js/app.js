import {create as create3D,labelOf} from './dice3d.js';
import {tarotIds,tarotName,tarotMeaning,tarotSVG,tarotBackSVG} from './tarot.js';
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const roll=n=>rnd(n)+1;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sg=v=>v>0?'+'+v:v<0?'−'+(-v):'0';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));

/* ---------- état ---------- */
const DEF={tab:'des',sound:true,
  dice:{c:{d4:0,d6:0,d8:0,d10:0,d12:0,d20:1,d100:0},mod:0,mode:'sum',thr:5,ones:false,exp:false},
  fate:{n:4,skill:2,bonus:0,diff:2,cmp:true},
  cards:{type:52,n:1,rep:false,deck:null,tset:'all',trev:true,spread:'free'},
  oracle:{q:'',lik:0},teams:{names:[],n:2,res:null,first:null,tn:[]},
  scores:{by:'players',step:1,p:{},t:[],undo:[]},
  roster:[],
  wheel:{style:'bottle',names:false,angle:0,mode:'qui',src:'players',q:'payer la tournée',fair:false,done:{},qa:0},
  timer:{mode:'sab',min:1,sec:0,sab:{run:false,t0:0,acc:0,done:false},chr:{run:false,t0:0,acc:0,laps:[]}},hist:[],last:{}};
let S;
const KEY='des-cartes-v1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const loadLS=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}};
function merge(d){const o=JSON.parse(JSON.stringify(DEF));for(const k in d){if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&d[k]&&typeof d[k]==='object')Object.assign(o[k],d[k]);else if(k in o)o[k]=d[k]}
  o.roster=[...new Set([...(Array.isArray(o.roster)?o.roster:[]),...(o.teams.names||[]),...(Array.isArray(o.teams.res)?o.teams.res.flat():[]),...Object.keys(o.scores.p||{})].filter(x=>typeof x==='string'&&x.trim()))];
  if(o.last?.roue&&/Vers \d|cadran/.test(o.last.roue.html||''))delete o.last.roue;
  if(Array.isArray(o.hist))o.hist=o.hist.filter(h=>!(/^(Bouteille|Flèche)$/.test(h.k)&&/^\d+ h$/.test(h.r)));
  o.dice.c=Object.assign({},DEF.dice.c,o.dice.c);o.timer.sab=Object.assign({},DEF.timer.sab,o.timer.sab);o.timer.chr=Object.assign({},DEF.timer.chr,o.timer.chr);return o}
const g=k=>k.split('.').reduce((o,p)=>o[p],S);
const st=(k,v)=>{const[a,b]=k.split('.');S[a][b]=v};

/* ---------- dés ---------- */
const DICE=[{k:'d4',f:4,c:'#d94b3d',t:'#fff'},{k:'d6',f:6,c:'#f3ead7',t:'#1b1b1b'},{k:'d8',f:8,c:'#2f7fd1',t:'#fff'},{k:'d10',f:10,c:'#7d55c7',t:'#fff'},{k:'d12',f:12,c:'#e3a627',t:'#2a1a00'},{k:'d20',f:20,c:'#c7335f',t:'#fff'},{k:'d100',f:100,c:'#2b2b33',t:'#f4eddc'}];
const D100U={c:'#6d6d7a',t:'#fff'};
function shade(h,p){const n=parseInt(h.slice(1),16),f=x=>Math.round(p<0?x*(1+p):x+(255-x)*p);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
const poly=(n,r,cx,cy)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)}).join(' ');
const PIPS={1:[[50,50]],2:[[30,30],[70,70]],3:[[28,28],[50,50],[72,72]],4:[[30,30],[70,30],[30,70],[70,70]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[30,26],[70,26],[30,50],[70,50],[30,74],[70,74]]};
function dieSVG(kind,label,c,t){
  const dk=shade(c,-.3),hl=shade(c,.25);let b='',ty=50,fs=label.length>2?22:label.length>1?28:32;
  switch(kind){
    case'd4':b=`<polygon points="50,4 97,90 3,90" fill="${dk}"/><polygon points="50,14 87,84 13,84" fill="${c}"/>`;ty=63;fs-=2;break;
    case'd6':case'dF':b=`<rect x="5" y="5" width="90" height="90" rx="17" fill="${dk}"/><rect x="9" y="7" width="82" height="82" rx="14" fill="${c}"/><rect x="16" y="12" width="68" height="6" rx="3" fill="${hl}" opacity=".5"/>`;break;
    case'd8':b=`<polygon points="50,2 98,50 50,98 2,50" fill="${dk}"/><polygon points="50,9 89,70 11,70" fill="${c}"/>`;ty=50;fs-=4;break;
    case'd10':b=`<polygon points="50,2 97,42 50,98 3,42" fill="${dk}"/><polygon points="50,8 81,50 50,66 19,50" fill="${c}"/>`;ty=44;fs=label.length>1?23:28;break;
    case'd12':b=`<polygon points="${poly(10,48,50,50)}" fill="${dk}"/><polygon points="${poly(5,33,50,53)}" fill="${c}"/>`;ty=55;fs-=4;break;
    case'd20':b=`<polygon points="50,2 94,26 94,74 50,98 6,74 6,26" fill="${dk}"/><polygon points="50,12 88,77 12,77" fill="${c}"/>`;ty=56;fs-=4;break;
  }
  let face='';
  if(kind==='d6'&&PIPS[label])face=PIPS[label].map(([x,y])=>`<circle cx="${x}" cy="${y-2}" r="8.5" fill="${t}"/>`).join('');
  else if(kind==='dF'){if(label==='+')face=`<rect x="44" y="22" width="12" height="52" rx="3" fill="${t}"/><rect x="24" y="42" width="52" height="12" rx="3" fill="${t}"/>`;else if(label==='−')face=`<rect x="24" y="42" width="52" height="12" rx="3" fill="${t}"/>`}
  else{const u=(label==='6'||label==='9')?`<rect x="42" y="${ty+fs*.42}" width="16" height="3" rx="1.5" fill="${t}"/>`:'';
    face=`<text x="50" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="${t}">${label}</text>${u}`}
  return`<svg viewBox="0 0 100 100" aria-hidden="true">${b}${face}</svg>`}

/* ---------- son ---------- */
// Petit moteur sonore : tout est synthétisé, passe par un bus avec compresseur et une réverbération de pièce légère.
let actx=null,bus=null,verb=null,noise=null,lastHit=0,hitN=0;
function audioOn(){if(!S.sound)return;try{if(!actx){actx=new(window.AudioContext||window.webkitAudioContext)();const R=actx.sampleRate;
    noise=actx.createBuffer(1,R,R);const d=noise.getChannelData(0);let b=0;for(let i=0;i<R;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.55+b*3}
    const comp=actx.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
    const master=actx.createGain();master.gain.value=.9;bus=actx.createGain();bus.connect(comp).connect(master).connect(actx.destination);
    const ir=actx.createBuffer(2,R*.7|0,R);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,4)}
    const cv=actx.createConvolver();cv.buffer=ir;verb=actx.createGain();verb.gain.value=.14;const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;verb.connect(cv).connect(lp).connect(comp)}
    actx.resume?.()}catch(e){actx=null}}
const sOK=()=>S.sound&&actx&&actx.state!=='closed';
// sortie d'un son : vers le bus sec et (un peu) vers la réverbération
function out(node,wet=1){node.connect(bus);if(wet>0){const g=actx.createGain();g.gain.value=wet;node.connect(g).connect(verb)}}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function nz(t,dur,{type='bandpass',f=1000,q=1,peak=.3,a=.002,f2=null,wet=1,rate=1}={}){const s=actx.createBufferSource(),fl=actx.createBiquadFilter(),g=actx.createGain();
  s.buffer=noise;s.playbackRate.value=rate;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;
  env(g,t,a,peak,dur);s.connect(fl).connect(g);out(g,wet);s.start(t,Math.random()*.8);s.stop(t+a+dur+.05)}
function tone(t,f,dur,{peak=.2,type='sine',a=.003,f2=null,wet=1}={}){const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  env(g,t,a,peak,dur);o.connect(g);out(g,wet);o.start(t);o.stop(t+a+dur+.05)}
// Choc de dé : « toc » de résine (deux partiels inharmoniques très courts) + frottement du feutre + petit coup sourd si le choc est fort
function hit(v){if(!sOK()||v<90)return;const t=actx.currentTime;if(t-lastHit<.022){if(++hitN>3)return}else hitN=0;lastHit=t;
  try{const k=Math.min(1,v/1400),p=.75+Math.random()*.5;
    tone(t,(1350+Math.random()*900)*p,.035,{peak:.11*k,wet:.6});tone(t,(2900+Math.random()*1400)*p,.018,{peak:.05*k,wet:.4});
    nz(t,.05,{f:900+Math.random()*900,q:.9,peak:.22*k,wet:.5});
    if(k>.35)tone(t,95+Math.random()*30,.09,{peak:.22*k,f2:60,wet:.2})}catch(e){}}
// Carte posée : souffle doux qui descend, puis petit « tap » de la carte sur le tapis
function sDeal(){if(!sOK())return;const t=actx.currentTime;try{nz(t,.16,{f:2600,f2:700,q:.7,peak:.22,a:.03,wet:.5});nz(t+.12,.04,{type:'lowpass',f:1400,peak:.17,wet:.3})}catch(e){}}
// Mélange : un « riffle » de dizaines de petites cartes qui claquent, en accélérant, puis le paquet se resserre
function shuffleSound(){if(!sOK())return;const t=actx.currentTime;try{let x=0;for(let i=0;i<34;i++){x+=.026*(1-i/60);nz(t+x,.018,{f:2200+Math.random()*1800,q:1.4,peak:.07+Math.random()*.04,a:.001,wet:.3})}
  nz(t+x+.05,.12,{type:'lowpass',f:900,peak:.18,a:.01,wet:.4})}catch(e){}}
// Clic de roue / de sélection : cliquet en bois, discret
function sTick(p=.5){if(!sOK())return;const t=actx.currentTime;try{tone(t,700+p*500,.025,{peak:.07,type:'triangle',wet:.3});nz(t,.02,{f:2600,q:2,peak:.06,wet:.2})}catch(e){}}
// Points : petite note ronde, montante ou descendante
function sPop(up){if(!sOK())return;const t=actx.currentTime;try{const f=up?660:440;tone(t,f,.12,{peak:.12,f2:up?f*1.25:f*.8,wet:.5});tone(t,f*2,.06,{peak:.03,wet:.3})}catch(e){}}
// Petit carillon pour un résultat (oracle, équipe qui commence, roue arrêtée)
const BELL=[[1,1],[2.76,.35],[5.4,.12],[8.93,.05]];
function bell(t,f,peak,dur=1.4){for(const[r,a]of BELL)tone(t,f*r,dur/Math.sqrt(r),{peak:peak*a,a:.002,wet:1.2})}
function sChime(){if(!sOK())return;const t=actx.currentTime;try{bell(t,784,.09);bell(t+.11,1175,.07)}catch(e){}}
function sDrop(){if(!sOK())return;const t=actx.currentTime;try{tone(t,180,.18,{peak:.18,f2:90,wet:.3});nz(t,.06,{type:'lowpass',f:700,peak:.12,wet:.2})}catch(e){}}

/* ---------- tapis : physique ---------- */
const tray=$('#tray');let bodies=[],raf=0,token=0;
function clearTray(){cancelAnimationFrame(raf);raf=0;bodies=[];tray.querySelectorAll('.die,.card,.pile,.teams,.wheel,.timer,.board,.bempty').forEach(e=>e.remove());$('#hint').hidden=true}
function dieSize(n){return Math.round(Math.max(30,Math.min(78,Math.sqrt(tray.clientWidth*tray.clientHeight/(n*5)))))}
function drawDie(b){b.el.innerHTML=dieSVG(b.s.kind,b.face,b.s.c,b.s.t)}
function setT(b){const i=Math.floor((b.tb+90)/180),a=b.tb-i*180;b.el.style.transform=`translate(${(b.x-b.r).toFixed(1)}px,${(b.y-b.r).toFixed(1)}px) rotate(${b.rot.toFixed(1)}deg) perspective(${b.r*7}px) rotateX(${a.toFixed(1)}deg)`}
function mkBody(s,size){const el=document.createElement('div');el.className='die';el.style.width=el.style.height=size+'px';tray.append(el);return{s,el,r:size/2,stop:false}}
function finish(b){b.face=b.s.label;drawDie(b);if(b.s.cls)b.el.classList.add(b.s.cls)}
function placeStatic(specs){
  const W=tray.clientWidth,H=tray.clientHeight,n=specs.length,size=dieSize(n),cols=Math.max(1,Math.ceil(Math.sqrt(n*W/H))),rows=Math.ceil(n/cols);
  bodies=specs.map((s,i)=>{const b=mkBody(s,size),cw=W/cols,ch=H/rows,inRow=Math.min(cols,n-Math.floor(i/cols)*cols),off=(W-inRow*cw)/2;
    Object.assign(b,{x:off+(i%cols+.5)*cw+(Math.random()-.5)*cw*.2,y:(Math.floor(i/cols)+.5)*ch+(Math.random()-.5)*ch*.2,rot:(Math.random()-.5)*40,tb:0,tgt:0,stop:true});finish(b);setT(b);return b})}
function throwDice(specs,done){
  clearTray();const my=++token;
  if(reduce){placeStatic(specs);done();return}
  const W=tray.clientWidth,H=tray.clientHeight,size=dieSize(specs.length),r=size/2,left=Math.random()<.5,sp=Math.max(W,H);
  bodies=specs.map(s=>{const b=mkBody(s,size);Object.assign(b,{x:left?r+rnd(30):W-r-rnd(30),y:r+Math.random()*(H-2*r),vx:(left?1:-1)*sp*(1.2+Math.random()*.9),vy:(Math.random()-.5)*sp*1.4,rot:Math.random()*360,vr:(Math.random()-.5)*1500,tb:Math.random()*120-60,idx:null,face:s.faces[rnd(s.faces.length)]});drawDie(b);setT(b);return b});
  let last=performance.now();const t0=last;
  const clampW=b=>{
    if(b.x<b.r){b.x=b.r;if(b.vx<0){hit(-b.vx);b.vx=-b.vx*.6;b.vr+=b.vy*.6}}
    if(b.x>W-b.r){b.x=W-b.r;if(b.vx>0){hit(b.vx);b.vx=-b.vx*.6;b.vr-=b.vy*.6}}
    if(b.y<b.r){b.y=b.r;if(b.vy<0){hit(-b.vy);b.vy=-b.vy*.6;b.vr-=b.vx*.6}}
    if(b.y>H-b.r){b.y=H-b.r;if(b.vy>0){hit(b.vy);b.vy=-b.vy*.6;b.vr+=b.vx*.6}}};
  const step=now=>{
    if(my!==token)return;
    const dt=Math.min(.033,(now-last)/1000),el=(now-t0)/1000;last=now;
    for(const b of bodies){
      if(b.stop){b.tb+=(b.tgt-b.tb)*Math.min(1,dt*14);continue}
      const k=Math.exp(-(1.3+el*1.4)*dt);b.vx*=k;b.vy*=k;b.vr*=k;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;clampW(b);
      const v=Math.hypot(b.vx,b.vy);b.tb+=v*dt*90/(Math.PI*b.r);
      const i=Math.floor((b.tb+90)/180);if(i!==b.idx){b.idx=i;b.face=b.s.faces[rnd(b.s.faces.length)];drawDie(b)}
      if(v<22||el>2.8){b.vx=b.vy=b.vr=0;b.stop=true;b.tgt=b.idx*180;finish(b)}}
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],c=bodies[j];if(a.stop&&c.stop)continue;
      let dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);const m=a.r+c.r;if(d>=m)continue;if(d<.01){dx=1;dy=0;d=1}
      const nx=dx/d,ny=dy/d,ov=m-d;
      if(a.stop){c.x+=nx*ov;c.y+=ny*ov}else if(c.stop){a.x-=nx*ov;a.y-=ny*ov}else{a.x-=nx*ov/2;a.y-=ny*ov/2;c.x+=nx*ov/2;c.y+=ny*ov/2}
      const rv=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(rv>0)continue;const J=-1.8*rv;
      if(a.stop){c.vx+=J*nx;c.vy+=J*ny}else if(c.stop){a.vx-=J*nx;a.vy-=J*ny}else{a.vx-=J/2*nx;a.vy-=J/2*ny;c.vx+=J/2*nx;c.vy+=J/2*ny}
      a.vr+=(Math.random()-.5)*300;c.vr+=(Math.random()-.5)*300;hit(-rv)}
    for(const b of bodies){if(!b.stop)clampW(b);setT(b)}
    if(bodies.every(b=>b.stop&&Math.abs(b.tgt-b.tb)<.6)){bodies.forEach(b=>{b.tb=b.tgt;setT(b)});raf=0;done();return}
    raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step)}

/* ---------- cartes ---------- */
const SU={H:{n:'cœur',red:1},D:{n:'carreau',red:1},C:{n:'trèfle'},S:{n:'pique'}};
const SUIT_SVG={
  H:'<path d="M50 90C20 68 5 51 5 32 5 16 17 6 30 6c9 0 16 5 20 13 4-8 11-13 20-13 13 0 25 10 25 26 0 19-15 36-45 58z"/>',
  D:'<path d="M50 3 87 50 50 97 13 50z"/>',
  S:'<path d="M50 3C40 22 5 39 5 61c0 14 10 22 22 22 9 0 16-5 20-12-1 11-5 19-13 25h32c-8-6-12-14-13-25 4 7 11 12 20 12 12 0 22-8 22-22C95 39 60 22 50 3z"/>',
  C:'<circle cx="50" cy="27" r="21"/><circle cx="27" cy="60" r="21"/><circle cx="73" cy="60" r="21"/><path d="M45 52c0 22-5 34-13 44h36c-8-10-13-22-13-44z"/>'};
const suit=s=>`<svg viewBox="0 0 100 100" fill="currentColor">${SUIT_SVG[s]}</svg>`;
const CROWN={
  R:'<svg viewBox="0 0 100 60"><path d="M10 54 5 14l24 20L50 5l21 29 24-20-5 40z" fill="#e0aa2a" stroke="#5a3a07" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="40" r="6" fill="#c8102e"/><circle cx="28" cy="44" r="4" fill="#2c5aa0"/><circle cx="72" cy="44" r="4" fill="#2c5aa0"/></svg>',
  D:'<svg viewBox="0 0 100 60"><path d="M12 54Q50 -4 88 54z" fill="#e0aa2a" stroke="#5a3a07" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="16" r="6" fill="#fffdf7" stroke="#5a3a07" stroke-width="3"/><circle cx="32" cy="34" r="5" fill="#c8102e"/><circle cx="68" cy="34" r="5" fill="#c8102e"/><circle cx="50" cy="40" r="6" fill="#2c5aa0"/></svg>',
  V:'<svg viewBox="0 0 100 60"><path d="M8 54Q12 24 48 22 84 22 90 54z" fill="#2c5aa0" stroke="#14284a" stroke-width="4" stroke-linejoin="round"/><path d="M56 24Q74 0 97 4 82 14 66 30z" fill="#c8102e" stroke="#6b0a18" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="46" width="82" height="8" fill="#e0aa2a"/></svg>'};
const STAR='<svg viewBox="0 0 100 100"><path d="M50 4l13 32 34 2-26 22 9 34-30-19-30 19 9-34L3 38l34-2z" fill="currentColor"/><circle cx="50" cy="52" r="10" fill="#fffdf7"/></svg>';
const PIP={2:[[50,0],[50,100]],3:[[50,0],[50,50],[50,100]],4:[[0,0],[100,0],[0,100],[100,100]],5:[[0,0],[100,0],[50,50],[0,100],[100,100]],6:[[0,0],[100,0],[0,50],[100,50],[0,100],[100,100]],7:[[0,0],[100,0],[50,25],[0,50],[100,50],[0,100],[100,100]],8:[[0,0],[100,0],[50,25],[0,50],[100,50],[50,75],[0,100],[100,100]],9:[[0,0],[100,0],[0,33.3],[100,33.3],[50,50],[0,66.7],[100,66.7],[0,100],[100,100]],10:[[0,0],[100,0],[50,16.7],[0,33.3],[100,33.3],[0,66.7],[100,66.7],[50,83.3],[0,100],[100,100]]};
const RN={A:'As',V:'Valet',D:'Dame',R:'Roi'};
function cname(id){if(id[0]==='X')return id[1]==='R'?'Joker rouge':'Joker noir';const s=id.slice(-1),r=id.slice(0,-1);return`${RN[r]||r} de ${SU[s].n}`}
function cardFace(id){
  if(id[0]==='X'){const red=id[1]==='R',w=[...'JOKER'].map(c=>`<span>${c}</span>`).join('');return`<div class="cf joker${red?' red':''}"><div class="cn tl">${w}</div><div class="cn br">${w}</div><div class="jk">${STAR}<span>Joker</span></div></div>`}
  const s=id.slice(-1),r=id.slice(0,-1),ic=suit(s),cor=`<span>${r}</span>${ic}`;let mid;
  if(r==='A')mid=`<div class="ace">${ic}</div>`;
  else if(RN[r])mid=`<div class="court"><div class="crown">${CROWN[r]}</div><div class="cl">${r}</div><div class="cs">${ic}</div></div>`;
  else mid=`<div class="mid">${PIP[r].map(([x,y])=>`<i class="pip${y>55?' dn':''}" style="left:${x}%;top:${y}%">${ic}</i>`).join('')}</div>`;
  return`<div class="cf${SU[s].red?' red':''}"><div class="cn tl">${cor}</div><div class="cn br">${cor}</div>${mid}</div>`}
function fullDeck(type){if(type==='tarot')return shuf(tarotIds(S.cards.tset==='maj'));const ranks=type===32?['7','8','9','10','V','D','R','A']:['A','2','3','4','5','6','7','8','9','10','V','D','R'];
  const d=[];for(const s of'HDCS')for(const r of ranks)d.push(r+s);if(type===54)d.push('XR','XN');
  for(let i=d.length-1;i>0;i--){const j=rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}return d}
const shuf=d=>{for(let i=d.length-1;i>0;i--){const j=rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}return d};
const isT=()=>S.cards.type==='tarot';
const deckSize=()=>isT()?(S.cards.tset==='maj'?22:78):S.cards.type;
const cName=id=>/^[MCDEB]\d/.test(id)?tarotName(id):cname(id);
const CROSS=[['Pour','Ce qui est favorable'],['Contre','Ce qui s’oppose'],['Chemin','L’évolution, le conseil'],['Issue','Le résultat probable'],['Synthèse','Le cœur de la question']];
function showPile(){tray.querySelector('.pile')?.remove();const p=document.createElement('div');const n=S.cards.rep?deckSize():S.cards.deck.length;p.className='pile'+(isT()?' tpile':'')+(n?'':' vide');p.innerHTML=`<b>${n}</b>`;p.title='Paquet';tray.append(p)}
function dealCards(ids,done,anim,rev=[],cross=false){
  clearTray();showPile();const my=++token,tar=/^[MCDEB]\d/.test(ids[0]||''),R=tar?1.7:1.4;
  const W=tray.clientWidth,H=tray.clientHeight,n=ids.length;let place;
  if(cross&&n===5){const cw=Math.floor(Math.max(40,Math.min(110,(W-40)/3.3,(H-24)/(3*R+.25)))),ch=Math.round(cw*R),gx=cw*1.12,gy=ch*1.04,cx=W/2,cy=H/2;
    const P=[[cx-gx,cy],[cx+gx,cy],[cx,cy-gy],[cx,cy+gy],[cx,cy]];place=i=>({cw,ch,x:P[i][0]-cw/2,y:P[i][1]-ch/2,rot:0})}
  else{const rows=n>5&&W<640?2:1,k=Math.ceil(n/rows);
    const cw=Math.floor(Math.max(40,Math.min(132,(W-28)/(k*.62+.38),((H-28)/rows-(rows>1?6:0))/R))),ch=Math.round(cw*R);
    place=i=>{const row=Math.floor(i/k),col=i%k,kk=row<rows-1?k:n-k*(rows-1),stp=kk>1?Math.min(cw+10,(W-28-cw)/(kk-1)):0;
      return{cw,ch,x:(W-(cw+stp*(kk-1)))/2+col*stp,y:rows===1?(H-ch)/2:H/2-ch-5+row*(ch+10),rot:(col-(kk-1)/2)*(kk>1?3:0)+(Math.random()-.5)*3}}}
  ids.forEach((id,i)=>{
    const{cw,ch,x,y,rot}=place(i);
    const el=document.createElement('div');el.className='card'+(tar?' tcard':'')+(rev[i]?' rev':'');el.style.cssText=`width:${cw}px;height:${ch}px;--w:${cw}px;z-index:${2+i}`;el.dataset.i=i;
    el.innerHTML=tar?`<div class="in"><div class="face back tback">${tarotBackSVG()}</div><div class="face front tfront">${tarotSVG(id)}</div></div>${cross?`<span class="cpos">${i+1}</span>`:''}`
      :`<div class="in"><div class="face back"></div><div class="face front">${cardFace(id)}</div></div>`;
    el.setAttribute('aria-label',cName(id)+(rev[i]?', renversée':''));tray.append(el);
    const end=`translate(${x}px,${y}px) rotate(${rot}deg)`;
    if(!anim||reduce){el.style.transform=end;el.classList.add('up');return}
    el.style.transform=`translate(${14+26-cw/2}px,${14+37-ch/2}px) scale(${52/cw}) rotate(-4deg)`;
    setTimeout(()=>{if(my!==token)return;el.style.transform=end;sDeal()},60+i*130);
    setTimeout(()=>{if(my!==token)return;el.classList.add('up')},480+i*130)});
  if(done){if(!anim||reduce)done();else setTimeout(()=>{if(my===token)done()},950+n*130)}}
function tarotZoom(i){const L=S.last.cartes;if(!L?.ids?.[i])return;const id=L.ids[i],rv=!!L.rev?.[i],pos=L.cross?CROSS[i]:null;
  const z=$('#zoom');z.innerHTML=`<div class="zin"><div class="zcard${rv?' rev':''}">${tarotSVG(id)}</div><div class="ztx">${pos?`<small>${i+1} · ${pos[0]} — ${pos[1]}</small>`:''}<h3>${tarotName(id)}${rv?' <em>renversée</em>':''}</h3><p>${tarotMeaning(id,rv)}</p>${rv?`<p class="zalt"><b>À l’endroit :</b> ${tarotMeaning(id,false)}</p>`:''}<button class="ghost" id="zclose">Fermer</button></div></div>`;
  z.hidden=false;vib()}

/* ---------- interface ---------- */
const LAD={8:'Légendaire',7:'Épique',6:'Fantastique',5:'Superbe',4:'Excellent',3:'Bon',2:'Correct',1:'Moyen',0:'Médiocre','-1':'Mauvais','-2':'Terrible','-3':'Catastrophique','-4':'Abominable'};
const lad=v=>v>8?'Au-delà du légendaire':v<-4?'Abominable':LAD[v];
const STEP={'dice.mod':[-50,50,v=>sg(v)],'dice.thr':[2,100,v=>'≥ '+v],'fate.n':[1,8,v=>String(v)],'fate.skill':[-4,8,v=>`${sg(v)}<small>${lad(v)}</small>`],'fate.bonus':[-12,12,v=>sg(v)],'fate.diff':[-4,8,v=>`${sg(v)}<small>${lad(v)}</small>`],'cards.n':[1,10,v=>String(v)],'teams.n':[2,12,v=>String(v)],'timer.min':[0,99,v=>v+'<small>min</small>'],'timer.sec':[0,55,v=>String(v).padStart(2,'0')+'<small>s</small>']};
const CHIPS={'dice.mod':[-4,-3,-2,-1,0,1,2,3,4],'fate.bonus':[-2,-1,0,1,2,4]};
const SEGS={'scores.by':[['players','Joueurs'],['teams','Équipes']],'scores.step':[[1,'±1'],[5,'±5'],[10,'±10']],'wheel.style':[['bottle','Bouteille'],['arrow','Flèche']],'wheel.mode':[['qui','Qui va… ?'],['dir','Bouteille / flèche']],'wheel.src':[['players','Joueurs'],['teams','Équipes']],'timer.mode':[['sab','Sablier'],['chr','Chronomètre']],'dice.mode':[['sum','Somme'],['best','Meilleur dé'],['worst','Pire dé'],['succ','Réussites']],'cards.type':[[32,'32'],[52,'52'],[54,'54 + jokers'],['tarot','Tarot']],'cards.tset':[['all','78 cartes'],['maj','22 arcanes majeurs']],'cards.spread':[['free','Libre'],['cross','Croix (5)']]};
const LIKP={'-2':'1 chance sur 6','-1':'2 chances sur 6','0':'3 chances sur 6','1':'4 chances sur 6','2':'5 chances sur 6'};
const TABS={des:'Dés',fate:'Fate',cartes:'Cartes',oracle:'Oracle',equipes:'Équipes',roue:'Roue',temps:'Temps'};
const HINT={des:'Touchez le tapis ou le bouton rouge pour lancer',fate:'Touchez le tapis ou le bouton rouge pour lancer',cartes:'Touchez le tapis pour tirer',oracle:'Touchez le tapis pour consulter l’oracle',equipes:'Ajoutez les joueurs, puis formez les équipes',roue:'',temps:'',points:''};
const EMPTY={des:'Choisissez vos dés, puis lancez.',fate:'Lancez les dés Fate.',cartes:'Tirez une carte du paquet.',oracle:'Posez votre question à voix haute, puis consultez l’oracle.',equipes:'Les équipes apparaîtront sur le tapis.',roue:'Touchez le tapis pour faire tourner.',points:'Les scores s’affichent sur le tapis.',temps:'Touchez le tapis pour démarrer ou mettre en pause.'};

function build(){
  $('#dgrid').innerHTML=DICE.map(d=>`<div class="dt" data-die="${d.k}"><button class="dpick" data-add="${d.k}" aria-label="Ajouter un ${d.k}">${dieSVG(d.k==='d100'?'d10':d.k,d.k==='d100'?'%':d.k==='d6'?'5':String(d.f),d.c,d.t)}</button><span class="dname">${d.k.toUpperCase()}</span><div class="pm"><button class="minus" data-sub="${d.k}" aria-label="Retirer un ${d.k}">−</button><output class="cnt">0</output><button class="plus" data-add="${d.k}" aria-label="Ajouter un ${d.k}">+</button></div></div>`).join('');
  $$('.chips[data-k]').forEach(c=>c.innerHTML=CHIPS[c.dataset.k].map(v=>`<button data-v="${v}">${sg(v)}</button>`).join(''));
  $$('.seg[data-k]').forEach(c=>c.innerHTML=SEGS[c.dataset.k].map(([v,l])=>`<button data-v="${v}">${l}</button>`).join(''));
  $('#durChips').innerHTML=[[30,'30 s'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min'],[600,'10 min']].map(([v,l])=>`<button data-dur="${v}">${l}</button>`).join('');
  $('#ladder').innerHTML=[8,7,6,5,4,3,2,1,0,-1,-2,-3,-4].map(v=>`<span>${sg(v)}</span><span>${LAD[v]}</span>`).join('')}

function formula(){const p=DICE.filter(d=>S.dice.c[d.k]>0).map(d=>S.dice.c[d.k]+d.k);return p.length?p.join(' + ')+(S.dice.mod&&S.dice.mode!=='succ'?' '+sg(S.dice.mod).replace(/^([+−])/,'$1 '):''):''}
function paint(){
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===S.tab));
  $$('.pane').forEach(p=>p.classList.toggle('on',p.dataset.pane===S.tab));
  $$('.step').forEach(s=>s.querySelector('output').innerHTML=STEP[s.dataset.k][2](g(s.dataset.k)));
  $$('.chips[data-k],.seg[data-k]').forEach(c=>c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===String(g(c.dataset.k)))));
  $$('.dt').forEach(t=>{const n=S.dice.c[t.dataset.die];t.classList.toggle('has',n>0);t.querySelector('.cnt').textContent=n});
  $('#succOpts').hidden=S.dice.mode!=='succ';$('#dones').checked=S.dice.ones;$('#dexp').checked=S.dice.exp;
  $('#fcmp').checked=S.fate.cmp;$('#diffRow').hidden=!S.fate.cmp;$('#crep').checked=S.cards.rep;
  const left=S.cards.deck.length,ds=deckSize();$('#deckInfo').innerHTML=S.cards.rep?`Paquet complet<small>${ds} cartes, remélangé à chaque tirage</small>`:`${left} carte${left>1?'s':''} dans le paquet<small>sur ${ds}</small>`;
  $('#tarOpts').hidden=!isT();$('#trev').checked=S.cards.trev;$('#nRow').hidden=isT()&&S.cards.spread==='cross';$('#ctitle').textContent=isT()?'Tarot':'Cartes à jouer';
  $('#snd').setAttribute('aria-pressed',S.sound);
  const f=formula();
  $('#go').textContent={des:f?'Lancer '+f:'Choisissez des dés',fate:`Lancer ${S.fate.n}dF`,cartes:isT()&&S.cards.spread==='cross'?'Tirer la croix':`Tirer ${S.cards.n} carte${S.cards.n>1?'s':''}`,oracle:'Consulter l’oracle',equipes:S.teams.res?'Remélanger':'Former les équipes',roue:'',temps:'',points:S.scores.undo.length?'Annuler':'Rien à annuler'}[S.tab];
  $('#tclear').hidden=!S.teams.res;$('#first2').hidden=!S.teams.res;renderTeamEdit();$('#pRoster').hidden=S.scores.by!=='players';$('#pTeamNote').hidden=!(S.scores.by==='players'&&S.teams.res);
  const alt=altLabel();$('#alt').hidden=!alt;if(alt)$('#alt').textContent=alt;
  if(S.tab==='temps')$('#go').textContent=goTimerLabel();
  if(S.tab==='roue')$('#go').textContent=S.wheel.mode==='qui'?'Lancer la roue':S.wheel.style==='bottle'?'Faire tourner la bouteille':'Faire tourner la flèche';
  paintQui();
  $('#wnames').checked=S.wheel.names;$('#dRoster').hidden=!S.wheel.names;$('#qRoster').hidden=S.wheel.src!=='players';
  $('#sabOpts').hidden=S.timer.mode!=='sab';$('#tlap').hidden=S.timer.mode!=='chr';
  const dur=S.timer.min*60+S.timer.sec;$$('#durChips button').forEach(b=>b.classList.toggle('on',+b.dataset.dur===dur));
  $('#laps').innerHTML=S.timer.mode==='chr'?S.timer.chr.laps.map((l,i,a)=>`<li><span>Tour ${i+1}</span><b>${fmt(l,1)}</b><small>+${fmt(l-(a[i-1]||0),1)}</small></li>`).reverse().join(''):'';
  $('#hint').textContent=HINT[S.tab];
  const T=S.teams,np=T.names.length;renderRosters();
  const lo=Math.floor(np/T.n),hi=Math.ceil(np/T.n);$('#tsize').textContent=np<T.n?`${np} joueur${np>1?'s':''} : pas assez pour ${T.n} équipes`:`${np} joueurs : équipes de ${lo===hi?lo:lo+' ou '+hi}`;
  const h=S.hist;$('#hist').innerHTML=h.length?h.map(x=>`<li><time>${esc(x.t)}</time><span><span class="hk">${esc(x.k)}</span><span class="hd">${esc(x.d)}</span></span><span class="hr">${esc(x.r)}</span></li>`).join(''):'<li class="empty">Vos tirages apparaîtront ici.</li>'}
function showResult(html){$('#result').innerHTML=html}
function restore(){
  clearTray();rollTok++;wheelTok++;const L=S.last[S.tab],dicey=S.tab==='des'||S.tab==='fate';
  if(D3){D3.visible(dicey);if(!dicey||!L?.poses)D3.clear()}
  if(S.tab==='cartes'){if(L?.ids?.length)dealCards(L.ids,null,false,L.rev||[],!!L.cross);else showPile()}
  else if(S.tab==='oracle'){if(L?.pick)oracleScene(L.pick,false)}
  else if(S.tab==='equipes'){if(S.teams.res){renderTeams(false);if(S.teams.first!=null)markWin(S.teams.first)}}
  else if(S.tab==='points'){renderBoard();showResult('');return}
  else if(S.tab==='roue'){renderWheel();if(L&&L.mode!==S.wheel.mode){showResult('');return}}
  else if(S.tab==='temps')renderTimer();
  else if(D3&&L?.poses)D3.show(L.list,L.poses,L.size);
  else if(!D3&&L?.specs)placeStatic(L.specs);
  if(!L&&!(S.tab==='equipes'&&S.teams.res)&&HINT[S.tab])$('#hint').hidden=false;
  if(S.tab==='temps'){showResult('');return}
  showResult(L?L.html:`<div class="big" style="opacity:.35">—</div><div class="det">${EMPTY[S.tab]}</div>`)}
function addHist(k,d,r){const t=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});S.hist.unshift({t,k,d,r});S.hist.length=Math.min(S.hist.length,60)}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
const vib=()=>{try{navigator.vibrate?.(25)}catch(e){}};
const rolling=()=>showResult(`<div class="big" style="opacity:.5">…</div><div class="det">&nbsp;</div>`);

/* ---------- tirages ---------- */
let D3=null,rollTok=0;
const DSIDES={d4:4,d6:6,d8:8,d10:10,d12:12,d20:20,d100t:10,d100u:10,dF:6};
const DCOL=Object.fromEntries(DICE.map(d=>[d.k,d]));
function spec2d(d,v){const k=d.kind,k2=k==='dF'?'dF':k==='d10'||k==='d100t'||k==='d100u'?'d10':k;
  const faces=k==='dF'?['+','−','']:k==='d100t'?range(0,9).map(x=>x+'0'):k==='d100u'?range(0,9):range(1,DSIDES[k]).map(x=>labelOf(k,+x));
  return{kind:k2,label:labelOf(k,v),faces,c:d.c,t:d.t}}
// lance une liste de dés (3D si possible, sinon 2D) ; keep ajoute aux dés déjà sur le tapis
function physRoll(list,keep){
  if(D3){if(!keep)clearTray();D3.visible(true);return D3.roll(list,{onHit:hit,instant:reduce,keep})}
  const values=list.map(d=>roll(DSIDES[d.kind]));
  if(keep)return Promise.resolve({values});
  return new Promise(r=>throwDice(list.map((d,i)=>spec2d(d,values[i])),()=>r({values})))}
const itemVal=(rec,it)=>{if(it.k==='d100'){const t=rec.values[it.idx[0]]%10,u=rec.values[it.idx[1]]%10;return t===0&&u===0?100:t*10+u}return rec.values[it.idx[0]]};
const FMAP={1:1,2:1,3:0,4:0,5:-1,6:-1};
async function rollDice(){
  const pool=[];DICE.forEach(d=>{for(let i=0;i<S.dice.c[d.k];i++)pool.push(d)});
  if(!pool.length){toast('Ajoutez au moins un dé');return}
  const list=[],items=[];
  pool.forEach(d=>{if(d.k==='d100'){items.push({k:'d100',idx:[list.length,list.length+1]});list.push({kind:'d100t',c:d.c,t:d.t},{kind:'d100u',c:D100U.c,t:D100U.t})}
    else{items.push({k:d.k,idx:[list.length]});list.push({kind:d.k,c:d.c,t:d.t})}});
  const my=++rollTok;rolling();vib();
  const r=await physRoll(list);if(my!==rollTok)return;
  const rec={tab:'des',list,items,values:r.values.slice(),size:r.size,poses:r.poses,f:formula(),mod:S.dice.mod,mode:S.dice.mode,thr:S.dice.thr,ones:S.dice.ones,boom:0};
  if(S.dice.exp){let pend=items.filter(it=>it.k!=='d100'&&itemVal(rec,it)===DSIDES[it.k]);
    while(pend.length&&list.length<40){const add=pend.slice(0,40-list.length).map(it=>({kind:it.k,c:DCOL[it.k].c,t:DCOL[it.k].t}));
      const start=list.length;list.push(...add);rec.boom+=add.length;showResult(`<div class="big" style="opacity:.6">Explosion !</div><div class="det">${add.length} dé${add.length>1?'s':''} de plus</div>`);
      const r2=await physRoll(add,true);if(my!==rollTok)return;rec.values.push(...r2.values);if(r2.poses)rec.poses=r2.poses;
      const ni=add.map((a,j)=>({k:a.kind,idx:[start+j],x:1}));items.push(...ni);pend=ni.filter(it=>itemVal(rec,it)===DSIDES[it.k])}}
  finishDice(rec,'')}
function finishDice(rec,note){
  const vals=rec.items.map(it=>itemVal(rec,it)),mode=rec.mode,mod=rec.mod;let big,how='',extra='';
  const kinds=[...new Set(rec.items.map(it=>it.k))];
  const groups=kinds.map(k=>{const its=rec.items.filter(it=>it.k===k);return`<b>${its.filter(i=>!i.x).length}${k}</b> : ${its.map(it=>{const v=itemVal(rec,it),ok=mode==='succ'&&v>=rec.thr;return(it.x?'+':'')+(ok?`<u>${v}</u>`:v)}).join(', ')}`}).join(' · ');
  if(mode==='succ'){const ok=vals.filter(v=>v>=rec.thr).length,un=rec.ones?vals.filter(v=>v===1).length:0,n=Math.max(0,ok-un);
    big=`${n} réussite${n>1?'s':''}`;how=`seuil ${rec.thr}${un?` · ${un} « 1 » annule${un>1?'nt':''} ${un>1?'des':'une'} réussite${un>1?'s':''}`:''}`;rec.total=n}
  else{const base=mode==='best'?Math.max(...vals):mode==='worst'?Math.min(...vals):vals.reduce((a,b)=>a+b,0);rec.total=base+mod;big=String(rec.total);
    how=mode==='best'?`meilleur dé ${base}`:mode==='worst'?`pire dé ${base}`:(vals.length>1?`somme ${base}`:'');
    if(rec.items.length===1&&rec.items[0].k==='d20'){if(vals[0]===20)extra='<span class="pill st">20 naturel !</span>';if(vals[0]===1)extra='<span class="pill ko">1 naturel…</span>'}
    if(mode!=='sum'&&rec.items.length===2&&rec.items.every(i=>i.k==='d20'))extra+=`<span class="pill">${mode==='best'?'Avantage':'Désavantage'}</span>`}
  const det=`${groups}${how?` · ${how}`:''}${rec.boom?` · ${rec.boom} explosion${rec.boom>1?'s':''}`:''}${mod&&mode!=='succ'?` · modificateur ${sg(mod)}`:''}${note?` · ${note}`:''}`;
  const html=`<div class="big">${big}</div><div class="det">${det}</div>${extra}`;
  rec.html=html;showResult(html);S.last.des=rec;
  addHist(rec.f+(mode==='best'||mode==='worst'?` (${mode==='best'?'meilleur':'pire'})`:mode==='succ'?` (≥${rec.thr})`:'')+(note?' · relance':''),det.replace(/<[^>]+>/g,''),mode==='succ'?big:String(rec.total));paint();save()}
async function rollFate(){
  const n=S.fate.n,list=Array.from({length:n},()=>({kind:'dF',c:'#f3ead7',t:'#1b1b1b'})),my=++rollTok;rolling();vib();
  const r=await physRoll(list);if(my!==rollTok)return;
  finishFate({tab:'fate',list,items:list.map((_,i)=>({k:'dF',idx:[i]})),values:r.values.slice(),size:r.size,poses:r.poses,skill:S.fate.skill,bonus:S.fate.bonus,cmp:S.fate.cmp,diff:S.fate.diff},'')}
function finishFate(rec,note){
  const v=rec.values.map(x=>FMAP[x]),sum=v.reduce((a,b)=>a+b,0),total=sum+rec.skill+rec.bonus;let out='',res='';
  if(rec.cmp){const m=total-rec.diff;const [cls,txt]=m<0?['ko','Échec']:m===0?['eq','Égalité']:m>=3?['st','Réussite avec style']:['ok','Réussite'];
    out=`<span class="pill ${cls}">${txt} · marge ${sg(m)} cran${Math.abs(m)>1?'s':''}</span>`;res=`${txt} (${sg(m)})`}
  const det=`Dés ${v.map(x=>x>0?'[+]':x<0?'[−]':'[ ]').join('')} = <b>${sg(sum)}</b> · compétence ${sg(rec.skill)}${rec.bonus?` · bonus ${sg(rec.bonus)}`:''}${rec.cmp?` · difficulté ${sg(rec.diff)} (${lad(rec.diff)})`:''}${note?` · ${note}`:''}`;
  const html=`<div class="big">${sg(total)} <span style="font-size:.55em">${lad(total)}</span></div><div class="det">${det}</div>${out}`;
  rec.html=html;showResult(html);S.last.fate=rec;
  addHist(`${rec.list.length}dF ${sg(rec.skill+rec.bonus)}${note?' · relance':''}`,det.replace(/<[^>]+>/g,''),sg(total)+(res?' · '+res:''));paint();save()}
async function rerollOne(i){
  const tab=S.tab,rec=S.last[tab];if(!rec||!D3)return;const my=++rollTok;vib();audioOn();
  const r=await D3.reroll(i,{instant:reduce});if(my!==rollTok||!r)return;
  rec.values=r.all;rec.poses=r.poses;const it=rec.items.find(x=>x.idx.includes(i)),nm=it?(it.k==='dF'?'dé Fate':it.k):'dé';
  tab==='des'?finishDice(rec,`${nm} relancé`):finishFate(rec,`${nm} relancé`)}
function drawCards(){
  const C=S.cards,cross=isT()&&C.spread==='cross',want=cross?5:C.n;if(C.rep)C.deck=fullDeck(C.type);
  if(!C.deck.length){toast('Le paquet est vide : ramassez et mélangez');return}
  if(cross&&C.deck.length<5){toast('Pas assez de cartes pour la croix : ramassez et mélangez');return}
  const n=Math.min(want,C.deck.length),ids=C.deck.splice(0,n),rev=ids.map(()=>isT()&&C.trev&&Math.random()<.5);
  if(n<want)toast(`Plus que ${n} carte${n>1?'s':''} dans le paquet`);
  const names=ids.map((id,i)=>cName(id)+(rev[i]?' (renversée)':''));let html;
  if(isT()){const li=ids.map((id,i)=>`<li data-z="${i}"><b>${cross?`${i+1}. ${CROSS[i][0]} : `:''}${tarotName(id)}</b>${rev[i]?' <em>renversée</em>':''}<span>${tarotMeaning(id,rev[i])}</span></li>`).join('');
    html=`<ul class="tlist">${li}</ul><div class="det">Touchez une carte pour l’agrandir${C.rep?'':` · reste ${C.deck.length}`}</div>`}
  else html=`<div class="big" style="font-size:clamp(28px,7vw,42px)">${n===1?names[0]:n+' cartes'}</div><div class="det">${n>1?names.join(' · '):'&nbsp;'}${C.rep?'':` · reste ${C.deck.length}`}</div>`;
  rolling();vib();paint();save();
  dealCards(ids,()=>{showResult(html);S.last.cartes={ids,rev,cross,html};addHist(isT()?(cross?'Tarot · croix':'Tarot'):`Carte${n>1?'s':''} (${C.type})`,names.join(', '),n>1?n+' cartes':'1 carte');paint();save()},true,rev,cross)}
const ORA={YE:['Oui','et…','Oui, et…'],Y:['Oui','','Oui'],YM:['Oui','mais…','Oui, mais…'],NM:['Non','mais…','Non, mais…'],N:['Non','','Non'],NE:['Non','et…','Non, et…']};
const MEAN={'Oui, et…':'Oui, avec un avantage en plus.','Oui':'Oui, tout simplement.','Oui, mais…':'Oui, avec une complication ou un coût.','Non, mais…':'Non, avec une consolation ou une ouverture.','Non':'Non, tout simplement.','Non, et…':'Non, et en plus les choses empirent.'};
const ICON_Y='<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M18 52l22 22 42-46"/></svg>';
const ICON_N='<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"><path d="M24 24l52 52M76 24L24 76"/></svg>';
function oracleFace(id){const[w,n,full]=ORA[id],y=id[0]==='Y';return`<div class="ocf" style="--oc:${y?'#1f7a45':'#b3261e'}"><small>Oracle</small><b>${w}${n?',':''}</b>${n?`<b>${n}</b>`:''}<i>${MEAN[full]}</i></div>`}
function oracleScene(pick,anim,done){
  clearTray();const my=++token,W=tray.clientWidth,H=tray.clientHeight,ids=Object.keys(ORA);
  const order=ids.filter(x=>x!==pick);for(let i=order.length-1;i>0;i--){const j=rnd(i+1);[order[i],order[j]]=[order[j],order[i]]}
  const pi=rnd(6);order.splice(pi,0,pick);
  const sw=Math.min(62,(W-28)/6.4),cw=Math.floor(Math.max(70,Math.min(160,W*.42,(H-sw*1.4-44)/1.4))),ch=Math.round(cw*1.4),ss=sw/cw,mw=Math.min(cw,(W-28)/(6*.7+.3)),ms=mw/cw;
  const P=(el,cx,cy,sc,r)=>el.style.transform=`translate(${cx-cw/2}px,${cy-ch/2}px) rotate(${r}deg) scale(${sc})`;
  const fan=k=>{const st=Math.min(mw*.78,(W-28-mw)/5);return[W/2+(k-2.5)*st,H/2+Math.abs(k-2.5)*4,(k-2.5)*5]};
  const final=k=>k===pi?[W/2,14+ch/2,1,0]:(()=>{const o=k<pi?k:k-1,st=Math.min(sw+8,(W-28)/5);return[W/2+(o-2)*st,H-12-sw*.7,ss,(o-2)*3]})();
  const els=order.map((id,k)=>{const el=document.createElement('div');el.className='card';el.style.cssText=`width:${cw}px;height:${ch}px;--w:${cw}px;z-index:${2+k}`;
    el.innerHTML=`<div class="in"><div class="face back oback">?</div><div class="face front">${oracleFace(id)}</div></div>`;tray.append(el);return el});
  const end=()=>els.forEach((el,k)=>{const[x,y,sc,r]=final(k);P(el,x,y,sc,r);if(k===pi){el.classList.add('up');el.style.zIndex=20;el.setAttribute('aria-label',ORA[pick][2])}else el.classList.add('dim')});
  if(!anim||reduce){end();done?.();return}
  els.forEach(el=>P(el,W/2,H/2,ms,0));
  const at=(t,f)=>setTimeout(()=>{if(my===token)f()},t);
  at(60,()=>{els.forEach((el,k)=>{const[x,y,r]=fan(k);P(el,x,y,ms,r)});sDeal()});
  [550,900,1250].forEach(t=>at(t,()=>{const perm=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=rnd(i+1);[perm[i],perm[j]]=[perm[j],perm[i]]}els.forEach((el,k)=>{const[x,y,r]=fan(perm[k]);P(el,x,y-10,ms,r)});shuffleSound()}));
  at(1650,()=>{els.forEach((el,k)=>{const[x,y,r]=fan(k);P(el,x,y,ms,r)})});
  at(2000,()=>{els.forEach((el,k)=>{const[x,y,sc,r]=final(k);P(el,x,y,sc,r);if(k===pi)el.style.zIndex=20;else el.classList.add('dim')});sDeal();setTimeout(sChime,450)});
  at(2550,()=>{els[pi].classList.add('up');els[pi].setAttribute('aria-label',ORA[pick][2])});
  at(3100,()=>done?.())}
function askOracle(){
  const ids=Object.keys(ORA),pick=ids[rnd(6)],ans=ORA[pick][2],yes=pick[0]==='Y';
  const html=`<div class="big ${yes?'yes':'no'}">${ans}</div><div class="det">${MEAN[ans]}</div>`;
  rolling();vib();
  oracleScene(pick,true,()=>{showResult(html);S.last.oracle={pick,html};addHist('Oracle','',ans);paint();save()})}

const TCOL=['#ff6b57','#4ea3ff','#f2b632','#b48cff','#4fd18b','#ff7fbf','#47d1e0','#d9a070','#c6e06a','#ff9f40','#9aa7ff','#e0e0e0'];
function renderTeams(anim){
  tray.querySelector('.teams')?.remove();$('#hint').hidden=true;const T=S.teams,box=document.createElement('div');box.className='teams';
  const per=T.res.reduce((a,t)=>a+t.length,0),dl=Math.min(140,2200/Math.max(1,per));
  const seq=[];T.res.forEach((t,ti)=>t.forEach((n,ni)=>seq.push([ti,ni])));seq.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  const delay={};seq.forEach(([ti,ni],k)=>delay[ti+'_'+ni]=k*dl);
  box.innerHTML=T.res.map((t,ti)=>`<div class="team" style="--tc:${TCOL[ti%TCOL.length]}"><h3>${esc(tname(ti))}<span class="badge">Commence !</span><span class="ts">${S.scores.t[ti]||0}</span></h3><ul>${t.map((n,ni)=>`<li${anim&&!reduce?` class="pop" style="animation-delay:${delay[ti+'_'+ni]}ms"`:''}>${esc(n)}</li>`).join('')}</ul></div>`).join('');
  box.addEventListener('click',e=>e.stopPropagation());
  tray.append(box);if(anim&&!reduce)seq.forEach((_,k)=>setTimeout(()=>sTick(.3+.4*(k%3)/2),k*dl));
  return seq.length*dl+350}
function markWin(i){tray.querySelectorAll('.team').forEach((t,k)=>{t.classList.remove('hl');t.classList.toggle('win',k===i)})}
function teamsHtml(){const T=S.teams;return`<div class="big" style="font-size:clamp(28px,7vw,42px)">${T.res.length} équipes</div><div class="det">${T.res.map((t,i)=>`<b>${esc(tname(i))}</b> : ${t.map(esc).join(', ')}`).join('<br>')}</div>`+(T.first!=null?`<span class="pill st">${esc(tname(T.first))} commence</span>`:'')}
function formTeams(){
  const T=S.teams,names=T.names.slice();
  if(names.length<2){toast(S.roster.length>=2?'Cochez au moins 2 joueurs':'Ajoutez au moins 2 joueurs');$('#eRoster .rin').focus();return}
  if(T.n>names.length){toast(`Il faut au moins ${T.n} joueurs pour ${T.n} équipes`);return}
  for(let i=names.length-1;i>0;i--){const j=rnd(i+1);[names[i],names[j]]=[names[j],names[i]]}
  let res=Array.from({length:T.n},()=>[]);names.forEach((n,i)=>res[i%T.n].push(n));
  for(let i=res.length-1;i>0;i--){const j=rnd(i+1);[res[i],res[j]]=[res[j],res[i]]}
  T.res=res;T.first=null;clearTray();const my=++token;vib();rolling();
  const t=renderTeams(true);paint();save();
  setTimeout(()=>{if(my!==token)return;const html=teamsHtml();showResult(html);S.last.equipes={html};addHist(`${T.n} équipes`,res.map((t,i)=>`${tname(i)} : ${t.join(', ')}`).join(' / '),`${names.length} joueurs`);paint();save()},reduce?0:t)}
const tname=i=>(S.teams.tn[i]||'').trim()||`Équipe ${i+1}`;
/* ---------- scores ---------- */
function entries(){const C=S.scores;if(C.by==='teams')return(S.teams.res||[]).map((_,i)=>({st:'t',key:i,name:tname(i),col:TCOL[i%TCOL.length],v:C.t[i]||0}));
  return scorePlayers().map(n=>({st:'p',key:n,name:n,v:C.p[n]||0}))}
function scorePlayers(){const T=S.teams,l=[];(T.res||[]).forEach(t=>t.forEach(n=>{if(!l.includes(n))l.push(n)}));T.names.forEach(n=>{if(!l.includes(n))l.push(n)});return l}
function getScore(st,key){return st==='t'?(S.scores.t[key]||0):(S.scores.p[key]||0)}
function setScore(st,key,v,noUndo){const C=S.scores;if(!noUndo){C.undo.push({st,key,prev:getScore(st,key)});if(C.undo.length>60)C.undo.shift()}
  if(st==='t')C.t[key]=v;else C.p[key]=v;save();refreshScores()}
function refreshScores(){if(S.tab==='points')renderBoard();if(S.tab==='equipes'&&tray.querySelector('.teams'))tray.querySelectorAll('.team .ts').forEach((e,i)=>e.textContent=S.scores.t[i]||0);
  $$('#teamEdit .v').forEach(b=>b.textContent=S.scores.t[+b.dataset.key]||0);paint()}
function undoScore(){const u=S.scores.undo.pop();if(!u){toast('Rien à annuler');return}setScore(u.st,u.key,u.prev,true);toast('Modification annulée')}
const scoreBtns=(st,key,v)=>`<div class="sc"><button class="m" data-st="${st}" data-key="${esc(key)}" data-sd="-1" aria-label="Retirer des points">−</button><button class="v" data-st="${st}" data-key="${esc(key)}" data-se="1" aria-label="Modifier le score">${v}</button><button class="p" data-st="${st}" data-key="${esc(key)}" data-sd="1" aria-label="Ajouter des points">+</button></div>`;
function scoreClick(e){const b=e.target.closest('button');if(!b||!b.dataset.st)return false;e.stopPropagation();
  const st=b.dataset.st,key=st==='t'?+b.dataset.key:b.dataset.key;
  if(b.dataset.sd){setScore(st,key,getScore(st,key)+ +b.dataset.sd*S.scores.step);sPop(+b.dataset.sd>0);return true}
  if(b.dataset.se){const inp=document.createElement('input');inp.type='text';inp.inputMode='numeric';inp.value=getScore(st,key);inp.setAttribute('aria-label','Nouveau score');b.replaceWith(inp);inp.focus();inp.select();
    let done=false;const commit=()=>{if(done)return;done=true;const v=parseInt(inp.value.replace('−','-'),10);if(!isNaN(v)&&v!==getScore(st,key))setScore(st,key,v);else refreshScores()};
    inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();commit()}if(ev.key==='Escape'){done=true;refreshScores()}});inp.addEventListener('blur',commit);inp.addEventListener('click',ev=>ev.stopPropagation());return true}
  return false}
function renderBoard(){tray.querySelectorAll('.board,.bempty').forEach(e=>e.remove());$('#hint').hidden=true;const E=entries();
  if(!E.length){const d=document.createElement('div');d.className='bempty';d.textContent=S.scores.by==='teams'?'Formez d’abord des équipes dans l’onglet Équipes.':'Cochez ou ajoutez des joueurs ci-dessous.';tray.append(d);return}
  const sorted=[...new Set(E.map(x=>x.v))].sort((a,b)=>b-a),top=Math.max(...E.map(x=>x.v)),anyPts=E.some(x=>x.v!==0);
  const d=document.createElement('div');d.className='board';
  d.innerHTML=E.map(x=>{const rk=sorted.indexOf(x.v)+1;return`<div class="brow${anyPts&&x.v===top?' lead':''}"><span class="rk">${rk===1?'1er':rk+'e'}</span><span class="nm">${x.col?`<i style="--tc:${x.col}"></i>`:''}${x.st==='p'?`<button class="pn" data-ren="${esc(x.key)}" aria-label="Renommer ${esc(x.name)}">${esc(x.name)}</button>`:esc(x.name)}</span>${scoreBtns(x.st,x.key,x.v)}</div>`}).join('');
  d.addEventListener('click',e=>{const r=e.target.closest('[data-ren]');if(r)renameUI(r);else scoreClick(e);e.stopPropagation()});tray.append(d)}
let teKey='';
function renderTeamEdit(){const box=$('#teamEdit'),T=S.teams;if(!T.res){box.innerHTML='';teKey='';return}
  const key=T.res.length+'|'+S.scores.by;if(key===teKey&&box.contains(document.activeElement))return;
  if(key!==teKey||!box.querySelector('input:focus')){teKey=key;
    box.innerHTML=`<h3>Noms et scores des équipes</h3>`+T.res.map((t,i)=>`<div class="ter" style="--tc:${TCOL[i%TCOL.length]}"><i></i><input type="text" data-tn="${i}" value="${esc(T.tn[i]||'')}" placeholder="Équipe ${i+1}" aria-label="Nom de l’équipe ${i+1}" maxlength="30">${scoreBtns('t',i,S.scores.t[i]||0)}</div>`).join('')}}
function whoStarts(){
  audioOn();const T=S.teams;if(!T.res){toast('Formez d’abord les équipes');return}
  if(S.tab!=='equipes'){S.tab='equipes';paint();restore()}
  if(!tray.querySelector('.teams'))renderTeams(false);
  const tr=tray.getBoundingClientRect();if(tr.top<0||tr.bottom>innerHeight-80)tray.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
  const k=T.res.length,win=rnd(k),steps=reduce?0:k*3+win+1,my=++token,els=[...tray.querySelectorAll('.team')];
  T.first=null;markWin(-1);vib();rolling();
  const end=()=>{T.first=win;markWin(win);sChime();const html=teamsHtml();showResult(html);S.last.equipes={html};addHist('Qui commence ?',T.res[win].join(', '),tname(win));paint();save()};
  if(!steps){end();return}
  let i=0;const tick=()=>{if(my!==token)return;els.forEach((e,j)=>e.classList.toggle('hl',j===i%k));sTick(.5);
    if(i>=steps-1){setTimeout(()=>{if(my===token)end()},350);return}
    i++;setTimeout(tick,60+Math.pow(i/steps,2.2)*380)};
  tick()}
// Renommer un joueur : le score, les équipes déjà formées et la roue suivent le nouveau nom
function renamePlayer(old,nv){const T=S.teams;nv=nv.trim().slice(0,40);if(!nv||nv===old)return false;
  if(S.roster.some(n=>n!==old&&n.toLowerCase()===nv.toLowerCase())){toast('Ce nom est déjà pris');return false}
  const sw=a=>a.map(n=>n===old?nv:n);S.roster=sw(S.roster);if(!S.roster.includes(nv))S.roster.push(nv);T.names=sw(T.names);
  const C=S.scores;if(old in C.p){C.p[nv]=C.p[old];delete C.p[old]}C.undo.forEach(u=>{if(u.st==='p'&&u.key===old)u.key=nv});
  for(const q in S.wheel.done)S.wheel.done[q]=sw(S.wheel.done[q]);
  if(T.res){T.res=T.res.map(sw);if(S.last.equipes)S.last.equipes.html=teamsHtml()}
  save();return true}
function trayRefresh(){if(S.tab==='points')renderBoard();else if(S.tab==='equipes'&&S.teams.res){if(tray.querySelector('.teams')){renderTeams(false);if(S.teams.first!=null)markWin(S.teams.first)}if(S.last.equipes)showResult(S.last.equipes.html)}else if(S.tab==='roue')renderWheel()}
function renameUI(btn){const old=btn.dataset.ren;if(!old)return;const inp=document.createElement('input');inp.type='text';inp.className='pren';inp.value=old;inp.maxLength=40;inp.setAttribute('aria-label','Nouveau nom');
  inp.style.width=`min(70vw,${Math.max(6,old.length+2)}ch)`;inp.style.minWidth='90px';inp.addEventListener('input',()=>inp.style.width=`min(70vw,${Math.max(6,inp.value.length+2)}ch)`);btn.replaceWith(inp);inp.focus();inp.select();let done=false;
  const after=()=>{paint();trayRefresh()};
  const commit=()=>{if(done)return;done=true;if(renamePlayer(old,inp.value))toast('Nom modifié');after()};
  inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();commit()}if(ev.key==='Escape'){done=true;after()}});inp.addEventListener('blur',commit);inp.addEventListener('click',ev=>ev.stopPropagation())}
/* ---------- habitués : liste commune de joueurs à cocher ---------- */
let rEdit=false;
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function renderRosters(){const R=S.roster,on=new Set(S.teams.names),k=S.teams.names.length;
  $$('.roster').forEach(box=>{const ch=box.querySelector('.rchips');
    ch.innerHTML=R.length?R.map(n=>rEdit?`<span class="pl"><button class="pn" data-ren="${esc(n)}" aria-label="Renommer ${esc(n)}">${esc(n)}</button><button data-rdel="${esc(n)}" aria-label="Retirer ${esc(n)} des habitués">×</button></span>`
      :`<button class="rc${on.has(n)?' on':''}" data-rt="${esc(n)}" aria-pressed="${on.has(n)}">${CHECK}<span>${esc(n)}</span></button>`).join(''):'<span class="empty">Aucun joueur pour l’instant : ajoutez-en ci-dessus.</span>';
    box.querySelector('.rcount').textContent=R.length?(rEdit?'Touchez un nom pour le corriger, × pour le retirer':`${k} joueur${k>1?'s':''} sur ${R.length}`):'';
    box.querySelectorAll('[data-rall]').forEach(b=>b.hidden=rEdit||!R.length);
    const ed=box.querySelector('.redit');ed.hidden=!R.length&&!rEdit;ed.textContent=rEdit?'Terminé':'Modifier / effacer';ed.classList.toggle('on',rEdit);
    const cl=box.querySelector('.rclear');cl.hidden=!rEdit||!R.length})}
function forgetPlayer(n){const T=S.teams,drop=a=>a.filter(x=>x!==n);S.roster=drop(S.roster);T.names=drop(T.names);
  if(T.res){const kept=T.res.map(drop),idx=kept.map((t,i)=>t.length?i:-1).filter(i=>i>=0);
    if(idx.length<2){T.res=null;T.first=null;T.tn=[];S.scores.t=[];delete S.last.equipes}
    else{T.res=idx.map(i=>kept[i]);T.tn=idx.map(i=>T.tn[i]);S.scores.t=idx.map(i=>S.scores.t[i]);if(T.first!=null)T.first=idx.indexOf(T.first)>=0?idx.indexOf(T.first):null;if(S.last.equipes)S.last.equipes.html=teamsHtml()}}
  delete S.scores.p[n];S.scores.undo=S.scores.undo.filter(u=>!(u.st==='p'&&u.key===n));for(const q in S.wheel.done)S.wheel.done[q]=drop(S.wheel.done[q])}
function setPresent(list){S.teams.names=S.roster.filter(n=>list.includes(n))}
function rosterChanged(){paint();save();if(S.tab==='equipes')restore();else trayRefresh()}
function rosterAdd(inp){const parts=inp.value.split(/[,;\n]+/).map(x=>x.trim().slice(0,40)).filter(Boolean);if(!parts.length)return;
  const pres=S.teams.names.slice();let dup=0;
  for(const n of parts){const ex=S.roster.find(x=>x.toLowerCase()===n.toLowerCase());if(ex){dup++;if(!pres.includes(ex))pres.push(ex)}else{S.roster.push(n);pres.push(n)}}
  setPresent(pres);inp.value='';if(dup)toast(dup>1?'Déjà dans la liste : cochés':'Déjà dans la liste : coché');rosterChanged();inp.focus()}
function rosterClick(t){
  if(t.dataset.rt!==undefined){const n=t.dataset.rt,pres=S.teams.names.slice(),i=pres.indexOf(n);if(i>=0)pres.splice(i,1);else pres.push(n);setPresent(pres);rosterChanged();return true}
  if(t.dataset.rall!==undefined){setPresent(t.dataset.rall==='1'?S.roster.slice():[]);rosterChanged();return true}
  if(t.classList.contains('redit')){rEdit=!rEdit;renderRosters();return true}
  if(t.dataset.ren!==undefined){renameUI(t);return true}
  if(t.dataset.rdel!==undefined){const n=t.dataset.rdel;forgetPlayer(n);if(!S.roster.length)rEdit=false;rosterChanged();toast(`${n} retiré${''} de la liste`);return true}
  if(t.classList.contains('rclear')){if(t.dataset.ok){S.roster=[];const T=S.teams;T.names=[];T.res=null;T.first=null;T.tn=[];S.scores.p={};S.scores.t=[];S.scores.undo=[];S.wheel.done={};delete S.last.equipes;delete S.last.roue;rEdit=false;rosterChanged();toast('Joueurs, équipes et scores effacés')}else{t.dataset.ok=1;t.textContent='Confirmer : tout effacer ?';setTimeout(()=>{delete t.dataset.ok;t.textContent='Vider la liste'},3500)}return true}
  if(t.classList.contains('radd')){rosterAdd(t.closest('.roster').querySelector('.rin'));return true}
  return false}
/* ---------- roue / bouteille ---------- */
let wheelTok=0;
const BOTTLE='<g class="ptr"><defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#0b4a25"/><stop offset=".35" stop-color="#3fb36a"/><stop offset=".55" stop-color="#1f7a42"/><stop offset="1" stop-color="#083a1d"/></linearGradient></defs><path d="M-7 -58 L-7 -30 C-7 -18 -20 -14 -20 2 L-20 62 C-20 68 -16 72 -10 72 L10 72 C16 72 20 68 20 62 L20 2 C20 -14 7 -18 7 -30 L7 -58Z" fill="url(#gl)" stroke="#062a14" stroke-width="1.5"/><rect x="-8.5" y="-70" width="17" height="13" rx="3" fill="#e5bf6c" stroke="#7a5b17"/><rect x="-20" y="18" width="40" height="30" fill="#f4eddc"/><text x="0" y="37" text-anchor="middle" font-size="10" font-weight="800" fill="#c8102e" font-family="Cinzel,serif">XO</text><path d="M-13 -2 L-13 60" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></g>';
const ARROW='<g class="ptr"><path d="M0 -84 L18 -50 L7 -50 L7 54 L18 74 L0 64 L-18 74 L-7 54 L-7 -50 L-18 -50Z" fill="#e3432f" stroke="#7a1a10" stroke-width="2" stroke-linejoin="round"/><circle r="9" fill="#f4eddc" stroke="#7a1a10" stroke-width="2"/></g>';
function renderWheel(){if(S.wheel.mode==='qui'){renderQui();return}
  tray.querySelector('.wheel')?.remove();const W=S.wheel,names=W.names?S.teams.names:[],n=names.length;
  const ticks=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,r1=i%3?90:86;return`<line x1="${Math.sin(a)*r1}" y1="${-Math.cos(a)*r1}" x2="${Math.sin(a)*95}" y2="${-Math.cos(a)*95}" stroke="rgba(244,237,220,.5)" stroke-width="${i%3?1.5:3}"/>`}).join('');
  const fs=n>10?7:n>6?8.5:10;
  const lab=names.map((nm,i)=>{const a=i*2*Math.PI/n,x=Math.sin(a)*78,y=-Math.cos(a)*78;return`<text class="wn" data-i="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${fs}">${esc(nm.length>12?nm.slice(0,11)+'…':nm)}</text>`}).join('');
  const d=document.createElement('div');d.className='wheel';
  d.innerHTML=`<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" fill="rgba(0,0,0,.18)" stroke="rgba(244,237,220,.25)"/>${ticks}${lab}<g id="ptr" transform="rotate(${W.angle})"><g transform="scale(${n?.82:1})">${W.style==='bottle'?BOTTLE:ARROW}</g></g></svg>`;
  tray.append(d)}
function spinWheel(){if(S.wheel.mode==='qui'){spinQui();return}
  audioOn();if(!tray.querySelector('.wheel'))renderWheel();
  const W=S.wheel,names=W.names?S.teams.names:[],n=names.length,my=++wheelTok,ptr=tray.querySelector('#ptr');
  const a0=W.angle,extra=360*(4+Math.random()*3)+Math.random()*360,dur=reduce?0:4300+Math.random()*1500,t0=performance.now();
  tray.querySelectorAll('.wn').forEach(t=>t.classList.remove('on'));rolling();vib();let lastTick=Math.floor(a0/(n?360/n:30));
  const end=a=>{if(dur)sChime();W.angle=((a%360)+360)%360;ptr.setAttribute('transform',`rotate(${W.angle})`);
    let big,det;if(n){const i=Math.round(W.angle/(360/n))%n;tray.querySelector(`.wn[data-i="${i}"]`)?.classList.add('on');big=esc(names[i]);det=`${W.style==='bottle'?'La bouteille':'La flèche'} désigne ce joueur.`;addHist(W.style==='bottle'?'Bouteille':'Flèche','',names[i])}
    else{showResult('');delete S.last.roue;paint();save();return}
    const html=`<div class="big">${big}</div><div class="det">${det}</div>`;showResult(html);S.last.roue={html,mode:'dir'};paint();save()};
  if(!dur){end(a0+extra);return}
  const step=now=>{if(my!==wheelTok)return;const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3.4),a=a0+extra*e;ptr.setAttribute('transform',`rotate(${a})`);
    const tk=Math.floor(a/(n?360/n:30));if(tk!==lastTick){lastTick=tk;sTick(1-p)}
    if(p<1)requestAnimationFrame(step);else end(a)};requestAnimationFrame(step)}

/* ---------- roue « Qui va… ? » ---------- */
const QUIQ=['payer la tournée','chercher à manger','mettre la table','faire la vaisselle','débarrasser','choisir le jeu','commencer'];
const WPAL=['#ff6b57','#f2b632','#4fd18b','#4ea3ff','#b48cff','#ff7fbf','#47d1e0','#ff9f40','#c6e06a','#9aa7ff'];
const quiQ=()=>(S.wheel.q||'').trim().replace(/^qui\s+va\s+/i,'').replace(/\s*\?+$/,'')||'payer la tournée';
function quiNames(){return S.wheel.src==='teams'?(S.teams.res||[]).map((_,i)=>tname(i)):S.teams.names.slice()}
function quiCols(n){if(S.wheel.src==='teams')return Array.from({length:n},(_,i)=>TCOL[i%TCOL.length]);
  const c=Array.from({length:n},(_,i)=>WPAL[i%WPAL.length]);if(n>1&&c[n-1]===c[0])c[n-1]=WPAL[(n-1+3)%WPAL.length];return c}
function quiLeft(names){const d=S.wheel.done[quiQ()]||[];const left=names.filter(x=>!d.includes(x));return left.length?left:names}
function paintQui(){const W=S.wheel,q=W.mode==='qui';$('#wDir').hidden=q;$('#wQui').hidden=!q;$('#rTitle').textContent=q?'Qui va… ?':'Roue / bouteille';
  if(!q)return;const inp=$('#wq');if(document.activeElement!==inp)inp.value=W.q;$('#wfair').checked=W.fair;
  $$('#qchips button').forEach(b=>b.classList.toggle('on',b.dataset.q===quiQ()));
  const names=quiNames(),d=W.done[quiQ()]||[],used=names.filter(x=>d.includes(x));
  $('#wfairInfo').hidden=!W.fair||!used.length;$('#wfairInfo').innerHTML=used.length?`Déjà désigné${used.length>1?'s':''} pour « ${esc(quiQ())} » : ${used.map(esc).join(', ')} <button class="ghost" id="wfairReset">Repartir de zéro</button>`:''}
function renderQui(){
  tray.querySelectorAll('.wheel,.bempty').forEach(e=>e.parentNode.removeChild(e));$('#hint').hidden=true;
  const names=quiNames(),n=names.length;
  if(n<2){const d=document.createElement('div');d.className='bempty';d.textContent=S.wheel.src==='teams'?'Formez d’abord des équipes dans l’onglet Équipes.':'Ajoutez au moins 2 joueurs dans l’onglet Équipes.';tray.append(d);return}
  const cols=quiCols(n),s=360/n,R=88,left=S.wheel.fair?quiLeft(names):names;
  const pt=(a,r)=>[(Math.sin(a*Math.PI/180)*r).toFixed(2),(-Math.cos(a*Math.PI/180)*r).toFixed(2)];
  const fs=n>14?7:n>10?8.5:n>6?10:12,maxc=n>10?10:13;
  const sl=names.map((nm,i)=>{const a0=i*s,a1=(i+1)*s,[x0,y0]=pt(a0,R),[x1,y1]=pt(a1,R),out=!left.includes(nm);
    const path=`M0 0L${x0} ${y0}A${R} ${R} 0 ${s>180?1:0} 1 ${x1} ${y1}Z`,m=a0+s/2,lab=nm.length>maxc?nm.slice(0,maxc-1)+'…':nm;
    return`<g class="qs${out?' out':''}" data-i="${i}"><path d="${path}" fill="${cols[i]}" stroke="#0c241c" stroke-width="1.2"/><text transform="${m>180?`rotate(${m+90}) translate(${8-R} 0)`:`rotate(${m-90}) translate(${R-8} 0)`}" text-anchor="${m>180?'start':'end'}" dominant-baseline="central" font-size="${fs}">${esc(lab)}</text></g>`}).join('');
  const pegs=names.map((_,i)=>{const[x,y]=pt(i*s,R+3);return`<circle cx="${x}" cy="${y}" r="2.2" fill="#f4eddc" stroke="#7a5b17" stroke-width=".8"/>`}).join('');
  const d=document.createElement('div');d.className='wheel qui';
  d.innerHTML=`<svg viewBox="-100 -112 200 212" aria-hidden="true"><circle r="${R+7}" fill="#3a2a12" stroke="#e5bf6c" stroke-width="2"/><g id="qrot" transform="rotate(${S.wheel.qa})">${sl}${pegs}</g><circle r="13" fill="#f4eddc" stroke="#7a5b17" stroke-width="2"/><circle r="5" fill="#e5bf6c"/><g id="qflap"><path d="M-9 -108 L9 -108 L0 -84 Z" fill="#e3432f" stroke="#7a1a10" stroke-width="1.8" stroke-linejoin="round"/></g></svg>`;
  tray.append(d)}
function spinQui(){
  audioOn();const names=quiNames(),n=names.length;if(n<2){renderQui();toast(S.wheel.src==='teams'?'Formez d’abord des équipes':'Ajoutez au moins 2 joueurs');return}
  renderQui();const W=S.wheel,q=quiQ(),pool=W.fair?quiLeft(names):names,win=names.indexOf(pool[rnd(pool.length)]),s=360/n;
  const target=(win+.5+(Math.random()-.5)*.7)*s,a0=W.qa,base=((360-target-a0)%360+360)%360,extra=360*(4+rnd(3))+base,dur=reduce?0:4800+Math.random()*1200,t0=performance.now();
  const rot=tray.querySelector('#qrot'),flap=tray.querySelector('#qflap'),my=++wheelTok;rolling();vib();showResult('<div class="big">…</div>');
  let last=Math.floor(a0/s);
  const end=()=>{W.qa=((a0+extra)%360+360)%360;rot.setAttribute('transform',`rotate(${W.qa})`);
    const nm=names[win];tray.querySelector(`.qs[data-i="${win}"]`)?.classList.add('win');if(dur)sChime();
    if(W.fair){const d=W.done[q]=(W.done[q]||[]).filter(x=>names.includes(x));if(!d.includes(nm))d.push(nm);if(names.every(x=>d.includes(x)))W.done[q]=[nm]}
    const html=`<div class="det" style="margin:0 0 2px">Qui va ${esc(q)} ?</div><div class="big">${esc(nm)}</div><div class="det">La roue a parlé !</div>`;
    showResult(html);S.last.roue={html,mode:'qui'};addHist('Qui va… ?',q,nm);paint();save()};
  if(!dur){end();return}
  const step=t=>{if(my!==wheelTok)return;const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3.6),a=a0+extra*e;rot.setAttribute('transform',`rotate(${a})`);
    const k=Math.floor(a/s);if(k!==last){last=k;sTick(1-p);flap.style.transform='rotate(-14deg)';setTimeout(()=>flap.style.transform='',60)}
    if(p<1)requestAnimationFrame(step);else end()};requestAnimationFrame(step)}

/* ---------- sablier / chronomètre ---------- */
const now=()=>Date.now(),el=o=>o.acc+(o.run?now()-o.t0:0);
function fmt(ms,tenths){const neg=ms<0;ms=Math.abs(ms);const t=tenths?Math.floor(ms/100):Math.ceil(ms/1000),s=tenths?Math.floor(t/10):t,m=Math.floor(s/60);
  return(neg?'−':'')+String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+(tenths?','+(t%10):'')}
const durMs=()=>(S.timer.min*60+S.timer.sec)*1000;
function goTimerLabel(){const T=S.timer,o=T.mode==='sab'?T.sab:T.chr;if(T.mode==='sab'&&T.sab.done)return'Retourner le sablier';return o.run?'Pause':el(o)>0?'Reprendre':'Démarrer'}
function altLabel(){if(S.tab==='equipes'&&S.teams.res)return'Qui commence ?';if(S.tab==='temps'){const T=S.timer;if(T.mode==='sab'&&(el(T.sab)>0||T.sab.done)&&!T.sab.done)return'Retourner';if(T.mode==='chr'){if(T.chr.run)return'Tour';if(el(T.chr)>0)return'Remettre à zéro'}}return''}
const HG=`<svg class="hg" viewBox="0 0 120 200" aria-hidden="true"><defs><clipPath id="ct"><path d="M24 16H96C96 60 66 80 62 100H58C54 80 24 60 24 16Z"/></clipPath><clipPath id="cb"><path d="M58 100H62C66 120 96 140 96 184H24C24 140 54 120 58 100Z"/></clipPath></defs>
<rect x="8" y="4" width="104" height="12" rx="4" fill="#7a5130"/><rect x="8" y="184" width="104" height="12" rx="4" fill="#7a5130"/><rect x="12" y="16" width="5" height="168" fill="#5d3a20"/><rect x="103" y="16" width="5" height="168" fill="#5d3a20"/>
<path d="M24 16H96C96 60 66 80 62 100C66 120 96 140 96 184H24C24 140 54 120 58 100C54 80 24 60 24 16Z" fill="rgba(255,255,255,.1)"/>
<rect id="st" clip-path="url(#ct)" x="0" width="120" fill="#e5bf6c"/><rect id="sb" clip-path="url(#cb)" x="0" width="120" fill="#e5bf6c"/><rect id="ss" x="59" y="100" width="2" fill="#e5bf6c"/>
<path d="M24 16H96C96 60 66 80 62 100C66 120 96 140 96 184H24C24 140 54 120 58 100C54 80 24 60 24 16Z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/><path d="M32 22C34 50 46 66 54 82" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function renderTimer(){tray.querySelector('.timer')?.remove();const d=document.createElement('div');d.className='timer';const T=S.timer;
  d.innerHTML=T.mode==='sab'?`${HG}<div class="tnum"><span class="tl">Temps qui reste</span><b id="trem"></b><span class="tl">Temps écoulé</span><i id="tel"></i></div>`:`<div class="tnum chr"><span class="tl">Temps qui passe</span><b id="tchr"></b><span class="tl" id="tlaps"></span></div>`;
  tray.append(d);tickTimer()}
let wake=null;
async function wakeLock(on){try{if(on&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}else if(!on&&wake){await wake.release();wake=null}}catch(e){}}
function alarm(){vib();try{navigator.vibrate?.([400,150,400,150,800])}catch(e){}
  if(!sOK())return;try{const t=actx.currentTime;[0,1.6,3.2].forEach(d=>{bell(t+d,659,.16,2);bell(t+d+.22,880,.14,2);bell(t+d+.44,1319,.12,2.4)})}catch(e){}}
function tickTimer(){
  const T=S.timer,sb=T.sab;
  if(sb.run&&el(sb)>=durMs()){sb.acc=durMs();sb.run=false;sb.done=true;alarm();addHist('Sablier',`${fmt(durMs())}`,'Temps écoulé');save();paint();wakeLock(T.chr.run)}
  if(S.tab!=='temps')return;
  if(T.mode==='sab'&&$('#trem')){const D=durMs(),e=Math.min(el(sb),D),f=D?1-e/D:0,rem=D-e;
    $('#trem').textContent=sb.done?'00:00':fmt(rem);$('#tel').textContent=fmt(e);$('.timer').classList.toggle('fin',sb.done);
    const st=$('#st'),sbm=$('#sb'),ss=$('#ss');st.setAttribute('y',100-80*f);st.setAttribute('height',80*f);sbm.setAttribute('y',184-70*(1-f));sbm.setAttribute('height',70*(1-f)+1);
    ss.setAttribute('height',sb.run&&f>0?84-70*(1-f):0)}
  if(T.mode==='chr'&&$('#tchr')){$('#tchr').textContent=fmt(el(T.chr),1);$('#tlaps').textContent=T.chr.laps.length?`${T.chr.laps.length} tour${T.chr.laps.length>1?'s':''}`:''}}
setInterval(tickTimer,100);
function timerGo(){audioOn();const T=S.timer,o=T.mode==='sab'?T.sab:T.chr;
  if(T.mode==='sab'&&T.sab.done){Object.assign(T.sab,{run:false,t0:0,acc:0,done:false})}
  if(T.mode==='sab'&&!o.run&&durMs()===0){toast('Choisissez une durée');return}
  if(o.run){o.acc=el(o);o.run=false}else{o.t0=now();o.run=true}
  wakeLock(T.sab.run||T.chr.run);vib();paint();save();tickTimer()}
function timerAlt(){const T=S.timer;
  if(T.mode==='sab'){Object.assign(T.sab,{run:true,t0:now(),acc:0,done:false});sDrop()}
  else if(T.chr.run)T.chr.laps.push(el(T.chr));
  else Object.assign(T.chr,{run:false,t0:0,acc:0,laps:[]});
  wakeLock(T.sab.run||T.chr.run);vib();paint();save();tickTimer()}
function timerReset(){const T=S.timer;if(T.mode==='sab')Object.assign(T.sab,{run:false,t0:0,acc:0,done:false});else Object.assign(T.chr,{run:false,t0:0,acc:0,laps:[]});wakeLock(T.sab.run||T.chr.run);paint();save();tickTimer()}

function go(){audioOn();const r=tray.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-80)tray.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});({des:rollDice,fate:rollFate,cartes:drawCards,oracle:askOracle,equipes:formTeams,points:undoScore,roue:spinWheel,temps:timerGo})[S.tab]()}

/* ---------- événements ---------- */
async function init(){
  try{await Promise.race([document.fonts.load('800 20px "Alegreya Sans"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  try{D3=create3D(tray)}catch(e){D3=null}
  if(!Array.isArray(S.cards.deck))S.cards.deck=fullDeck(S.cards.type);
  build();paint();restore();
  $('#teamEdit').addEventListener('click',e=>{scoreClick(e)});
  $('#teamEdit').addEventListener('input',e=>{const i=e.target.dataset.tn;if(i===undefined)return;S.teams.tn[+i]=e.target.value;save();if(tray.querySelector('.teams'))tray.querySelectorAll('.team h3')[+i].firstChild.textContent=tname(+i);if(S.last.equipes&&S.teams.res)S.last.equipes.html=teamsHtml()});
  document.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.dataset.tab){if(S.tab!==t.dataset.tab){token++;S.tab=t.dataset.tab;paint();restore();save()}t.scrollIntoView({inline:'nearest',block:'nearest'});return}
    const stp=t.closest('.step');if(stp&&t.dataset.d){const k=stp.dataset.k,[mn,mx]=STEP[k],dd=+t.dataset.d*(k==='timer.sec'?5:1);let nv=g(k)+dd;if(k==='timer.sec'&&nv>55){nv=0;S.timer.min=Math.min(99,S.timer.min+1)}else if(k==='timer.sec'&&nv<0){if(S.timer.min>0){S.timer.min--;nv=55}else nv=0}st(k,Math.max(mn,Math.min(mx,nv)));paint();save();tickTimer();return}
    if(t.dataset.dur){const v=+t.dataset.dur;S.timer.min=Math.floor(v/60);S.timer.sec=v%60;paint();save();tickTimer();return}
    const ch=t.closest('.chips[data-k],.seg[data-k]');if(ch&&t.dataset.v!==undefined){const k=ch.dataset.k,v=isNaN(+t.dataset.v)?t.dataset.v:+t.dataset.v;
      if(k==='scores.by'){st(k,v);paint();restore();save();return}
      if(k==='timer.mode'||k==='wheel.style'||k==='wheel.mode'||k==='wheel.src'){st(k,v);paint();restore();save();return}
      if((k==='cards.type'&&v!==S.cards.type)||(k==='cards.tset'&&v!==S.cards.tset)){st(k,v);S.cards.deck=fullDeck(S.cards.type);delete S.last.cartes;paint();restore();save();return}
      st(k,v);paint();save();return}
    if(t.dataset.add){const tot=DICE.reduce((a,d)=>a+S.dice.c[d.k]*(d.k==='d100'?2:1),0);if(tot+(t.dataset.add==='d100'?2:1)>30){toast('30 dés au maximum sur le tapis');return}S.dice.c[t.dataset.add]++;paint();save();return}
    if(t.closest('.roster')&&rosterClick(t))return;
    if(t.dataset.sub){S.dice.c[t.dataset.sub]=Math.max(0,S.dice.c[t.dataset.sub]-1);paint();save();return}
    switch(t.id){
      case'go':go();break;
      case'adv':case'dis':for(const k in S.dice.c)S.dice.c[k]=0;S.dice.c.d20=2;S.dice.mode=t.id==='adv'?'best':'worst';paint();save();toast(t.id==='adv'?'2d20, on garde le meilleur':'2d20, on garde le pire');break;
      case'resetDice':for(const k in S.dice.c)S.dice.c[k]=0;S.dice.mod=0;paint();save();break;
      case'shuffle':S.cards.deck=fullDeck(S.cards.type);delete S.last.cartes;audioOn();shuffleSound();paint();restore();save();toast('Paquet mélangé');break;
      case'alt':if(S.tab==='temps')timerAlt();else whoStarts();break;
      case'first2':whoStarts();break;
      case'tclear':if(t.dataset.ok){const T=S.teams;T.res=null;T.first=null;T.tn=[];S.scores.t=[];S.scores.undo=S.scores.undo.filter(u=>u.st!=='t');delete S.last.equipes;delete t.dataset.ok;t.textContent='Effacer les équipes';paint();restore();save();toast('Équipes effacées')}else{t.dataset.ok=1;t.textContent='Confirmer : effacer ?';setTimeout(()=>{delete t.dataset.ok;t.textContent='Effacer les équipes'},3500)}break;
      case'treset':timerReset();break;
      case'tlap':if(S.timer.chr.run){S.timer.chr.laps.push(el(S.timer.chr));paint();save()}break;
      case'fs':toggleFS();break;
      case'clearHist':S.hist=[];paint();save();break;
      case'sreset':if(t.dataset.ok){S.scores.p={};S.scores.t=[];S.scores.undo=[];delete t.dataset.ok;t.textContent='Remettre les scores à zéro';refreshScores();toast('Scores remis à zéro')}else{t.dataset.ok=1;t.textContent='Confirmer la remise à zéro ?';setTimeout(()=>{delete t.dataset.ok;t.textContent='Remettre les scores à zéro'},3500)}break;
      case'snd':S.sound=!S.sound;if(S.sound)audioOn();paint();save();break}});
  tray.addEventListener('click',e=>{if(S.tab==='cartes'){const c=e.target.closest('.tcard.up');if(c){tarotZoom(+c.dataset.i);return}}if((S.tab==='des'||S.tab==='fate')&&D3&&S.last[S.tab]?.items){const i=D3.pick(e.clientX,e.clientY);if(i>=0){rerollOne(i);return}if(D3.isBusy())return}go()});
  $('#qchips').innerHTML=QUIQ.map(q=>`<button data-q="${q}">${q}</button>`).join('');
  $('#qchips').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;e.stopPropagation();S.wheel.q=b.dataset.q;$('#wq').value=b.dataset.q;paint();if(S.tab==='roue')renderWheel();save()});
  $('#wq').addEventListener('input',e=>{S.wheel.q=e.target.value.slice(0,60);paintQui();save()});
  $('#wq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}});
  $('#wfair').addEventListener('change',e=>{S.wheel.fair=e.target.checked;paint();if(S.tab==='roue')renderWheel();save()});
  $('#wfairInfo').addEventListener('click',e=>{if(e.target.id==='wfairReset'){delete S.wheel.done[quiQ()];paint();if(S.tab==='roue')renderWheel();save();toast('Tout le monde peut de nouveau être désigné')}});
  $('#wnames').addEventListener('change',e=>{S.wheel.names=e.target.checked;paint();if(S.tab==='roue')renderWheel();save()});
  document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
  const fsOK=document.fullscreenEnabled||document.webkitFullscreenEnabled,installed=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone;
  $('#fs').hidden=!fsOK||installed;
  if(S.timer.sab.run||S.timer.chr.run)wakeLock(true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(S.timer.sab.run||S.timer.chr.run))wakeLock(true)});
  $('#dones').addEventListener('change',e=>{S.dice.ones=e.target.checked;save()});
  $('#dexp').addEventListener('change',e=>{S.dice.exp=e.target.checked;save()});
  $('#fcmp').addEventListener('change',e=>{S.fate.cmp=e.target.checked;paint();save()});
  $('#trev').addEventListener('change',e=>{S.cards.trev=e.target.checked;save()});
  $('#zoom').addEventListener('click',e=>{if(e.target.id==='zoom'||e.target.id==='zclose')$('#zoom').hidden=true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#zoom').hidden=true});
  $('#result').addEventListener('click',e=>{const li=e.target.closest('[data-z]');if(li&&S.tab==='cartes')tarotZoom(+li.dataset.z)});
  $('#crep').addEventListener('change',e=>{S.cards.rep=e.target.checked;if(!e.target.checked)S.cards.deck=fullDeck(S.cards.type);paint();if(S.tab==='cartes')showPile();save()});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList?.contains('rin')){e.preventDefault();rosterAdd(e.target)}});
  document.addEventListener('paste',e=>{const t=e.target;if(t.classList?.contains('rin'))setTimeout(()=>{if(/[,;\n]/.test(t.value))rosterAdd(t)},0)});
  // partage de l'appli par QR code
  const APP_URL='https://latanieredebouba.github.io/boite-a-outils-ludiques/',shB=$('#shareBox');$('#shUrl').textContent=APP_URL;$('#shNative').hidden=!navigator.share;
  $('#share').addEventListener('click',()=>{shB.hidden=false});
  shB.addEventListener('click',e=>{if(e.target===shB||e.target.id==='shClose')shB.hidden=true});
  $('#shCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(APP_URL);toast('Lien copié')}catch(e){toast('Copie impossible : appuyez longuement sur le lien')}});
  $('#shNative').addEventListener('click',()=>{navigator.share({title:'Boîte à outils ludiques',text:'Dés, cartes, tarot, scores et minuteur pour nos parties :',url:APP_URL}).catch(()=>{})});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')shB.hidden=true});
  // flèches de la barre d'onglets
  const tabs=$('.tabs'),tl=$('.tarr.l'),tr=$('.tarr.r'),upd=()=>{const m=tabs.scrollWidth-tabs.clientWidth;tl.hidden=tabs.scrollLeft<8;tr.hidden=tabs.scrollLeft>m-8||m<=0};
  tabs.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();setTimeout(upd,300);
  tl.addEventListener('click',()=>tabs.scrollBy({left:-tabs.clientWidth*.7,behavior:reduce?'auto':'smooth'}));tr.addEventListener('click',()=>tabs.scrollBy({left:tabs.clientWidth*.7,behavior:reduce?'auto':'smooth'}));
  let rw=tray.clientWidth,rh=tray.clientHeight,rt;
  const ro=new ResizeObserver(()=>{const W=tray.clientWidth,H=tray.clientHeight;if(W===rw&&H===rh)return;
    if(!raf&&bodies.length){bodies.forEach(b=>{b.x=Math.min(W-b.r,Math.max(b.r,b.x*W/rw));b.y=Math.min(H-b.r,Math.max(b.r,b.y*H/rh));setT(b)})}
    rw=W;rh=H;clearTimeout(rt);rt=setTimeout(()=>{if(S.tab==='cartes'&&!raf&&S.last.cartes&&!tray.querySelector('.card:not(.up)'))dealCards(S.last.cartes.ids,null,false);if(S.tab==='oracle'&&S.last.oracle?.pick&&tray.querySelector('.card.up'))oracleScene(S.last.oracle.pick,false)},200)});
  ro.observe(tray);
  window.claude?.hot?.snapshot?.(()=>S)}
function toggleFS(){const d=document,el=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else(el.requestFullscreen||el.webkitRequestFullscreen).call(el)?.catch?.(()=>toast('Le plein écran n’est pas disponible ici'))}catch(e){toast('Le plein écran n’est pas disponible ici')}}
function start(d){S=merge(d&&Object.keys(d).length?d:loadLS());init()}
const hot=window.claude?.hot;
hot?.ready?hot.ready(start):start(hot?.data??{});
}
