import assert from 'node:assert/strict';
import * as L from '../assets/world/ai-terrace-layout.js';
import {AI_SOLID_COLS,SOLID_RECTS} from '../assets/world/ai-solid-footprints.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';
import {CRESCENT_POS,flankQuality} from '../assets/world/crescent-travel.js';
import {makeVillageGreybox,villageRoutes} from '../assets/world/signal-village-geometry.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
// The old heightfield used analytic radius and a duplicate garden plan.
// The village uses exact authored ground triangles and actual named
// architectural footprints; rendered garden/legacy colliders are tested
// separately by the real-browser integration harness.
const cs=[],add=(label,x,z,r)=>cs.push({label,x,z,r});
const transformed=(label,at,yaw,scale,cols)=>{for(const[x,z,r]of cols)add(label,at[0]+scale*(x*Math.cos(yaw)+z*Math.sin(yaw)),at[1]+scale*(-x*Math.sin(yaw)+z*Math.cos(yaw)),r*scale)};
for(const st of L.stations){
 const [x,z]=st.pos,yaw=Math.atan2(st.ring[0]-x,st.ring[1]-z);
 const cols=AI_SOLID_COLS[{'software-factory':'factory','learning-labs':'library','lighthouse':'lighthouse','quack-query':'quack'}[st.id]];
 transformed(st.id,st.pos,st.id==='quack-query'?Math.PI/2:yaw,st.scale,cols);
}
transformed('Robot Yard',L.YARD_CENTER,Math.PI/2,1,AI_SOLID_COLS.robot);
const S=1.45;
transformed('core gateway',[0,-1.58*S],0,.96,[[-.45,0,.19],[.45,0,.19]]);
for(const key of ['factory','learning','quack','lighthouse']){const m=L.RELAY_MINIS[key];transformed(key+' relay',m.at,m.yaw,m.scale,AI_SOLID_COLS[key+'Relay']);}
add('signal loom',0,0,.39);
let samples=0;for(const [key,[x0,z0,x1,z1]] of Object.entries(SOLID_RECTS)){const cols=AI_SOLID_COLS[key],N=Math.ceil((x1-x0)/.015),M=Math.ceil((z1-z0)/.015);for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=x0+(x1-x0)*i/N,z=z0+(z1-z0)*j/M;assert(cols.some(([cx,cz,cr])=>Math.hypot(x-cx,z-cz)<=cr),key+' visible footprint uncovered');samples++;}}console.log('Named solid surface samples covered',samples);

const t=makeHomeTurfSupport(makeVillageGreybox({includeSkirt:false}),{maxSlope:.65});
const obstacles=cs.map(c=>[c.x,c.z,c.r]),paths=L.paths([]);
const planner=makeTrailPlanner({radius:L.radius,shape:L.shape,paths,colliders:obstacles,terrain:t,maxStep:.12});
const goals={...L.spots,robot:[L.YARD_CENTER[0]+1.19,L.YARD_CENTER[1]],quack:L.QUACK_APPROACH,...L.docks,scenicOak:L.scenicDocks.oak,scenicWorkshop:L.scenicDocks.workshop};
for(const [id,p]of Object.entries(goals))assert(t.height(...p)!==null&&planner.clear(...p)&&planner.route(L.perch,p),id+' unreachable');
for(const [id,p]of Object.entries(L.scenicDocks)){const q=flankQuality({pos:CRESCENT_POS.ai},{pos:CRESCENT_POS[id]},p);assert(q.facing<1e-7&&q.exterior>.61,'scenic dock no longer exposed flank');}
let count=0,min=Infinity;
for(const [i,r] of villageRoutes.entries())for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],dx=b[0]-a[0],dz=b[1]-a[1],L0=Math.hypot(dx,dz),n=Math.ceil(L0/.025);for(let k=0;k<=n;k++){const x=a[0]+dx*k/n,z=a[1]+dz*k/n;assert(t.height(x,z)!==null,r.id+' actual route unsupported');assert(planner.clear(x,z),r.id+' actual route collides');count++;min=Math.min(min,...cs.map(c=>Math.hypot(x-c.x,z-c.z)-c.r));}}
console.log('Keeper village actual geometry route proof',{count,min,goals:Object.keys(goals).length});
