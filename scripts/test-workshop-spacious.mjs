import assert from 'node:assert/strict';import fs from 'node:fs';import * as T from '../assets/world/vendor/three.module.min.js';
import {WS_SPACE,spaceMesh,spaceShape,spaceOffset,spaceSpots,spacePaths,FIELD_CIRCUIT,FIELD_CROSS_LINK} from '../assets/world/workshop-spacious.js';import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';import {makeTrailPlanner} from '../assets/world/archipelago-route.js';import {nativeRidgeMesh} from '../assets/world/workshop-native-ridge.js';import {workshopRockHit} from '../assets/world/workshop-geode.js';
import {SURVEY_WALL_COLLIDERS,SURVEY_M_BENCH_COLS,SURVEY_INSTRUMENT} from '../assets/world/workshop-survey-court.js';
const D=WS_SPACE;assert(D);const activePaths=spacePaths();const mesh=spaceMesh(),s=makeHomeTurfSupport(mesh.geometry,{maxSlope:.65}),rock=nativeRidgeMesh(mesh.native.rock,'I');rock.updateMatrixWorld(true);
const edges=new Map(),ori=new Map();for(const p of [mesh.geometry.index.array,mesh.sideGeometry.index.array,mesh.native.rawRockIndices])for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){const a=p[i+j],b=p[i+(j+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);ori.set(k,(ori.get(k)||0)+(a<b?1:-1));}assert([...edges.values()].every(v=>v===2)&&[...ori.values()].every(v=>v===0));assert.equal(mesh.native.rawRockIndices.length/3,542);
const routeRows=[];for(const [i,line] of activePaths.entries()){let n=0,missing=0,grade=0,rockBlocked=0;let peakAt=null;const bad=[];for(let j=1;j<line.length;j++){const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),count=Math.ceil(L/.06);if(L<1e-8)continue;for(const side of [-.67,-.33,0,.33,.67]){let prev=null;for(let k=0;k<=count;k++){const u=k/count,x=a[0]+dx*u-dz/L*side,z=a[1]+dz*u+dx/L*side,h=s.height(x,z);n++;if(h==null){missing++;if(bad.length<6)bad.push([x,z]);prev=null;continue;}const v=new T.Vector3(x,h+.02,z);if(prev){const g=Math.abs(v.y-prev.y)/(L/count);if(g>grade){grade=g;peakAt=[x,z,side];}if(side===0&&workshopRockHit([rock],prev,v))rockBlocked++;}prev=v;}}}routeRows.push({i,n,missing,grade,rockBlocked,bad,peakAt});}
const courts=[];for(const [name,c]of Object.entries(D.courts)){let n=0,missing=0,max=0;for(let x=-c.r+.25;x<=c.r-.25;x+=.20)for(let z=-c.r+.25;z<=c.r-.25;z+=.20){if(x*x+z*z>(c.r-.35)**2)continue;n++;const h=s.height(c.point[0]+x,c.point[1]+z);if(h==null)missing++;else max=Math.max(max,Math.abs(h-c.h));}courts.push({name,n,missing,max});}
function local(center,spot,ps,name){const yaw=Math.atan2(spot[0]-center[0],spot[1]-center[1]),c=Math.cos(yaw),d=Math.sin(yaw);return ps.map(([x,z,r])=>[...spaceOffset(name,[center[0]+c*x+d*z,center[1]-d*x+c*z]),r]);}
const col=[
 ...local([-4.84,-2.55],[-3.62,-2],[[-.8,-.2,.16],[.8,-.2,.16],[-.6,-.76,.20],[.6,-.76,.20]],'roku'),
 ...local([-1.95,-12.7],[-.68,-12.3],[[-.84,-.59,.15],[.84,-.59,.15]],'survey'),
 ...local([4.95,-2.42],[3.8,-2.7],[[-.78,-.1,.16],[.78,-.1,.16],[0,.6,.14]],'key'),
 ...local([4.78,3.02],[3.8,2.25],[[-.62,-.48,.17],[.62,-.48,.17],[0,-.17,.18]],'atlas')];
