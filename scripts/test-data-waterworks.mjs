// Exact F native geometry audit. New water should never paint across a route,
// vertically float the pool above shoreline, or leave its stone course unsupported.
import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_F as b} from '../assets/world/data-morphology-F-mesh.js';
import {DATA_MORPHOLOGY_PLANS as P} from '../assets/world/data-morphology-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {waterworksPlan,waterworksWater,waterworksDetails} from '../assets/world/data-waterworks.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(dec(b.positions,Float32Array),3));g.setIndex(new T.BufferAttribute(dec(b.faces,Uint16Array),1));
const S=makeHomeTurfSupport(g,{maxSlope:.65,firmNativeTop:true,authoritativeTopCount:b.topCount}),W=waterworksPlan(P.F,S.surface),D=waterworksDetails(P.F,S.surface),parent=new T.Group(),mesh=waterworksWater(P.F,S.surface,parent);
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
const routes=P.F.routes.flatMap(r=>r.p.slice(1).map((b,i)=>({a:r.p[i],b,w:r.kind==='main'?.73:r.kind==='dock'?.60:.64}))),bad=[],levels=W.sections.map(q=>q.level),rows=W.sections.flatMap(q=>q.rows);let shoreAir=0,wetWalk=0,wetDeep=0,wetLane=0,waterProbes=0,rockAnchors=0,plantAnchors=0,minClear=99;
for(const r of rows)for(let i=0;i<=16;i++){const x=r.left+(r.right-r.left)*i/16,z=r.z,y=S.surface(x,z),h=S.height(x,z);waterProbes++;if(y==null){shoreAir++;continue;}if(h!=null){wetWalk++;if(r.level-y>.18)wetDeep++;}if(routes.some(t=>seg(x,z,t.a,t.b)<t.w))wetLane++;}
for(const q of D.blocks){const y=S.surface(q.x,q.z);if(y!=null&&q.y<=y+.003&&q.top>y)rockAnchors++;else bad.push(q);for(const r of routes)minClear=Math.min(minClear,seg(q.x,q.z,r.a,r.b)-r.w-q.r);}
for(const q of D.plants)if(Math.abs(S.surface(q.x,q.z)-q.y)<1e-6)plantAnchors++;else bad.push(q);
let joins=[];for(let i=1;i<W.sections.length;i++){const a=W.sections[i-1].rows.at(-1),b=W.sections[i].rows[0];joins.push(Math.min(a.right,b.right)-Math.max(a.left,b.left));}
console.log(JSON.stringify({levels,rows:rows.length,joins,waterTriangles:mesh.triangles,waterProbes,shoreAir,wetWalk,wetDeep,wetLane,blocks:D.blocks.length,sills:D.blocks.filter(q=>q.kind==='sill').length,bank:D.blocks.filter(q=>q.kind==='bank').length,garden:D.blocks.filter(q=>q.kind==='garden').length,rockAnchors,plants:D.plants.length,plantAnchors,minClear,bad},null,2));
if(levels.some((y,i)=>i&&y>=levels[i-1])||joins.some(x=>x<=0)||wetLane||shoreAir||bad.length||minClear<0)process.exitCode=1;
