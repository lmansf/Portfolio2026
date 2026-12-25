// Conservative planar clearance for the entire yaw-rotated duck, not just
// its center. The base mesh fits inside this radial bound (tested directly).
export const DUCK_R=.125;
export const duckScale=size=>.83+size*.09;
export const duckRadius=size=>DUCK_R*duckScale(size);
export const WATER={minX:-.856,maxX:.856,minZ:-.464,maxZ:.455};
const GAP=.003,STEP=.04;
export const sourceBerths=()=>Array.from({length:6},(_,i)=>[(i-2.5)*.28,-.295]);
const heldBerths=[[-.67,-.018],[-.40,-.018],[-.67,.252]];
export function resultBerths(ids,rows){return rows.map(r=>{
 const i=ids.indexOf(r.id);if(i>=0)return [(i-(ids.length-1)/2)*.28,.275];
 const held=rows.filter(q=>!ids.includes(q.id));return heldBerths[held.findIndex(q=>q.id===r.id)].slice();
});}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function safePoint(p,r,others){
 if(p[0]-r<WATER.minX+GAP||p[0]+r>WATER.maxX-GAP||p[1]-r<WATER.minZ+GAP||p[1]+r>WATER.maxZ-GAP)return false;
 return others.every(o=>distance(p,o.p)>=r+o.r+GAP);
}
export function safeSegment(a,b,r,others){
 if(!safePoint(a,r,others)||!safePoint(b,r,others))return false;
 // Exact closest point of segment to each stationary circular swept bound.
 const dx=b[0]-a[0],dz=b[1]-a[1],d2=dx*dx+dz*dz;
 return others.every(o=>{const t=d2?Math.max(0,Math.min(1,((o.p[0]-a[0])*dx+(o.p[1]-a[1])*dz)/d2)):0;
 return Math.hypot(a[0]+dx*t-o.p[0],a[1]+dz*t-o.p[1])>=r+o.r+GAP;});
}
export function clearPath(start,end,r,others){
 if(!safePoint(start,r,others)||!safePoint(end,r,others))return null;
 if(safeSegment(start,end,r,others))return [start.slice(),end.slice()];
 const nodes=[];for(let x=-.72;x<=.721;x+=STEP)for(let z=-.32;z<=.321;z+=STEP)if(safePoint([x,z],r,others))nodes.push([x,z]);
 const N=nodes.length,score=new Float64Array(N).fill(Infinity),parent=new Int32Array(N).fill(-1),seen=new Uint8Array(N),open=new Set();
 const grid=new Map(nodes.map((p,i)=>[Math.round(p[0]/STEP)+','+Math.round(p[1]/STEP),i]));
 // Connect start/end to nearby safe grid nodes. The exact segment tests
 // make the route valid between samples and while the model rotates.
 for(let i=0;i<N;i++)if(distance(start,nodes[i])<.13&&safeSegment(start,nodes[i],r,others)){score[i]=distance(start,nodes[i]);open.add(i);}
 let winner=-1;while(open.size){let i=-1,best=Infinity;for(const j of open){const cost=score[j]+distance(nodes[j],end);if(cost<best){best=cost;i=j;}}
  open.delete(i);if(seen[i])continue;seen[i]=1;
  if(distance(nodes[i],end)<.13&&safeSegment(nodes[i],end,r,others)){winner=i;break;}
  const x=Math.round(nodes[i][0]/STEP),z=Math.round(nodes[i][1]/STEP);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const j=grid.get((x+dx)+','+(z+dz));
   if(j===undefined||seen[j]||!safeSegment(nodes[i],nodes[j],r,others))continue;
   const c=score[i]+distance(nodes[i],nodes[j]);if(c<score[j]){score[j]=c;parent[j]=i;open.add(j);}
  }
 }
 if(winner<0)return null;
 const path=[end.slice()];for(let i=winner;i>=0;i=parent[i])path.push(nodes[i]);path.push(start.slice());path.reverse();
 // Simplify only by proven safe exact sweeps (no corner cutting).
 const simple=[path[0]];let i=0;while(i<path.length-1){let j=path.length-1;while(j>i+1&&!safeSegment(path[i],path[j],r,others))j--;simple.push(path[j]);i=j;}
 return simple;
}
export function planTransition(start,goal,rows){
 let at=start.map(p=>p.slice()),moves=[];const radii=rows.map(r=>duckRadius(r.size));
 for(const destinations of [sourceBerths(),goal]){
  const failed=new Set(),all=(1<<rows.length)-1;
  function phase(mask,positions){
   if(mask===all)return [];
   if(failed.has(mask))return null;
   const candidates=[];
   for(let i=0;i<rows.length;i++){if(mask&(1<<i))continue;const others=positions.map((p,j)=>({p,r:radii[j]})).filter((_,j)=>j!==i),path=clearPath(positions[i],destinations[i],radii[i],others);
    if(!path)continue;const length=path.slice(1).reduce((sum,p,j)=>sum+distance(path[j],p),0);candidates.push({i,path,length,duration:.19+length*.31});
   }
   candidates.sort((a,b)=>a.length-b.length);
   for(const move of candidates){const next=positions.slice();next[move.i]=destinations[move.i];const rest=phase(mask|(1<<move.i),next);
    if(rest)return move.length>1e-5?[move,...rest]:rest;
   }
   failed.add(mask);return null;
  }
  const phaseMoves=phase(0,at);if(!phaseMoves)return null;moves.push(...phaseMoves);at=destinations.map(p=>p.slice());
 }
 return moves;
}
// The latest requested phrase waits for the current safe animation to finish.
// No mid-route snap or unplanned teleport, and no stale queue of many clicks.
export function createQuackMotion(rows,resultFor){
 let key='all',goalIds=resultFor(key).rows.map(r=>r.id),positions=resultBerths(goalIds,rows),heading=rows.map(()=>0),plan=[],index=0,elapsed=0,total=0,done=0,queued=null;
 const started=()=>index<plan.length;
 function request(next,reduced=false){
  if(!resultFor(next))return false;
  if(started()&&!reduced){queued=next===key?null:next;return true;}
  if(!started()&&next===key)return true;
  const desired=resultFor(next).rows.map(r=>r.id),goal=resultBerths(desired,rows);
  if(reduced){key=next;goalIds=desired;positions=goal;heading.fill(0);plan=[];index=0;elapsed=total=done=0;queued=null;return true;}
  const proposed=planTransition(positions,goal,rows);
  if(!proposed)return false;
  key=next;goalIds=desired;plan=proposed;index=0;elapsed=done=0;total=plan.reduce((s,m)=>s+m.duration,0);queued=null;return true;
 }
 function tick(dt){
  while(dt>0&&started()){
   const m=plan[index],left=m.duration-elapsed,chunk=Math.min(dt,left);elapsed+=chunk;dt-=chunk;
   const u=Math.min(1,elapsed/m.duration),smooth=u*u*(3-2*u),d=smooth*m.length;
   let remain=d,a=m.path[0],b=m.path[1];
   for(let j=1;j<m.path.length;j++){a=m.path[j-1];b=m.path[j];const l=distance(a,b);if(remain<=l||j===m.path.length-1){const t=l?Math.min(1,remain/l):1;positions[m.i]=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];heading[m.i]=Math.atan2(b[0]-a[0],b[1]-a[1]);break;}remain-=l;}
   if(elapsed>=m.duration-1e-8){positions[m.i]=m.path.at(-1).slice();heading[m.i]=0;done+=m.duration;index++;elapsed=0;}
   if(!started()&&queued){const next=queued;queued=null;request(next);}
  }
 }
 return {request,tick,get state(){return {key,ids:goalIds.slice(),positions:positions.map(p=>p.slice()),heading:heading.slice(),age:started()?(done+elapsed)/total:1,moving:started()?plan[index].i:-1,queued};}};
}
