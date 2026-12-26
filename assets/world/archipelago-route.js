// Weighted local navigation on authored trails, with collision-aware terrain
// fallback. No teleport to an exhibit when a physical walk is blocked.
// The grid is built once per island, not per frame; no renderer dependency.
const magnitude = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],dd=dx*dx+dz*dz;
  const t=dd?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/dd)):0;
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
class MinQueue{
  constructor(){this.q=[];}
  push(id,f){const a=this.q;let i=a.length;a.push({id,f});while(i){const p=(i-1)>>1;if(a[p].f<=f)break;a[i]=a[p];i=p;}a[i]={id,f};}
  pop(){const a=this.q,out=a[0],end=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=end.f)break;a[i]=a[j];i=j;}a[i]=end;}return out;}
  get length(){return this.q.length;}
}
export function makeTrailPlanner({radius,shape,paths,colliders,spacing=.22,terrain=null,maxStep=null}){
  // Default to the same .90 safe land contour as ground(). Home may pass
  // its exact sampled turf instead. The .115 character collision margin
  // makes interpolated segments robust in either case.
  const edge=(x,z)=>radius*.899*shape(Math.atan2(z,x));
  const onLand=terrain?(x,z)=>terrain.height(x,z)!==null:(x,z)=>Math.hypot(x,z)<edge(x,z);
  const circles=colliders.map(c=>[c[0],c[1],c[2]+.115]);
  const clear=(x,z)=>onLand(x,z)&&!circles.some(([cx,cz,r])=>(x-cx)**2+(z-cz)**2<r*r);
  const segments=paths.flatMap(line=>line.slice(1).map((b,i)=>[line[i],b]));
  const pathDist=(x,z)=>segments.length?Math.min(...segments.map(([a,b])=>segmentDistance(x,z,a,b))):5;
  const maxRadius=Math.max(radius*Math.max(...Array.from({length:360},(_,i)=>shape(i*Math.PI/180))),terrain?.maxExtent??0)+.25;
  const N=Math.ceil(2*maxRadius/spacing)+1,off=-(N-1)*spacing*.5,L=N*N;
  const px=i=>off+(i%N)*spacing,pz=i=>off+Math.floor(i/N)*spacing;
  const good=new Uint8Array(L),weights=new Float32Array(L);
  for(let i=0;i<L;i++){const x=px(i),z=pz(i);if(!clear(x,z))continue;good[i]=1;
    // A trail is preferred, not mandatory: natural clearings remain explorable.
    const pd=pathDist(x,z);weights[i]=.58+Math.min(1.35,Math.pow(pd/.78,1.5)*.62);}
  const segmentClear=(a,b,allowEscape=false)=>{
    const n=Math.max(1,Math.ceil(magnitude(a,b)/.048));
    let previous=maxStep&&terrain?terrain.height(...a):null;
    for(let k=1;k<=n;k++){
      const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      if(maxStep&&terrain){const h=terrain.height(x,z);if(h===null||previous!==null&&Math.abs(h-previous)>maxStep)return false;previous=h;}
      if(clear(x,z))continue;
      if(!allowEscape||!onLand(x,z))return false;
      // When standing slightly inside a live prop footprint, move outward
      // rather than fail. Never enter or move deeper within another circle.
      for(const [cx,cz,r] of circles){const nd=(x-cx)**2+(z-cz)**2;if(nd>=r*r)continue;
        const old=(a[0]-cx)**2+(a[1]-cz)**2;if(old>=r*r||nd<old-1e-6)return false;}
    }return true;
  };
  const nearest=(p,escape=false)=>{
    const i=Math.max(0,Math.min(N-1,Math.round((p[0]-off)/spacing))),j=Math.max(0,Math.min(N-1,Math.round((p[1]-off)/spacing)));
    for(let r=1;r<=8;r++){let best=-1,bd=Infinity;
      for(let x=Math.max(0,i-r);x<=Math.min(N-1,i+r);x++)for(let z=Math.max(0,j-r);z<=Math.min(N-1,j+r);z++){
        const n=z*N+x;if(!good[n])continue;const q=[px(n),pz(n)],d=magnitude(p,q);if(d>=bd)continue;
        if(segmentClear(p,q,escape)){best=n;bd=d;}}
      if(best>=0)return best;
    }return -1;
  };
  const neighbors=[[-1,-1,Math.SQRT2],[0,-1,1],[1,-1,Math.SQRT2],[-1,0,1],[1,0,1],[-1,1,Math.SQRT2],[0,1,1],[1,1,Math.SQRT2]];
  function route(start,goal){
    if(magnitude(start,goal)<.13)return [goal];
    const a=nearest(start,true),b=nearest(goal,false);
    if(a<0||b<0)return segmentClear(start,goal,true)?[goal]:null;
    const score=new Float32Array(L).fill(Infinity),previous=new Int32Array(L).fill(-1),closed=new Uint8Array(L),queue=new MinQueue();
    const heuristic=i=>Math.hypot(px(i)-px(b),pz(i)-pz(b))*.58;
    score[a]=0;queue.push(a,heuristic(a));
    while(queue.length){
      const {id:i}=queue.pop();if(closed[i])continue;closed[i]=1;if(i===b)break;
      const x=i%N,z=Math.floor(i/N);
      for(const [dx,dz,dist] of neighbors){
        const X=x+dx,Z=z+dz;if(X<0||X>=N||Z<0||Z>=N)continue;const j=Z*N+X;if(!good[j]||closed[j])continue;
        // Prevent diagonal clipping through a tight corner; exact segment
        // validation also catches small props between adjacent grid nodes.
        if(dx&&dz&&(!good[z*N+X]||!good[Z*N+x]))continue;
        if(!segmentClear([px(i),pz(i)],[px(j),pz(j)]))continue;
        const ng=score[i]+dist*spacing*(weights[i]+weights[j])*.5;
        if(ng<score[j]){score[j]=ng;previous[j]=i;queue.push(j,ng+heuristic(j));}
      }
    }
    if(!closed[b])return segmentClear(start,goal,true)?[goal]:null;
    const raw=[goal];for(let i=b;i>=0;i=previous[i]){raw.push([px(i),pz(i)]);if(i===a)break;}raw.push(start);raw.reverse();
    // Smooth grid stair-steps, but preserve bends in the intentional trail.
    // A line may only skip a run if it stays within a quarter metre of it.
    const out=[];let i=0;
    while(i<raw.length-1){let best=i+1;for(let j=i+2;j<raw.length;j++){
      if(magnitude(raw[i],raw[j])>2.4||!segmentClear(raw[i],raw[j],i===0))break;
      if(raw.slice(i+1,j).some(p=>segmentDistance(p[0],p[1],raw[i],raw[j])>.24))break;
      best=j;}
      const p=raw[best];if(!out.length||magnitude(p,out[out.length-1])>.035||best===raw.length-1)out.push(p);i=best;}
    return out;
  }
  return {route,clear,segmentClear,pathDist};
}
