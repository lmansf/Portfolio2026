// Original Rosestone field-expedition design. Query-only local study, not a
// factual replica of ZooTampa or claim about a real cherry species.
import * as T from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
import { expeditionOffsets } from './home-expedition-grade-data.js';
const lattice=new Map(expeditionOffsets.map(([x,z,y])=>[x+','+z,y]));
// Same triangular cell diagonal as refineFieldTop. These values were solved
// against the real swept road corridor; runtime does not run a solver.
export function expeditionGradeOffset(x,z){const S=.65,X=x/S,Z=z/S,IX=Math.floor(X+1e-10),IZ=Math.floor(Z+1e-10),u=X-IX,v=Z-IZ,h=(a,b)=>lattice.get(a+','+b)??0,a=h(IX,IZ),b=h(IX+1,IZ),c=h(IX+1,IZ+1),d=h(IX,IZ+1);return u>=v?a+(b-a)*u+(c-b)*v:a+(c-d)*u+(d-a)*v;}
export const expeditionOn=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('safariExpedition')==='B';
export const EXPEDITION_SCENES=[
 {id:'canopy',p:[-4.25,4.75],t:5.833,w:.30,h:.90},
 {id:'operations',p:[-7.61,2.17],t:15.43,w:.32,h:1.18},
 {id:'cherry',p:[-2.5,-6.5],t:34.5,w:.42,h:1.50},
 {id:'meadow',p:[4.75,-5.0],t:50.25,w:.40,h:.85},
 {id:'outlook',p:[12.25,7.5],t:69.083,w:.40,h:1.30}
];
export const CHERRY=EXPEDITION_SCENES[2].p;
export const CHERRY_MARKER=[-1.82,-6.39];
export const SCREENS=[
 {p:[3.75,-7.50],t:[.77682,.62972],group:3},
 {p:[3,-6.75],t:[.78809,.61556],group:3},
 {p:[-4.75,-6],t:[.61534,-.78826],group:2},
 {p:[11,3.75],t:[-.16861,.98568],group:4},
 {p:[-7.50,4.25],t:[-.49182,-.87070],group:1},
 {p:[-3.50,7.25],t:[-.90068,-.43449],group:0},
 {p:[-2.50,7.75],t:[-.95190,-.30642],group:0}
];
const CRESTS=[[0,8.10,.186],[25.9,56.5,.40],[61,82,.40]];
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const sq=x=>x*x;
let prepared=null;
function getRoad(road){
 if(prepared?.source===road)return prepared;
 let at=0,best=Infinity;
 for(let i=0;i<road.length;i++){const d=Math.hypot(road[i][0]+1.2,road[i][1]-3.6);if(d<best){best=d;at=i;}}
 const pts=[...road.slice(at),...road.slice(0,at)],segments=[];let s=0;
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z);segments.push({a,x,z,len,s});s+=len;}
 return prepared={source:road,segments,length:s};
}
export function expeditionRoadRef(x,z,road){
 const r=getRoad(road);let d=Infinity,at=0;
 for(const a of r.segments){const u=Math.max(0,Math.min(1,((x-a.a[0])*a.x+(z-a.a[1])*a.z)/(a.len*a.len)));const v=sq(x-a.a[0]-a.x*u)+sq(z-a.a[1]-a.z*u);if(v<d){d=v;at=(a.s+a.len*u)%r.length;}}
 return {d:Math.sqrt(d),seconds:at/.72,length:r.length};
}
const dseg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],f=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-f*dx,z-a[1]-f*dz);};
function distancePath(x,z,paths){let d=Infinity;for(const p of paths)for(let k=1;k<p.length;k++)d=Math.min(d,dseg(x,z,p[k-1],p[k]));return d;}
const PROTECT=[[-10.01182759365,3.07293185579,2.00],[-8.9216,3.1357,1.35],[1.67185,-8.59254,1.10],[-9.02490,-4.44642,1.15],[12.05142,2.34485,1.15],[-5.92562,14.93212,1.15],[9.83,-1.586,1.10],[-5.28,1.51,1.6],[-1.30,5.01,1.6],[3.38,4.03,1.55],[-3.7,-4.51,1.45],[2.52,-5.05,1.4],[.85,4.18,1.15]];
// Native elevated lane: same XZ, same joins and closed loop. Smooth shoulder
// flat within wheel/board envelope, then fades into underlying real ground.
// Physical bank toes are broad tapered earth rather than visually stacked wall.
export function expeditionRise(x,z,road,paths,outlineClear){
 const near=expeditionRoadRef(x,z,road);if(near.d>5.5)return 0;
 let ridge=0;
 for(const [a,b,h] of CRESTS)if(near.seconds>a&&near.seconds<b)ridge=Math.max(ridge,h*Math.sin(Math.PI*(near.seconds-a)/(b-a))**2);
 ridge*=1-smooth(.94,2.30,near.d);
 let berm=0;
 for(const q of SCREENS){
  const a=x-q.p[0],b=z-q.p[1],u=a*q.t[0]+b*q.t[1],v=-a*q.t[1]+b*q.t[0],r=Math.hypot(u/1.68,v/1.10);
  berm=Math.max(berm,.37*(1-smooth(.18,1.0,r)));
 }
 // Real gentle embankment, not a fence. Keep physical ride footprint and
 // public paths clear; critical stations/lay-by/dock supports remain flat.
 berm*=smooth(1.05,1.65,near.d)*smooth(.55,1.18,distancePath(x,z,paths));
 let keep=1;for(const [a,b,r] of PROTECT)keep*=smooth(r,r+.55,Math.hypot(x-a,z-b));
 // Ridge profile's actual zero intervals already reflect protected route
 // approaches. Only flatten the crossings; no unwanted bumps in lay-by.
 const safeEdge=smooth(.52,1.2,outlineClear);
 return Math.max(ridge,berm)*keep*safeEdge;
}
export function expeditionAtScene(x,z){return EXPEDITION_SCENES.find(q=>Math.hypot(x-q.p[0],z-q.p[1])<.8)||null;}
const col={bark:'#745947',limb:'#8c7253',deep:'#314f39',green:'#4b6c45',light:'#71915a',under:'#486448',fern:'#66864d',reed:'#8c975b',ochre:'#c5ae7e',rock:'#92978a',stone:'#b6aa88',berry:'#c53f3a',berryLight:'#df7260',water:'#477f85',waterLight:'#72aaa6'};
function rot(q,u,v){return [q.p[0]+q.t[0]*u-q.t[1]*v,q.p[1]+q.t[1]*u+q.t[0]*v];}
function origin(x,z){return {pos:[x,0,z],yaw:0};}
function tree(B,F,x,z,s=1,seed=0,fruit=false,far=false){
 const tr=origin(x,z),lean=(seed%3-1)*.13*s;
 B.cyl(.07*s,.125*s,.87*s,col.bark,lean*.3,.435*s,0,6,0,0,-lean*.65,tr);
 B.beam([lean*.35,.56*s,0],[lean-.37*s,1.13*s,.19*s],.082*s,col.limb,tr,true)
  .beam([lean*.35,.65*s,0],[lean+.36*s,1.23*s,-.13*s],.078*s,col.bark,tr,true);
 const lobes=far?[[0,1.38,0,.66,1.0,1.05,.85],[.42,1.13,.05,.40,.9,1,.9],[-.43,1.07,-.06,.34,1,1.1,.8]]:[
 [0,1.47,0,.61,1.10,.86,.84],[-.43,1.24,.16,.47,1.06,.91,.92],[.37,1.33,-.14,.48,1.04,.84,.80],
 [.08,1.14,.31,.36,1.10,.76,.94],[-.16,1.67,-.10,.45,1.01,.76,.92]
 ];
 lobes.forEach(([a,y,b,r,sx,sy,sz],k)=>F.ico(r*s,k%3===0?col.green:k%3===1?col.deep:col.light,(a+lean*.4)*s,y*s,b*s,[sx,sy,sz],!far&&k===0?1:0,tr));
 if(fruit&&!far){
  // Distinct *fictional* cherry specimen. Paired hanging berries, thin stems
  // and a deliberately broad dark crown contrast with every screening tree.
  const berryPairs=[[-.46,1.11,.33],[-.22,1.16,.53],[.26,1.22,.42],[.53,1.15,.20],[.52,1.27,-.22],[-.42,1.23,-.24],[-.04,1.24,-.52],[.05,1.05,.38],[-.56,1.03,.06],[.4,1.05,-.40],[.16,1.39,.43]];
  for(let i=0;i<berryPairs.length;i++){const [a,y,b]=berryPairs[i],rx=a*s,ry=y*s,rz=b*s;B.beam([rx,ry+.11*s,rz],[rx-.045*s,ry,rz],.014*s,col.fern,tr).beam([rx,ry+.11*s,rz],[rx+.050*s,ry-.025*s,rz],.014*s,col.fern,tr);B.ico(.064*s,col.berry,rx-.047*s,ry-.03*s,rz,[1,1,1],0,tr).ico(.060*s,i%3?col.berry:col.berryLight,rx+.052*s,ry-.055*s,rz,[1,1,1],0,tr);}
  for(const [a,b]of [[-.23,.36],[.39,-.2],[.24,.4]])B.ico(.052*s,col.berry,a*s,.045*s,b*s,[1,.82,1],0,tr);
  // One small stylized fruit-eating bird in the canopy, the second forages
  // near fallen fruit. Fictional ecological clue, not a new named species.
  for(const [a,y,b,k] of [[.39,1.34,.36,0],[-.25,.20,.48,1]]){
   const q=[a*s,y*s,b*s],c=k?'#68828a':'#759688';
   B.ico(.10*s,c,...q,[.72,1.05,1.36],1,tr).ico(.075*s,'#465e57',q[0],q[1]+.075*s,q[2]+.065*s,[.86,1,1],1,tr);
   B.beam([q[0],q[1]+.06*s,q[2]+.10*s],[q[0],q[1]+.044*s,q[2]+.17*s],.047*s,col.ochre,tr);
   B.ico(.05*s,'#3e6355',q[0],q[1]-.015*s,q[2]-.14*s,[.7,.5,2.0],0,tr);
   for(const dx of [-.027,.027])B.ico(.013*s,'#27342e',q[0]+dx*s,q[1]+.09*s,q[2]+.109*s,[1,1,1],0,tr);
  }
 }else if(fruit)for(const [a,y,b]of [[-.48,1.08,.22],[.47,1.19,.17],[0,1.19,.48]])B.ico(.095*s,col.berry,a*s,y*s,b*s,[1,1,1],0,tr);
}
function fern(F,x,z,s=1,seed=0,far=false){
 const tr=origin(x,z),n=far?3:5;
 for(let k=0;k<n;k++){const a=k*2.399+seed*.57,L=(.20+(k%3)*.055)*s;
  // single pointed, folded fronds rather than round 'petal' bubbles
  const dx=Math.cos(a),dz=Math.sin(a),v=new T.BufferGeometry();
  v.setAttribute('position',new T.Float32BufferAttribute([0,0,0,dx*L*.43-dz*.055*s,.19*s,dz*L*.43+dx*.055*s,dx*L,.16*s,dz*L,dx*L*.43+dz*.055*s,.14*s,dz*L*.43-dx*.055*s],3));v.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]);v.computeVertexNormals();F.geom(v,k%2?col.fern:col.light,0,.028,0,0,0,0,[1,1,1],tr);
 }
}
export function expeditionArt(B,foliage,F,dress,{far=false,heightAt=null}={}){
 // Choose one shared near foliage batch per local scene, not per tree. Far
 // silhouettes go into the existing far mesh; physical trunks have colliders.
 const collisions=[];
 for(let j=0;j<SCREENS.length;j++){
  const q=SCREENS[j],wood=foliage(q.group);
  // Connected shrub silhouette from an irregular hand-shaped native mesh:
  // it fills the surveyed screen volume continuously, unlike widely scattered
  // round crowns. Actual earth bank meets the bottom; leaf forms break the
  // edge, and visible trunks/branches at the ends make it a woodland mass.
  const tr={pos:[...q.p.slice(0,1),0,q.p[1]],yaw:Math.atan2(-q.t[1],q.t[0])};
  const mesh=new T.SphereGeometry(1,far?9:16,far?6:10);
  const pp=mesh.attributes.position;
  for(let k=0;k<pp.count;k++){
   const a=pp.getX(k),b=pp.getY(k),c=pp.getZ(k),r=1+.045*Math.sin(8*a+5*b+j)*Math.cos(6*c-3*b+j*.7);
   pp.setXYZ(k,a*1.55*r,b*1.25*r,c*.75*r);
  }
  mesh.computeVertexNormals();
  const off=expeditionGradeOffset(...q.p);
  wood.geom(mesh,col.deep,0,1.40-off,0,0,0,0,[1,1,1],tr);
  for(const [u,v,s] of [[-.78,.08,.70],[.72,-.035,.73]]){
   const p=rot(q,u,v);tree(B,wood,...p,s,j*3,false,true);
   collisions.push([...p,.12*s]);
  }
  if(!far)for(let k=0;k<7;k++){
   const u=-1.15+k*.38,v=(k%2?.28:-.28),p=rot(q,u,v),tr=origin(...p);
   wood.ico(.28,k%3?col.under:col.green,0,.18,0,[1.28,.78,.8],0,tr);
   const f=rot(q,u,v*1.21);fern(wood,...f,.76,j+k);
  }
 }
 // Scene 1: low, recognisable camera-trap equipment on a living trunk. Its
 // proper casing, lens, sensor and mounting strap point to field ecology
 // without turning the ride into a lesson or inventing research results.
 const [cx,cz]=EXPEDITION_SCENES[0].p,ct=origin(cx,cz),toRoad=-2.28;
 tree(B,foliage(5),cx,cz,.87,5,false,far);collisions.push([cx,cz,.14]);
 const trap={pos:[cx,0,cz],yaw:toRoad};
 B.box(.22,.31,.11,'#555e55',0,.79,.13,0,0,0,trap).box(.245,.04,.055,'#635f47',0,.86,.09,0,0,0,trap)
  .cyl(.058,.058,.035,'#374346',0,.85,.20,10,Math.PI/2,0,0,trap).cyl(.032,.032,.038,'#75a8a3',0,.85,.22,8,Math.PI/2,0,0,trap)
  .box(.125,.046,.022,'#908c6e',0,.735,.20,0,0,0,trap);
 if(!far)for(let i=0;i<6;i++)fern(foliage(5),cx+Math.cos(i*2.399)*(.5+i*.07),cz+Math.sin(i*2.399)*(.5+i*.07),.8,i);
 // Scene 3: special tree with its own graphic palette, physical marker and
 // tiny plausible bird clue. The site remains grounded in existing archive
 // approach; future research system uses the stable fictional specimen ID.
 tree(B,foliage(5),...CHERRY,1.18,1,true,far);collisions.push([...CHERRY,.20]);
 const plaque={pos:[CHERRY[0]+.10,0,CHERRY[1]-.63],yaw:Math.PI-.25};
 for(const x of [-.33,.33]){B.box(.055,.56,.058,'darkwood',x,.28,0,0,0,0,plaque);collisions.push([plaque.pos[0]+x*Math.cos(plaque.yaw),plaque.pos[2]-x*Math.sin(plaque.yaw),.055]);}
 B.box(.93,.33,.052,col.bark,0,.56,0,0,0,0,plaque);
 for(const [a,b] of [[-.55,.26],[.42,.38],[.4,-.5]])fern(foliage(5),CHERRY[0]+a,CHERRY[1]+b,.8,4,far);
 // Scene 4: broad wet meadow pocket. A small recessed-looking wet swale
 // bounded by raised earth/low reeds, no exposed service edge or artificial fence.
 const [mx,mz]=EXPEDITION_SCENES[3].p,mt=origin(mx,mz);
 F.geom(new T.CircleGeometry(.75,18),col.water,0,.032,0,-Math.PI/2,0,0,[.84,1.32,1],mt);
 F.geom(new T.CircleGeometry(.53,15),col.waterLight,.13,.034,-.12,-Math.PI/2,0,0,[.78,1.15,1],mt);
 for(let k=0;k<9;k++){const t=k*Math.PI*2/9,p=[mx+.85*Math.cos(t),mz+1.03*Math.sin(t)];if(k%2===0)F.ico(.11,col.stone,p[0],.08,p[1],[1.06,.6,.83],0);if(!far||k%3===0)fern(foliage(3),...p,.95,k,far);}
 // Scene 5: a naturally layered outer-edge grassy outlook. Preserve the
 // existing reserve room/path and vista; don't create another kiosk.
 const [ox,oz]=EXPEDITION_SCENES[4].p,ot=origin(ox,oz);
 B.ico(.54,col.rock,0,.31,0,[1.18,.67,.87],0,ot).ico(.36,col.stone,-.39,.24,.35,[1.3,.60,.92],0,ot);
 collisions.push([ox,oz,.45]);
 for(const [a,b,s] of [[.06,-.68,1.02],[-.65,.23,.92],[.5,.25,1.2],[.66,-.32,.87],[-.18,.52,1.0]])fern(foliage(4),ox+a,oz+b,s,3,far);
 // A tree behind the natural rock frames the sky, not a construction fence.
 const edge=[ox-.35,oz+.72];tree(B,foliage(5),...edge,.95,8,false,far);collisions.push([...edge,.13]);
 if(!far&&dress){const g=new T.Group();g.name='SafariExpeditionSolids';g.userData.colliders=collisions;dress.add(g);}
}
const CORE_KEY='lm-field-cores-v1',CORE_ID='rosestone-cherry';
export function fieldCoreState(store=globalThis.localStorage){
 try{const state=JSON.parse(store?.getItem(CORE_KEY)||'{}');return {collected:!!(state&&state[CORE_ID]),state:state&&typeof state==='object'&&!Array.isArray(state)?state:{}};}
 catch{return{collected:false,state:{}};}
}
export function collectHomeCore(store=globalThis.localStorage){
 const a=fieldCoreState(store);if(a.collected)return false;
 const s={...a.state,[CORE_ID]:{specimen:'fictional-cherry',island:'about',sample:true}};
 try{store?.setItem(CORE_KEY,JSON.stringify(s));}catch{}
 return true;
}
export function buildCherryMarker(dress,heightAt,{cherry=CHERRY,marker=CHERRY_MARKER,yaw=Math.PI-.25}={}){
 const ground=(x,z)=>heightAt?.(x,z)??.02;
 // Thin visitor-facing physical plaque, not a popup or text overlay.
 const p=[cherry[0]+.10,cherry[1]-.63],y=ground(...p);
 const g=new T.Group();g.name='SafariCherryInterpretation';g.position.set(p[0],y,p[1]);g.rotation.y=yaw;g.userData.noCollide=true;

 const c=document.createElement('canvas');c.width=512;c.height=176;const ctx=c.getContext('2d');
 ctx.fillStyle='#e5d0a4';ctx.fillRect(0,0,512,176);ctx.strokeStyle='#97604f';ctx.lineWidth=8;ctx.strokeRect(11,11,490,154);ctx.fillStyle='#5f342f';ctx.font='bold 61px sans-serif';ctx.textAlign='center';ctx.fillText('INVASIVE',256,76);ctx.fillStyle='#3f5944';ctx.font='bold 25px sans-serif';ctx.fillText('Fictional cherry specimen',256,125);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(.89,.305),new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide}));sign.position.set(0,.56,.028);g.add(sign);dress.add(g);
 const at=marker,mY=ground(...at),root=new T.Group();root.name='SafariCherryMarker';root.position.set(at[0],mY+.028,at[1]);root.userData.noCollide=true;root.userData.homeCoreMarker=true;
 const mat=new T.MeshBasicMaterial({color:fieldCoreState().collected?0x8bc68d:0xedc070,toneMapped:false,side:T.DoubleSide});
 const ringGeo=new T.TorusGeometry(.23,.018,5,24);ringGeo.rotateX(Math.PI/2);
 const sampleGeo=new T.CylinderGeometry(.026,.026,.12,8);sampleGeo.rotateZ(Math.PI/2);sampleGeo.translate(0,.025,0);
 // Same shared color and one static hit surface. Distinct sample glyph
 // rather than a separate draw for each primitive.
 const markerGeo=mergeGeometries([ringGeo,sampleGeo]);ringGeo.dispose();sampleGeo.dispose();root.add(new T.Mesh(markerGeo,mat));
 root.userData.markerMaterial=mat;dress.add(root);return root;
}