for(let x=-2.69;x<=-1.06;x+=.27)col.push([...spaceOffset('repair',[x,-1.30]),.09]);for(let z=-1.03;z<=-.09;z+=.27)col.push([...spaceOffset('repair',[-2.69,z]),.09],[...spaceOffset('repair',[-1.01,z]),.09]);
for(const [x,z,r] of [[-2.69,-.1,.09],[-2.45,-.1,.09],[-1.73,-.1,.09],[-1.49,-.1,.09],[-1.25,-.1,.09],[-1.01,-.1,.09],[-.46,-1.28,.27],[-2.9,-.88,.29],[-2.94,-1.33,.24],[-1,-1.95,.58]])col.push([...spaceOffset('repair',[x,z]),r]);
for(const x of [3.38,2.95,2.52])col.push([...spaceOffset('atlas',[x,3.55]),.36]);
for(const [x,z,r] of [...SURVEY_WALL_COLLIDERS,[...SURVEY_INSTRUMENT,.26],...SURVEY_M_BENCH_COLS.map(([x,z,r])=>[2.34+x,-11.5+z,r])])col.push([...spaceOffset('survey',[x,z]),r]);col.push([...D.arch.calibration,.21]);
// Reconstruct the exact optional court-shelter collider allocation used by
// spaciousPlanting, including the same native terrain and lane rejection.
const groveCols=paths=>{
 const lane=(x,z)=>paths.some(l=>l.some((a,i)=>{if(!i)return false;const b=l[i-1],dx=a[0]-b[0],dz=a[1]-b[1],t=Math.max(0,Math.min(1,((x-b[0])*dx+(z-b[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-b[0]-dx*t,z-b[1]-dz*t)<1.30;}));
 const out=[];for(const [i,c] of Object.values(D.courts).entries())for(let j=0;j<5;j++){
  const a=i*.73+j*1.27,r=c.r+1.1,x=c.point[0]+Math.cos(a)*r,z=c.point[1]+Math.sin(a)*r,y=s.surface(x,z);
  if(y==null||lane(x,z)||Object.values(D.courts).some(t=>Math.hypot(x-t.point[0],z-t.point[1])<t.r+.35))continue;
  if([s.surface(x+.23,z),s.surface(x-.23,z),s.surface(x,z+.23),s.surface(x,z-.23)].some(v=>v==null||Math.abs(v-y)>.13))continue;
  out.push([x,z,.18]);
 }return out;
};
const originalGroves=groveCols(D.paths),currentGroves=groveCols(activePaths);
// A new trail deliberately suppresses any existing tree inside its original
// lane margin. The chosen lower link passes without removing any grove.
if(FIELD_CIRCUIT)assert.deepEqual(currentGroves,originalGroves);
const start=performance.now();const planner=makeTrailPlanner({radius:D.radius,shape:spaceShape,paths:activePaths,colliders:col,terrain:s,maxStep:.045,spacing:.30});const buildMs=performance.now()-start;
if(process.env.REPAIR_PATHS){const repaired=[];let repairs=0;
 const clearSeg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.045);for(let k=0;k<=n;k++){const t=k/Math.max(1,n);if(!planner.clear(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;}return true;};
 for(const line of activePaths){const out=[line[0]];for(let j=1;j<line.length;j++){let a=out.at(-1),b=line[j];if(!planner.clear(...b)){let best=null;for(let r=.12;r<1.8&&!best;r+=.10)for(let q=0;q<24;q++){const p=[b[0]+r*Math.cos(q*Math.PI/12),b[1]+r*Math.sin(q*Math.PI/12)];if(planner.clear(...p)){best=p;break;}}if(best)b=best;}if(clearSeg(a,b)){out.push(b);continue;}const r=planner.route(a,b);if(!r)throw Error('path repair blocked');out.push(...r);repairs++;}repaired.push(out);}
 fs.writeFileSync('/tmp/wren-space-'+D.form+'-repaired-paths.json',JSON.stringify({repaired,repairs}));console.log('repaired',repairs);process.exit(0);
}
const goals=[...Object.entries(spaceSpots()),...Object.entries(D.docks),...Object.entries(D.scenic).map(([n,p])=>['scenic '+n,p]),['atlas',spaceOffset('atlas',[2.95,2.77])],['shed',spaceOffset('repair',[-2.15,.23])],['outlook',spaceOffset('survey',[1.45,-10.95])]];
const routes=goals.map(([n,p])=>({n,clear:planner.clear(...p),path:!!planner.route(D.perch,p)}));const centerBlocked=[];for(const [i,line]of activePaths.entries())for(let j=1;j<line.length;j++){const a=line[j-1],b=line[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.06);for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!planner.clear(x,z)&&centerBlocked.length<20)centerBlocked.push({i,x,z});}}
let area=0,usable=0;for(let x=-D.radius;x<=D.radius;x+=.20)for(let z=-D.radius;z<=D.radius;z+=.20){if(s.surface(x,z)!==null)area+=.04;if(planner.clear(x,z))usable+=.04;}
let fieldEvidence=null;
if(FIELD_CIRCUIT){
 assert.equal(activePaths.length,D.paths.length+1);assert.deepEqual(activePaths.slice(0,-1),D.paths);
 assert.deepEqual(FIELD_CROSS_LINK[0],D.paths[0][11]);assert.deepEqual(FIELD_CROSS_LINK.at(-1),D.paths[5][1]);
 const metrics=line=>{let length=0,hMax=-Infinity,peakGrade=0,n=0,bad=0;for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),N=Math.ceil(L/.025);if(L<1e-6)continue;
  length+=L;for(const side of [-.67,-.33,0,.33,.67]){let prev=null;for(let k=0;k<=N;k++){
   const x=a[0]+dx*k/N-dz/L*side,z=a[1]+dz*k/N+dx/L*side,h=s.height(x,z);n++;if(h==null){bad++;prev=null;continue;}hMax=Math.max(hMax,h);if(prev!==null)peakGrade=Math.max(peakGrade,Math.abs(h-prev)/(L/N));prev=h;
  }}
 }return {length,hMax,peakGrade,n,bad};};
 const routePlanner=paths=>makeTrailPlanner({radius:D.radius,shape:spaceShape,paths,colliders:[...col,...currentGroves],terrain:s,maxStep:.045,spacing:.30});
 const base=routePlanner(D.paths),next=routePlanner(activePaths),repair=spaceOffset('repair',[-2.15,.23]),field=spaceOffset('atlas',[2.95,2.77]);
 const travel=(p,a,b)=>{const line=p.route(a,b);assert(line);let length=0,maxHeight=-Infinity,n=0,blocked=0;const full=[a,...line];for(let i=1;i<full.length;i++){const u=full[i-1],v=full[i],L=Math.hypot(v[0]-u[0],v[1]-u[1]),N=Math.max(1,Math.ceil(L/.03));length+=L;for(let j=0;j<=N;j++){const k=j/N,x=u[0]+(v[0]-u[0])*k,z=u[1]+(v[1]-u[1])*k,h=s.height(x,z);n++;if(h==null||!p.clear(x,z))blocked++;else maxHeight=Math.max(maxHeight,h);}}return {length,maxHeight,n,blocked};};
 // Cross-link painted shoulders tested at <=.025u intervals; camera/flight
 // geometry unchanged. Check the route including actual grove collider set.
 const link=metrics(FIELD_CROSS_LINK);assert.equal(link.bad,0);assert(link.hMax<2.0);assert(routeRows.at(-1).rockBlocked===0);
 for(let j=1;j<FIELD_CROSS_LINK.length;j++)assert(next.segmentClear(FIELD_CROSS_LINK[j-1],FIELD_CROSS_LINK[j]));
 const oldAuthored=metrics(D.paths[0].slice(3,25)),newAuthored=metrics([...D.paths[0].slice(3,12),...FIELD_CROSS_LINK.slice(1),D.paths[5][0]]);
 assert(newAuthored.length<oldAuthored.length*.80);assert(newAuthored.hMax<2);
 const routes={controlForward:travel(base,repair,field),controlReverse:travel(base,field,repair),circuitForward:travel(next,repair,field),circuitReverse:travel(next,field,repair)};
 assert(Object.values(routes).every(r=>r.blocked===0));assert(routes.circuitForward.maxHeight<2&&routes.circuitReverse.maxHeight<2);
 assert(routes.circuitForward.length<=routes.controlForward.length*1.08);
 // Alternative paper concept: a direct low-elevation northern boardwalk
 // would physically span a native opening; demonstrate why we didn't fake
 // a new trail on that nonwalkable gap or add an untested support system.
 let bridgeUnsupported=0,bridgeSpan=0,run=0;const a=D.courts.roku.point,b=D.courts.atlas.point,dist=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(dist/.05);
 for(let i=0;i<=N;i++){const t=i/N,h=s.height(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);if(h==null){bridgeUnsupported++;run+=dist/N;bridgeSpan=Math.max(bridgeSpan,run);}else run=0;}
 fieldEvidence={link,oldAuthored,newAuthored,routes,originalGroveCount:originalGroves.length,retainedGroveCount:currentGroves.length,originalPathsRetained:D.paths.length,newCycleRankDelta:1,northernBoardwalkUnsupportedSamples:bridgeUnsupported,northernBoardwalkLongestUnsupportedSpan:bridgeSpan};
}
console.log(JSON.stringify({id:D.form,fieldCircuit:FIELD_CIRCUIT,activePathCount:activePaths.length,fieldEvidence,edges:edges.size,triangles:mesh.triangles,routeRows,courts,routes,centerBlocked,raster:{area,usable},buildMs},null,2));
assert(routes.every(q=>q.clear&&q.path),'unreachable station');assert(routeRows.every(q=>!q.missing&&!q.rockBlocked),'unsupported lane');assert(courts.every(k=>!k.missing&&k.max<.00001),'court not flat');assert(usable>=1200);assert(centerBlocked.length===0,'solid overlaps painted path');
