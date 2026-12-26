import * as T from '../assets/world/vendor/three.module.min.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {DATA_OXBOW_MESH as M} from '../assets/world/data-oxbow-mesh.js';
import {DATA_OXBOW_PLAN as P} from '../assets/world/data-oxbow-plan.js';
const dec=(s,C)=>new C(Uint8Array.from(Buffer.from(s,'base64')).buffer),v=dec(M.positions,Float32Array),i=dec(M.faces,Uint16Array),g=new T.BufferGeometry();
g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(i,1));
const sup=makeHomeTurfSupport(g,{maxSlope:.65,firmNativeTop:true,authoritativeTopCount:M.topCount});
let samples=0,missing=[],shoulders=0,missShoulders=[];
for(const r of P.routes)for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/.08)),nx=-dz/(L||1),nz=dx/(L||1);for(let k=0;k<=n;k++){const t=k/n,x=a[0]+dx*t,z=a[1]+dz*t,y=sup.height(x,z);samples++;if(y==null)missing.push({r:r.id,j,x,z,raw:sup.topSurface(x,z)});for(const q of [-.55,.55]){shoulders++;if(sup.height(x+nx*q,z+nz*q)==null)missShoulders.push({r:r.id,j,x:x+nx*q,z:z+nz*q,raw:sup.topSurface(x+nx*q,z+nz*q)});}}}
const pads=[...P.stations.map(q=>({id:q.id,pos:q.pos,r:q.r*.8})),...Object.entries(P.cityWorld).map(([id,q])=>({id,pos:[...q.to,P.cityLevel],r:q.r*.8})),{id:'Park',pos:P.park,r:.7}];let padMissing=[];for(const p of pads)for(let k=0;k<64;k++){let a=k*Math.PI*2/64,x=p.pos[0]+p.r*Math.cos(a),z=p.pos[1]+p.r*Math.sin(a),y=sup.height(x,z);if(y==null||Math.abs(y-p.pos[2])>.18)padMissing.push({id:p.id,x,z,y,target:p.pos[2]});}
let publicArea=0,unsupportedTurf=0,fullTop=0;for(let z=-35;z<35;z+=.24)for(let x=-35;x<30;x+=.24){const y=sup.topSurface(x,z);if(y==null)continue;fullTop+=.24*.24;if(sup.height(x,z)!=null)publicArea+=.24*.24;else if(y>-.045)unsupportedTurf+=.24*.24;}
console.log(JSON.stringify({report:M.report,samples,missing:missing.length,missingFirst:missing.slice(0,30),shoulders,missShoulders:missShoulders.length,missShouldersFirst:missShoulders.slice(0,15),padMissing:padMissing.length,padMissingFirst:padMissing.slice(0,15),publicArea,fullTop,unsupportedTurf,maxExtent:sup.maxExtent},null,2));if(missing.length||padMissing.length)process.exitCode=1;
