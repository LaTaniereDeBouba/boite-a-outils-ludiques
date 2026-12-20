// Dés en 3D : formes réelles (d4, d6, d8, d10, d12, d20, dés Fate), lumière, ombres et physique.
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,AmbientLight,Mesh,PlaneGeometry,ShadowMaterial,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,CanvasTexture,SRGBColorSpace,Vector3,Vector2,Raycaster,PCFShadowMap,CANNON} from '../lib/vendor.js';

const PHI=(1+Math.sqrt(5))/2;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(...a),nrm=a=>{const l=len(a);return[a[0]/l,a[1]/l,a[2]/l]};

// Sommets de chaque forme (normalisés ensuite sur un rayon de 1)
function rawVerts(shape){
  const v=[];
  if(shape==='d4')return[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]];
  if(shape==='d6'){for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])v.push([x,y,z]);return v}
  if(shape==='d8')return[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  if(shape==='d10'){const h=.105,c=Math.cos(Math.PI/5),H=h*(1+c)/(1-c);for(let i=0;i<10;i++){const a=i*Math.PI/5;v.push([Math.cos(a),h*(i%2?-1:1),Math.sin(a)])}v.push([0,H,0],[0,-H,0]);return v}
  if(shape==='d12'){for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])v.push([x,y,z]);
    for(const a of[-1,1])for(const b of[-1,1]){v.push([0,a/PHI,b*PHI],[a/PHI,b*PHI,0],[a*PHI,0,b/PHI])}return v}
  if(shape==='d20'){for(const a of[-1,1])for(const b of[-1,1]){v.push([0,a,b*PHI],[a,b*PHI,0],[a*PHI,0,b])}return v}
}
// Trouve les faces d'un polyèdre convexe à partir de ses sommets
function hull(V){
  const faces=[],seen=new Set(),n=V.length,E=1e-4;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){
    let nn=cross(sub(V[j],V[i]),sub(V[k],V[i]));if(len(nn)<1e-6)continue;nn=nrm(nn);let d=dot(nn,V[i]),pos=0,neg=0;
    for(const p of V){const s=dot(nn,p)-d;if(s>E)pos++;else if(s<-E)neg++}
    if(pos&&neg)continue;if(pos){nn=nn.map(x=>-x);d=-d}
    const on=V.map((p,m)=>[p,m]).filter(([p])=>Math.abs(dot(nn,p)-d)<E).map(x=>x[1]),key=on.join(',');
    if(seen.has(key))continue;seen.add(key);
    const c=on.reduce((a,m)=>[a[0]+V[m][0]/on.length,a[1]+V[m][1]/on.length,a[2]+V[m][2]/on.length],[0,0,0]);
    const u=nrm(sub(V[on[0]],c)),w=cross(nn,u);
    on.sort((a,b)=>{const pa=sub(V[a],c),pb=sub(V[b],c);return Math.atan2(dot(pa,w),dot(pa,u))-Math.atan2(dot(pb,w),dot(pb,u))});
    faces.push({idx:on,n:nn})}
  return faces}

const SHAPE={d4:'d4',d6:'d6',dF:'d6',d8:'d8',d10:'d10',d100t:'d10',d100u:'d10',d12:'d12',d20:'d20'};
const SCALE={d4:1.35,d6:1.12,d8:1.12,d10:1.08,d12:1.05,d20:1.08};
const shapes={};
function shapeData(shape){
  if(shapes[shape])return shapes[shape];
  const R0=rawVerts(shape),M=Math.max(...R0.map(len)),V=R0.map(p=>p.map(x=>x/M)),F=hull(V);
  // valeurs : faces opposées appariées (somme constante), d4 lu par le sommet du haut
  const N=F.length;let lo=1;const val=new Array(N).fill(0);
  if(shape==='d6'){const want=[[0,1,0,1],[0,-1,0,6],[1,0,0,2],[-1,0,0,5],[0,0,1,3],[0,0,-1,4]];F.forEach((f,i)=>{for(const w of want)if(dot(f.n,w)>.99)val[i]=w[3]})}
  else if(shape!=='d4')for(let i=0;i<N;i++){if(val[i])continue;let best=-1,bd=2;for(let j=0;j<N;j++)if(!val[j]&&j!==i){const d=dot(F[i].n,F[j].n);if(d<bd){bd=d;best=j}}val[i]=lo;val[best]=N+1-lo;lo++}
  return shapes[shape]={V,F,val}}

