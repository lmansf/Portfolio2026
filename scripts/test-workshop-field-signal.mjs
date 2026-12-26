import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
import {bakeWorkshopFieldMaterial} from '../assets/world/workshop-field-material.js';
const atlas=bakeWorkshopFieldMaterial();assert.equal(atlas.size,512);assert.equal(atlas.summary.length,16);assert.equal(atlas.highSamples,774400);assert(atlas.summary.every(x=>x.normalRange>0&&x.roughHi>=x.roughLo));
// Real scene geometry from the new shell and the original live scope; a
// minimal synthetic canvas supplies the scope texture without a browser.
const grad={addColorStop(){}};const ctx=new Proxy({}, {get(o,k){if(k in o)return o[k];return k.includes('Gradient')?()=>grad:()=>{};}});
globalThis.document={createElement(){return {width:128,height:80,getContext(){return ctx}}}};globalThis.matchMedia=()=>({matches:false});globalThis.location={search:'?codeowl'};
const {fieldSignalShed}=await import('../assets/world/workshop-slice.js');const {buildShedInterior}=await import('../assets/world/twilight.js');
const shed=new T.Group(),shell=new T.Group();shell.name='WorkshopShed';shed.add(shell);const door=new T.Mesh(new T.BoxGeometry(.2,.5,.03));door.name='ShedDoorPlanks';shell.add(door);const interior=buildShedInterior();shed.add(interior);const screen=interior.getObjectByName('ShedScopeScreen'),pos=screen.position.clone(),rot=screen.rotation.clone(),cycle=interior.userData.cycleScope;fieldSignalShed(shed);shed.updateMatrixWorld(true);
assert.equal(screen.position.distanceTo(pos),0);assert.equal(screen.rotation.y,rot.y);assert.equal(screen.userData.toy,'scope');assert.equal(interior.userData.cycleScope,cycle);assert.equal(cycle(),'WIFI · CSI');assert.equal(cycle(),'OURA · BLE');assert.equal(door.parent,shed);
let n=0,t=0,mat=0;shed.traverse(m=>{if(m.isMesh){n++;let g=m.geometry;t+=(g.index?.count??g.attributes.position.count)/3;if(m.material?.normalMap){mat++;assert(g.attributes.uv);assert.equal(g.attributes.uv.count,g.attributes.position.count);assert.equal(m.material.map.image.width,512);assert.equal(m.material.roughnessMap,m.material.metalnessMap);}const p=g.attributes.position;for(let i=0;i<p.count;i++)assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));}});assert.equal(mat,4);
const ray=new T.Raycaster(),p=screen.getWorldPosition(new T.Vector3()),normal=new T.Vector3(0,0,1).applyQuaternion(screen.getWorldQuaternion(new T.Quaternion()));ray.set(p.clone().addScaledVector(normal,.25),normal.clone().negate());assert.equal(ray.intersectObject(shed,true)[0].object,screen,'actual live scope must be the first hit in the opening');
console.log(JSON.stringify({meshes:n,triangles:t,pbrBatches:mat,highSamples:atlas.highSamples,scopeFirstHit:true,existingScreenTransformAndCyclePreserved:true}));
