// A deterministic, wide-roaming resident. Reuses the island trail-planning
// algorithm with its own larger clearance; animal paths needn't use visitor
// lanes. The safari route, edge lip and project/dock approaches are excluded.
import { makeTrailPlanner } from './archipelago-route.js';
const TAU=Math.PI*2,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function createTortoiseNav({radius,shape,terrain,colliders=[],protectedSites=[],road=[],seed=893196}){
 const random=seeded(seed),cell=1.5,roadGrid=new Map(),roadR=1.04;
 for(const p of road){const x=p[0],z=p.length>2?p[2]:p[1];if(!Number.isFinite(x+z))continue;const k=Math.floor(x/cell)+','+Math.floor(z/cell);let a=roadGrid.get(k);if(!a)roadGrid.set(k,a=[]);a.push([x,z]);}
 const roadDistance=(x,z)=>{let d=Infinity,ix=Math.floor(x/cell),iz=Math.floor(z/cell);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of roadGrid.get((ix+i)+','+(iz+j))||[])d=Math.min(d,Math.hypot(x-p[0],z-p[1]));return d;};
 const safeTerrain={maxExtent:terrain?.maxExtent??radius*1.3,height(x,z){const r=radius*shape(Math.atan2(z,x));if(Math.hypot(x,z)>r-.72||roadDistance(x,z)<roadR)return null;return terrain?.height(x,z)??null;}};
 const obstacles=[...colliders.map(([x,z,r])=>[x,z,r+.13]),...protectedSites];
 const nav=makeTrailPlanner({radius,shape,terrain:safeTerrain,colliders:obstacles,paths:[],spacing:.46});
 // A stratified set includes the wide southern gardens and northern
 // headland, not just the old one-square-metre home circuit.
 const sites=[];
 for(let a=0;a<16;a++)for(let f of [.24,.45,.67,.83,.94]){
   const ang=(a+random()*.65)*TAU/16,r=radius*shape(ang)*f,x=Math.cos(ang)*r,z=Math.sin(ang)*r;
   if(nav.clear(x,z))sites.push([x,z]);
 }
 // Coarse node graph, using the canonical planner's precise terrain,
 // collider and segment predicates. Work is amortized over frames; querying
 // a distant destination never executes a synchronous full island A*.
 const spacing=.48,extent=safeTerrain.maxExtent+.20,N=Math.ceil(extent*2/spacing)+1,off=-(N-1)*spacing/2,L=N*N;
 const px=i=>off+(i%N)*spacing,pz=i=>off+Math.floor(i/N)*spacing;
 const good=new Uint8Array(L),known=new Uint8Array(L),valid=new Uint8Array(L);
 for(let i=0;i<L;i++)good[i]=nav.clear(px(i),pz(i))?1:0;
 const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
 class Heap{constructor(){this.a=[];}push(id,f){const a=this.a;let i=a.length;a.push({id,f});while(i){const k=(i-1)>>1;if(a[k].f<=f)break;a[i]=a[k];i=k;}a[i]={id,f};}pop(){const a=this.a,r=a[0],e=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=e.f)break;a[i]=a[j];i=j;}a[i]=e;}return r;}get length(){return this.a.length;}}
 function nearest(p){const ix=Math.round((p[0]-off)/spacing),iz=Math.round((p[1]-off)/spacing);let best=-1,dist=Infinity;
  for(let x=Math.max(0,ix-2);x<=Math.min(N-1,ix+2);x++)for(let z=Math.max(0,iz-2);z<=Math.min(N-1,iz+2);z++){const i=z*N+x,d=Math.hypot(px(i)-p[0],pz(i)-p[1]);if(good[i]&&d<dist&&nav.segmentClear(p,[px(i),pz(i)])){best=i;dist=d;}}
  return best;
 }
 let sector=0,visited=new Set(),lastGoal=null,job=null;
 function candidates(start){return sites.map(p=>{const d=dist(start,p),a=Math.atan2(p[1],p[0]),s=(Math.floor((a+Math.PI)*4/Math.PI)+8)%8;return {p,d,s,score:random()*1.4+Math.abs(d-7)*.07+(visited.has(s)?1.3:0)+(s===sector?1.6:0)+(lastGoal&&dist(lastGoal,p)<2?3:0)};}).filter(v=>v.d>2.4&&v.d<18).sort((a,b)=>a.score-b.score).slice(0,12);}
 function beginCandidate(){while(job.list.length){const c=job.list.shift(),a=nearest(job.start),b=nearest(c.p);if(a<0||b<0)continue;
   job.c=c;job.a=a;job.b=b;job.heap=new Heap();job.score=new Float32Array(L).fill(Infinity);job.prev=new Int32Array(L).fill(-1);job.closed=new Uint8Array(L);job.score[a]=0;job.heap.push(a,Math.hypot(px(a)-px(b),pz(a)-pz(b)));return true;
  }job=null;return false;
 }
 function request(start){if(!nav.clear(...start))return false;job={start:start.slice(),list:candidates(start)};return beginCandidate();}
 function edge(i,j,k){const bit=1<<k;if(known[i]&bit)return !!(valid[i]&bit);known[i]|=bit;if(nav.segmentClear([px(i),pz(i)],[px(j),pz(j)])){valid[i]|=bit;return true;}return false;}
 function finish(){const {c,a,b,prev,start}=job,raw=[c.p];for(let i=b;i>=0;i=prev[i]){raw.push([px(i),pz(i)]);if(i===a)break;}raw.push(start);raw.reverse();
  // Keep compressed collinear runs. Segment safety already proved; the
  // turtle turns naturally at the coarse graph corners.
  const out=[];for(let i=1;i<raw.length;i++){const p=raw[i];if(i+1<raw.length){const a=raw[i-1],b=raw[i+1],dx=p[0]-a[0],dz=p[1]-a[1],ex=b[0]-p[0],ez=b[1]-p[1];if(Math.abs(dx*ez-dz*ex)<1e-7&&dx*ex+dz*ez>0)continue;}if(!out.length||dist(out.at(-1),p)>.035||i===raw.length-1)out.push(p);}
  lastGoal=c.p;sector=c.s;visited.add(c.s);if(visited.size===8)visited=new Set([c.s]);job=null;return out;
 }
 function advance(maxNodes=18,budgetMs=1.4){if(!job)return false;const start=performance.now();let n=0;while(job&&n<maxNodes&&(n===0||performance.now()-start<budgetMs)){
  if(!job.heap.length){if(!beginCandidate())return false;continue;}
  const {id:i}=job.heap.pop();if(job.closed[i])continue;job.closed[i]=1;n++;if(i===job.b)return finish();
  const x=i%N,z=Math.floor(i/N);
  for(let k=0;k<dirs.length;k++){const [dx,dz]=dirs[k],X=x+dx,Z=z+dz;if(X<0||X>=N||Z<0||Z>=N)continue;const j=Z*N+X;if(!good[j]||job.closed[j])continue;
   if(dx&&dz&&(!good[z*N+X]||!good[Z*N+x]))continue;if(!edge(i,j,k))continue;
   const d=spacing*(dx&&dz?Math.SQRT2:1),g=job.score[i]+d;if(g<job.score[j]){job.score[j]=g;job.prev[j]=i;job.heap.push(j,g+Math.hypot(px(j)-px(job.b),pz(j)-pz(job.b)));}}
 }return null;}
 function next(start){if(!request(start))return null;let out=null;for(let i=0;i<800&&out===null;i++)out=advance(1000,Infinity);return out||null;}
 function initial(preferred){if(nav.clear(...preferred))return preferred.slice();return sites.slice().sort((a,b)=>dist(a,preferred)-dist(b,preferred))[0]?.slice()||preferred.slice();}
 return{initial,next,request,advance,get planning(){return !!job;},clear:nav.clear,segmentClear:nav.segmentClear,terrain:safeTerrain,roadDistance,sites,get state(){return{sites:sites.length,sectors:[...visited],goal:lastGoal};}};
}
