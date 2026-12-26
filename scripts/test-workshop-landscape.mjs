import assert from 'node:assert/strict';
import {makeWorkshopSwitchbackGeometry,WS_FORM,WS_STUDY,WS_PATHS,WS_LEVEL,WS_CENTERS,WS_SPOTS,WS_BENCH,WS_OUTLOOK,WS_SHAPE,WS_RADIUS,WS_DOCKS,WS_SCENIC,WS_PERCH} from '../assets/world/workshop-switchback.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';
import {SURVEY_WALL_COLLIDERS,SURVEY_M_BENCH_COLS,SURVEY_INSTRUMENT} from '../assets/world/workshop-survey-court.js';
import {CRESCENT_POS,flankQuality} from '../assets/world/crescent-travel.js';
assert(WS_STUDY,'Set WS_STUDY=A or B');
const m=makeWorkshopSwitchbackGeometry(),s=makeHomeTurfSupport(m.geometry,{maxSlope:.65});
const ps=m.geometry.attributes.position;const inc=new Map();
for(const geom of [m.geometry,m.sideGeometry]){const idx=geom.index;for(let i=0;i<idx.count;i+=3)for(let j=0;j<3;j++){const a=idx.getX(i+j),b=idx.getX(i+(j+1)%3),k=a<b?a+','+b:b+','+a;inc.set(k,(inc.get(k)||0)+1);}}
if(m.native){const idx=m.native.rawRockIndices;for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){const a=idx[i+j],b=idx[i+(j+1)%3],k=a<b?a+','+b:b+','+a;inc.set(k,(inc.get(k)||0)+1);}}
assert([...inc.values()].every(x=>x===2),'not watertight');
let total=0,missing=0,maxGrade=0;const rows=[];
for(const[pathId,line]of WS_PATHS.entries()){
 let failures=0,peak=0,n=0;
 for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),count=Math.ceil(L/.06);
  for(const side of [-.68,-.35,0,.35,.68]){let prev=null;for(let k=0;k<=count;k++){
    const u=k/count,x=a[0]+dx*u-dz/L*side,z=a[1]+dz*u+dx/L*side,y=s.height(x,z);n++;total++;
    if(y===null){failures++;missing++;prev=null;continue;}
    if(prev!==null){const grade=Math.abs(y-prev)/(L/count);peak=Math.max(peak,grade);maxGrade=Math.max(maxGrade,grade);}prev=y;
  }}}
 rows.push({pathId,peak,failures,n});
}
assert.equal(missing,0);assert(maxGrade<.28);
const baseChecks=[];
for(const [name,p,r,h] of [['tv',WS_CENTERS.tv,.95,0],['shed',WS_CENTERS.shed,.9,0],['mast',WS_CENTERS.mast,.90,0],['cat',WS_CENTERS.cat,.60,0],['key',WS_CENTERS.key,1.,WS_LEVEL.key],['desk',WS_CENTERS.desk,1.15,WS_LEVEL.desk],['arrival',WS_PERCH,.40,0],['outlook',WS_OUTLOOK,.45,WS_LEVEL.desk],['bench',WS_BENCH,.52,WS_LEVEL.desk]]){
 let vals=[];for(let i=0;i<32;i++){const a=i*Math.PI/16;vals.push(s.surface(p[0]+r*Math.cos(a),p[1]+r*Math.sin(a)));}vals.push(s.surface(...p));assert(vals.every(y=>y!==null&&Math.abs(y-(h+.02))<5e-5),name+' foundation plane');baseChecks.push({name,height:s.surface(...p),maxFloat32Deviation:Math.max(...vals.map(y=>Math.abs(y-(h+.02))))});
}
for(let x=-1.3;x<=1.3;x+=.10)for(let z=-.76;z<=.76;z+=.10)assert(Math.abs(s.surface(2.95+x,3.55+z)-.02)<1e-5,'actual Atlas cat/wheel floor unsupported');
const ring=WS_SPOTS['ring-unlock'],key=WS_CENTERS.key;
assert(Math.hypot(key[0]-ring[0],key[1]-ring[1])-.60<.75,'Ring pickup reach');
function local(center,spot,points){const yaw=Math.atan2(spot[0]-center[0],spot[1]-center[1]),c=Math.cos(yaw),d=Math.sin(yaw);return points.map(([x,z,r])=>[center[0]+c*x+d*z,center[1]-d*x+c*z,r]);}
const cols=[];
// Actual retained authored collider footprints; tree/wayfinding colliders
// additionally checked by real runtime browser audit, not assumed here.
for(const [name,c,p,col]of [
 ['TV',WS_CENTERS.tv,WS_SPOTS['roku-takeover'],[[-.78,-.20,.216],[.78,-.20,.216],[-.8,-.2,.16],[.8,-.2,.16],[-.6,-.76,.20],[.6,-.76,.20]]],
 ['desk',WS_CENTERS.desk,WS_SPOTS['owl-os'],[[-.87,-.58,.14],[.87,-.58,.14],[-.87,.56,.15],[.87,.56,.15]]],
 ['key',WS_CENTERS.key,WS_SPOTS['ring-unlock'],[[-.78,-.1,.16],[.78,-.1,.16],[0,.6,.14]]],
 ['mast',WS_CENTERS.mast,WS_SPOTS['cat-finder'],[[-.62,-.48,.17],[.62,-.48,.17],[0,-.17,.18]]]
])cols.push(...local(c,p,col));
// Legacy shed walls and original foundry, Atlas bench and lower props
for(let x=-2.69;x<=-1.06;x+=.27)cols.push([x,-1.30,.09]);
for(let z=-1.03;z<=-.09;z+=.27)cols.push([-2.69,z,.09],[-1.01,z,.09]);
cols.push([-2.69,-.1,.09],[-2.45,-.1,.09],[-1.73,-.1,.09],[-1.49,-.1,.09],[-1.25,-.1,.09],[-1.01,-.1,.09],[-.46,-1.28,.27],[-2.9,-.88,.29],[-2.94,-1.33,.24],[-1,-1.95,.58],[3.38,3.55,.36],[2.95,3.55,.36],[2.52,3.55,.36]);
if(['M','N'].includes(WS_FORM)){cols.push(...SURVEY_WALL_COLLIDERS,[...SURVEY_INSTRUMENT,.26],...SURVEY_M_BENCH_COLS.map(([x,z,r])=>[WS_BENCH[0]+x,WS_BENCH[1]+z,r]));}else for(const x of [-.28,0,.28])cols.push([WS_BENCH[0]+x,WS_BENCH[1],.15]);
const planner=makeTrailPlanner({radius:WS_RADIUS,shape:WS_SHAPE,paths:WS_PATHS,colliders:cols,terrain:s,maxStep:.045});
const goals=[...Object.entries(WS_SPOTS),...Object.entries(WS_DOCKS),...Object.entries(WS_SCENIC).map(([id,p])=>['scenic '+id,p]),['atlas',[2.95,2.77]],['shed',[-2.15,-.1+.33]],['outlook',WS_OUTLOOK]];
const routes=goals.map(([name,p])=>({name,clear:planner.clear(...p),reachable:!!planner.route(WS_PERCH,p)}));
assert(routes.every(r=>r.clear&&r.reachable),JSON.stringify(routes));
let collisionBlocked=0,pathSamples=0,min=Infinity;const blocked=[];
for(const [i,path]of WS_PATHS.entries())for(let j=1;j<path.length;j++){
 const a=path[j-1],b=path[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.04);
 for(let k=0;k<=n;k++){const u=k/n,x=a[0]*(1-u)+b[0]*u,z=a[1]*(1-u)+b[1]*u;pathSamples++;min=Math.min(min,...cols.map(([cx,cz,r])=>Math.hypot(x-cx,z-cz)-r));if(!planner.clear(x,z)){collisionBlocked++;if(blocked.length<15)blocked.push([i,x,z]);}}
}
const actualGateGeometry={};
for(const [id,p]of Object.entries(WS_SCENIC)){
 const q=flankQuality({pos:CRESCENT_POS.workshop},{pos:CRESCENT_POS[id]},p),frac=Math.hypot(...p)/(WS_RADIUS*WS_SHAPE(Math.atan2(p[1],p[0])));
 actualGateGeometry[id]={...q,frac};
 assert(q.facing<=1e-7&&q.exterior>=.61&&frac>=.65&&frac<=.884,'preferred actual scenic gate no longer legal '+id+' '+JSON.stringify(actualGateGeometry[id]));
}
console.log(JSON.stringify({variant:process.env.WS_STUDY,triangles:m.triangles+m.rimTriangles,total,missing,maxGrade,rows,baseChecks,routes,actualGateGeometry,collision:{pathSamples,collisionBlocked,min,blocked}},null,2));
assert(collisionBlocked===0,'retained physical collision overlaps centerline '+JSON.stringify(blocked));
