// Rosestone Field Station · narrative greybox only. Career courts above the
// old operational road; botanical future-room pads rise outside it. The
// original real top mesh is clipped to a graded triangular lattice, retaining its exact
// shoreline and baseline support in every protected datum corridor.
import * as T from './vendor/three.module.min.js';
import { HOME_R,homeShape,HOME_RESERVE } from './home-headland.js';
import { GARDEN_WALK,gardenLayout } from './home-reserve-gardens.js';
import { expeditionOn,expeditionGradeOffset } from './home-safari-expedition.js';
// Measured existing 360-point Safari loop, every third sample (120). This is
// a protected design reference, not a replacement route. Actual route QA
// must remain byte-identical; a future route edit must update this envelope.
export const ROAD_DATUM=[[9.03,0],[9.2295,0.4887],[9.3669,0.9986],[9.5017,1.5114],[9.5692,2.0359],[9.5392,2.5635],[9.477,3.0889],[9.3927,3.6112],[9.2806,4.1281],[9.1414,4.6386],[8.9807,5.1425],[8.7944,5.638],[8.5294,6.0946],[8.2019,6.5109],[7.8613,6.9152],[7.5019,7.3036],[7.1234,7.6731],[6.7267,8.0232],[6.3129,8.3527],[5.8829,8.6609],[5.4379,8.947],[4.9791,9.2103],[4.5075,9.45],[4.0244,9.6657],[3.531,9.8566],[3.0286,10.0224],[2.5185,10.1626],[2.0019,10.2768],[1.4802,10.3648],[0.9548,10.4264],[0.4269,10.4613],[-0.102,10.4695],[-0.6308,10.451],[-1.1578,10.4058],[-1.682,10.334],[-2.2018,10.2359],[-2.7161,10.1115],[-3.2234,9.9615],[-3.7225,9.7859],[-4.212,9.5854],[-4.6908,9.3604],[-5.1576,9.1115],[-5.6113,8.8393],[-6.0506,8.5447],[-6.4746,8.228],[-6.8818,7.8906],[-7.2717,7.5328],[-7.6429,7.1559],[-7.9946,6.7607],[-8.3259,6.3483],[-8.6359,5.9196],[-8.9239,5.4758],[-9.1891,5.0181],[-9.4308,4.5475],[-9.6485,4.0654],[-9.8507,3.5764],[-10.0118,3.0729],[-10.0783,2.5483],[-10.0921,2.0184],[-10.0894,1.4903],[-10.0589,0.9621],[-10.0004,0.4363],[-9.9145,-0.0855],[-9.8115,-0.6045],[-9.6394,-1.1031],[-9.3798,-1.5653],[-9.0955,-2.0113],[-8.7937,-2.4456],[-8.4171,-2.8144],[-7.9858,-3.1235],[-7.6094,-3.4946],[-7.3224,-3.9332],[-7.2548,-4.4591],[-7.155,-4.9758],[-6.9269,-5.453],[-6.6742,-5.9178],[-6.3965,-6.3681],[-6.0923,-6.8009],[-5.7647,-7.2153],[-5.4198,-7.6181],[-5.0164,-7.9584],[-4.5583,-8.2228],[-4.0604,-8.3981],[-3.541,-8.5057],[-3.0167,-8.5698],[-2.5014,-8.6821],[-2.0247,-8.9107],[-1.5613,-9.165],[-1.1056,-9.4348],[-0.6318,-9.6701],[-0.1442,-9.8754],[0.352,-10.0592],[0.8593,-10.2112],[1.3824,-10.2829],[1.9116,-10.2808],[2.4344,-10.2046],[2.9423,-10.0565],[3.4199,-9.8309],[3.8698,-9.5504],[4.3093,-9.2573],[4.7343,-8.9411],[5.1408,-8.6036],[5.5295,-8.2441],[5.8976,-7.8646],[6.244,-7.465],[6.5584,-7.0394],[6.889,-6.6265],[7.2505,-6.2403],[7.5921,-5.8364],[7.9042,-5.4094],[8.1323,-4.9329],[8.2812,-4.4266],[8.3372,-3.8997],[8.3428,-3.3698],[8.3246,-2.8417],[8.2658,-2.3166],[8.1632,-1.7964],[8.1582,-1.2687],[8.2979,-0.7634],[8.6659,-0.3834]];
export const CAREER_LEVEL=.35;
export const ROOM_LEVELS=[0,0,0,0,0];
export const GARDEN_LEVELS=[0,0,0,0,0,0,0,0,0];
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const clamp=x=>Math.max(0,Math.min(1,x));
function segment(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return [Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz),u];}
export function roadDistance(x,z){let d=Infinity;for(let i=0;i<ROAD_DATUM.length;i++)d=Math.min(d,segment(x,z,ROAD_DATUM[i],ROAD_DATUM[(i+1)%ROAD_DATUM.length])[0]);return d;}
const STATIONS=[{p:[3.38,4.03],at:[2.5,3],rect:[-1.48,1.48,-3.00,1.45]},{p:[-1.30,5.01],at:[-1.2,3.6],rect:[-1.72,1.72,-2.80,1.48]}].map(q=>{const a=Math.atan2(q.at[0]-q.p[0],q.at[1]-q.p[1]);return {...q,c:Math.cos(a),s:Math.sin(a)};});
function rectDistance(x,z,q){const dx=x-q.p[0],dz=z-q.p[1],u=dx*q.c-dz*q.s,v=dx*q.s+dz*q.c,[a,b,c,d]=q.rect;return Math.hypot(Math.max(a-u,0,u-b),Math.max(c-v,0,v-d));}
const rooms=gardenLayout(),gardenPaths=[];
// The current path's two road-side thresholds and the centre walk remain
// exact XZ. Existing room entries receive matching accessible graded joins.
const roadWest=[-8.5350,6.0642],roadEast=[7.9767,6.7818],outward=(p,c)=>{const d=Math.hypot(c[0]-p[0],c[1]-p[1]);return [p[0]+.95*(c[0]-p[0])/d,p[1]+.95*(c[1]-p[1])/d];};const endpoints=[outward(roadWest,HOME_RESERVE[4]),outward(roadEast,HOME_RESERVE[3])];
const walk=[endpoints[0],...GARDEN_WALK,endpoints[1]],levels=[0,...GARDEN_LEVELS,0];
for(let i=1;i<walk.length;i++)gardenPaths.push({a:walk[i-1],b:walk[i],ha:levels[i-1],hb:levels[i]});
rooms.forEach((r,i)=>{const idx=GARDEN_WALK.findIndex(q=>q===r.walk||Math.hypot(q[0]-r.walk[0],q[1]-r.walk[1])<.001);gardenPaths.push({a:r.walk,b:r.centerpiece.entry,ha:GARDEN_LEVELS[idx],hb:ROOM_LEVELS[i]});gardenPaths.push({a:r.centerpiece.entry,b:r.center,ha:ROOM_LEVELS[i],hb:ROOM_LEVELS[i]});});
// Only the outward, uninhabited flank extends; existing docks and the
// operational road use the original reference outline.
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const FIELD_SHAPE=a=>homeShape(a)+5.0/HOME_R*(1-smooth(.15,.41,Math.abs(angleDelta(a,1.47))));
export const ZOO_BOULEVARD=[[-4,1.15],[-2.3,1.8],[-1.6,2.45],[-1.2,3.6]];
// Narrow interpretive trail through the actual clearance between existing
// Zoo and Esports. A deliberate gap preserves the real vehicle road.
export const HABITAT_TRAIL=[[-1.2,3.6],[.84,3.36],[1.54,3.78],[1.68,6.02],[-.15,9.50]];
export const HABITAT_OUTER=[[-.95,11.30],[-1.41,12.12]];
export const LOOKOUT_PATH=[[1.70,12.17],[2.75,13.4],[1.25,14.40],[2.65,15.05],[1.20,16.25],[2.8,17.45],[1.2,18.65],[2.35,19.45],[1.10,20.20],[.20,20.55]];
export const SHELTER_TRAIL=[[1.10,20.20],[2.00,20.99],[3.75,20.99]];
export function zooPromenade(x,z){const d=P=>Math.min(...P.slice(1).map((p,i)=>segment(x,z,P[i],p)[0]));return Math.min(d(ZOO_BOULEVARD),d(HABITAT_TRAIL),d(HABITAT_OUTER));}

