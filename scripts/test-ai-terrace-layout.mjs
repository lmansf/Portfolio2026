import assert from 'node:assert/strict';
import * as L from '../assets/world/ai-terrace-layout.js';
import {AI_SOLID_COLS,SOLID_RECTS} from '../assets/world/ai-solid-footprints.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';
import {CRESCENT_POS,flankQuality} from '../assets/world/crescent-travel.js';
// f361c267 baseline, locked before redesign: 128.672 analytic land,
// <=110.56 net authored circles (31, ground .90, grid .05). Exact runtime
// generated legacy colliders and rendered surface are separately measured.
const cs=[],add=(label,x,z,r)=>cs.push({label,x,z,r});
const transformed=(label,at,yaw,scale,cols)=>{for(const[x,z,r]of cols)add(label,at[0]+scale*(x*Math.cos(yaw)+z*Math.sin(yaw)),at[1]+scale*(-x*Math.sin(yaw)+z*Math.cos(yaw)),r*scale)};
for(const st of L.stations){
 const [x,z]=st.pos, yaw=Math.atan2(st.ring[0]-x,st.ring[1]-z);
 const cols=AI_SOLID_COLS[{'software-factory':'factory','learning-labs':'library','lighthouse':'lighthouse','quack-query':'quack'}[st.id]];
 transformed(st.id,st.pos,st.id==='quack-query'?Math.PI/2:yaw,st.scale,cols);
}
transformed('Robot yard',L.YARD_CENTER,Math.PI/2,1,AI_SOLID_COLS.robot);
add('Observatory west',-1.94,0,.22);add('Observatory east',1.94,0,.22);
L.gardenTrees.forEach(([x,z],i)=>add('tree '+i,x,z,.34*(i%3===1?1.14:.9)));
L.gardenBeds.forEach(([x,z,r],i)=>add('bed '+i,x,z,r));
L.benches.forEach(([x,z,yaw],i)=>{for(const sign of[-1,1])add('bench '+i,x+Math.cos(yaw)*.22*sign,z-Math.sin(yaw)*.22*sign,.27)});
L.dockLamps.forEach(([x,z],i)=>add('dock lamp '+i,x,z,.20));
add('arrival lamp',...L.arrivalLamp,.12);
add('legacy geometric tree A',-.82,-5.74,.44);add('legacy geometric tree B',-6.28,-2.75,.44);add('legacy lamp',2.55,5.0,.18);
// Compact existing relay station bodies are retained, not spread or
// duplicated. Production runtime extracts their exact transformed circles.
const S=1.45;
transformed('core gateway',[0,-1.58*S],0,.96,[[-.45,0,.19],[.45,0,.19]]);
for(const key of ['factory','learning','quack','lighthouse']){const m=L.RELAY_MINIS[key];transformed(key+' relay',m.at,m.yaw,m.scale,AI_SOLID_COLS[key+'Relay']);}
add('signal loom',0,0,.39);
let samples=0;for(const [key,[x0,z0,x1,z1]] of Object.entries(SOLID_RECTS)){const cols=AI_SOLID_COLS[key],N=Math.ceil((x1-x0)/.015),M=Math.ceil((z1-z0)/.015);for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=x0+(x1-x0)*i/N,z=z0+(z1-z0)*j/M;assert(cols.some(([cx,cz,cr])=>Math.hypot(x-cx,z-cz)<=cr),key+' visible footprint uncovered');samples++;}}console.log('Named solid surface samples covered',samples);
const paths=L.paths([]),edge=(x,z)=>L.radius*.90*L.shape(Math.atan2(z,x))-Math.hypot(x,z);
const obstacles=cs.map(c=>[c.x,c.z,c.r]);let minPath=Infinity,minEdge=Infinity,rows=[];
for(const[i,path]of paths.entries()){
 let margin=Infinity,shore=Infinity,reason='';
 for(let j=1;j<path.length;j++){const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.02);
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;shore=Math.min(shore,edge(x,z));
   for(const c of cs){const d=Math.hypot(x-c.x,z-c.z)-c.r;if(d<margin){margin=d;reason=c.label;}}
  }
 }
 rows.push({path:i,margin:+margin.toFixed(3),shore:+shore.toFixed(3),nearest:reason});minPath=Math.min(minPath,margin);minEdge=Math.min(minEdge,shore);
}
console.log('Path center separations (0.615u half paving; 0.1u owl radius)',rows);
assert(minPath>.615,'authored physical footprint intersects new 1.23u lane');
assert(minEdge>.62,'lane exceeds original conservative analytic ground');
for(const [name,p,r] of [['bench',L.benches[0],.47],['tree',L.gardenTrees[1],.40],['lamp',L.arrivalLamp,.12]])assert(edge(p[0],p[1])>r,'arrival '+name+' crosses safe ground');
const bench=L.benches[0],tree=L.gardenTrees[1],lamp=L.arrivalLamp,bed=L.gardenBeds[0];
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
assert(gap(bench,tree)>.47+.40&&gap(bench,lamp)>.47+.12&&gap(tree,lamp)>.40+.12&&gap(bench,bed)>.47+bed[2],'arrival furniture overlaps');
const planner=makeTrailPlanner({radius:L.radius,shape:L.shape,paths,colliders:obstacles});
const goals={...L.spots,robot:[L.YARD_CENTER[0]+1.19,L.YARD_CENTER[1]],quack:L.QUACK_APPROACH,...L.docks,scenicOak:L.scenicDocks.oak,scenicWorkshop:L.scenicDocks.workshop};
for(const [id,p]of Object.entries(goals))assert(planner.clear(...p)&&planner.route(L.perch,p),id+' unreachable');
for(const [id,p]of Object.entries(L.scenicDocks)){const q=flankQuality({pos:CRESCENT_POS.ai},{pos:CRESCENT_POS[id]},p);assert(q.facing<1e-7&&q.exterior>.61,'scenic dock no longer exposed flank');}
const h=.05,N=440;let n=0,clear=0;
for(let j=-N/2;j<=N/2;j++)for(let i=-N/2;i<=N/2;i++){const x=i*h,z=j*h;if(edge(x,z)<=0)continue;n++;if(!cs.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.1))clear++;}
const A=n*h*h,net=clear*h*h;
console.log('Source planning area (not exact runtime):',A.toFixed(3),net.toFixed(3),'sq units, 0.05 grid; all',Object.keys(goals).length,'goals reached');
assert(net>128.672*1.40,'even conservative planning area fails +40%');
