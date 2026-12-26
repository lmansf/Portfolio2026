// Exact runtime terrain construction, real attachTerrainSupport.height, not
// nominal path heights. Area-weighted top-face probes + physical lane/pad probes.
// A tiny canvas stub only replaces color rasterization, not terrain geometry.
const id=['F','G'].includes(process.argv[2])?process.argv[2]:'E';
globalThis.location={search:'?nomodels&dataEstuary='+id+'&dataArt='+(id==='G'?(process.argv[3]||'reservoir'):'precinct'),href:'http://localhost/world'};
globalThis.matchMedia=()=>({matches:false});
const no=()=>{},gradient={addColorStop:no},ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,measureText:s=>({width:s.length*10}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:no});
globalThis.document={createElement:()=>({width:1024,height:1024,getContext:()=>ctx}),createElementNS:()=>({width:1024,height:1024,getContext:()=>ctx})};
const {DATA_SLICE}=await import('../assets/world/data-slice.js');
const T=await import('../assets/world/vendor/three.module.min.js');
const {attachTerrainSupport}=await import('../assets/world/terrain-integration.js');
const {DATA_MORPHOLOGY_PLANS}=await import('../assets/world/data-morphology-plan.js');const {DATA_MORPHOLOGY_MESH_E}=await import('../assets/world/data-morphology-E-mesh.js');const {DATA_MORPHOLOGY_MESH_F}=await import('../assets/world/data-morphology-F-mesh.js');const {DATA_MORPHOLOGY_MESH_G}=await import('../assets/world/data-morphology-G-mesh.js');const {reservoirWetMask}=await import('../assets/world/data-reservoir.js');const b=id==='G'?DATA_MORPHOLOGY_MESH_G:id==='F'?DATA_MORPHOLOGY_MESH_F:DATA_MORPHOLOGY_MESH_E;
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),v=dec(b.positions,Float32Array),ix=dec(b.faces,Uint16Array),D=DATA_MORPHOLOGY_PLANS[id];
const base=new T.Group(),grp=new T.Group(),old=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());old.userData.ground=true;base.add(old);DATA_SLICE.terrainMaterial(base);const support=attachTerrainSupport(grp,base,DATA_SLICE);
const p3=i=>new T.Vector3().fromArray(v,i*3);
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
const routes=D.routes.flatMap(r=>r.p.slice(1).map((b,i)=>({a:r.p[i],b,w:r.kind==='main'?.73:r.kind==='dock'?.60:.64})));
const pads=[...D.stations.map(s=>[...s.pos.slice(0,2),s.r+.10]),...D.stations.map(s=>[...s.ring.slice(0,2),.42]),...Object.values(D.city).map(q=>[...q.to,Math.hypot(...q.half)]),[...D.park.slice(0,2),1.14],[...D.parkRing.slice(0,2),.47],[...D.fraud.slice(0,2),.42],[...D.perch.slice(0,2),.78],...Object.values(D.docks).map(q=>[...q.slice(0,2),.58]),...Object.values(D.scenicDocks).map(q=>[...q.slice(0,2),.58])];
// Real walk-facing core pads, not the circular collision approximations
// that include a deliberately vertical outer retaining lip.
const corePads=[...D.stations.map(s=>[...s.pos.slice(0,2),s.r*.93]),...D.stations.map(s=>[...s.ring.slice(0,2),.37]),[...D.park.slice(0,2),.94],[...D.parkRing.slice(0,2),.39],[...D.fraud.slice(0,2),.42],[...D.perch.slice(0,2),.74],...Object.values(D.docks).map(q=>[...q.slice(0,2),.55]),...Object.values(D.scenicDocks).map(q=>[...q.slice(0,2),.55])];
const stream=D.stream.slice(1).map((b,i)=>[D.stream[i],b]);const outline=D.outline.map((a,i)=>[a,D.outline[(i+1)%D.outline.length]]);
const stats={},fails=[],A=s=>stats[s]??= {area:0,failedArea:0,samples:0,failed:0};
let rng=91273;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
function probe(p,slope,weight){
 const x=p.x,z=p.z,y=p.y,road=routes.some(r=>seg(x,z,r.a,r.b)<r.w),pad=pads.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]),nearStream=stream.some(q=>seg(x,z,...q)<.53),edge=Math.min(...outline.map(q=>seg(x,z,...q)))<.22;
 const raw=support.surface(x,z),h=support.height(x,z),bad=h==null,wet=id==='G'&&reservoirWetMask(D.reservoir)(x,z,raw);const core=corePads.some(q=>Math.hypot(x-q[0],z-q[1])<q[2])||Object.values(D.city).some(q=>Math.abs(x-q.to[0])<q.half[0]&&Math.abs(z-q.to[1])<q.half[1]);
 const key=road?'route':pad?'pad':nearStream?'designated-ravine':y<-.045?'below-walk-level':slope<=.65?'gentle-turf':slope<=.95?'moderate-turf':edge?'steep-rim':'steep-interior';
 for(const k of ['all-top',key,...(core?['actual-pad-core']:[]),...(slope<=(['F','G'].includes(id)?.65:.95)&&y>=-.045&&!wet?['visually-walkable']:[]),...(wet?['intentional-water']:[]),...(slope<=.65&&y>=-.045?['gentle-all']:[])]){const a=A(k);a.area+=weight;a.samples++;if(bad){a.failedArea+=weight;a.failed++;}}
 if(bad&&key!=='designated-ravine'&&key!=='below-walk-level'&&fails.length<4500)fails.push({x:+x.toFixed(3),z:+z.toFixed(3),y:+y.toFixed(3),slope:+slope.toFixed(3),raw:raw==null?null:+raw.toFixed(3),key,edge});
}
for(let i=0;i<b.topCount*3;i+=3){
 const a=p3(ix[i]),bb=p3(ix[i+1]),c=p3(ix[i+2]),n=bb.clone().sub(a).cross(c.clone().sub(a)),area=Math.abs(n.y)*.5,slope=Math.hypot(n.x,n.z)/Math.abs(n.y);
 const N=Math.max(2,Math.ceil(area/.004));for(let j=0;j<N;j++){let u=random(),w=random();if(u+w>1){u=1-u;w=1-w;}const p=a.clone().addScaledVector(bb.clone().sub(a),u).addScaledVector(c.clone().sub(a),w);probe(p,slope,area/N);}
}
for(const a of Object.values(stats))a.failPercent=100*a.failedArea/a.area;
let cliffAttempts=0,cliffBlocked=0,voidAttempts=0,voidBlocked=0,voidGhost=0;
if(['F','G'].includes(id)){
 for(const q of fails){if(q.key==='gentle-turf'||q.key==='route'||support.height(q.x,q.z)!==null||support.topSurface(q.x,q.z)===null)continue;
  for(let j=0;j<12;j++){const a=j*Math.PI/6,x=q.x+Math.cos(a)*.18,z=q.z+Math.sin(a)*.18;if(support.height(x,z)===null)continue;cliffAttempts++;if(support.blocksNativeCliff(q.x,q.z,x,z))cliffBlocked++;break;}
 }
 const inside=(x,z)=>{let q=false;for(let i=0,j=D.outline.length-1;i<D.outline.length;j=i++){const a=D.outline[i],b=D.outline[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])q=!q;}return q;};
 for(const [a,b] of outline){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
  for(const sign of [-1,1]){const nx=-dz/L*sign,nz=dx/L*sign,x=mx+nx*.08,z=mz+nz*.08,ox=mx-nx*.13,oz=mz-nz*.13;if(inside(x,z)||!inside(ox,oz)||support.height(ox,oz)===null)continue;voidAttempts++;if(support.blocksNativeCliff(x,z,ox,oz))voidBlocked++;if(support.height(x,z)!==null||support.topSurface(x,z)!==null)voidGhost++;}
 }
}
if(['F','G'].includes(id)&&(cliffAttempts!==cliffBlocked||voidBlocked||voidGhost||stats['visually-walkable'].failed||stats['actual-pad-core'].failed||stats.route.failed))process.exitCode=1;
console.log(JSON.stringify({variant:id,cliffAttempts,cliffBlocked,voidAttempts,voidBlocked,voidGhost,actualSurface:base.children[0].name,topTriangles:b.topCount,stats,failExamples:fails},null,2));