export const FIELD_SHELVES=[{p:[2.15,14.95],level:.35,rx:1.55,rz:.52},{p:[1.80,20.45],level:1.70,rx:2.70,rz:.88}];
export const SHELF_EDGE_SOLIDS=[...[.12,4.0].flatMap(x=>[14.30,14.68,15.02].map(z=>[x,z,.18])),...[-1.00,5.12].flatMap(x=>[19.62,20.08,20.54].map(z=>[x,z,.21])),...[-.72,-.30,.12,3.67,4.09,4.51].map(x=>[x,19.52,.16])];
export const OBSERVATION_SOLIDS=[...SHELF_EDGE_SOLIDS,[2.75,20.55,.11],[4.85,20.55,.11],[2.75,21.43,.11],[4.85,21.43,.11],[4.76,20.93,.16],[4.76,21.15,.16]];
export function lookoutClear(x,z,r=0){return [LOOKOUT_PATH,SHELTER_TRAIL].some(P=>P.slice(1).some((p,i)=>segment(x,z,P[i],p)[0]<.82+r))||FIELD_SHELVES.some(q=>Math.abs(x-q.p[0])<q.rx+r&&Math.abs(z-q.p[1])<q.rz+r);}
const ridgeProfile=z=>.35*clamp((z-13.0)/1.30)+1.35*clamp((z-15.60)/3.90);
const overlookLevels=LOOKOUT_PATH.map(p=>ridgeProfile(p[1]));
const highPaths=LOOKOUT_PATH.slice(1).map((p,i)=>({a:LOOKOUT_PATH[i],b:p,ha:overlookLevels[i],hb:overlookLevels[i+1]}));
const pads=rooms.map((r,i)=>({p:r.center,r:r.core,h:ROOM_LEVELS[i]}));
function protect(x,z){const road=roadDistance(x,z);let m=smooth(1.40,2.85,road);const edge=HOME_R*FIELD_SHAPE(Math.atan2(z,x))-Math.hypot(x,z);m*=smooth(.65,1.7,edge);return m;}
function safariRise(x,z){return expeditionOn()?expeditionGradeOffset(x,z):0;}
export function fieldRise(x,z){
 const e=safariRise(x,z);if(z<-1.15||x<-12.2||x>12.3||z>24.8)return e;
 let career=CAREER_LEVEL*smooth(-.1,2.0,z)*smooth(-4.4,-.9,x)*(1-smooth(5.5,7.0,x));career*=1-smooth(7,8.5,z);
 for(const q of STATIONS){const d=rectDistance(x,z,q);career=Math.max(career,CAREER_LEVEL*(1-smooth(0,1.85,d)));}
 career=Math.max(career,CAREER_LEVEL*(1-smooth(.75,2.05,Math.hypot(x-.85,z-4.18))));
 career*=smooth(1.35,2.65,Math.hypot(x+5.28,z-1.51));
 // Smooth the short habitat trail's descent only; the raised building
 // foundations and unchanged road retain their exact datum.
 if(z>6.1){const [d,t]=segment(x,z,HABITAT_TRAIL[3],HABITAT_TRAIL[4]),m=(1-smooth(.70,1.40,d))*smooth(6.1,6.55,z);career=career*(1-m)+(.35*(1-t))*m;}

 // Keep the whole existing garden at its original elevation. A new
 // isolated, long north ridge gives a singular high view over the garden.
 const ridgeWidth=1.70+1.65*smooth(16,18,z);let ridge=ridgeProfile(z)*(1-smooth(ridgeWidth,ridgeWidth+1.05,Math.abs(x-1.95)));for(const q of pads)ridge*=smooth(q.r+.12,q.r+.75,Math.hypot(x-q.p[0],z-q.p[1]));
 return Math.max(career,ridge)*protect(x,z)+e;
}
export const roomTerracePads=pads;
export const terracePathSegments=[...gardenPaths,...highPaths];
// No invisible support plane: the actual warped top is retained.
const active=(a,b,c)=>{const loX=Math.min(a[0],b[0],c[0]),hiX=Math.max(a[0],b[0],c[0]),loZ=Math.min(a[1],b[1],c[1]),hiZ=Math.max(a[1],b[1],c[1]);return (hiX>-5.4&&loX<7.4&&hiZ>-.85&&loZ<8.4)||(hiX>-12.2&&loX<12.3&&hiZ>5.3&&loZ<24.8);};
// The height offset is a genuine piecewise-linear regular triangular
// lattice, clipped against the original top triangles. Unlike adaptive
// sampling of a curved function on sliver triangles, every clipped part of
// a lattice face retains its original plane and therefore its grade.
// Both render and support read this exact mesh.
export function refineFieldTop(source){
 const src=source.attributes.position,sc=source.attributes.color,si=source.index;
 const S=.65,cache=new Map(),h=(x,z)=>{const k=x+','+z;let v=cache.get(k);if(v===undefined){v=fieldRise(x*S,z*S);cache.set(k,v);}return v;};
 const V=[],C=[],I=[],map=new Map();
 function add(p){const k=p.slice(0,3).map(v=>Math.round(v*1e6)).join(',');let i=map.get(k);if(i===undefined){i=V.length/3;map.set(k,i);V.push(...p.slice(0,3));C.push(...p.slice(3));}return i;}
 function clip(P,A,B){const side=p=>(B[0]-A[0])*(p[2]-A[1])-(B[1]-A[1])*(p[0]-A[0]),Q=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],a=side(p),b=side(q),pin=a>=-1e-9,qin=b>=-1e-9;if(pin)Q.push(p);if(pin!==qin){const t=a/(a-b);Q.push(p.map((v,j)=>v+(q[j]-v)*t));}}return Q;}
 function emit(P,offset){if(P.length<3)return;const Q=P.map(p=>add([p[0],p[1]+offset(p[0],p[2]),p[2],...p.slice(3)]));for(let i=1;i<Q.length-1;i++)if(Q[0]!==Q[i]&&Q[i]!==Q[i+1]&&Q[0]!==Q[i+1])I.push(Q[0],Q[i],Q[i+1]);}
 const v=i=>[src.getX(i),src.getY(i),src.getZ(i),sc?sc.getX(i):1,sc?sc.getY(i):1,sc?sc.getZ(i):1];
 for(let k=0;k<(si?.count??src.count);k+=3){const P=[0,1,2].map(i=>v(si?si.getX(k+i):k+i)),A=P[0],B=P[1],D=P[2];if(!expeditionOn()&&!active([A[0],A[2]],[B[0],B[2]],[D[0],D[2]])){emit(P,()=>0);continue;}
  const xa=Math.floor(Math.min(...P.map(q=>q[0]))/S),xb=Math.floor(Math.max(...P.map(q=>q[0]))/S),za=Math.floor(Math.min(...P.map(q=>q[2]))/S),zb=Math.floor(Math.max(...P.map(q=>q[2]))/S);
  // Preserve the original triangle exactly when all intersecting lattice
  // values are zero (including every protected road/dock).
  let raised=false;for(let z=za;z<=zb+1;z++)for(let x=xa;x<=xb+1;x++)if(h(x,z)>1e-8)raised=true;if(!raised){emit(P,()=>0);continue;}
  for(let iz=za;iz<=zb;iz++)for(let ix=xa;ix<=xb;ix++){const x=ix*S,z=iz*S,AA=[x,z],BB=[x+S,z],CC=[x+S,z+S],DD=[x,z+S],ha=h(ix,iz),hb=h(ix+1,iz),hc=h(ix+1,iz+1),hd=h(ix,iz+1);
   const tris=[[AA,BB,CC,(X,Z)=>ha+(hb-ha)*(X-x)/S+(hc-hb)*(Z-z)/S],[AA,CC,DD,(X,Z)=>ha+(hc-hd)*(X-x)/S+(hd-ha)*(Z-z)/S]];
   for(const [a,b,c,offset]of tris){let Q=clip(P,a,b);if(Q.length<3)continue;Q=clip(Q,b,c);if(Q.length<3)continue;Q=clip(Q,c,a);emit(Q,offset);}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();return geo;
}

// Conform an existing flat paving/soil triangle to the real support mesh.
// Split only triangles whose edge/centroid height departs from linear by
// >3mm, not every tile. Attributes are interpolated so near/far materials
// remain unchanged and adjacent paving owners retain the same seam height.
export function conformFieldGround(g,heightAt,detail=true){
 const p=g.attributes.position,c=g.attributes.color,u=g.attributes.uv,rows=[],colors=[],uvs=[];
 const vertex=i=>({p:[p.getX(i),p.getY(i),p.getZ(i)],c:[c.getX(i),c.getY(i),c.getZ(i)],u:[u.getX(i),u.getY(i)]});
 const lerp=(a,b,t=.5)=>({p:a.p.map((x,j)=>x+(b.p[j]-x)*t),c:a.c.map((x,j)=>x+(b.c[j]-x)*t),u:a.u.map((x,j)=>x+(b.u[j]-x)*t)}),H=q=>(heightAt(q.p[0],q.p[2])??.02)-.02;
 function emit(q){rows.push(q.p[0],q.p[1]+H(q),q.p[2]);colors.push(...q.c);uvs.push(...q.u);}
 function clip(P,A,B){const side=q=>(B[0]-A[0])*(q.p[2]-A[1])-(B[1]-A[1])*(q.p[0]-A[0]),Q=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=side(a),v=side(b),on=u>=-1e-9,next=v>=-1e-9;if(on)Q.push(a);if(on!==next)Q.push(lerp(a,b,u/(u-v)));}return Q;}
 function face(P){for(let i=1;i<P.length-1;i++){emit(P[0]);emit(P[i]);emit(P[i+1]);}}
 function draw(a,b,c){const ab=lerp(a,b),bc=lerp(b,c),ca=lerp(c,a),m=lerp(lerp(a,b),c,1/3),ha=H(a),hb=H(b),hc=H(c),err=Math.max(Math.abs(H(ab)-(ha+hb)/2),Math.abs(H(bc)-(hb+hc)/2),Math.abs(H(ca)-(hc+ha)/2),Math.abs(H(m)-(ha+hb+hc)/3));
  if(!detail||err<.0018){face([a,b,c]);return;}
  // Paving is clipped by the SAME planar terrain lattice, so neither
  // convex corners nor small mortar tiles can sink beneath the support.
  const S=.65,P=[a,b,c],xs=P.map(q=>q.p[0]),zs=P.map(q=>q.p[2]),xa=Math.floor(Math.min(...xs)/S),xb=Math.floor(Math.max(...xs)/S),za=Math.floor(Math.min(...zs)/S),zb=Math.floor(Math.max(...zs)/S);
  for(let iz=za;iz<=zb;iz++)for(let ix=xa;ix<=xb;ix++){const x=ix*S,z=iz*S,A=[x,z],B=[x+S,z],C=[x+S,z+S],D=[x,z+S];for(const [u,v,w]of [[A,B,C],[A,C,D]]){let Q=clip(P,u,v);if(Q.length<3)continue;Q=clip(Q,v,w);if(Q.length<3)continue;Q=clip(Q,w,u);face(Q);}}
 }
 for(let i=0;i<p.count;i+=3)draw(vertex(i),vertex(i+1),vertex(i+2),0);
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(rows,3));out.setAttribute('color',new T.Float32BufferAttribute(colors,3));out.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));out.computeVertexNormals();return out;
}
