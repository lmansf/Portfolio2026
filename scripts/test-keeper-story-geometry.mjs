// Story surface study: the visible physical support stays unchanged, and
// every connected paver triangle uses the same measured world UV chart.
import assert from 'node:assert/strict';
import {makeVillageGreybox,villageRoutes} from '../assets/world/signal-village-geometry.js';
import {makeSignalAscentGeometry} from '../assets/world/signal-ascent.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const original=makeVillageGreybox({includeSkirt:false}),story=makeVillageGreybox({includeSkirt:false,story:true});
const A=makeHomeTurfSupport(original,{maxSlope:.65,worldEdgeTolerance:2e-6}),B=makeHomeTurfSupport(story,{maxSlope:.65,worldEdgeTolerance:2e-6});let probes=0,mismatch=0,maxDelta=0;
for(let x=-12;x<=15;x+=.075)for(let z=-18;z<=9;z+=.075){const a=A.height(x,z),b=B.height(x,z);probes++;if((a===null)!==(b===null))mismatch++;if(a!==null&&b!==null)maxDelta=Math.max(maxDelta,Math.abs(a-b));}
assert.equal(mismatch,0,'story surface changed physical support');assert(maxDelta<1e-6,'story surface changed rendered walk height');
assert.equal(story.groups.length,3,'three shared material roles');assert.equal(story.groups.reduce((n,g)=>n+g.count,0),story.index.count,'all face groups accounted for');
const p=story.attributes.position,uv=story.attributes.uv,road=story.groups.find(g=>g.materialIndex===1),wall=story.groups.find(g=>g.materialIndex===2);
let uvError=0,wallError=0;for(let i=road.start;i<road.start+road.count;i++){const j=story.index.getX(i),scale=story.userData.paverRoles[j]===2?2.15:3.2;uvError=Math.max(uvError,Math.abs(uv.getX(j)-p.getX(j)/scale),Math.abs(uv.getY(j)-p.getZ(j)/scale));}
for(let i=wall.start;i<wall.start+wall.count;i++){const j=story.index.getX(i);wallError=Math.max(wallError,Math.abs(uv.getY(j)-p.getY(j)/1.75));}
assert(uvError<1e-6,'semantic paving charts must remain world-metric and continuous');const baked=makeSignalAscentGeometry(true).geometry;for(const k of ['position','color','uv'])assert.deepEqual(baked.attributes[k].array,story.attributes[k].array,'baked terrain changed '+k);assert.deepEqual(baked.index.array,story.index.array,'baked terrain topology changed');assert(wallError<1e-6,'wall chart V must be actual measured height');
let routeSamples=0,missing=0,peak=0;
for(const r of villageRoutes)for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/.06);for(const side of [-.70,-.50,0,.50,.70]){let prev=null;for(let k=0;k<=n;k++){const u=k/n,x=a[0]+dx*u-dz/L*side,z=a[1]+dz*u+dx/L*side,y=B.height(x,z);routeSamples++;if(y===null){missing++;prev=null;continue;}if(side===0&&prev!==null)peak=Math.max(peak,Math.abs(y-prev)/(L/n));prev=y;}}}
assert.equal(missing,0,'road/shoulder support lost');assert(peak<.28,'road center grade changed');
console.log({pass:true,probes,mismatch,maxDelta,triangles:story.index.count/3,vertices:story.attributes.position.count,bakedExact:true,oldTriangles:original.index.count/3,groups:story.groups.length,paverUvError:uvError,wallUvError:wallError,routeSamples,missing,peak});
