import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
import {MeshoptDecoder} from '../assets/world/vendor/jsm/libs/meshopt_decoder.module.js';
import {AI_SOLID_COLS} from '../assets/world/ai-solid-footprints.js';
import {RELAY_MINIS,stations} from '../assets/world/ai-terrace-layout.js';
await MeshoptDecoder.ready;
// Decode the actual shipped meshopt/raw GLB position accessors and child
// transforms without a GPU/browser. Root translations and scales are
// excluded: the world replaces them at authored station placement.
function decode(file){
 const b=fs.readFileSync(new URL('../assets/world/models/'+file+'.glb',import.meta.url)),len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len).toString()),data=b.subarray(28+len);
 function positions(id){
  const a=j.accessors[id],v=j.bufferViews[a.bufferView],e=v.extensions?.EXT_meshopt_compression;
  const raw=e?new Uint8Array(e.count*e.byteStride):data.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  if(e)MeshoptDecoder.decodeGltfBuffer(raw,e.count,e.byteStride,data.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);
  const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),stride=v.byteStride||e?.byteStride||12;
  return Array.from({length:a.count},(_,i)=>{const k=(a.byteOffset||0)+i*stride;return [dv.getFloat32(k,true),dv.getFloat32(k+4,true),dv.getFloat32(k+8,true)]});
 }
 function walk(i,parent,points,includeRoot=true){
  const n=j.nodes[i],local=includeRoot?(n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])))):new T.Matrix4(),m=parent.clone().multiply(local),p=new T.Vector3();
  if(n.mesh!==undefined)for(const prim of j.meshes[n.mesh].primitives)for(const q of positions(prim.attributes.POSITION)){p.set(...q).applyMatrix4(m);points.push(p.toArray());}
  for(const child of n.children||[])walk(child,m,points);
 }
 return name=>{const i=j.nodes.findIndex(n=>n.name===name);assert(i>=0,name+' missing mesh');const points=[];walk(i,new T.Matrix4(),points,false);return points;};
}
const props=decode('props'),archive=decode('learning-archive'),beacon=decode('knowledge-beacon'),emberstone=decode('emberstone-beacon');
let count=0;
function check(name,points,scaleY,cols){
 const low=points.filter(p=>p[1]*scaleY<=.55),bounds=[Math.min(...low.map(p=>p[0])),Math.min(...low.map(p=>p[2])),Math.max(...low.map(p=>p[0])),Math.max(...low.map(p=>p[2]))];
 for(const [x,,z]of low)assert(cols.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<=r+1e-5),name+' actual low vertex uncovered at '+[x,z]);
 count+=low.length;console.log(name,low.length,'actual vertices covered, local bounds',bounds.map(v=>v.toFixed(4)));
}
check('Learning Archive',archive('LearningArchiveOpaque'),stations.find(s=>s.id==='learning-labs').scale,AI_SOLID_COLS.library);
check('Knowledge Beacon',beacon('BeaconOpaque'),stations.find(s=>s.id==='lighthouse').scale*.73,AI_SOLID_COLS.lighthouse);
check('Emberstone Beacon',emberstone('BeaconOpaque'),stations.find(s=>s.id==='lighthouse').scale*.73,AI_SOLID_COLS.lighthouse);
for(const [key,name]of Object.entries({factory:'AiFactoryStation',learning:'AiLearningStation',quack:'AiQuackStation',lighthouse:'AiLighthouseStation'}))check(name,props(name),RELAY_MINIS[key].scale,AI_SOLID_COLS[key+'Relay']);
console.log('PASS all',count,'actual solid low-band vertices across six shipped GLB models');
