// The Village replaces Signal Ascent's heightfield with actual solid
// terrace polygons and a continuous clipped road corridor mesh.
import * as T from './vendor/three.module.min.js';
import {villageSurfaceTexture,villageMasonry} from './keeper-village-art.js';
import {keeperStoryMaterials,keeperTheme} from './keeper-story-surfaces.js';
import {makeVillageGreybox,villageRoutes,villagePaths} from './signal-village-geometry.js';
export const chapterHeights={quack:.32,robot:.55,factory:.80,library:1.35,lighthouse:3.45};
export const ascentPaths=villageRoutes.map(r=>r.p);
export const paths=villagePaths;
export function makeSignalAscentGeometry(story=false){
 const geometry=makeVillageGreybox({includeSkirt:false,story});return {geometry,samples:geometry.attributes.position.count,triangles:geometry.index.count/3};
}
export function greyTerrain(base,{phone=false}={}){
 const story=new URLSearchParams(location.search).get('keeperDirection')!=='legacy',top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeSignalAscentGeometry(story);if(!top)throw Error('Village requires actual rendered terrain');
 top.geometry.dispose();top.geometry=m.geometry;top.name='SignalAscentTerrain';if(story){top.material=keeperStoryMaterials(keeperTheme());top.userData.storyGround=true;}else{top.material=new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',map:villageSurfaceTexture(),side:T.DoubleSide});base.add(villageMasonry(m.geometry,{phone}));}
 const retire=[];base.traverse(o=>{if(/^(OuterGrass|RimTufts)$/.test(o.name)&&o.isInstancedMesh)o.count=0;
 // The old merged cliff-root skirt is redundant with this village's solid
 // retaining foundation and native rock; preserve the actual rock silhouette.
 if(phone&&o.name==='CliffRoots'&&o.isMesh)retire.push(o);
 });retire.forEach(o=>o.parent?.remove(o));
 if(phone&&base.userData.underLod)for(const {object:o}of base.userData.underLod.levels){
  if(!o.isMesh||!o.material?.bumpMap)continue;const old=o.material,mat=old.clone();mat.bumpMap=null;
  if(Object.hasOwn(old,'onBeforeCompile'))mat.onBeforeCompile=old.onBeforeCompile;if(Object.hasOwn(old,'customProgramCacheKey'))mat.customProgramCacheKey=old.customProgramCacheKey;
  o.material=mat;
 }
}
