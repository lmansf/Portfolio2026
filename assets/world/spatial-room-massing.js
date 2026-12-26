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
 // RIVER OF SIGNALS — a single operational coastal courtyard, original
 // real vernacular reference (stone rubble cellars, slate monopitch/gable,
 // open timber arcade), adapted around live Query, Factory, and crew.
 // No separate generic decorative kiosk or duplicate exhibit.
 const precinctArt=art;
 function chamferBlock(x,y,z,w,h,d,c='stone',angle=0){
  const e=Math.min(w*.11,d*.13,h*.13,.045),X=w*.5,Z=d*.5;
  const ring=(a,b,Y,k)=>[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(([X,Z])=>[X,Y,Z]);
  const p=[...ring(X,Z,-h*.5,e),...ring(X,Z,h*.5-e,e),...ring(X-e,Z-e,h*.5,e*.65)].flat(),idx=[];
  for(let k=0;k<2;k++)for(let j=0;j<8;j++){const n=(j+1)%8,a=j+k*8,b=n+k*8,c=n+(k+1)*8,d=j+(k+1)*8;idx.push(a,d,c,a,c,b);}
  for(let j=1;j<7;j++){idx.push(0,j,j+1,16,16+j+1,16+j);}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(idx);attach(q,c,x,y,z,angle);
 }
 function groundedPier(x,z,height,w=.27,kind='stone'){
  const y=yAt(x,z),r=w*.72;if(y===null||!clear(x,z,r)){rejected.push(['precinctPier',x,z]);return false;}
  // Real structural foot, staggered chamfered corner courses and cap, with
  // continuous tapered masonry backing (no disconnected floating bricks).
  chamferBlock(x,y+.055,z,w*1.52,.13,w*1.52,'foot');chamferBlock(x,y+height*.46,z,w,height*.91,w,kind);
  const rows=3;for(let j=0;j<rows;j++){const h=(height*.77)/rows;chamferBlock(x,y+.12+h*(j+.5),z,w*(1.0+(j%2)*.10),h-.018,w*(1.0+((j+1)%2)*.10),j%3===0?'warm':kind);}
  chamferBlock(x,y+height-.035,z,w*1.30,.11,w*1.30,'warm');cols.push([x,z,r]);return y+height;
 }
 function gableInfill(xz,z,profile,kind='stone'){
  // Closed end wall under a real roof, never a dark triangular hole.
  const p=[];for(const zz of [z-.075,z+.075])for(const [x,y]of profile)p.push(x,y,zz);
  const n=profile.length,f=T.ShapeUtils.triangulateShape(profile.map(v=>new T.Vector2(...v)),[]),ix=[];
  for(let [a,b,c] of f){const A=profile[a],B=profile[b],C=profile[c];if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0)[b,c]=[c,b];ix.push(a,c,b,a+n,b+n,c+n);}
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(i,n+i,j,n+i,n+j,j);}
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);attach(geo,kind);
 }
 function recessX(x,y,z,w,h,face=1){
  // Real recessed timber aperture: dark interior, lintel, chamfered stone
  // sill and frame. Finite small geometry supplies the value contrast.
  box(.045,h,w,'shade',x,y,z);box(.055,h+.10,.082,'wood',x+face*.046,y,z-w*.5);box(.055,h+.10,.082,'wood',x+face*.046,y,z+w*.5);
  box(.075,.095,w+.13,'wood',x+face*.05,y+h*.53,z);chamferBlock(x+face*.08,y-h*.58,z,.18,.085,w+.15,'warm');box(.045,h*.88,.039,'wood',x+face*.061,y,z);
 }
 function structuralLedge(a,b,uphill,baseH=.2){
  // Closed battered outer retaining wall surveyed to the real uphill
  // terrain at each cross section. A real solid join and cap, not projected
  // brick texture or another freestanding garden fence.
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(len/.30),w=.35,pts=Array.from({length:count+1},(_,i)=>[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count]);
  if(!pts.every(p=>clear(...p,.16)))return false;
  let V=[],I=[],tops=[];
  for(const [x,z]of pts){const Y=yAt(x,z),U=yAt(x+uphill[0]*w,z+uphill[1]*w);if(Y===null||U===null)return false;const top=Math.max(Y+baseH,Math.min(Y+.80,U+.06));tops.push(top);V.push(x-uphill[0]*.18,Y-.09,z-uphill[1]*.18,x+uphill[0]*.33,U-.06,z+uphill[1]*.33,x-uphill[0]*.11,top,z-uphill[1]*.11,x+uphill[0]*.20,top,z+uphill[1]*.20);}
  for(let i=0;i<count;i++){const j=i*4,k=j+4;I.push(j,j+2,k,j+2,k+2,k,j+1,k+1,j+3,j+3,k+1,k+3,j+2,j+3,k+2,j+3,k+3,k+2,j,j+1,k,j+1,k+1,k);}
  const k=V.length/3-4;I.push(0,1,2,1,3,2,k,k+2,k+1,k+1,k+2,k+3);const q=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(V,3));q.setIndex(I);attach(q,'stone');
  for(let i=0;i<count;i++){const a0=pts[i],b0=pts[i+1],cx=(a0[0]+b0[0])/2,cz=(a0[1]+b0[1])/2,h=(tops[i]+tops[i+1])*.5;const d=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),yaw=-Math.atan2(b0[1]-a0[1],b0[0]-a0[0]);chamferBlock(cx+uphill[0]*.045,h+.028,cz+uphill[1]*.045,d+.024,.075,.40,'warm',yaw);cols.push([cx,cz,.16]);}
  return true;
 }
 // WEST CELLAR: actual Quack intake flume sits in the open front. Full
 // stone-backed, slate roofed volume has real gable ends and two timber
 // braces, with low recessed store doors on the outside. Front stays open.
 {
  const z0=1.38,z1=3.00,x0=-5.35,x1=-4.72,Y=Math.max(yAt(x0,z0),yAt(x0,z1)),H=1.43;
  const valid=[[x0,z0,.26],[x0,z1,.26],[x1,z0,.22],[x1,z1,.22]].every(([x,z,w])=>clear(x,z,w*.72));
  if(!valid)rejected.push(['queryCellarPreflight',x0,z1]);const A=valid&&groundedPier(x0,z0,H,.26,'stone'),B=valid&&groundedPier(x0,z1,H,.26,'stone');
  const C=valid&&groundedPier(x1,z0,H,.22,'warm'),E=valid&&groundedPier(x1,z1,H,.22,'warm');
  if(A&&B&&C&&E){
   segment([x0,z0],[x0,z1],.34,.31,'stone','warm');segment([x0,z0],[x1,z0],.66,.28,'stone','warm');segment([x0,z1],[x1,z1],.66,.28,'stone','warm');
   // Open service arcade: real dark timber end storage, central passage,
   // not a solid blank painted stone facade behind the query flume.
   const middle=(z0+z1)/2;box(.14,.70,.43,'shade',x0-.03,Y+.72,z0+.34);box(.14,.70,.43,'shade',x0-.03,Y+.72,z1-.34);
   for(const z of [z0+.14,z0+.57,z1-.57,z1-.14])box(.075,.78,.065,'wood',x0+.06,Y+.73,z);
   box(.30,.09,1.12,'wood',x0+.16,Y+.48,middle);for(const z of [middle-.43,middle+.43])box(.12,.33,.10,'wood',x0+.23,Y+.24,z);
   for(const [z,h]of [[middle-.29,.22],[middle+.26,.18]]){chamferBlock(x0+.17,Y+.54+h*.5,z,.23,h,.23,'wood');box(.02,h*.77,.21,'brass',x0+.30,Y+.54+h*.5,z);}
   // Native dark upper beams and a fitted lower coping. A low open
   // arcade in front, real apparatus and visitor ring remain unobstructed.
   beam([x0,Y+H,z0],[x0,Y+H,z1],.14,'wood');beam([x1,Y+H,z0],[x1,Y+H,z1],.14,'wood');
   for(const z of [z0,z1]){beam([x0,Y+H,z],[x1+.04,Y+H,z],.12,'wood');beam([x1,Y+H-.31,z],[x1-.42,Y+H,z],.105,'wood');}
   const p=[[-5.62,Y+1.46],[-5.02,Y+1.92],[-4.13,Y+1.52],[-4.13,Y+1.42],[-5.02,Y+1.81],[-5.62,Y+1.36]];
   roofProfile(null,p,z0-.23,z1+.22,'roof');for(const z of [z0-.09,z1+.08])gableInfill(null,z,[[-5.53,Y+1.40],[-5.02,Y+1.81],[-4.52,Y+1.40]],'shade');
   beam([-5.02,Y+1.93,z0-.25],[-5.02,Y+1.93,z1+.24],.092,'ridge');beam([-4.13,Y+1.48,z0-.23],[-4.13,Y+1.48,z1+.22],.067,'wood');
   for(const z of [z0-.15,z0+.57,z1-.57,z1+.15]){beam([-5.58,Y+1.55,z],[-5.02,Y+1.93,z],.035,'ridge');beam([-5.02,Y+1.93,z],[-4.13,Y+1.52,z],.035,'ridge');}
   recessX(x0-.12,Y+.73,1.73,.29,.40,-1);recessX(x0-.12,Y+.73,2.69,.29,.40,-1);
   // Low physical intake threshold joins the working court without
   // raising the actual project ring or interfering with its flume.
   structuralLedge([-5.83,1.50],[-5.83,2.94],[-1,0],.22);
  }
 }
 // Signal Shipwright is the actual self-contained Factory landmark; its
 // rear service spine and canopy now live on the model, not a duplicate
 // detached scenic shed. Retain only the grounded uphill shelf transition.
 structuralLedge([5.79,-4.28],[5.79,-2.48],[1,0],.28);
 // Shared court boundary: the actual robot work plot remains open to
 // visitor and camera. A low masonry seat and return at its rear side
 // connects the crew visually to the other operating cells.
 segment([2.05,2.94],[2.53,2.94],.13,.16,'stone','warm');
 structuralLedge([5.88,.14],[5.88,1.55],[1,0],.25);
 // A squat actual stone corner frames entrance rather than hiding the
 // working plot. Its connected planting is added below at ground contact.
 structuralLedge([1.52,5.42],[1.06,6.02],[-1,0],.16);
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
  for(const a of [[1.48,6.06,.71,.50],[-6.32,.35,.62,.48],[-6.76,-2.19,.62,.42],[6.62,.72,.68,.46],[-5.03,-8.06,.62,.43],[3.94,-6.88,.67,.43],[1.55,-9.20,.48,.36],[-5.65,-10.72,.47,.35]])cluster(...a);
  tree(-6.44,.40,1.20,'olive');tree(-6.68,-2.10,1.32,'cypress');tree(-4.85,-8.34,1.05,'cypress');tree(3.64,-6.70,.98,'olive');tree(4.83,-7.21,.83,'olive');
 }
 if(parts.length){const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());if(art){const p=geo.attributes.position,c=geo.attributes.color,B=RIDGE_ROOM_BAKE;const sig=B.sampleIndex.flatMap(i=>[Math.round(p.getX(i)*1000),Math.round(p.getY(i)*1000),Math.round(p.getZ(i)*1000)]);if(p.count===B.count&&sig.every((v,i)=>Math.abs(v-B.signature[i])<=1)){const shade=Uint8Array.from(atob(B.shade),v=>v.charCodeAt(0));for(let i=0;i<p.count;i++){const k=shade[i]/255;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}bakeApplied=true;}}geo.computeBoundingSphere();const m=new T.Mesh(geo,art?ridgeMaterial():new T.MeshBasicMaterial({vertexColors:true,color:'#fff'}));m.name='AiSpatialRoomsSilhouette';m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;g.add(m);}
 g.userData.colliders=cols;g.userData.roomMass={triangles:g.children[0]?.geometry.attributes.position.count/3||0,colliders:cols.length,rejected,plants:plants.length,bakeApplied};legacy.add(g);
}
