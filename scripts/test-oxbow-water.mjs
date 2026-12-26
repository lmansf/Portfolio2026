// Exact independent native source and physically supported downstream water.
import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_OXBOW_MESH as M} from '../assets/world/data-oxbow-mesh.js';
import {DATA_MORPHOLOGY_MESH_J as J} from '../assets/world/data-morphology-J-mesh.js';
import {oxbowWater,oxbowBedAt,oxbowWet} from '../assets/world/data-oxbow-terrain.js';
import {DATA_OXBOW_PLAN as P} from '../assets/world/data-oxbow-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const v=dec(M.positions,Float32Array),f=dec(M.faces,Uint16Array),ov=dec(J.positions,Float32Array),of=dec(J.faces,Uint16Array);
const vertex=(v,i)=>Array.from(v.subarray(i*3,i*3+3)),key=(v,q)=>q.map(i=>vertex(v,i).join(',')).sort().join('|');
const top=new Set();for(let i=0;i<M.topCount*3;i+=3)top.add(key(v,[...f.subarray(i,i+3)]));
let exact=0,protectedN=0;for(let i=0;i<J.reservoirBridgeStart*3;i+=3){const q=[...of.subarray(i,i+3)],p=q.map(i=>vertex(ov,i));if(p.every(([x,y,z])=>x>=2.95&&x<=6.55&&z>=-6.8&&z<=-.2)){protectedN++;if(top.has(key(ov,q)))exact++;}}
let oldBridge=0;for(let i=J.reservoirBridgeStart*3;i<J.topCount*3;i+=3)if(top.has(key(ov,[...of.subarray(i,i+3)])))oldBridge++;
const parent=new T.Group(),report=oxbowWater(parent),m=parent.children[0],pos=m.geometry.attributes.position;let rise=0,lo=Infinity,hi=-Infinity,last=Infinity;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),h=oxbowBedAt(x,z),depth=y-h;if(h==null)throw Error('water unsupported');lo=Math.min(lo,depth);hi=Math.max(hi,depth);if(i%5===2){if(y>last+1e-6)rise++;last=y;}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(f,1));const terrain=makeHomeTurfSupport(g,{firmNativeTop:true,authoritativeTopCount:M.topCount,maxSlope:.65});
function inside(x,z,poly){let out=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])out=!out;}return out;}
let voidSamples=0,ghost=0;for(let z=-32;z<32;z+=.35)for(let x=-34;x<28;x+=.35)if(P.outlineHoles.some(h=>inside(x,z,h)&&[[-.17,0],[.17,0],[0,-.17],[0,.17]].every(([dx,dz])=>inside(x+dx,z+dz,h)))){voidSamples++;if(terrain.height(x,z)!=null)ghost++;}
const result={exact,protectedN,oldBridge,water:report,rise,depth:[lo,hi],voidSamples,ghost,top:M.topCount,triangles:M.report.faces};console.log(JSON.stringify(result,null,2));if(exact!==protectedN||oldBridge!==J.reservoirBridgeFaces||report.missing||rise||lo<.006||hi>.18||ghost)process.exitCode=1;
