import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
const variant=process.env.WORKSHOP_SPACE;
assert(['A','B'].includes(variant));
const grad={addColorStop(){}};
const ctx=new Proxy({}, {get(o,k){if(k in o)return o[k];return k.includes('Gradient')?()=>grad:()=>{};}});
globalThis.document={createElement(){return {width:128,height:80,getContext(){return ctx}}}};
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:'?nomodels&workshopSpace='+variant+'&workshopCraft=receiver'};
const {fieldServiceYard}=await import('../assets/world/workshop-slice.js');
const {spaceMesh,WS_SPACE,translateSpaceObject}=await import('../assets/world/workshop-spacious.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
const {WS_TOWER}=await import('../assets/world/workshop-switchback.js');
const terrain=makeHomeTurfSupport(spaceMesh().geometry,{maxSlope:.65});
const rootA=new T.Group(),rootB=new T.Group(),a=fieldServiceYard(rootA,false),b=fieldServiceYard(rootB,true),def=fieldServiceYard(new T.Group());
assert.deepEqual(a.userData.colliders,b.userData.colliders);
assert.deepEqual(a.position.toArray(),b.position.toArray());
for(const g of [a,b,def]){translateSpaceObject(g,'repair');g.updateMatrixWorld(true);}
const board=group=>{
 const meshes=group.children.filter(x=>x.isMesh);assert.equal(meshes.length,1);
 const mesh=meshes[0],p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,uv=mesh.geometry.attributes.uv;let min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity),minimum=Infinity,deg=0,lower=[];
 for(let i=0;i<p.count;i++){
  const pt=[p.getX(i),p.getY(i),p.getZ(i)];assert(pt.every(Number.isFinite));assert([n.getX(i),n.getY(i),n.getZ(i),uv.getX(i),uv.getY(i)].every(Number.isFinite));
  assert(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1);
  for(let j=0;j<3;j++){min[j]=Math.min(min[j],pt[j]);max[j]=Math.max(max[j],pt[j]);}
  if(i%3===2){const u=new T.Vector3().fromBufferAttribute(p,i-2),v=new T.Vector3().fromBufferAttribute(p,i-1),w=new T.Vector3().fromBufferAttribute(p,i),area=v.sub(u).cross(w.sub(u)).length()*.5;minimum=Math.min(minimum,area);if(area<1e-10)deg++;}
  if(pt[1]<2.25)lower.push(pt.join(','));
 }
 assert.equal(deg,0);assert(mesh.material.normalMap&&mesh.material.roughnessMap===mesh.material.metalnessMap);assert(mesh.userData.noCollide);
 const bounds=new T.Box3().setFromObject(group);
 return {triangles:p.count/3,min,max,minimum,lower:lower.sort(),bounds:[bounds.min.toArray(),bounds.max.toArray()],mesh};
};
const q=board(a),r=board(b),d=board(def);
assert.equal(r.triangles,d.triangles,'flag must activate same candidate');
assert.equal(q.mesh.material,r.mesh.material,'reuse all existing textures');
assert.deepEqual(q.lower,r.lower,'native existing yard and truss below receiver remain exact');
assert(r.min[0]>=q.min[0]-.0001&&r.max[0]<=q.max[0]+.0001&&r.min[2]>=q.min[2]-.0001&&r.max[2]<=q.max[2]+.0001,'overall footprint must not expand');
assert(r.max[1]<=q.max[1]+.0001,'original height envelope must not expand');
assert(r.triangles-q.triangles<=1800);
const [tx,tz]=WS_TOWER,delta=WS_SPACE.courts.repair.delta,tower=[tx+delta[0],tz+delta[2]];
const pos=r.mesh.geometry.attributes.position;
const localTower=[tower[0]-b.position.x,tower[1]-b.position.z];let maxRadial=0;
for(let i=0;i<pos.count;i++)if(pos.getY(i)>2.25)maxRadial=Math.max(maxRadial,Math.hypot(pos.getX(i)-localTower[0],pos.getZ(i)-localTower[1]));
assert(maxRadial<.58,'new upper assembly must fit inside original mast collision circle');
let support=0;
for(let i=0;i<24;i++){
 const t=i*Math.PI/12,x=tower[0]+.64*Math.cos(t),z=tower[1]+.64*Math.sin(t),y=terrain.height(x,z);assert(y!=null,'tower foundation unsupported');support++;
}
console.log(JSON.stringify({variant,triangles:{control:q.triangles,receiver:r.triangles,delta:r.triangles-q.triangles},draws:1,newTextures:0,corners:{control:q.bounds,candidate:r.bounds},lowerVerticesExactlyRetained:q.lower.length,identicalColliderEnvelopes:4,supportedFoundationSamples:support,minimumTriangleArea:r.minimum,maxUpperRadius:maxRadial},null,2));
