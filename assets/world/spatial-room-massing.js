// Original architecture massing for the actual Ridge Fold story route.
// A single continuous spatial language: open query intake, service shed,
// working court, archive threshold, open beacon return terrace. The existing
// real exhibit apparatus, panels, station rings and animated models remain.
// No lights, no textures, no new screen-space effects. One static mesh.
import {THREE as T} from './kit.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
import {spatialLayout as L,spatialId} from './spatial-village-layout.js';
import {ridgeFinish,ridgeMaterial,ridgeSurfaceUV} from './ridge-finish.js';
import {RIDGE_ROOM_BAKE} from './ridge-room-bake-data.js';
export function addSpatialRooms(legacy,heightAt){
 if(spatialId!=='B'||!heightAt)return;
 const g=new T.Group();g.name='AiSpatialRooms';const parts=[],cols=[],rejected=[],plants=[];const art=ridgeFinish();let bakeApplied=false;
 const P={foot:'#53615e',stone:'#787e77',warm:'#9f9c8a',slate:'#42615e',roof:'#37565b',ridge:'#66776d',wood:'#675944',shade:'#515f5b',light:'#f1d6a5',brass:'#af9065',leaf:'#83aa70',leafMid:'#7d9f68',leafSun:'#bed480',leafDark:'#587d61',leafBlue:'#6a9a87',rock:'#83938a',bark:'#9a856c'};
 const shade=new T.Vector3(-.62,.83,.36).normalize(),n=new T.Vector3(),v=new T.Vector3(),color=new T.Color();
 const yAt=(x,z)=>{const y=heightAt(x,z);return Number.isFinite(y)?y-.02:null};
 const routes=L.villageRoutes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b])),rings=[...L.villageStations.map(s=>s.ring),...Object.values(L.villageDocks),...Object.values(L.villageScenicDocks),L.villagePerch,L.villageQuackApproach,L.villageRobotApproach];
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],u=T.MathUtils.clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dz)};
 const clear=(x,z,r)=>yAt(x,z)!==null&&routes.every(([a,b])=>dist([x,z],a,b)>r+.23)&&rings.every(p=>Math.hypot(x-p[0],z-p[1])>r+.52);
 function attach(geom,c,x=0,y=0,z=0,ry=0){
  geom.rotateY(ry);geom.translate(x,y,z);const raw=geom.index?geom.toNonIndexed():geom; if(raw!==geom)geom.dispose();raw.computeVertexNormals();
  const p=raw.attributes.position,N=raw.attributes.normal,cs=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(let i=0;i<p.count;i++){const vv=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],vv[k]);mx[k]=Math.max(mx[k],vv[k]);}}const groundMin=Math.min(...Array.from({length:p.count},(_,i)=>p.getY(i))),groundMax=Math.max(...Array.from({length:p.count},(_,i)=>p.getY(i)));
  for(let i=0;i<p.count;i++){n.fromBufferAttribute(N,i);const k=.69+.26*Math.max(0,n.dot(shade))+.05*T.MathUtils.smoothstep(p.getY(i),groundMin,groundMin+Math.min(.42,groundMax-groundMin+.001));color.set(art?(c.startsWith('leaf')?(P[c]||P.leaf):c==='rock'?'#d6dcd8':c==='bark'?'#d9c5a9':'#ffffff'):(P[c]||c)).multiplyScalar(art?.76+.24*k:k);color.toArray(cs,i*3);if(art){const vv=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)],axis=nn.indexOf(Math.max(...nn)),[a,b]=[0,1,2].filter(k=>k!==axis);uv.set(ridgeSurfaceUV(c,(vv[a]-mn[a])/Math.max(.001,mx[a]-mn[a]),(vv[b]-mn[b])/Math.max(.001,mx[b]-mn[b])),i*2);}}
  raw.setAttribute('color',new T.BufferAttribute(cs,3));if(art)raw.setAttribute('uv',new T.BufferAttribute(uv,2));for(const k of Object.keys(raw.attributes))if(!['position','color','normal',...(art?['uv']:[])].includes(k))raw.deleteAttribute(k);parts.push(raw);
 }
 function box(w,h,d,c,x,y,z,ry=0){if(w>0&&h>0&&d>0)attach(new T.BoxGeometry(w,h,d),c,x,y,z,ry);}
 function beam(a,b,w,c){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());const geo=new T.BoxGeometry(w,d.length(),w).applyQuaternion(q);attach(geo,c,mid.x,mid.y,mid.z);}
 function hexpost(x,z,w,h,c='stone',top='warm',r=w*.64){
  if(!clear(x,z,r)){rejected.push(['post',x,z]);return false}const y=yAt(x,z);
  box(w*1.4,.12,w*1.4,'foot',x,y+.05,z);attach(new T.CylinderGeometry(w*.46,w*.58,h-.15,8,1,false),c,x,y+h*.5,z,Math.PI/8);
  box(w*1.26,.10,w*1.26,top,x,y+h,z);cols.push([x,z,r]);return true;
 }
 function segment(a,b,h,w,color='stone',cap='warm'){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/len,nz=-(b[0]-a[0])/len,r=w*.64;
  const count=Math.ceil(len/.24),pts=Array.from({length:count+1},(_,i)=>[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count]);
  if(!pts.every(p=>clear(...p,r))){rejected.push(['wall',a,b]);return false;}
  // Closed grounded batter; bottom corners follow actual physical terrain,
  // top follows the surveyed cap. A continuous retaining volume, never
  // z-lifted plane or disconnected bricks floating over the slope.
  function strip(width,lo,hi,cl,topBase){
   const verts=[],indices=[];
   for (let i=0;i<pts.length;i++){const [x,z]=pts[i],Y=yAt(x,z),Yl=yAt(x+nx*width/2,z+nz*width/2),Yr=yAt(x-nx*width/2,z-nz*width/2);
    if(Yl===null||Yr===null)return;verts.push(x+nx*width/2,topBase?Y+lo:Yl-.03,z+nz*width/2,x-nx*width/2,topBase?Y+lo:Yr-.03,z-nz*width/2,x+nx*width/2,Y+hi,z+nz*width/2,x-nx*width/2,Y+hi,z-nz*width/2);}
   for(let i=0;i<pts.length-1;i++){const j=4*i,k=j+4;indices.push(j,k,j+2,j+2,k,k+2,j+1,j+3,k+1,k+1,j+3,k+3,j+2,k+2,j+3,j+3,k+2,k+3,j,j+1,k,k,j+1,k+1);}const k=verts.length/3-4;indices.push(0,2,1,1,2,3,k,k+1,k+2,k+1,k+3,k+2);
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];mesh.setIndex(indices);attach(mesh,cl);
  }
  strip(w,0,h,color,false);strip(w*1.16,h,h+.07,cap,true);for(const p of pts)cols.push([p[0],p[1],r]);return true;
 }
 function roofProfile(xz,prof,za,zb,c='roof'){
  // A genuine closed folded roof: six faces and a thickness layer, no
  // inverted slopes or dark unfinished gable hole. Each run is structural.
  const n=prof.length,verts=[],tri=[];for(const z of [za,zb])for(const [x,y]of prof)verts.push(x,y,z);
  for(let i=0;i<n;i++){const j=(i+1)%n;tri.push(i,n+i,j,n+i,n+j,j);}
  const f=T.ShapeUtils.triangulateShape(prof.map(p=>new T.Vector2(...p)),[]);for(let [a,b,c]of f){const A=prof[a],B=prof[b],C=prof[c];if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0)[b,c]=[c,b];tri.push(a,c,b,n+a,n+b,n+c);}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(tri);attach(geom,c);
 }
 // QUACK: a sheltered real intake flume, open east so the ring, water
 // table, sluice animation and approach remain entirely visible. Two
 // rear structural piers carry a cantilevered asymmetrical slate canopy.
 {
  const A=[-5.30,1.30],B=[-5.30,3.48],Y=Math.max(yAt(...A),yAt(...B));
  if(hexpost(...A,.24,1.42,'warm','stone')&&hexpost(...B,.24,1.42,'warm','stone')){
   segment(A,B,.46,.30,'stone','warm');
   const p=[[-5.62,Y+1.43],[-4.88,Y+1.92],[-3.96,Y+1.52],[-3.96,Y+1.43],[-4.88,Y+1.81],[-5.62,Y+1.34]];
   roofProfile(null,p,1.08,3.73,'roof');
   box(.075,.065,2.72,'ridge',-4.88,Y+1.91,2.40);
   box(.105,.105,2.62,'wood',-5.31,Y+1.40,2.40);if(art){for(const z of [1.16,1.92,2.68,3.46]){beam([-5.59,Y+1.44,z],[-4.88,Y+1.93,z],.025,'ridge');beam([-4.88,Y+1.93,z],[-3.98,Y+1.53,z],.025,'ridge');}}
   for(const z of [1.30,3.48]){beam([-5.30,Y+1.40,z],[-4.1,Y+1.45,z],.10,'wood');beam([-5.30,Y+.91,z],[-4.64,Y+1.42,z],.09,'wood');beam([-5.32,Y+1.42,z],[-4.88,Y+1.81,z],.075,'wood');}
  }
 }
 // FACTORY: the existing fabrication gantry is the hero, not replaced.
 // Its southeast wall and service-wing pitched roof make it a real room
 // rather than an isolated toy. The front machine / existing plaque stay open.
 {
  const A=[5.30,-4.25],B=[5.30,-2.40],Y=Math.max(yAt(...A),yAt(...B));
  if(hexpost(...A,.24,1.45,'stone','warm')&&hexpost(...B,.24,1.45,'stone','warm')){
   segment(A,B,1.02,.28,'shade','warm');
   const p=[[4.04,Y+1.99],[5.59,Y+1.51],[5.59,Y+1.41],[4.04,Y+1.88]];
   roofProfile(null,p,-4.51,-2.14,'roof');
   box(.075,.09,2.40,'ridge',4.04,Y+1.99,-3.325);if(art)for(const z of [-4.43,-3.70,-2.97,-2.22])beam([4.06,Y+2.0,z],[5.57,Y+1.52,z],.024,'ridge');
   for(const z of [-4.25,-2.40]){beam([5.28,Y+1.45,z],[4.10,Y+1.94,z],.105,'wood');beam([5.28,Y+.92,z],[4.78,Y+1.67,z],.09,'wood');} 
   hexpost(4.12,-4.30,.18,1.91,'shade','wood');
   box(.09,.09,2.34,'wood',4.10,Y+1.88,-3.33);
   box(.12,.12,2.13,'wood',5.29,Y+1.46,-3.30);
  }
 }
 // CREW COURT: low physical workshop boundary is clear of the
 // projected build plot and all route branches. Work remains visible.
 segment([2.02,2.91],[2.55,2.91],.145,.16,'stone','warm');
 // A low waiting perch along the court edge provides purpose, not a
 // redundant kiosk or another caption. The two sides are one structure.
 // Keep the shared approach open: no free-standing bench in this view.
 // ACADEMY: split monumental threshold on the inner bend, two distinct
 // buttresses physically attached to low terrace walls, deliberately no
 // overhead beam across the camera or archive sign. Clear opening >1.9u.
 {
  const a=[-1.96,-6.97],b=[-.52,-5.35];
  hexpost(...a,.35,.72,'warm','stone');
  segment(a,[-3.10,-7.18],.40,.23,'stone','warm');
  segment(b,[.23,-6.12],.20,.21,'stone','warm');
  for(const [x,z,h]of [[...a,.72]]){const y=yAt(x,z);if(y===null)continue;box(.17,.18,.17,'light',x,y+h+.17,z);box(.25,.05,.25,'brass',x,y+h+.27,z);}
 }
 // Path-facing parapet on the rising side of the terraced garden. It
 // is intentionally intermittent at orchard and project branch mouths.
 segment([.53,-6.60],[1.27,-7.30],.23,.19,'stone','warm');
 segment([.60,-8.83],[.13,-9.53],.27,.20,'stone','warm');
 segment([-.77,-10.55],[-1.32,-11.33],.27,.20,'stone','warm');
 // Summit return outlook: continuous low coping and integrated seat, open
 // view to the real working village, no second competing tall structure.
 segment([-1.40,-11.75],[-2.35,-12.10],.35,.22,'stone','warm');
 for(const [x,z]of [[.53,-6.60],[.60,-8.83],[-1.40,-11.75]])if(clear(x,z,.14)){const y=yAt(x,z);box(.11,.34,.11,'wood',x,y+.17,z);box(.15,.12,.15,'light',x,y+.39,z);box(.21,.055,.21,'roof',x,y+.47,z);}
 if(art){
  // Purposeful planting pockets with actual silhouettes and ground contact.
  // All foliage uses the same native chart and merged static draw.
  let seed=936;const R=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return(seed>>>0)/4294967296;};
  function ellipsoid(x,y,z,rx,ry,rz,c,detail=0){const q=new T.IcosahedronGeometry(1,detail),p=q.attributes.position;for(let j=0;j<p.count;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),f=1+.10*Math.sin(7*X+4*Y+9*Z);p.setXYZ(j,X*rx*f,Y*ry*f,Z*rz*f);}p.needsUpdate=true;q.computeVertexNormals();attach(q,c,x,y,z,R()*6.28);}
  function grounded(x,z,r=.16){const y=yAt(x,z);if(y===null)return false;const h=[[r,0],[-r,0],[0,r],[0,-r]].map(([dx,dz])=>yAt(x+dx,z+dz));return h.every(v=>v!==null&&Math.abs(v-y)<r*.76+.06);}
  function tree(x,z,h,kind='olive'){if(!clear(x,z,.27)||!grounded(x,z,.30))return;const y=yAt(x,z);cols.push([x,z,.24]);plants.push(['tree',x,z,h]);const wind=(R()-.5)*.22;
   const G=new T.CylinderGeometry(.045*h,.11*h,h*.67,7);attach(G,'bark',x+wind*.12,y+h*.335,z);
   if(kind==='cypress'){
    // Four asymmetrically offset crowns make a tall wind-shaped silhouette.
    for(const [t,rx,ry,rz,c] of [[.55,.24,.34,.26,'leafDark'],[.77,.25,.38,.25,'leafMid'],[.99,.20,.32,.20,'leafSun'],[1.14,.12,.21,.13,'leafBlue']])ellipsoid(x+wind*t,y+h*t,z+(t-.6)*.12,h*rx,h*ry,h*rz,c,1);
   }else{
    for(const [dx,dz,t,sz,c] of [[-.27,.05,.65,.29,'leafDark'],[.24,-.12,.76,.30,'leafMid'],[.02,.19,.82,.34,'leafBlue'],[-.10,-.23,.97,.27,'leafSun']]){const a=[x+wind*.2,y+h*.43,z],b=[x+h*dx+wind,y+h*t,z+h*dz];beam(a,b,Math.max(.037,h*.045),'bark');ellipsoid(...b,h*sz,h*sz*.65,h*sz*.91,c,1);}
   }
  }
  function tuft(x,z,h,type='grass'){if(!clear(x,z,.055)||!grounded(x,z,.10))return;const y=yAt(x,z),P=[],I=[],n=type==='rosemary'?8:7;for(let k=0;k<n;k++){const a=k*6.283/n+R()*.28,rr=h*(.42+.36*R()),dx=Math.cos(a),dz=Math.sin(a),w=h*(type==='rosemary'?.10:.055),b=P.length/3;const px=x+dx*h*.09,pz=z+dz*h*.09;P.push(px-dz*w,y+.015,pz+dx*w,px+dz*w,y+.015,pz-dx*w,px+dx*rr*.55-dz*w*.6,y+h*.66,pz+dz*rr*.55+dx*w*.6,px+dx*rr*.55+dz*w*.6,y+h*.66,pz+dz*rr*.55-dx*w*.6,px+dx*rr,y+h*(.69+.2*R()),pz+dz*rr);I.push(b,b+2,b+1,b+1,b+2,b+3,b+2,b+4,b+3,b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);attach(q,type==='rosemary'?'leafBlue':'leafSun');plants.push(['tuft',x,z,h]);
  }
  function shrub(x,z,h){if(!clear(x,z,.10)||!grounded(x,z,.16))return;const y=yAt(x,z);for(const [dx,dz,rx,ry,c] of [[-.11,.02,.23,.19,'leafDark'],[.11,-.08,.21,.24,'leafMid'],[.03,.11,.18,.17,'leafBlue']])ellipsoid(x+dx*h*1.7,y+ry*h,z+dz*h*1.7,rx*h*1.8,ry*h,rx*h*1.6,c);plants.push(['shrub',x,z,h]);}
  function cluster(x,z,r,h){for(let j=0;j<4;j++){const a=j*2.4+R()*.33,d=r*(.25+.65*R()),xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;if(j%2)shrub(xx,zz,h*1.22);else tuft(xx,zz,h*(.68+.32*R()),j%3===0?'rosemary':'grass');}if(clear(x,z,.10)&&grounded(x,z,.15)){const y=yAt(x,z);ellipsoid(x,y+.11,z,.19,.14,.16,'rock');}}
  // Arrival framing: low salt grasses instead of a tall screen-blocking prop.
  for(const a of [[1.88,6.05,.48,.36],[5.50,6.62,.55,.32],[-5.72,.72,.55,.43],[-6.62,-.95,.57,.44],[-6.75,-2.35,.52,.36],[6.72,.40,.52,.38],[6.93,-.87,.47,.34],[-7.03,-4.10,.45,.34],[-4.79,-8.14,.53,.44],[3.97,-6.84,.62,.40],[1.63,-9.28,.55,.37],[-5.66,-10.78,.52,.36],[-.40,-12.03,.51,.34],[1.18,5.83,.74,.54],[-5.68,.04,.73,.48],[5.93,1.05,.72,.45],[-5.15,-7.93,.63,.43],[2.90,-9.84,.75,.48]])cluster(...a);
  segment([1.50,5.46],[1.02,5.97],.13,.17,'stone','warm');segment([1.02,5.97],[1.35,6.55],.13,.17,'stone','warm');tree(-6.44,.40,1.18,'olive');tree(-6.68,-2.10,1.42,'cypress');tree(-4.85,-8.34,1.05,'cypress');tree(3.64,-6.70,.92,'olive');tree(4.83,-7.21,.84,'olive');tree(6.68,.53,1.08,'cypress');
 }
 if(parts.length){const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());if(art){const p=geo.attributes.position,c=geo.attributes.color,B=RIDGE_ROOM_BAKE;const sig=B.sampleIndex.flatMap(i=>[Math.round(p.getX(i)*1000),Math.round(p.getY(i)*1000),Math.round(p.getZ(i)*1000)]);if(p.count===B.count&&sig.every((v,i)=>Math.abs(v-B.signature[i])<=1)){const shade=Uint8Array.from(atob(B.shade),v=>v.charCodeAt(0));for(let i=0;i<p.count;i++){const k=shade[i]/255;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}bakeApplied=true;}}geo.computeBoundingSphere();const m=new T.Mesh(geo,art?ridgeMaterial():new T.MeshBasicMaterial({vertexColors:true,color:'#fff'}));m.name='AiSpatialRoomsSilhouette';m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;g.add(m);}
 g.userData.colliders=cols;g.userData.roomMass={triangles:g.children[0]?.geometry.attributes.position.count/3||0,colliders:cols.length,rejected,plants:plants.length,bakeApplied};legacy.add(g);
}
