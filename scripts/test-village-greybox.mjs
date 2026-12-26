import assert from 'node:assert/strict';
import {makeVillageGreybox,villageOutline,villageRoutes,villageStations,villagePerch,villageDocks,villageScenicDocks,villageRobot,villageQuackApproach,villageRobotApproach} from '../assets/world/signal-village-geometry.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const geometry=makeVillageGreybox(),support=makeHomeTurfSupport(geometry,{maxSlope:.65});
const tri=geometry.index.count/3;assert(tri>=8000&&tri<=12000,'Greybox terrain-triangle budget');
let samples=0,maxGrade=0,maxCenterStep=0;
for(const r of villageRoutes)for(let i=1;i<r.p.length;i++){
 const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),K=Math.ceil(L/.04);
 maxGrade=Math.max(maxGrade,Math.abs(b[2]-a[2])/L);
 for(const off of [-.55,0,.55]) {let prior=null;for(let j=0;j<=K;j++){
  const t=j/K,x=a[0]+dx*t+off*dz/L,z=a[1]+dz*t-off*dx/L,h=support.height(x,z);
  assert(h!==null,'Unsupported road shoulder or center: '+r.id);samples++;
  if(prior!==null&&off===0)maxCenterStep=Math.max(maxCenterStep,Math.abs(h-prior));prior=h;
 }}
}
assert(maxGrade<=.2&&maxCenterStep<.025,'Gentle authored grade and no abrupt centerline step');
const anchors=[villagePerch,...villageStations.flatMap(q=>[q.pos,q.ring]),villageRobot,villageRobotApproach,villageQuackApproach,...Object.values(villageDocks),...Object.values(villageScenicDocks)];
for(const [x,z,h] of anchors)assert(support.height(x,z)!==null&&Math.abs(support.surface(x,z)-h-.02)<.025,'Named standable anchor');
console.log(JSON.stringify({pass:true,tri,samples,anchors:anchors.length,maxGrade,maxCenterStep}));
