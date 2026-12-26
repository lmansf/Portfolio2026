// An inhabited botanical edge around Rosestone's five garden rooms.
// Long forest drifts frame their rear views; narrow trunks and split/folded
// foliage preserve the view from the Safari lane. Every blade is opaque,
// statically batched into the existing Home materials; no alpha cards,
// individual animated plants, new textures or realtime lights.
import { THREE } from './kit.js';

const DEEP=['#254e39','#315f43','#386d45'],MID=['#3b704c','#4c7d48','#648d50'];
const LIGHT=['#759b54','#89ab5b','#568e63'],ACCENT=['#c5694b','#e9a456','#d8c075','#a66e96'];
// Higher canopy is set towards the open shore, never between the Safari
// passenger and an existing career facade. Preserve the western scenic dock
// corridor (-5.93,14.93) and eastern scenic dock (11.63,2.26).
const PALMS=[
 [11.22,10.15,1.89,.96,.18],
 [9.58,13.04,2.25,1.12,1.24],
 [6.92,15.23,2.00,1.00,.61],
 [4.35,15.88,2.30,1.10,1.96],
 [.42,15.94,2.10,1.04,.35],
 [-2.68,15.95,1.85,.94,2.13],
 [-8.90,12.80,1.35,.90,.83],
 [-10.35,10.86,1.93,1.03,1.58],
 [-11.48,7.35,1.67,.82,2.61]
];
// Broad leaves occupy the inter-room gaps and the canopy's near edge;
// different size groups give a deliberate broad rhythm rather than dots.
const BREADTH=[
 [10.65,11.72,.89,.78],[8.34,14.10,.91,2.1],[8.12,11.50,.82,.36],
 [4.03,15.07,.86,1.55],[2.42,14.11,.91,2.7],[.04,15.04,.78,.48],
 [-3.48,15.05,.76,1.19],[-8.08,13.84,.77,.2],
 [-9.39,11.93,.90,2.12],[-10.49,9.58,.87,.91],
 [-11.50,8.35,.67,2.88],[11.42,5.83,.82,.33]
];
// Ferns and hardy stems in two irregular rows. Tall silhouettes stay behind;
// the front greens are much lower than the pergola and reflecting fountain.
const FERNS=[
 [11.44,8.93,.68,.28],[10.18,11.44,.72,1.33],[8.62,12.56,.83,.49],
 [7.85,10.79,.65,1.73],[6.72,14.69,.77,.92],[3.44,14.02,.70,2.41],
 [1.48,13.63,.65,.61],[-.32,15.20,.76,1.42],
 [-3.17,15.07,.66,2.71],[-8.76,12.74,.67,.93],
 [-9.62,10.22,.80,1.84],[-10.77,9.08,.65,.31],
 [-11.47,6.45,.56,2.35],[10.77,5.37,.62,1.11]
];
// Flowing carpets arranged as asymmetric swathes, not a row of circular
// planters. They supply the dense foliage mass between the specimen plants.
// Each [x,z,rx,rz,rotation] is contained behind a court or at a side opening.
const SWATHS=[
 [10.28,11.95,1.42,.58,.68],[8.84,13.80,1.32,.75,.76],
 [5.2,15.35,1.70,.67,.07],[2.82,15.15,1.65,.62,.20],
 [.10,15.57,1.38,.68,-.24],[-2.84,15.37,1.10,.57,-.25],
 [-8.68,13.02,1.27,.59,-.55],[-9.91,11.12,1.56,.67,-.72],
 [-10.96,8.85,1.12,.59,-.9],[-11.14,6.20,.66,.51,.15],
 [11.08,6.18,.87,.53,.30],[8.38,11.30,.72,.48,.21],
 [2.25,13.70,.74,.48,-.2],[-9.45,9.63,.65,.39,-.48]
];
// The low understory fills the verge in a continuous botanical rhythm. Narrow
// bands follow the outside of the Safari pavement; broader quilts fill the
// openings between garden rooms. No hard obstacles, no extra material.
const UNDERSTORY=[
 [-7.50,8.75,.48,.15,.75],[-4.45,10.75,.81,.17,.46],
 [-3.03,11.20,.71,.16,.31],[-1.58,11.46,.65,.14,.10],
 [1.45,11.46,.67,.16,-.09],[4.48,10.72,.66,.14,-.41],
 [6.03,9.97,.71,.15,-.48],[7.44,8.72,.51,.16,-.80],
 [-11.12,9.53,.83,.50,-.98],[-10.07,10.56,.87,.54,-.85],
 [-9.79,12.05,.80,.55,-.67],[-8.75,13.85,.70,.49,-.51],
 [-3.57,13.64,.48,.65,.12],[-3.50,15.45,.64,.72,-.16],
 [.59,13.32,.68,.48,.38],[1.72,14.27,1.07,.67,.12],
 [3.05,14.66,.79,.65,-.18],[3.24,13.07,.55,.35,.30],
 [8.01,12.43,.58,.68,.66],[9.34,11.39,.88,.55,.72],
 [10.69,10.77,.56,.57,1.18],[11.47,7.77,.37,.42,.48],
 [5.72,15.63,.97,.55,.05],[7.77,14.93,.84,.62,.24],
 [.65,16.03,1.03,.50,.08],[-.76,16.05,.78,.42,-.11]
];
const FLOWERS=[
 [11.10,6.72,.42,.70],[10.13,11.33,.50,.26],[8.11,11.21,.48,1.06],
 [4.42,14.77,.47,.04],[2.22,13.47,.51,2.09],[.42,15.10,.50,.67],
 [-3.37,14.85,.47,.21],[-8.50,13.25,.45,.63],[-9.65,10.02,.41,2.1],
 [-11.17,6.75,.42,.95],[-11.12,8.50,.45,1.48]
];

