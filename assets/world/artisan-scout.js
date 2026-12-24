// Concept-first artisan saw-whet. Blender source: ray-conformed game
// retopology of the selected high sculpt, baked single albedo atlas,
// eight skin bones, physically unfolded wing and lid morphs, far LOD.
// This adapter preserves the world's existing animation/time/locomotion.
import * as THREE from './vendor/three.module.min.js';
import {gltfLoader} from './gltf.js';
let TEMPLATE=null;
export async function loadArtisanScout(){
 try {
  const loaded=await gltfLoader().loadAsync(new URL('./models/scout-artisan.glb',import.meta.url).href);
  const near=loaded.scene.getObjectByName('ScoutRig'),far=loaded.scene.getObjectByName('ScoutFarLOD');
  if(!near||!far||!near.getObjectByName('ScoutPlumage')?.isSkinnedMesh)throw new Error('Scout rig nodes absent');
  const ms=new Set();loaded.scene.traverse(o=>{
   if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;o.userData.noCollide=true;
   // Conservative painted fill preserves the baked plumage under dusk.
   // Same atlas/sample count; no extra lights or shader derivatives.
   for(const m of [].concat(o.material)){if(!m||ms.has(m))continue;ms.add(m);m.metalness=0;
    const prev=m.onBeforeCompile;
    m.onBeforeCompile=(s,r)=>{prev?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .16;')};
    m.customProgramCacheKey=()=> 'artisanScoutPaintedFill';
   }
  });
  TEMPLATE={near,far};return true;
 }catch(e){console.warn('Artisan scout could not load; using legacy owl.',e);return false;}
}
// Skeleton-aware clone, equivalent to the essential SkeletonUtils behavior.
// Each avatar gets independent bones and morphs, shared immutable geometry
// and atlas. Ordinary Object3D.clone alone would share the original rig.
function cloneSkin(src){
 const dst=src.clone(true),map=new Map();
 function pair(a,b){map.set(a,b);for(let i=0;i<a.children.length;i++)pair(a.children[i],b.children[i]);}pair(src,dst);
 for(const [a,b] of map)if(a.isSkinnedMesh){
  const sk=new THREE.Skeleton(a.skeleton.bones.map(x=>map.get(x)),a.skeleton.boneInverses.map(x=>x.clone()));
  b.bind(sk,a.bindMatrix.clone());b.bindMode=a.bindMode;
  if(a.morphTargetInfluences)b.morphTargetInfluences=a.morphTargetInfluences.slice();
  // Bounds account for wings extending beyond the rest pose. Mesh culling
  // cannot accidentally erase a flapping/turned scout at a screen edge.
  b.frustumCulled=false;
 }
 return dst;
}
export function buildArtisanScout(){
 if(!TEMPLATE)return null;
 const owl=new THREE.Group(),rig=new THREE.Group(),near=cloneSkin(TEMPLATE.near),far=TEMPLATE.far.clone(true),lod=new THREE.LOD();
 lod.name='ArtisanScoutLOD';rig.add(near);lod.addLevel(rig,0);lod.addLevel(far,11,.08);owl.add(lod);
 // Existing animation module drives familiar proxy handles. They are all
 // local to rig's identity coordinate frame; the actual Blender skeleton
 // has identical bind axes. Skinning retains attached ankles and smooth
 // neck transitions instead of moving disconnected geometry.
 const actual=n=>near.getObjectByName(n),neckBase=actual('NeckBase'),headBone=actual('Head'),wingBones=[actual('WingL'),actual('WingR')],footBones=[actual('FootL'),actual('FootR')];
 const neck=new THREE.Group(),head=new THREE.Group(),body=new THREE.Group();neck.name='ScoutNeckControl';neck.position.copy(neckBase.position);head.position.copy(headBone.position);neck.add(head);rig.add(neck,body);
 const wings=wingBones.map((b,i)=>{const p=new THREE.Group();p.position.copy(b.position);p.rotation.z=i?.14:-.14;rig.add(p);return p;});
 const wingRest=wings.map(p=>p.quaternion.clone().invert()),wingMeshes=[actual('ScoutWingL'),actual('ScoutWingR')];
 const feet=footBones.map((b,i)=>{const p=new THREE.Group();p.name=i?'ScoutFootRControl':'ScoutFootLControl';p.position.copy(b.position);p.userData={side:i?1:-1,home:p.position.clone()};rig.add(p);return p;});
 const lids=[new THREE.Group()];lids[0].rotation.x=-1.5;const blinkMesh=actual('ScoutPhysicalLids'),tail=actual('Tail'),q=new THREE.Quaternion(),identity=new THREE.Quaternion();
 let spread=0;
 const syncScout=()=>{
  // Two neck joints distribute the turn over a broad weighted neck and
  // shoulder. Bound the stylized look at 70° to avoid torsional pinching
  // in exceptionally sharp requested look targets.
  q.setFromEuler(new THREE.Euler(neck.rotation.x,THREE.MathUtils.clamp(neck.rotation.y,-1.18,1.18),neck.rotation.z,'XYZ'));
  neckBase.quaternion.copy(identity).slerp(q,.38);headBone.quaternion.copy(identity).slerp(q,.62).multiply(head.quaternion);
  for(let i=0;i<2;i++){
   wingBones[i].quaternion.copy(wings[i].quaternion).multiply(wingRest[i]);
   wingMeshes[i].morphTargetInfluences[0]=spread;
   footBones[i].position.copy(feet[i].position);footBones[i].quaternion.copy(feet[i].quaternion);
  }
 };
 const setScoutSpread=v=>{spread=THREE.MathUtils.clamp(v,0,1)};
 const setScoutBlink=v=>{blinkMesh.morphTargetInfluences[0]=THREE.MathUtils.clamp(v,0,1);lids[0].rotation.x=-1.5+v*1.85;};
 Object.assign(owl.userData,{rig,body,neck,head,wingL:wings[0],wingR:wings[1],eyes:[],lids,riggedFeet:feet,tail,lod,sculpted:true,artisanScout:true,naturalistScout:true,syncScout,setScoutSpread,setScoutBlink,scoutBones:{neckBase,headBone,wingBones,footBones,tail},scoutMeshes:{blinkMesh,wingMeshes,plumage:actual('ScoutPlumage')}});
 syncScout();return owl;
}
