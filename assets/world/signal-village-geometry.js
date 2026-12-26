// ORIGINAL terrain greybox for Keeper's Village. Planar solid courtyards,
// graded ribbon roads, actual retaining faces and a natural northern headland.
// This prototype deliberately retains named lower research stations, while
// relocating Academy and Beacon to the enlarged exterior headland.
import * as T from './vendor/three.module.min.js';
import {makeVillageCharts} from './village-surface-charts.js';
export const villageOutline=[
 [-8.9,5.9],[-10.55,3.2],[-11.1,.5],[-11.1,-2.9],[-10.0,-6.2],[-8.5,-9.9],[-7.25,-11.75],[-5.5,-13.1],[-2.2,-15.8],[1.9,-17.4],[5.6,-17.8],[9.0,-16.5],[11.9,-14.4],[14.2,-11.6],[14.2,-7.8],[14.6,-3.5],[14.2,.5],[13.3,4.6],[11.6,7.1],[7.6,8.65],[3.3,8.8],[-.9,8.35],[-4.8,7.65],[-7.5,6.95]
];
export const villageRadius=10.2;
export function villageShape(angle){
 const dx=Math.cos(angle),dz=Math.sin(angle);let r=Infinity;
 for(let i=0;i<villageOutline.length;i++){const a=villageOutline[i],b=villageOutline[(i+1)%villageOutline.length],sx=b[0]-a[0],sz=b[1]-a[1],den=dx*sz-dz*sx;if(Math.abs(den)<1e-8)continue;const t=(a[0]*sz-a[1]*sx)/den,u=(a[0]*dz-a[1]*dx)/den;if(t>0&&u>=0&&u<=1)r=Math.min(r,t);}
 return Number.isFinite(r)?r/villageRadius:1;
}
export const villagePerch=[1.25,4.05,0];
export const villageStations=[
 {id:'quack-query',pos:[-6.68,1.59,.32],ring:[-4.98,2.24,.32],scale:1},
 {id:'software-factory',pos:[-6.18,-4.7,.80],ring:[-5.06,-4.10,.80],scale:1.12},
 {id:'learning-labs',pos:[.35,-10.60,1.35],ring:[2.15,-8.9,1.35],scale:1.15},
 {id:'lighthouse',pos:[8.35,-14.05,3.45],ring:[10.10,-13.30,3.45],scale:1.15}
];
export const villageRobot=[-6.48,-1.45,.55],villageQuackApproach=[-5.0,1.59,.32],villageRobotApproach=[-4.88,-1.45,.55];
export const villageDocks={oak:[-6.42,3.45,.04],workshop:[5.82,4.94,.72]};
export const villageScenicDocks={oak:[-5.95,-11.45,.90],workshop:[13.1,-11.5,3.0]};
export const villageCourts=[
 {id:'quack',name:'Query Mill Court',h:.32,color:'#b5a68a',wall:'#85836e',poly:[[-8.85,.36],[-7.55,-.28],[-4.15,-.30],[-3.72,.68],[-3.72,2.82],[-5.12,3.05],[-8.30,2.80],[-9.0,1.75]],garden:[[-8.55,.58],[-7.27,.39],[-7.21,2.38],[-8.22,2.44],[-8.63,1.63]]},
 {id:'robot',name:'Construction Yard Terrace',h:.55,color:'#b4ad95',wall:'#8b8874',poly:[[-8.95,-2.85],[-7.75,-3.28],[-4.10,-3.28],[-3.70,-2.30],[-3.73,-.52],[-7.84,-.53],[-8.94,-1.34]],garden:[[-8.54,-2.51],[-7.52,-2.77],[-7.30,-.92],[-8.36,-.93]]},
 {id:'factory',name:'Foundry Court',h:.80,color:'#c0ae8c',wall:'#938672',poly:[[-8.55,-6.62],[-7.38,-7.12],[-4.08,-7.05],[-3.69,-5.70],[-3.79,-3.20],[-6.69,-3.10],[-8.36,-4.13]],garden:[[-8.19,-6.31],[-7.25,-6.72],[-6.80,-6.20],[-7.18,-4.45],[-8.03,-4.60]]},
 {id:'academy',name:'Academy Garden Court',h:1.35,color:'#c2baa0',wall:'#a09882',poly:[[-2.95,-8.55],[-2.45,-13.8],[-.85,-15.05],[3.4,-14.85],[4.65,-12.40],[4.67,-9.05],[3.35,-7.62],[-1.45,-7.55]],garden:[[-2.40,-8.92],[-1.95,-13.36],[-.60,-14.51],[2.75,-14.16],[3.45,-12.45],[.30,-12.30],[-.90,-8.35]]},
 {id:'orchard',name:'Mid-Ascent Garden Shelf',h:2.15,color:'#bdb098',wall:'#968b76',poly:[[6.40,-6.20],[8.05,-5.80],[10.03,-6.20],[10.56,-7.75],[9.80,-8.74],[8.07,-8.95],[6.42,-8.15]],garden:[[6.68,-6.62],[8.00,-6.22],[9.65,-6.63],[9.74,-7.69],[8.76,-8.45],[7.02,-8.03]]},
 {id:'beacon',name:'Keeper Summit',h:3.45,color:'#d2c1a0',wall:'#a99b82',poly:[[6.22,-12.0],[5.5,-14.4],[6.52,-16.45],[9.04,-16.31],[11.12,-14.9],[11.82,-13.05],[10.50,-11.74],[8.28,-11.56]],garden:[[6.60,-12.84],[6.02,-14.41],[6.83,-15.95],[8.46,-15.81],[8.77,-15.19],[7.15,-12.74]]},
 // Open intermediate dock plazas, visibly smaller than the actual exhibit courts.
 {id:'oak-flank',name:'Oak scenic flank',h:.90,color:'#c1b6a0',wall:'#8d8879',poly:[[-7.72,-10.38],[-6.85,-11.98],[-5.38,-12.02],[-5.00,-10.90],[-5.35,-10.28],[-6.03,-9.50],[-7.28,-9.58]]},
 {id:'east-overlook',name:'East herb garden',h:1.10,color:'#c1b6a0',wall:'#8d8879',poly:[[11.02,-4.34],[11.34,-5.74],[12.66,-5.87],[13.16,-4.57],[12.40,-3.83]]},
 {id:'workshop-flank',name:'Workshop scenic flank',h:3.0,color:'#c1b6a0',wall:'#8d8879',poly:[[12.88,-12.04],[13.34,-12.25],[14.01,-11.65],[13.80,-10.95],[13.10,-10.79],[12.88,-11.15]]}
];
// Shift the three western halls together to open a full-width lower lane
// around the original central Loom, not just a visually wide path.
for(const c of villageCourts.filter(q=>['quack','robot','factory'].includes(q.id))){for(const p of [...c.poly,...(c.garden||[])])p[0]-=.88;}
villageCourts.push(
 {id:'receiver-east',name:'Signal Exchange east receiver',h:1.02,color:'#baaa8c',wall:'#91846b',poly:[[4.52,-5.22],[5.68,-5.19],[6.18,-5.62],[6.20,-6.91],[5.76,-7.10],[4.65,-7.00],[4.4,-6.49]]},
 {id:'receiving',name:'Receiving Hall Court',h:.74,color:'#bdac90',wall:'#8e846e',poly:[[-.72,-2.25],[1.32,-2.18],[1.95,-2.80],[1.95,-5.55],[1.28,-6.18],[-.80,-6.12],[-1.12,-5.48],[-1.10,-3.05]],garden:[[-.92,-3.00],[-.50,-2.69],[-.50,-5.72],[-.86,-5.50]]},
 {id:'signal-commons',name:'Signal Commons',h:.004,color:'#b7af96',wall:'#8d8879',poly:[[-2.13,-1.86],[.3,-2.14],[2.15,-1.34],[2.12,.90],[1.31,2.16],[-1.73,2.18],[-2.15,.83]]},
 {id:'arrival-garden',name:'Arrival Grove',h:.18,color:'#b4aa8f',wall:'#94917b',poly:[[5.15,.25],[7.50,-.76],[10.8,-.24],[12.55,1.45],[11.85,3.37],[9.24,4.45],[7.01,3.81],[5.00,2.43]],garden:[[5.82,.62],[7.56,-.17],[10.47,.25],[11.88,1.52],[11.10,3.00],[9.25,3.86],[7.31,3.19],[5.68,2.25]]},
 {id:'oak-direct',name:'Oak direct dock',h:.04,color:'#c1b6a0',wall:'#8d8879',poly:[[-7.20,3.44],[-6.72,3.22],[-5.78,3.58],[-5.62,4.08],[-6.18,4.58],[-7.12,4.28]]},
 {id:'workshop-direct',name:'Workshop direct dock',h:.72,color:'#c1b6a0',wall:'#8d8879',poly:[[5.0,4.42],[5.7,4.25],[6.52,4.58],[6.60,5.27],[5.94,5.66],[5.20,5.40]]}
);
// Massing-only land shelves are broad geological foundations, not props.
// The higher courts are solid terraces keyed into these lower land masses.
export const villageLandShelves=[
 {id:'west-foot',h:.18,color:'#7d8a69',wall:'#74796b',poly:[[-10.75,-2.75],[-9.65,-3.65],[-5.15,-3.65],[-4.62,-2.60],[-4.70,2.68],[-6.1,3.05],[-8.9,3.35],[-10.28,2.57]]},
 {id:'west-upper',h:.43,color:'#798b6e',wall:'#7a8271',poly:[[-9.85,-6.4],[-8.9,-8.45],[-6.45,-9.3],[-4.74,-8.12],[-4.63,-6.20],[-4.64,-3.63],[-8.65,-3.28],[-10.12,-4.9]]},
 {id:'north-mid',h:.83,color:'#7c8a6b',wall:'#818373',poly:[[-5.55,-12.03],[-3.8,-14.9],[1.9,-16.7],[4.58,-15.8],[5.25,-13.30],[5.08,-10.30],[4.85,-8.0],[2.25,-7.7],[-2.9,-7.7],[-4.35,-9.3]]},
 {id:'east-low',h:.54,color:'#778768',wall:'#787f6d',poly:[[4.65,-1.35],[6.35,-1.62],[8.75,-2.1],[11.9,-2.7],[13.72,-4.6],[13.75,-8.6],[12.2,-10.50],[10.6,-11.95],[6.1,-11.3],[4.68,-8.6],[4.66,-5.0]]},
 {id:'orchard-land',h:1.55,color:'#84916e',wall:'#898a74',poly:[[6.26,-6.15],[7.45,-5.97],[9.76,-6.05],[12.32,-7.25],[13.0,-9.4],[12.40,-11.37],[10.89,-11.73],[7.0,-11.55],[5.92,-9.7]]},
 {id:'summit-land',h:2.45,color:'#889475',wall:'#969481',poly:[[6.37,-11.90],[5.25,-13.10],[5.05,-15.8],[7.0,-17.12],[9.4,-16.4],[11.8,-14.7],[12.4,-12.5],[11.9,-11.4],[9.2,-11.45]]}
];
export const villageRoutes=[
 {id:'arrival',p:[villagePerch,[.8,3.7,0],[-.1,2.4,0],[-.1,1.15,0]]},
 {id:'lower-west-lane',p:[[.8,3.7,0],[-3.10,3.40,0],[-3.17,1.45,.045],[-3.16,-.20,.14],[-3.15,-2.20,.26],[-3.18,-4.20,.45],[-3.08,-6.40,.70],[-3.77,-8.0,.78],[-4.85,-9.0,.85],villageScenicDocks.oak]},
 {id:'quack-approach',p:[[-3.10,3.40,0],[-3.85,2.95,.14],[-4.70,2.30,.32],villageStations[0].ring,villageQuackApproach],drawCount:4},
 {id:'robot-approach',p:[[-3.16,-.20,.14],[-3.70,-1.02,.31],villageRobotApproach]},
 {id:'factory-approach',p:[[-3.15,-2.20,.26],[-3.52,-3.45,.49],[-4.20,-4.03,.66],villageStations[1].ring]},
 {id:'oak-direct',p:[[-3.10,3.40,0],[-3.85,4.15,.015],[-5.28,4.49,.025],[-6.42,4.55,.035],villageDocks.oak]},
 {id:'workshop-direct',p:[villagePerch,[2.95,5.48,.24],[4.45,5.44,.49],villageDocks.workshop]},
 {id:'north-ascension',p:[[.8,3.7,0],[2.62,3.47,.11],[3.04,1.54,.34],[3.08,-.50,.58],[3.18,-2.77,.82],[3.26,-5.12,1.15],[2.95,-6.42,1.25],[2.18,-7.45,1.35],villageStations[2].ring]},
 {id:'receiving-court',p:[[3.18,-2.77,.82],[2.24,-2.32,.74],[1.28,-2.33,.74]]},
 {id:'academy-court',p:[villageStations[2].ring,[3.5,-9.25,1.35],[4.58,-10.30,1.35]]},
 {id:'summit-ascension',p:[[4.58,-10.30,1.35],[6.48,-9.98,1.70],[8.78,-8.72,2.15],[11.30,-8.60,2.60],[12.46,-10.75,3.0],[11.55,-13.10,3.45],villageStations[3].ring]},
 {id:'orchard-lookout',p:[[8.78,-8.72,2.15],[8.35,-7.61,2.15]]},
 {id:'east-herb-overlook',p:[[3.18,-2.77,.82],[5.4,-3.78,.87],[7.5,-4.75,.91],[9.7,-4.55,1.0],[12.0,-4.8,1.1]]},
 {id:'workshop-scenic',p:[[12.46,-10.75,3.0],villageScenicDocks.workshop]}
];
export const villagePaths=()=>villageRoutes.map(r=>r.p.map(([x,z])=>[x,z]));
export const villageCharts=makeVillageCharts(villageCourts,villageRoutes);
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