// ---------- textures des faces ----------
const TS=256,texCache=new Map();
function shadeHex(h,p){const n=parseInt(h.slice(1),16),f=x=>Math.round(p<0?x*(1+p):x+(255-x)*p);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function faceGeom2D(V,f){
  const P=f.idx.map(i=>V[i]);
  let A=0,cx=[0,0,0];for(let i=1;i<P.length-1;i++){const a=len(cross(sub(P[i],P[0]),sub(P[i+1],P[0])))/2;A+=a;for(let q=0;q<3;q++)cx[q]+=a*(P[0][q]+P[i][q]+P[i+1][q])/3}
  const c=cx.map(x=>x/A);let far=0,fd=0;P.forEach((p,i)=>{const d=len(sub(p,c));if(d>fd){fd=d;far=i}});
  const up=nrm(P.length===5||P.length===3?sub(P[0],c):P.length===4&&len(sub(P[0],P[2]))>len(sub(P[1],P[3]))*1.05||len(sub(P[1],P[3]))>len(sub(P[0],P[2]))*1.05?sub(P[far],c):sub([(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2,(P[0][2]+P[1][2])/2],c)),right=cross(up,f.n);
  const pts=P.map(p=>{const d=sub(p,c);return[dot(d,right),dot(d,up)]}),R=Math.max(...pts.map(p=>Math.hypot(p[0],p[1])));
  return{pts,R}}
function faceTexture(kind,label,col,ink,g2,extra){
  const key=[kind,label,col,ink,extra?.join('')].join('|');if(texCache.has(key))return texCache.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=TS;const x=cv.getContext('2d'),k=(TS/2-6)/g2.R,P=([a,b])=>[TS/2+a*k,TS/2-b*k];
  x.fillStyle=col;x.fillRect(0,0,TS,TS);
  // biseau : bord plus sombre, reflet léger
  x.beginPath();g2.pts.forEach((p,i)=>{const[q,r]=P(p);i?x.lineTo(q,r):x.moveTo(q,r)});x.closePath();
  const gr=x.createRadialGradient(TS*.42,TS*.38,10,TS/2,TS/2,TS*.6);gr.addColorStop(0,shadeHex(col,.18));gr.addColorStop(1,col);x.fillStyle=gr;x.fill();
  x.lineWidth=12;x.strokeStyle=shadeHex(col,-.22);x.stroke();
  x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
  const font=s=>`800 ${s}px "Alegreya Sans", system-ui, sans-serif`;
  const sh=SHAPE[kind];
  if(kind==='d6'){const n=+label,half=(TS/2-6)/Math.SQRT2,h=half*.5,PIP={1:[[0,0]],2:[[-1,1],[1,-1]],3:[[-1,1],[0,0],[1,-1]],4:[[-1,1],[1,1],[-1,-1],[1,-1]],5:[[-1,1],[1,1],[0,0],[-1,-1],[1,-1]],6:[[-1,1],[1,1],[-1,0],[1,0],[-1,-1],[1,-1]]}[n];
    for(const[a,b]of PIP){x.beginPath();x.arc(TS/2+a*h,TS/2-b*h,half*.16,0,7);x.fill()}}
  else if(kind==='dF'){const w=TS*.46,t=TS*.1;if(label!==''){x.fillRect(TS/2-w/2,TS/2-t/2,w,t);if(label==='+')x.fillRect(TS/2-t/2,TS/2-w/2,t,w)}}
  else if(sh==='d4'){extra.forEach((lab,i)=>{const[px,py]=g2.pts[i],ang=Math.atan2(px,py),r=.5;x.save();x.translate(...P([px*r,py*r]));x.rotate(ang);x.font=font(TS*.2);x.fillText(lab,0,0);x.restore()})}
  else{const fs={d8:.37,d10:.31,d12:.36,d20:.3}[sh]*TS*(label.length>1?.85:1),oy=sh==='d10'?TS*.06:sh==='d20'?TS*.02:0;
    x.font=font(fs);x.fillText(label,TS/2,TS/2+oy);
    if(label==='6'||label==='9'){x.fillRect(TS/2-fs*.22,TS/2+oy+fs*.42,fs*.44,fs*.07)}}
  const t=new CanvasTexture(cv);t.colorSpace=SRGBColorSpace;t.anisotropy=4;texCache.set(key,t);return t}

export function labelOf(kind,v){
  if(kind==='d10')return v===10?'0':String(v);
  if(kind==='d100t')return String((v%10)*10).padStart(2,'0');
  if(kind==='d100u')return String(v%10);
  if(kind==='dF')return{1:'+',2:'+',6:'−',5:'−',3:'',4:''}[v];
  return String(v)}

const geoCache=new Map();
function buildMesh(kind,size,col,ink){
  const sh=SHAPE[kind],D=shapeData(sh),s=size*SCALE[sh];
  const gk=sh+'|'+s.toFixed(3);let geo=geoCache.get(gk);
  if(!geo){geo=new BufferGeometry();const pos=[],nor=[],uv=[];let off=0;
    D.F.forEach((f,fi)=>{const g2=faceGeom2D(D.V,f),k=(TS/2-6)/g2.R/TS,P=f.idx.map(i=>D.V[i].map(c=>c*s));
      const cnt=(P.length-2)*3;
      for(let i=1;i<P.length-1;i++)for(const j of[0,i,i+1]){pos.push(...P[j]);nor.push(...f.n);uv.push(.5+g2.pts[j][0]*k,.5+g2.pts[j][1]*k)}
      geo.addGroup(off,cnt,fi);off+=cnt});
    geo.setAttribute('position',new Float32BufferAttribute(pos,3));geo.setAttribute('normal',new Float32BufferAttribute(nor,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
    geoCache.set(gk,geo)}
  const mats=D.F.map((f,fi)=>{const g2=faceGeom2D(D.V,f);
    const extra=sh==='d4'?f.idx.map(i=>String(i+1)):null;
    return new MeshStandardMaterial({map:faceTexture(kind,sh==='d4'?'':labelOf(kind,D.val[fi]),col,ink,g2,extra),roughness:.42,metalness:.02})});
  const m=new Mesh(geo,mats);m.castShadow=true;m.receiveShadow=true;return{m,D,s}}

export function create(container){
  let renderer;
  try{renderer=new WebGLRenderer({antialias:true,alpha:true});if(!renderer.getContext())throw 0}catch(e){return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;
  const cv=renderer.domElement;cv.className='d3';container.prepend(cv);
  const scene=new Scene(),cam=new PerspectiveCamera(30,1,1,200),DIST=40;cam.position.set(0,DIST,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);
  scene.add(new HemisphereLight(0xfff6e8,0x2a4a3a,1.25),new AmbientLight(0xffffff,.25));
  const sun=new DirectionalLight(0xffffff,2.1);sun.position.set(-9,32,-12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:80});sun.shadow.bias=-.0006;scene.add(sun);
  const floor=new Mesh(new PlaneGeometry(200,200),new ShadowMaterial({opacity:.38}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

  const world=new CANNON.World({gravity:new CANNON.Vec3(0,-70,0)});world.allowSleep=true;world.broadphase=new CANNON.SAPBroadphase(world);
  world.defaultContactMaterial.friction=.3;
  const dm=new CANNON.Material('d'),fm=new CANNON.Material('f'),wm=new CANNON.Material('w');
  world.addContactMaterial(new CANNON.ContactMaterial(dm,fm,{friction:.32,restitution:.35}));
  world.addContactMaterial(new CANNON.ContactMaterial(dm,wm,{friction:.05,restitution:.6}));
  world.addContactMaterial(new CANNON.ContactMaterial(dm,dm,{friction:.1,restitution:.5}));
  const plane=(mat,ex,ey,ez)=>{const b=new CANNON.Body({mass:0,material:mat,shape:new CANNON.Plane()});b.quaternion.setFromEuler(ex,ey,ez);world.addBody(b);return b};
  plane(fm,-Math.PI/2,0,0);const wl=plane(wm,0,Math.PI/2,0),wr=plane(wm,0,-Math.PI/2,0),wt=plane(wm,0,0,0),wb=plane(wm,0,Math.PI,0),ceil=plane(wm,Math.PI/2,0,0);ceil.position.y=22;
  let hw=10,hh=10,dice=[],raf=0,token=0,W=0,H=0;
  const render=()=>renderer.render(scene,cam);
  function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    hh=DIST*Math.tan(15*Math.PI/180)-1.1;hw=hh*w/h;wl.position.x=-hw;wr.position.x=hw;wt.position.z=-hh;wb.position.z=hh;
    for(const d of dice){if(d.b){d.b.position.x=Math.max(-hw+d.s,Math.min(hw-d.s,d.b.position.x));d.b.position.z=Math.max(-hh+d.s,Math.min(hh-d.s,d.b.position.z));d.b.wakeUp()}}
    sync();render()}
  new ResizeObserver(resize).observe(container);resize();
  function sync(){for(const d of dice)if(d.b){d.m.position.copy(d.b.position);d.m.quaternion.copy(d.b.quaternion)}}
  function clear(){token++;cancelAnimationFrame(raf);for(const d of dice){scene.remove(d.m);if(d.b)world.removeBody(d.b);d.m.material.forEach(x=>x.dispose())}dice=[];render()}
  function sizeFor(n){return Math.max(.95,Math.min(2.1,Math.sqrt(hw*hh*4/(n*9))))}
  function read(d){const q=d.m.quaternion;
    if(SHAPE[d.kind]==='d4'){let bi=0,by=-9;d.D.V.forEach((v,i)=>{const y=new Vector3(...v).applyQuaternion(q).y;if(y>by){by=y;bi=i}});return bi+1}
    let bi=0,by=-9;d.D.F.forEach((f,i)=>{const y=new Vector3(...f.n).applyQuaternion(q).y;if(y>by){by=y;bi=i}});return d.D.val[bi]}
  let curSize=1.5,busy=false;
  function add(spec,size,pose,onHit){const{m,D,s}=buildMesh(spec.kind,size,spec.c,spec.t);scene.add(m);const d={kind:spec.kind,m,D,s};
    const shape=new CANNON.ConvexPolyhedron({vertices:D.V.map(v=>new CANNON.Vec3(v[0]*s,v[1]*s,v[2]*s)),faces:D.F.map(f=>f.idx)});
    const b=new CANNON.Body({mass:1,material:dm,shape,linearDamping:.15,angularDamping:.2,allowSleep:true,sleepSpeedLimit:.6,sleepTimeLimit:.25});
    if(pose){b.position.set(...pose.p);b.quaternion.set(...pose.q);b.position.x=Math.max(-hw+size,Math.min(hw-size,b.position.x));b.position.z=Math.max(-hh+size,Math.min(hh-size,b.position.z))}
    if(onHit)b.addEventListener('collide',e=>{try{onHit(Math.abs(e.contact.getImpactVelocityAlongNormal())*45)}catch(_){}});
    world.addBody(b);d.b=b;if(pose)b.sleep();dice.push(d);return d}
  const settled=()=>dice.every(d=>d.b.sleepState===CANNON.Body.SLEEPING);
  function run(instant,fin){const my=token;busy=true;
    if(instant){for(let i=0;i<900&&!settled();i++)world.step(1/60);sync();render();busy=false;return Promise.resolve(fin())}
    return new Promise(res=>{let last=performance.now(),t0=last;
      const step=now=>{if(my!==token){busy=false;return}const dt=Math.min(.05,(now-last)/1000);last=now;world.step(1/60,dt,4);sync();render();
        if(settled()||now-t0>5500){busy=false;res(fin());return}
        raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)})}
  // lance de nouveaux dés ; keep:true les ajoute à ceux déjà sur le tapis (dés explosifs)
  function roll(specs,{onHit,instant,keep}={}){
    if(!keep)clear();resize();cancelAnimationFrame(raf);const first=dice.length,n=specs.length;
    const size=keep&&first?curSize:sizeFor(n);curSize=size;const side=Math.random()<.5?-1:1;
    const per=Math.max(1,Math.floor((2*hh-2*size)/(size*2.3)));
    specs.forEach((sp,i)=>{const d=add(sp,size,null,onHit),b=d.b;
      const row=i%per,col=Math.floor(i/per);
      b.position.set(side*(hw-size*1.4-col*size*2.3),size*1.6+(i%3)*size*1.4+(keep?size*2:0),-hh+size*1.5+row*size*2.3+(Math.random()-.5)*size*.5);
      b.position.x=Math.max(-hw+size,Math.min(hw-size,b.position.x));
      b.quaternion.setFromEuler(Math.random()*6.3,Math.random()*6.3,Math.random()*6.3);
      b.velocity.set(-side*(17+Math.random()*12),3+Math.random()*5,(Math.random()-.5)*26);
      b.angularVelocity.set((Math.random()-.5)*40,(Math.random()-.5)*40,(Math.random()-.5)*40)});
    return run(instant,()=>({values:dice.slice(first).map(read),all:dice.map(read),poses:poses(),size}))}
  // relance un seul dé (touché à l'écran)
  function reroll(i,{instant}={}){const d=dice[i];if(!d)return Promise.resolve(null);cancelAnimationFrame(raf);
    const b=d.b;b.wakeUp();b.position.y+=d.s*1.5;b.velocity.set((Math.random()-.5)*16,14+Math.random()*6,(Math.random()-.5)*16);
    b.angularVelocity.set((Math.random()-.5)*45,(Math.random()-.5)*45,(Math.random()-.5)*45);
    return run(instant,()=>({value:read(d),all:dice.map(read),poses:poses()}))}
  const ray=new Raycaster(),v2=new Vector2();
  function pick(cx,cy){if(!dice.length||busy)return-1;const r=cv.getBoundingClientRect();v2.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);
    ray.setFromCamera(v2,cam);const hit=ray.intersectObjects(dice.map(d=>d.m),false)[0];return hit?dice.findIndex(d=>d.m===hit.object):-1}
  function poses(){return dice.map(d=>({p:d.m.position.toArray().map(v=>+v.toFixed(3)),q:d.m.quaternion.toArray().map(v=>+v.toFixed(4))}))}
  function show(specs,ps,size){clear();resize();curSize=size;specs.forEach((sp,i)=>add(sp,size,ps[i]||{p:[0,size,0],q:[0,0,0,1]}));sync();render()}
  function visible(on){cv.style.display=on?'':'none';if(on){resize();render()}}
  return{roll,reroll,pick,show,clear,visible,isBusy:()=>busy}}