function mesh(P,I){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
 const t=g.toNonIndexed();g.dispose();t.computeVertexNormals();return t;
}
function addTri(P,a,b,c){P.push(...a,...b,...c);}
// A leaf is a folded rib with two sloping blade surfaces. The tall palm blade has a
// separate correctly wound counterpart for flight views; low foliage is
// top-facing since the camera is above the turf. Vary widths by section
// and bend the ridge differently for fan palms, broad leaves and ferns.
function leaf(B,x,y,z,a,L,H,W,droop,color,kind='broad',far=false){
 const dx=Math.cos(a),dz=Math.sin(a),tx=-dz,tz=dx;
 const widths=far?[0,.93,.72,0]:kind==='palm'?[0,.77,.40,.68,0]:kind==='fern'?[0,.72,.39,.74,0]:[0,.73,1,.58,0],both=kind==='palm'&&!far;
 const n=widths.length-1,P=[];
 const pts=[];for(let i=0;i<=n;i++){
  const t=i/n,dist=L*t,yc=y+H*Math.sin(Math.PI*t*.94)-droop*t*t,ww=W*widths[i]*(1-.10*Math.sin(a*3+t*4));
  const bend=.075*L*Math.sin(t*Math.PI)*Math.sin(a*2.2),cx=x+dx*dist+tx*bend,cz=z+dz*dist+tz*bend;
  const ridge=[cx,yc+ww*.24,cz],left=[cx+tx*ww,yc-ww*.24,cz+tz*ww],right=[cx-tx*ww,yc-ww*.24,cz-tz*ww];
  pts.push([ridge,left,right]);
 }
 const sides=[[],[]];for(let i=0;i<n;i++){const A=pts[i],B=pts[i+1];
  for(let k=1;k<=2;k++){const arr=sides[k-1],p=A[0],q=A[k],r=B[0],s=B[k];
    // Opposite halves have opposite winding. All low leaves face upward;
    // taller palm leaves include an opaque underside for a low flight.
    [[p,q,r],[q,s,r]].forEach(([u,v,w])=>{const e=new THREE.Vector3(v[0]-u[0],v[1]-u[1],v[2]-u[2]),f=new THREE.Vector3(w[0]-u[0],w[1]-u[1],w[2]-u[2]);if(e.cross(f).lengthSq()<1e-10)return;if(k===2){const a=v;v=w;w=a;}addTri(arr,u,v,w);if(both)addTri(arr,u,w,v);});
  }
 }
 // The darker back-facing half creates a readable midrib at phone scale.
 for(let i=0;i<2;i++){const Q=sides[i];if(!Q.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.computeVertexNormals();
  B.geom(g,i?color[1]:color[0]);}
}
function groundPatch(F,x,z,rx,rz,a,k){
 const s=new THREE.Shape(),n=12;for(let j=0;j<n;j++){const t=j*2*Math.PI/n,r=1+.12*Math.sin(j*2.3+k)+.06*Math.cos(j*1.6),u=Math.cos(t)*rx*r,v=Math.sin(t)*rz*r;
 const p=x+u*Math.cos(a)-v*Math.sin(a),q=z+u*Math.sin(a)+v*Math.cos(a);j?s.lineTo(p,-q):s.moveTo(p,-q);}
 s.closePath();F.geom(new THREE.ShapeGeometry(s),k%3===0?'#405a3c':k%3===1?'#4b6442':'#526a46',0,.031,0,-Math.PI/2,0,0);
}
function palm(B,F,p,i,far){
 const [x,z,h,L,yaw]=p,lean=.13*Math.sin(yaw+1),lx=Math.cos(yaw)*lean,lz=Math.sin(yaw)*lean;
 const p0=[x,.026,z],mid=[x+lx*.44,h*.49,z+lz*.44],top=[x+lx,h,z+lz];
 if(far){B.beam(p0,top,.106,'#896f50',null,true);}
 else{B.beam(p0,mid,.107,'#8a6c47',null,true).beam(mid,top,.086,'#a3865b',null,true);
  // Low olive collar, and a tiny wrapped bud under the foliage.
  B.cyl(.047,.063,.070,'#654c36',x+.78*lx,h*.82,z+.78*lz,6);
  B.ico(.106,'#5d7743',top[0],h-.03,top[2],[.93,1.20,.91],0);
 }
 for(let j=0;j<(far?3:6);j++){const a=yaw+j*Math.PI*2/(far?3:6)+.11*Math.sin(i+j*1.7),s=1+.13*Math.sin(j*2.4+i),co=[MID[(i+j)%3],DEEP[(i+j+1)%3]];
  leaf(B,top[0],h+.015,top[2],a,L*s,.27+.065*(j%2),L*.155,.31+.05*(j%3),co,'palm',far);
 }
 if(!far){leaf(B,top[0],h+.035,top[2],yaw+.32,L*.54,.57,L*.10,.04,[LIGHT[i%3],MID[i%3]],'palm',true);}
}
function breadth(B,F,fl,p,i,far){
 const[x,z,s,yaw]=p,N=far?2:4;
 if(!far)fl.cyl(.027,.045,s*.24,'#46683f',x,s*.12,z,5);
 for(let j=0;j<N;j++){const a=yaw+j*Math.PI*2/N,h=s*.21,L=s*(.88+(j%2)*.16),d=.10*s;
  // Leaves rise from the ground into a folded, sweeping lance instead of
  // ico/rock clumps. Alternate waxy light and dark surfaces.
  leaf(far?B:fl,x+.05*Math.cos(a),h,z+.05*Math.sin(a),a,L,s*(.36+(j%2)*.13),s*.22,d,[LIGHT[(i+j)%3],MID[(i+j+1)%3]],'broad',far);
 }
}
function fern(B,F,fl,p,i,far){
 const[x,z,s,yaw]=p,N=far?1:4;
 for(let j=0;j<N;j++){const a=yaw+j*Math.PI*2/N,L=s*(.85+.1*(j%2));
 leaf(far?B:fl,x,.10,z,a,L,.38*s,s*.135,.035*s,[MID[(i+j)%3],DEEP[(i+j+1)%3]],'fern',true);}
}
function floorCover(B,F,fl,p,i,far){
 const[x,z,rx,rz,a]=p;
 groundPatch(F,x,z,rx,rz,a,i);
 const N=far?1:4;
 for(let j=0;j<N;j++){
 const t=(j+.5)/N*1.55-.775,v=.40*Math.sin(j*2.4+i),u=t*rx,w=v*rz,px=x+u*Math.cos(a)-w*Math.sin(a),pz=z+u*Math.sin(a)+w*Math.cos(a),s=.32+.06*Math.sin(i+j*2.1);
 // Low shields of foliage, broad enough to make a connected planting mass.
 // A folded leaf rather than an endless repeated sphere.
 leaf(far?B:fl,px,.048,pz,a+j*2.39,s*1.7,s*.48,s*.51,.015,[MID[(i+j)%3],DEEP[(i+j+1)%3]],'broad',true);
 if(!far&&j%2===0)leaf(fl,px,.07,pz,a+j*2.39+2.1,s*1.58,s*.54,s*.45,.013,[LIGHT[(i+j)%3],MID[(i+j+1)%3]],'broad',true);
 }
}
// A scalloped low leaf quilt. Its broad overlapping lobes make genuine
// foliage mass at normal camera distance with only ~18 triangles per patch.
// Corners remain below the tall garden plants; the occasional clear patch
// near the garden entrances is deliberately not planted.
function understory(B,F,fl,p,i,far){
 const [x,z,rx,rz,a]=p,N=10,ca=Math.cos(a),sa=Math.sin(a),Q=[],center=[x,.074+(i%3)*.011,z];
 const map=(u,v,y)=>[x+u*ca-v*sa,y,z+u*sa+v*ca];
 for(let j=0;j<N;j++){const t=j*2*Math.PI/N,r=.82+.15*Math.sin(j*2.8+i),u=Math.cos(t)*rx*r,v=Math.sin(t)*rz*r;
  Q.push(map(u,v,.047+.023*Math.sin(j*1.75+i)));}
 const cols=[DEEP[i%3],MID[(i+1)%3],MID[i%3]];
 for(let k=0;k<3;k++){const P=[];for(let j=k;j<N;j+=3)addTri(P,center,Q[(j+1)%N],Q[j]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();(far?B:fl).geom(g,cols[k]);}
 if(far)return;
 // Three broad folded leaves within the quilt, no protruding radius.
 for(let j=0;j<3;j++){const u=(j-1)*rx*.43,v=rz*.21*Math.sin(i+j*2.1),P=map(u,v,.097),theta=a+(j%2)*2.1-.35;
  const L=Math.min(rx*.42,rz*.70),W=Math.min(rx*.24,rz*.31);
  leaf(fl,P[0],P[1],P[2],theta,L,Math.min(.13,rz*.28),W,.018,[LIGHT[(i+j)%3],MID[(i+j+1)%3]],'broad',true);}
}
function flower(B,F,fl,p,i,far){
 const[x,z,s,a]=p;if(far)return;const N=3;
 for(let j=0;j<N;j++){const q=a+j*2.40,px=x+s*.40*Math.cos(q),pz=z+s*.40*Math.sin(q),h=.23+s*.26+(j%2)*.05;
 leaf(far?B:fl,px,.055,pz,q,s*.60,s*.45,s*.18,.025,[MID[(i+j)%3],DEEP[(i+j+1)%3]],'broad',true);
 fl.geom(new THREE.ConeGeometry(.027,h,3,1,true),'#507644',px,h*.51,pz);
 (far?B:fl).geom(new THREE.OctahedronGeometry(s*.17,0),ACCENT[(i+j)%4],px,h,pz,0,q,0,[1.05,1.13,.85]);
 }
}
// Tall trunk centers are the only new hard obstacles; all shorter foliage
// is soft as existing garden beds. The vegetation remains removable when
// any centrally authored exhibit area is repurposed.
export function jungleLayout(){return {palms:PALMS,breadth:BREADTH,ferns:FERNS,swaths:SWATHS,understory:UNDERSTORY,flowers:FLOWERS,colliders:PALMS.map(([x,z])=>[x,z,.13])};}
export function buildGardenJungle(B,F,flora,far=false,dress=null,clear=null){
 UNDERSTORY.forEach((p,i)=>{if(!clear||!clear(p[0],p[1],.18))understory(B,F,flora,p,i,far);});
 SWATHS.forEach((p,i)=>{if(!clear||!clear(p[0],p[1],.30))floorCover(B,F,flora,p,i,far);});
 PALMS.forEach((p,i)=>palm(B,F,p,i,far));
 BREADTH.forEach((p,i)=>{if(!clear||!clear(p[0],p[1],.30))breadth(B,F,flora,p,i,far);});
 FERNS.forEach((p,i)=>{if(!clear||!clear(p[0],p[1],.25))fern(B,F,flora,p,i,far);});
 FLOWERS.forEach((p,i)=>{if(!clear||!clear(p[0],p[1],.18))flower(B,F,flora,p,i,far);});
 if(!far&&dress){const g=new THREE.Group();g.name='JungleTrunkColliders';g.userData.colliders=jungleLayout().colliders;dress.add(g);}
}
