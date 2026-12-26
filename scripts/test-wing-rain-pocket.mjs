import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
import {buildWingTerrain} from '../assets/world/home-wing-terrain.js';
import {createRhinoHabitat} from '../assets/world/home-wing-rhino-habitat.js';
const s=buildWingTerrain().support,h=createRhinoHabitat(s);let g;
h.land.traverse(m=>{if(m.isMesh)g=m.geometry;});
const p=g.attributes.position,r=h.budgets.near.water,start=g.drawRange.count-3*r;
let samples=0,missing=0,min=Infinity,max=-Infinity,area=0,walkMissing=0;
assert(r>0);
for(let i=start;i<g.drawRange.count;i+=3){
 const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2);
 assert(Math.abs(a.y-b.y)<1e-6&&Math.abs(a.y-c.y)<1e-6);
 area+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;
 for(let j=0;j<=4;j++)for(let k=0;k<=4-j;k++){
  const q=a.clone().multiplyScalar(1-(j+k)/4).addScaledVector(b,j/4).addScaledVector(c,k/4),y=s.surface(q.x,q.z);
  samples++;if(s.height(q.x,q.z)===null)walkMissing++;
  if(y===null)missing++;else{min=Math.min(min,q.y-y);max=Math.max(max,q.y-y);}
 }
}
assert.equal(missing,0);assert.equal(walkMissing,0);assert(min>=-0.0005);assert(max<0.075);assert(area>.5&&area<.8);
let ringMin=Infinity;for(let i=0;i<180;i++){const a=i*2*Math.PI/180,x=36.45+.80*.76*Math.cos(a),z=22.06+.76*.76*Math.sin(a);ringMin=Math.min(ringMin,s.surface(x,z));}assert(ringMin>.095);
console.log({triangles:r,area,samples,missing,walkMissing,min,max,ringMin});
