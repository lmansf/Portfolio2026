import assert from 'node:assert/strict';
import {makeSignalAscentGeometry,ascentPaths,chapterHeights} from '../assets/world/signal-ascent.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const m=makeSignalAscentGeometry(),t=makeHomeTurfSupport(m.geometry,{maxSlope:.65}),rows=[];let min=Infinity,max=0,total=0,miss=0,centerPeak=0,centerMiss=0;
for(const [i,line]of ascentPaths.entries()){
 let peak=0,err=0,missing=0;
 for(let j=1;j<line.length;j++){const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/.06);for(const side of [-.50,0,.50]){let prev=null;for(let k=0;k<=n;k++){const u=k/n,x=a[0]+dx*u-dz/L*side,z=a[1]+dz*u+dx/L*side,y=t.height(x,z),target=a[2]+(b[2]-a[2])*u+.02;total++;if(y===null){missing++;miss++;if(side===0)centerMiss++;prev=null;continue;}err=Math.max(err,Math.abs(y-target));if(prev!==null){const slope=Math.abs(y-prev)/(L/n);peak=Math.max(peak,slope);if(side===0)centerPeak=Math.max(centerPeak,slope);}prev=y;min=Math.min(min,y);max=Math.max(max,y);}}}
 rows.push({path:i,slope:+peak.toFixed(3),targetError:+err.toFixed(3),unsupported:missing});
}
console.log({vertices:m.samples,triangles:m.triangles,low:min,high:max,total,unsupported:miss,centerMiss,centerPeak,rows});
assert.equal(centerMiss,0,'unsupported centerline samples');assert(centerPeak<.28,'centerline exceeds target ramp grade');assert(max>1.9,'summit elevation not achieved');
// V1 centerline proof is intentionally distinct from the full corridor gate.
// One shoulder sample near (4.30,4.25) is rejected by runtime .65 slope.
// Require zero center/shoulder rejections before release; do not hide it.
if(process.argv.includes('--release'))assert.equal(miss,0,'full-width shoulder remains unsupported');
