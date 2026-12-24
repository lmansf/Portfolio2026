// Shared authored topology: the interaction stops are outside the physical
// footprints, and the painted trail, lamps and navigation use the same data.
export const positions={
 start:[.80,2.75],meet:[-.20,1.74],relay:[-1.85,.25],relayStop:[-.80,.85],
 outlook:[.95,-1.95],outlookStop:[.15,-.55],perch:[-1.38,-2.70],
 wrenMeet:[-.68,1.40],wrenRelay:[-1.30,.50],wrenLook:[-1.02,-1.50]
};
export const trail=[positions.start,positions.meet,[-.55,1.42],positions.relayStop,[-.63,.34],[-.39,-.16],positions.outlookStop];
export const trees=[[-3.15,2.2,1],[-3.25,0,1.13],[-2.9,-2.5,.98],[-1.6,-4,.86],[1.5,-4.35,.90],[3,-2.8,.88],[3.08,.1,.75],[2.6,3,.64]];
// Three lights read as the actual trace from the dormant relay to the map.
// Keep their bases outside the lane and away from the physical platforms.
export const lamps=[[-1.30,1.53],[.16,.83],[.70,.12],[1.20,-.40]];
const OWL=.18;
export const blockers=[
 ...trees.map(([x,z,s])=>[x,z,.48*s+OWL]),
 [...positions.relay,.65+OWL], [...positions.outlook,1.22+OWL],
 ...lamps.map(([x,z])=>[x,z,.115+OWL])
];
const norm=([x,z])=>Math.sqrt(x*x/(3.62**2)+z*z/(4.62**2));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function walkable(p){return norm(p)<=1.00001&&blockers.every(([x,z,r])=>Math.hypot(p[0]-x,p[1]-z)>=r-.001)}
export function clearance(p){return Math.min((1-norm(p))*3.62,...blockers.map(([x,z,r])=>Math.hypot(p[0]-x,p[1]-z)-r));}
function clampRim([x,z]){const r=norm([x,z]);return r>1?[x/r,z/r]:[x,z]}
export function floorPoint(p){
 if(!p?.every(Number.isFinite))return null;
 let q=clampRim(p); if(walkable(q)&&clearance(q)>.025)return q;
 // Nearest conservative candidate; a click on a prop means walk beside it,
 // not through it. At most a few hundred tiny numeric checks per input.
 const inward=Math.atan2(-q[1],-q[0]);
 for(let r=.05;r<1.6;r+=.06)for(let i=0;i<24;i++){
  const offset=Math.ceil(i/2)*(i%2?1:-1),a=inward+offset*Math.PI/12;
  const v=clampRim([q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r]);
  if(walkable(v)&&clearance(v)>.025)return v;
 }
 return null;
}
export function segmentClear(a,b){
 if(!walkable(a)||!walkable(b))return false;
 const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;
 for(const [x,z,r] of blockers){const t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;if(Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<r-.001)return false;}
 return true;
}
// Visibility graph uses analytic circle/segment distance (no per-frame grid
// work). The visitor can still choose any clear part of the clearing.
export function walkPath(start,end){
 const dest=floorPoint(end);if(!dest)return [];
 if(segmentClear(start,dest))return [dest];
 const nodes=[start,dest,...trail.filter(walkable)];
 for(const [x,z,r] of blockers)for(let i=0;i<12;i++){
  const a=i*Math.PI/6,p=[x+Math.cos(a)*(r+.08),z+Math.sin(a)*(r+.08)];if(walkable(p))nodes.push(p);
 }
 const ds=nodes.map(()=>Infinity),pre=nodes.map(()=>-1),done=new Set();ds[0]=0;
 for(let k=0;k<nodes.length;k++){let i=-1;for(let j=0;j<nodes.length;j++)if(!done.has(j)&&(i<0||ds[j]<ds[i]))i=j;
  if(i<0||!Number.isFinite(ds[i])||i===1)break;done.add(i);
  for(let j=1;j<nodes.length;j++)if(!done.has(j)&&i!==j&&segmentClear(nodes[i],nodes[j])){const d=ds[i]+distance(nodes[i],nodes[j]);if(d<ds[j]){ds[j]=d;pre[j]=i}}
 }
 if(!Number.isFinite(ds[1]))return [];
 const out=[dest];for(let i=pre[1];i>0;i=pre[i])out.unshift(nodes[i]);return out;
}
export function guidedPath(start,stage){
 const end=stage===0?positions.meet:stage<4?positions.relayStop:positions.outlookStop;
 const middle=stage===0?[]:stage<4?[[-.55,1.42]]:[[-.63,.34],[-.39,-.16]];
 // Follow the authored S-shaped walk if starting within the expected stop;
 // otherwise return safely from any visitor-chosen detour.
 const expected=stage===0?positions.start:stage<4?positions.meet:positions.relayStop;
 if(distance(start,expected)>.45)return walkPath(start,end);
 let q=start,out=[];for(const next of [...middle,end]){const part=walkPath(q,next);if(!part.length)return walkPath(start,end);out.push(...part);q=part.at(-1);}
 return out;
}
