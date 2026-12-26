// ORIGINAL terrain greybox for Keeper's Village. Planar solid courtyards,
// graded ribbon roads, actual retaining faces and a natural northern headland.
// This prototype deliberately retains named lower research stations, while
// relocating Academy and Beacon to the enlarged exterior headland.
import * as T from './vendor/three.module.min.js';
import {makeVillageCharts} from './village-surface-charts.js';
import {spatialLayout} from './spatial-village-layout.js';
export const {villageOutline,villageRadius,villagePerch,villageStations,villageRobot,villageQuackApproach,villageRobotApproach,villageDocks,villageScenicDocks,villageCourts,villageLandShelves,villageRoutes}=spatialLayout;
export function villageShape(angle){const dx=Math.cos(angle),dz=Math.sin(angle);let r=Infinity;for(let i=0;i<villageOutline.length;i++){const a=villageOutline[i],b=villageOutline[(i+1)%villageOutline.length],sx=b[0]-a[0],sz=b[1]-a[1],den=dx*sz-dz*sx;if(Math.abs(den)<1e-8)continue;const t=(a[0]*sz-a[1]*sx)/den,u=(a[0]*dz-a[1]*dx)/den;if(t>0&&u>=0&&u<=1)r=Math.min(r,t);}return Number.isFinite(r)?r/villageRadius:1;}
export const villagePaths=()=>villageRoutes.map(r=>r.p.map(([x,z])=>[x,z]));
// Spatial blockout uses its own vertex-color manifold terrain, not the old atlas packer.
export const villageCharts=typeof location!=='undefined'&&new URLSearchParams(location.search).has('spatial')?null:makeVillageCharts(villageCourts,villageRoutes);
const pathHalf=.75,shoulder=.35,baseY=.020;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function polyTriangles(poly){return T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p[0],p[1])),[]);}
function xy(p,y){return[p[0],y,p[1]];}
function color(x){return new T.Color(x).toArray();}
export function makeVillageGreybox({includeSkirt=true,story=false,envelope=story}={}){
 const positions=[],colors=[],uv=[],index=[],groups=[[],[],[]],tags=[],deferredTops=[],roadFaces=[];
 const cols=new Map();function face(a,b,c,col,up=false,role=null){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2],nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;
  if(nx*nx+ny*ny+nz*nz<1e-11)return;if(up&&ny<0)[b,c]=[c,b];
  let material=up?(role==='road'||typeof role==='string'&&role.startsWith('court:')?1:0):2;
  if(story){
    // Visual roles reflect the story: cool, smaller-sett ascent; distinct
    // working court, learning garden, brighter keeper summit. Same physical
    // faces, same atlas/material count, no artificial painted route line.
    if(material===1){if(role==='road')col=col==='#ded0b4'?'#d6ddd7':'#b5bfb7';else {const name=role.slice(6);col=({receiving:'#cfbea5','receiver-east':'#c5b59f',factory:'#d2c2a9',quack:'#c7c3ad',robot:'#c9c4b1',academy:'#e0d8c3',beacon:'#e9dcc5','signal-commons':'#c7d0c5','arrival-garden':'#c8cfba'})[name]||'#d0d3c6';}}
    else if(material===0)col=col==='#6c825e'?'#bdd3b6':'#cbd5be';
    else col=col==='coping'?'#ded7c3':(col==='#65746c'?'#96a49d':'#'+new T.Color(col).lerp(new T.Color('#e5dfd0'),.57).getHexString());
  }
  let paint=cols.get(col);if(!paint){paint=color(col);cols.set(col,paint);}
  let road=null;if(!story&&role==='road')road=villageCharts.roadSegment((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3);
  let wall=typeof role==='object'&&role?role:null;if(story&&material===2&&!wall){const L=Math.hypot(b[0]-a[0],b[2]-a[2])||1;wall={a:[a[0],a[2]],dir:[(b[0]-a[0])/L,(b[2]-a[2])/L],arc:0};}
  for(const q of [a,b,c]){const i=positions.length/3;(story?groups[material]:index).push(i);positions.push(...q);tags.push(role==='road'?1:typeof role==='string'&&role.startsWith('court:')?2:0);
   if(story&&material===2){const shade=.93+.07*Math.max(0,Math.min(1,q[1]/3.5));colors.push(paint[0]*shade,paint[1]*shade,paint[2]*shade);uv.push((wall.arc+(q[0]-wall.a[0])*wall.dir[0]+(q[2]-wall.a[1])*wall.dir[1])/3.85,q[1]/1.75);}
   else {colors.push(...paint);if(story){const scale=material===1?(role==='road'?3.2:2.15):4.0;uv.push(q[0]/scale,q[2]/scale);}else if(road)uv.push(...villageCharts.road(road,q));else if(role&&typeof role==='string'&&role.startsWith('court:'))uv.push(...villageCharts.court(role.slice(6),q));else if(up)uv.push(...villageCharts.turf(q));else uv.push(...villageCharts.wall());}
  }
 }
 const quad=(a,b,c,d,col,up=false,role=null)=>{face(a,b,c,col,up,role);face(a,c,d,col,up,role);};
 function top(poly,y,col,role=null){for(const [i,j,k] of polyTriangles(poly))face(xy(poly[i],y),xy(poly[j],y),xy(poly[k],y),col,true,role);}
 // Actual closed terrain body, one horizontal low town, broad faceted
 // natural outer cliff. All plateau sides extend to the lower ground.
 if(envelope)deferredTops.push({poly:villageOutline,y:baseY,color:'#748369',role:null});else top(villageOutline,baseY,'#748369');
 const skirtY=-.13;for(let i=0;i<villageOutline.length;i++){const a=villageOutline[i],b=villageOutline[(i+1)%villageOutline.length],p=[a[0]*.995,a[1]*.995],q=[b[0]*.995,b[1]*.995],A=[a[0]*.86,a[1]*.86],B=[b[0]*.86,b[1]*.86],C=[a[0]*.68,a[1]*.68],D=[b[0]*.68,b[1]*.68];quad(xy(a,baseY),xy(b,baseY),xy(q,skirtY),xy(p,skirtY),'#65746c');if(includeSkirt){quad(xy(p,skirtY),xy(q,skirtY),xy(B,-1.18),xy(A,-1.18),'#56666a');quad(xy(A,-1.18),xy(B,-1.18),xy(D,-2.65),xy(C,-2.65),'#46555c');}}
 for(const court of [...villageLandShelves,...villageCourts]){
   const y=court.h+baseY,poly=court.poly;
   const isCourt=villageCourts.includes(court);if(envelope)deferredTops.push({poly,y,color:court.color,role:isCourt?'court:'+court.id:null});else top(poly,y,court.color,isCourt?'court:'+court.id:null);
   let arc=0,area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-a[1]*b[0];}
   for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),w={a,dir:[dx/L,dz/L],arc};arc+=L;
    // The upper coping is part of the structural face. A shallow projecting
    // chamfer returns to the exact surveyed top edge, never an added floor.
    if(story&&villageCourts.includes(court)&&court.h>.22){const mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;let near=99;for(const r of villageRoutes)for(let j=1;j<r.p.length;j++){const A=r.p[j-1],B=r.p[j],u=B[0]-A[0],v=B[1]-A[1],t=clamp(((mx-A[0])*u+(mz-A[1])*v)/(u*u+v*v||1),0,1);near=Math.min(near,Math.hypot(mx-A[0]-u*t,mz-A[1]-v*t));}
     if(near>1.10){const n=area>0?[dz/L,-dx/L]:[-dz/L,dx/L],A=[a[0]+n[0]*0,y-.037,a[1]+n[1]*0],B=[b[0]+n[0]*0,y-.037,b[1]+n[1]*0];
      quad(xy(a,baseY-.05),xy(b,baseY-.05),xy(b,y-.10),xy(a,y-.10),court.wall,false,w);
      quad(xy(a,y-.10),xy(b,y-.10),B,A,'coping',false,w);quad(A,B,xy(b,y),xy(a,y),'coping',false,w);continue;}
    }
    quad(xy(a,baseY-.05),xy(b,baseY-.05),xy(b,y),xy(a,y),court.wall,false,w);
   }
   if(court.garden){if(envelope)deferredTops.push({poly:court.garden,y:y+.004,color:'#6c825e',role:null});else top(court.garden,y+.004,'#6c825e');}
 }
 // One actual continuous road mesh. Narrow graded ribbons are unioned
 // before triangulation, rather than stacked as overlapping bridge plates.
 // Sampling applies only to road corridor, not flat terrace geometry.
 const strips=villageRoutes.flatMap(r=>r.p.slice(1).map((b,i)=>({a:r.p[i],b,id:r.id})));
 function inside(poly,x,z){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
 function segDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return {d:Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz),u};}
 function courtDist(c,x,z){let d=99;for(let i=0;i<c.poly.length;i++)d=Math.min(d,segDistance(x,z,c.poly[i],c.poly[(i+1)%c.poly.length]).d);return inside(c.poly,x,z)?-d:d;}
 function road(x,z){
   let near=Infinity,samples=[];
   for(const s of strips){const {d,u}=segDistance(x,z,s.a,s.b);near=Math.min(near,d);if(d<2.2){const h=s.a[2]+(s.b[2]-s.a[2])*u;samples.push({s,d,h});}}
   let y=0,w=0;for(const q of samples){const k=Math.exp(-Math.pow((q.d-near)/.35,2));y+=q.h*k;w+=k;}y=w?y/w:0;
   // A road which actually enters a court matches its physical landing
   // elevation over an eased shoulder, before it intersects the solid face.
   const closest=samples.sort((a,b)=>a.d-b.d)[0];
   for(const c of villageCourts){
     if(!closest||!(inside(c.poly,closest.s.a[0],closest.s.a[1])||inside(c.poly,closest.s.b[0],closest.s.b[1])))continue;
     const d=courtDist(c,x,z);if(d>.90||Math.abs(c.h-y)>.55)continue;
     const t=clamp((.90-d)/.90,0,1),ease=t*t*(3-2*t);y=y*(1-ease)+c.h*ease;
   }
   return {x,z,d:near,y:y+baseY+.012};
 }
 const step=.27,R={minX:-11.5,maxX:14.5,minZ:-17.8,maxZ:8.8},cache=new Map(),edges=new Map();
 const at=(i,j)=>{const k=i+','+j;let p=cache.get(k);if(!p){p=road(R.minX+i*step,R.minZ+j*step);cache.set(k,p);}return p;};
 const V=q=>[q.x,q.y,q.z],id=p=>p.map(x=>Math.round(x*1e5)).join(',');
 function emitRoad(a,b,c){const P=[a,b,c].map(V);if(Math.abs((P[1][0]-P[0][0])*(P[2][2]-P[0][2])-(P[1][2]-P[0][2])*(P[2][0]-P[0][0]))<1e-10)return;
   // Clip the colour boundary exactly along shared triangle edges; the
   // smooth shoulder is not a stair-step centroid-painted pixel mask.
   function shade(poly,inside){let out=[];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],x=A.d-pathHalf,y=B.d-pathHalf,ia=inside?x<=0:x>=0,ib=inside?y<=0:y>=0;if(ia)out.push(A);if(ia!==ib){const t=x/(x-y);out.push({x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,z:A.z+(B.z-A.z)*t,d:pathHalf});}}for(let i=1;i<out.length-1;i++){const tri=[V(out[0]),V(out[i]),V(out[i+1])],pigment=inside?'#ded0b4':'#a89e87';if(envelope)roadFaces.push({poly:tri,color:pigment});else face(...tri,pigment,true,'road');}}
   shade([a,b,c],true);shade([a,b,c],false);
   for(let i=0;i<3;i++){const A=P[i],B=P[(i+1)%3],u=id(A),v=id(B),k=u<v?u+'|'+v:v+'|'+u;if(edges.has(k))edges.delete(k);else edges.set(k,[A,B]);}
 }
 function clipRoad(poly){let out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],A=a.d<=pathHalf+shoulder,B=b.d<=pathHalf+shoulder;if(A)out.push(a);if(A!==B){let l=0,h=1;for(let k=0;k<12;k++){const m=(l+h)/2,q=road(a.x+(b.x-a.x)*m,a.z+(b.z-a.z)*m);if((q.d<=pathHalf+shoulder)===A)l=m;else h=m;}out.push(road(a.x+(b.x-a.x)*(l+h)/2,a.z+(b.z-a.z)*(l+h)/2));}}
  for(let j=1;j<out.length-1;j++)emitRoad(out[0],out[j],out[j+1]);
 }
 const NX=Math.ceil((R.maxX-R.minX)/step),NZ=Math.ceil((R.maxZ-R.minZ)/step);
 // Bound actual local road slopes at shared ramp junctions. All terrain
 // vertices here are still part of the same narrow clipped ribbon surface.
 // Flat courts remain independent, solid polygons at their design levels.
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)at(i,j);
 for(let pass=0;pass<32;pass++){
   const rev=pass%2===1;
   for(let J=1;J<NZ;J++)for(let I=1;I<NX;I++){
     const i=rev?NX-I:I,j=rev?NZ-J:J,a=at(i,j);if(a.d>1.40)continue;
     for(const [di,dj,L] of [[1,0,step],[0,1,step],[1,1,step*Math.SQRT2],[-1,1,step*Math.SQRT2]]){
       const b=at(i+di,j+dj);if(b.d>1.40)continue;const err=a.y-b.y,limit=.245*L;
       if(Math.abs(err)>limit){const shift=Math.sign(err)*(Math.abs(err)-limit)*.5;a.y-=shift;b.y+=shift;}
     }
   }
 }

 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);if(Math.min(a.d,b.d,c.d,d.d)>pathHalf+shoulder+.36)continue;clipRoad([a,c,b]);clipRoad([b,c,d]);}
 if(envelope){
  // TRUE TOP ENVELOPE. The old mesh painted overlapping independent court
  // top triangles and an eased ribbon, creating visible crossing planes at
  // summit and junctions. Partition existing triangles in XZ; inside each
  // surveyed court, preserve max(original ribbon plane, court plane). Cut
  // the court top out exactly under road footprint. No arbitrary Y offset.
  const eps=1e-8,area=p=>p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[2]-v[2]*w[0]},0)*.5;
  const valid=p=>p.length>=3&&Math.abs(area(p))>1e-10;
  const box=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[2])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[2]))];
  const overlaps=(a,b)=>a[0]<b[2]+eps&&a[2]>b[0]-eps&&a[1]<b[3]+eps&&a[3]>b[1]-eps;
  const interp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  function half(poly,F,positive){let out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=F(a),db=F(b),A=positive?da>=-eps:da<=eps,B=positive?db>=-eps:db<=eps;if(A)out.push(a);if(A!==B){const t=clamp(da/(da-db),0,1);out.push(interp(a,b,t));}}return out.filter((p,i)=>i===0||Math.hypot(...p.map((q,k)=>q-out[i-1][k]))>eps).filter((p,i,a)=>i!==a.length-1||Math.hypot(...p.map((q,k)=>q-a[0][k]))>eps);}
  function partition(poly,triangle){let inside=poly,outside=[],sign=Math.sign(area(triangle));for(let i=0;i<triangle.length&&valid(inside);i++){const a=triangle[i],b=triangle[(i+1)%triangle.length],F=p=>sign*((b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]));const no=half(inside,F,false),yes=half(inside,F,true);if(valid(no))outside.push(no);inside=yes;}return {inside:valid(inside)?inside:null,outside};}
  const flatRoadGroups=new Map();
  function emitRaw(poly,color,role){if(valid(poly))for(let j=1;j<poly.length-1;j++)face(poly[0],poly[j],poly[j+1],color,true,role);}
  function emit(poly,color,role){if(!valid(poly))return;if(role==='road'){const p=poly[0];let plane=null;for(let j=1;j<poly.length-1;j++){const q=poly[j],r=poly[j+1],ux=q[0]-p[0],uz=q[2]-p[2],vx=r[0]-p[0],vz=r[2]-p[2],D=ux*vz-uz*vx;if(Math.abs(D)<1e-9)continue;const A=((q[1]-p[1])*vz-(r[1]-p[1])*uz)/D,B=((r[1]-p[1])*ux-(q[1]-p[1])*vx)/D,C=p[1]-A*p[0]-B*p[2];plane=[A,B,C];break;}
   if(plane&&poly.every(q=>Math.abs(q[1]-plane[0]*q[0]-plane[1]*q[2]-plane[2])<1e-7)){const key=plane.map(q=>Math.round(q*1e5)).join(',')+':'+color;let g=flatRoadGroups.get(key);if(!g)flatRoadGroups.set(key,g={plane,color,polys:[]});if(poly.every(q=>Math.abs(q[1]-g.plane[0]*q[0]-g.plane[1]*q[2]-g.plane[2])<3e-7)){g.polys.push(poly);return;}}}emitRaw(poly,color,role);}
  const convex=p=>{let sign=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length],d=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(d)>eps){if(sign&&Math.sign(d)!==sign)return false;sign=Math.sign(d);}}return true;};
  const courts=deferredTops.flatMap(c=>(convex(c.poly)?[c.poly.map(v=>xy(v,c.y))]:polyTriangles(c.poly).map(ix=>ix.map(i=>xy(c.poly[i],c.y)))).map(poly=>({...c,poly,bb:box(poly)})));
  const roads=roadFaces.filter(r=>valid(r.poly)).map(r=>({...r,bb:box(r.poly)}));
  // Intersect an original ribbon triangle with exact court boundaries;
  // track its greatest horizontal floor, then cut at the linear height
  // intersection. The resulting union matches the original top support.
  for(const r of roads){let parts=[{poly:r.poly,floor:-Infinity,bb:r.bb}];for(const c of courts){if(!overlaps(r.bb,c.bb))continue;let next=[];for(const p of parts){if(!overlaps(p.bb,c.bb)){next.push(p);continue;}const q=partition(p.poly,c.poly);if(!q.inside){next.push(p);continue;}for(const a of q.outside)next.push({poly:a,floor:p.floor,bb:box(a)});next.push({poly:q.inside,floor:Math.max(p.floor,c.y),bb:box(q.inside)});}parts=next;}
   for(const p of parts){if(!Number.isFinite(p.floor)){emit(p.poly,r.color,'road');continue;}const F=q=>q[1]-p.floor;const dd=p.poly.map(F);if(Math.min(...dd)>=-eps){emit(p.poly,r.color,'road');continue;}if(Math.max(...dd)<=eps){emit(p.poly.map(q=>[q[0],p.floor,q[2]]),r.color,'road');continue;}const high=half(p.poly,F,true),low=half(p.poly,F,false);emit(high,r.color,'road');emit(low.map(q=>[q[0],p.floor,q[2]]),r.color,'road');}
  }
  // Court subtraction from union boundary contours, not every interior
  // ribbon triangle. Build an exact planar boundary graph; keep outside
  // segments of court perimeter and inside segments of the road boundary.
  // This preserves long continuous walls/paving without exploding into a
  // thousand tiny triangles along internal tessellation diagonals.
  const roadBoundary=[...edges.values()].map(([a,b])=>({a,b,bb:box([a,b])}));
  const intersect=(a,b,c,d)=>{const ux=b[0]-a[0],uz=b[2]-a[2],vx=d[0]-c[0],vz=d[2]-c[2],wx=c[0]-a[0],wz=c[2]-a[2],den=ux*vz-uz*vx;if(Math.abs(den)<eps)return null;const t=(wx*vz-wz*vx)/den,k=(wx*uz-wz*ux)/den;return t>=-eps&&t<=1+eps&&k>=-eps&&k<=1+eps?clamp(t,0,1):null;};
  const contains=(poly,P)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[2]>P[2])!==(b[2]>P[2])&&P[0]<(b[0]-a[0])*(P[2]-a[2])/(b[2]-a[2])+a[0])hit=!hit;}return hit;};
  const insideRoad=P=>{for(const r of roads)if(P[0]>=r.bb[0]-eps&&P[0]<=r.bb[2]+eps&&P[2]>=r.bb[1]-eps&&P[2]<=r.bb[3]+eps&&contains(r.poly,P))return true;return false;};
  function segments(a,b,against,accept,y){let ts=[0,1];for(const e of against){const t=intersect(a,b,e.a,e.b);if(t!==null)ts.push(t);}ts.sort((a,b)=>a-b);ts=ts.filter((t,i)=>i===0||Math.abs(t-ts[i-1])>1e-7);let out=[];for(let i=1;i<ts.length;i++){const t=(ts[i-1]+ts[i])*.5,P=interp(a,b,t);if(!accept(P))continue;const A=interp(a,b,ts[i-1]),B=interp(a,b,ts[i]);A[1]=B[1]=y;if(Math.hypot(A[0]-B[0],A[2]-B[2])>1e-5)out.push([A,B]);}return out;}
  function contours(c){const poly=c.poly.map(v=>xy(v,c.y)),BB=box(poly),RB=roadBoundary.filter(e=>overlaps(BB,e.bb)),CB=poly.map((a,i)=>({a,b:poly[(i+1)%poly.length]})),seg=[];
    // Higher geometric surfaces obscure lower foundation tops. At equal
    // height, later authored court/garden pigment wins deterministically.
    const id=deferredTops.indexOf(c),higher=deferredTops.flatMap((q,j)=>{if(q===c||q.y<c.y-eps||(Math.abs(q.y-c.y)<eps&&j<=id))return[];const p=q.poly.map(v=>xy(v,c.y));return overlaps(BB,box(p))?[p]:[];}),HB=higher.flatMap(p=>p.map((a,i)=>({a,b:p[(i+1)%p.length]}))),all=[...CB,...RB,...HB];
    const visible=P=>contains(poly,P)&&!insideRoad(P)&&!higher.some(p=>contains(p,P));
    function addBoundary(e){const {a,b}=e,dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz);if(L<eps)return;const ts=[0,1];for(const q of all){if(q===e)continue;const t=intersect(a,b,q.a,q.b);if(t!==null)ts.push(t);else for(const P of [q.a,q.b]){const D=(P[0]-a[0])*dz-(P[2]-a[2])*dx;if(Math.abs(D)/L<1e-7){const u=((P[0]-a[0])*dx+(P[2]-a[2])*dz)/(L*L);if(u>eps&&u<1-eps)ts.push(u);}}}ts.sort((a,b)=>a-b);const cuts=ts.filter((t,i)=>i===0||Math.abs(t-ts[i-1])>1e-7);const nx=-dz/L,nz=dx/L;
     for(let j=1;j<cuts.length;j++){const u=(cuts[j]+cuts[j-1])*.5,P=interp(a,b,u),d=Math.min(1e-5,(cuts[j]-cuts[j-1])*L*.15),l=[P[0]+nx*d,c.y,P[2]+nz*d],r=[P[0]-nx*d,c.y,P[2]-nz*d];if(visible(l)===visible(r))continue;const A=interp(a,b,cuts[j-1]),B=interp(a,b,cuts[j]);A[1]=B[1]=c.y;if(Math.hypot(A[0]-B[0],A[2]-B[2])>1e-5)seg.push([A,B]);}}
    for(const e of all)addBoundary(e);
    const key=p=>Math.round(p[0]*1e5)+','+Math.round(p[2]*1e5),verts=new Map(),links=new Map(),seenEdges=new Set();for(const [a,b]of seg){const A=key(a),B=key(b),K=A<B?A+'|'+B:B+'|'+A;if(A===B||seenEdges.has(K))continue;seenEdges.add(K);verts.set(A,a);verts.set(B,b);if(!links.has(A))links.set(A,[]);if(!links.has(B))links.set(B,[]);links.get(A).push(B);links.get(B).push(A);}
    const loops=[],used=new Set();let bad=0;for(const [k,neighbors]of links){if(neighbors.length!==2)bad++;for(const n of neighbors){const edge=(a,b)=>a<b?a+'|'+b:b+'|'+a;if(used.has(edge(k,n)))continue;let loop=[verts.get(k)],prev=k,at=n;used.add(edge(k,n));let guard=0;while(at!==k&&guard++<links.size+2){loop.push(verts.get(at));const nxt=(links.get(at)||[]).find(v=>v!==prev&&!used.has(edge(at,v)));if(nxt===undefined)break;used.add(edge(at,nxt));prev=at;at=nxt;}if(at===k&&valid(loop)){loop=loop.filter((p,i)=>{const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length],ux=p[0]-a[0],uz=p[2]-a[2],vx=b[0]-p[0],vz=b[2]-p[2];return Math.abs(ux*vz-uz*vx)>1e-8;});if(valid(loop))loops.push(loop);}}}
    // At rare coincident/tangent boundary junctions fall back to exact
    // convex triangle clipping rather than guessing or leaving a seam.
    if(bad) return null;return loops;
  }
  function triangulateLoops(loops,c){for(const loop of loops){const parents=loops.filter(p=>p!==loop&&Math.abs(area(p))>Math.abs(area(loop))&&contains(p,loop[0]));if(parents.length%2)continue;const holes=loops.filter(p=>p!==loop&&contains(loop,p[0])&&loops.filter(q=>q!==p&&Math.abs(area(q))>Math.abs(area(p))&&contains(q,p[0])).length===parents.length+1);const rings=[loop,...holes],pts=rings.flat();for(const [i,j,k]of T.ShapeUtils.triangulateShape(loop.map(p=>new T.Vector2(p[0],p[2])),holes.map(h=>h.map(p=>new T.Vector2(p[0],p[2])))))face(pts[i],pts[j],pts[k],c.color,true,c.role);}}
  for(const c of deferredTops){const loops=contours(c);if(loops){triangulateLoops(loops,c);continue;}for(const ix of polyTriangles(c.poly)){const poly=ix.map(i=>xy(c.poly[i],c.y)),BB=box(poly);let pieces=[{poly,bb:BB}];const id=deferredTops.indexOf(c),high=deferredTops.flatMap((q,j)=>q!==c&&(q.y>c.y+eps||Math.abs(q.y-c.y)<eps&&j>id)?polyTriangles(q.poly).map(t=>{const a=t.map(i=>xy(q.poly[i],c.y));return {poly:a,bb:box(a)};}):[]);for(const r of [...high,...roads]){if(!overlaps(BB,r.bb))continue;const next=[];for(const p of pieces){if(!overlaps(p.bb,r.bb)){next.push(p);continue;}const q=partition(p.poly,r.poly);if(!q.inside){next.push(p);continue;}for(const a of q.outside)next.push({poly:a,bb:box(a)});}pieces=next;if(!pieces.length)break;}for(const p of pieces)emit(p.poly,c.color,c.role);}}

  // Coplanar road fragments are now true shared polygons. Merge all
  // exactly flat faces of one pigment/height by a signed collinear edge
  // interval sweep. Handles T junctions created by court clipping; no
  // simplification of any sloped triangle or surface position.
  function mergedFlat(g){const lines=new Map();for(let poly of g.polys){if(area(poly)<0)poly=[...poly].reverse();for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz);if(L<eps)continue;let x=dx/L,z=dz/L,sg=1;if(x<-eps||(Math.abs(x)<eps&&z<0)){x=-x;z=-z;sg=-1;}const v=-z*a[0]+x*a[2],key=Math.round(x*1e5)+','+Math.round(z*1e5)+','+Math.round(v*1e5);let l=lines.get(key);if(!l){l={x,z,v,events:[]};lines.set(key,l);}const A=x*a[0]+z*a[2],B=x*b[0]+z*b[2];l.events.push([Math.min(A,B),sg],[Math.max(A,B),-sg]);}}
   const seg=[];for(const l of lines.values()){const e=l.events.sort((a,b)=>a[0]-b[0]);let last=e[0][0],sum=0;const P=t=>{const x=l.x*t-l.z*l.v,z=l.z*t+l.x*l.v;return [x,g.plane[0]*x+g.plane[1]*z+g.plane[2],z];};for(let i=0;i<e.length;){const t=e[i][0];if(sum&&t-last>1e-6)seg.push(sum>0?[P(last),P(t)]:[P(t),P(last)]);let d=0,j=i;while(j<e.length&&Math.abs(e[j][0]-t)<1e-6)d+=e[j++][1];sum+=d;last=t;i=j;}}
   const key=p=>Math.round(p[0]*1e5)+','+Math.round(p[2]*1e5),verts=new Map(),out=new Map(),inn=new Map(),used=new Set();for(const [a,b]of seg){const A=key(a),B=key(b);if(A===B)continue;verts.set(A,a);verts.set(B,b);if(!out.has(A))out.set(A,[]);if(!inn.has(B))inn.set(B,[]);out.get(A).push(B);inn.get(B).push(A);}
   // A boundary may meet itself at a single vertex; in that uncommon
   // case keep the exact original triangles for this group.
   if([...verts.keys()].some(k=>(out.get(k)||[]).length!==1||(inn.get(k)||[]).length!==1))return false;
   const loops=[];for(const k of verts.keys()){if(used.has(k))continue;let at=k,loop=[],guard=0;while(!used.has(at)&&guard++<verts.size+2){used.add(at);loop.push(verts.get(at));at=out.get(at)[0];}if(at!==k)return false;if(valid(loop)){const reduced=loop.filter((p,i)=>{const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length],u=[p[0]-a[0],p[2]-a[2]],v=[b[0]-p[0],b[2]-p[2]];return Math.abs(u[0]*v[1]-u[1]*v[0])>1e-8;});if(valid(reduced))loops.push(reduced);}}
   const A=g.polys.reduce((a,p)=>a+Math.abs(area(p)),0),B=loops.reduce((a,p)=>a+area(p),0);if(Math.abs(A-Math.abs(B))>Math.max(1e-5,A*2e-5))return false;triangulateLoops(loops,{color:g.color,role:'road'});return true;
  }
  for(const g of flatRoadGroups.values())if(!mergedFlat(g))for(const p of g.polys)emitRaw(p,g.color,'road');

 }
 if(story){
  // Boundary fragments came from a clipped union, not independent ribbons.
  // Walk each contiguous edge chain to assign real arclength, so mortar
  // courses continue over adjacent segments rather than reset every tile.
  const all=[...edges.values()],adj=new Map(),used=new Set(),key=p=>id(p);for(let i=0;i<all.length;i++)for(const p of all[i]){const k=key(p);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}
  for(let i=0;i<all.length;i++){if(used.has(i))continue;let [A,B]=all[i],arc=0,j=i;while(j!=null&&!used.has(j)){used.add(j);const dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz);if(L>1e-8){const w={a:[A[0],A[2]],dir:[dx/L,dz/L],arc};quad([A[0],baseY-.045,A[2]],[B[0],baseY-.045,B[2]],B,A,'#8f8774',false,w);arc+=L;}const k=key(B),next=(adj.get(k)||[]).find(n=>!used.has(n));if(next==null)break;const e=all[next];A=B;B=key(e[0])===k?e[1]:e[0];j=next;}}
 }else for(const [A,B] of edges.values()){const a=[A[0],baseY-.045,A[2]],b=[B[0],baseY-.045,B[2]];quad(a,b,B,A,'#8f8774');}
 const geo=new T.BufferGeometry();
 if(story&&envelope){
   // Exact float32 UV-aware vertex welding; no coordinate quantization.
   // The terrain is a baked MeshBasic material, so sharing identical
   // vertices reduces vertex processing without changing rendered pigment.
   const P=new Float32Array(positions),C=new Float32Array(colors),U=new Float32Array(uv),map=new Map(),remap=new Uint32Array(tags.length),vp=[],vc=[],vu=[],vr=[];
   for(let i=0;i<tags.length;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],c=[C[i*3],C[i*3+1],C[i*3+2]],u=[U[i*2],U[i*2+1]],key=[...p,...c,...u,tags[i]].join(',');let j=map.get(key);if(j===undefined){j=vp.length/3;map.set(key,j);vp.push(...p);vc.push(...c);vu.push(...u);vr.push(tags[i]);}remap[i]=j;}
   geo.setAttribute('position',new T.Float32BufferAttribute(vp,3));geo.setAttribute('color',new T.Float32BufferAttribute(vc,3));geo.setAttribute('uv',new T.Float32BufferAttribute(vu,2));geo.setIndex(groups.flat().map(i=>remap[i]));geo.userData.paverRoles=vr;
 }else{
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(story?groups.flat():index);geo.userData.paverRoles=tags;
 }
 if(story){let offset=0;for(let i=0;i<groups.length;i++){geo.addGroup(offset,groups[i].length,i);offset+=groups[i].length;}}

 geo.computeVertexNormals();geo.userData.roadEdges=[...edges.values()];return geo;
}
// Simple labelled volumes for a genuinely 3D massing study (not art assets).
export const greyboxMasses=[
 {id:'Signal Loom',at:[0,0,0],size:[2.25,1.65,2.05],kind:'cylinder'},
 {id:'Quack Query',at:villageStations[0].pos,size:[2.10,.72,1.55],kind:'box'},
 {id:'Robot Yard',at:villageRobot,size:[2.25,.32,1.70],kind:'box'},
 {id:'Software Factory',at:villageStations[1].pos,size:[2.2,2.3,1.9],kind:'box'},
 {id:'Learning Labs',at:villageStations[2].pos,size:[3.0,2.15,1.9],kind:'vault'},
 {id:'Lighthouse',at:villageStations[3].pos,size:[1.7,4.35,1.7],kind:'beacon'}
];
