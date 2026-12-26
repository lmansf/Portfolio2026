import {dataWaterworksArt,dataReservoirArt} from './data-art-mode.js';
// Small, deliberate landscape placements on the actual E heightfield.
// Hard wood/stone proxies are static in the walking planner, soft sedges
// are scenery. No random props are allowed on a route or an existing exhibit.
export const civicTrees=[[-2.25,5.25,.94],[1.50,2.75,1.13],[-7.75,-3.25,1.32],[-7.75,3.25,1.02],[-1.50,-4.50,.82],[3.25,6.75,.77]];
export const civicSedges=[[-2.5,5,.55],[-1.75,5,.49],[1.75,2.75,.60],[2,2.5,.55],[-8,-3.5,.59],[-7.75,-3.5,.50],[-7.75,3,.52],[-5,5.25,.52],[-1.75,-4.25,.43],[1.75,-3.25,.54],[1.5,-2.5,.49],[8.25,-2,.53],[8.25,-1.5,.45],[-1,8,.62],[3.75,6.75,.44],[3.5,6.75,.44],[5.50,-4.25,.35],[4.50,-2,.35],[5,.5,.32]];
export const civicStone=[[-7.9,-3.12,.15],[-1.7,-4.7,.13],[1.75,-3.25,.12],[3.6,6.72,.12],[4.38,-3.45,.12],[4.15,-2.35,.11],[3.85,-1.40,.10]];
export const sourceStones=[[4.04,-4.44,.12],[4.10,-4.55,.12],[4.24,-4.60,.12],[4.37,-4.53,.12],[4.40,-4.40,.12]];
export function civicArtColliders(heightAt,precinct=false){
 const out=[];
 for(const [x,z,s] of civicTrees){if(heightAt(x,z)!=null)out.push([x,z,.15*s]);}
 for(const [x,z,r] of [...civicStone,...(precinct?[]:sourceStones)]){if(heightAt(x,z)!=null)out.push([x,z,r]);}
 return out;
}
// Deliberately paired planting beds, matching the physical texture regions.
const bedZones=[
 [[-3.0,4.63],[-1.43,4.77],[-1.53,5.68],[-2.70,5.75]],
 [[1.08,3.25],[1.55,2.62],[2.48,2.34],[2.47,3.35],[1.67,3.60]],
 [[-8.56,2.70],[-7.06,2.65],[-7.08,3.72],[-8.25,4.04]],
 [[-8.82,-3.82],[-6.95,-3.75],[-6.92,-2.66],[-8.73,-2.72]],
 [[-2.12,-4.81],[-.98,-4.90],[-.77,-3.98],[-1.80,-3.87]],
 [[2.92,6.35],[4.72,6.38],[4.75,7.22],[3.47,7.56]],
 [[7.94,-2.55],[8.72,-2.48],[8.75,-.65],[7.98,-.53]]
];
const inside=(x,z,P)=>{let out=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])out=!out;}return out;};
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
export function precinctPlantSites(plan,heightAt){
 const routes=plan.routes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b]));
 const roots=[...plan.stations.map(s=>[...s.pos.slice(0,2),s.r]),...Object.values(plan.city).map(c=>[...c.to,Math.hypot(...c.half)]),[...plan.park.slice(0,2),1.10],...civicTrees.map(([x,z,s])=>[x,z,.16*s]),[-1.17,5.18,.36],[1.53,5.18,.36]];
 const out=[];
 for(let j=0;j<bedZones.length;j++){const P=bedZones[j],xs=P.map(a=>a[0]),zs=P.map(a=>a[1]),cand=[];
  for(let x=Math.min(...xs)+.12;x<Math.max(...xs);x+=.26)for(let z=Math.min(...zs)+.10;z<Math.max(...zs);z+=.25){
   if(!inside(x,z,P))continue;const y=heightAt(x,z);if(y==null||y<-.045)continue;
   if([[.11,0],[-.11,0],[0,.11],[0,-.11]].some(([dx,dz])=>{const v=heightAt(x+dx,z+dz);return v==null||Math.abs(v-y)>.12;}))continue;
   if(routes.some(([a,b])=>seg(x,z,a,b)<.97)||roots.some(r=>Math.hypot(x-r[0],z-r[1])<r[2]+.17))continue;
   cand.push({x,z,y,bed:j,priority:Math.sin(17*x+31*z+j*13)*.5+.5});
  }
  cand.sort((a,b)=>a.priority-b.priority);out.push(...cand.slice(0,10).map((p,i)=>({...p,scale:.72+.24*Math.sin(i*2.6+j),hard:j===3||j===4&&i%4===0})));
 }
 return out;
}
export function precinctStoneFeet(plan,heightAt,bank){
 const out=[];
 for(const b of bank){const dx=Math.sin(b.yaw),dz=Math.cos(b.yaw),x=b.x+dx*.11,z=b.z+dz*.11,y=heightAt(x,z);if(y!=null&&b.top-y>.20)out.push({x,z,y,top:b.base+.08,len:b.len,r:.13,yaw:b.yaw});}
 return out;
}
export function precinctSource(plan,heightAt){
 const x=dataWaterworksArt?4.03:4.21,z=dataWaterworksArt?-4.34:-4.28,water=heightAt(x,z);if(water==null)return null;
 const a=heightAt(x-.18,z),b=heightAt(x+.18,z);if(a==null||b==null)return null;
 return {x,z,water,base:[a,b],spring:Math.max(a,b,water)+.04,inner:.115,outer:.175,depth:.13,r:.24};
}
export function precinctArtColliders(plan,heightAt,bank){
 const out=precinctPlantSites(plan,heightAt).filter(q=>q.hard&&(!dataWaterworksArt||q.bed===3||q.bed===4)).map(q=>[q.x,q.z,.105*q.scale]);
 out.push(...precinctStoneFeet(plan,heightAt,bank).map(q=>[q.x,q.z,q.r]));
 const s=dataReservoirArt?null:precinctSource(plan,heightAt);if(s)out.push([s.x,s.z,s.r]);
 return out;
}
// Firm Data F: visible steep Park/Observatory shoulder becomes a real
// low stone retaining curb, with open visitor-side ring and no route block.
// Use the exact native walkable terrace side rather than the steep bank.
export function nativeFirmCurbs(plan,heightAt){
 if(!plan.firmNativeTerrain)return [];
 const out=[];
 const curves=[{p:plan.park,r:1.025,from:2.45,to:3.89,n:9},{p:plan.stations.find(s=>s.id==='attendance').pos,r:1.06,from:1.45,to:2.30,n:6}];
 for(const c of curves)for(let i=0;i<c.n;i++){
  const a=c.from+(c.to-c.from)*i/(c.n-1),x=c.p[0]+Math.cos(a)*c.r,z=c.p[1]+Math.sin(a)*c.r,y=heightAt(x,z);if(y==null)continue;
  const len=c.r*(c.to-c.from)/(c.n-1),yaw=Math.atan2(-Math.cos(a),-Math.sin(a));
  out.push({x,z,y,len:len+.012,yaw,r:Math.hypot(len*.54,.065)});
 }
 return out;
}
