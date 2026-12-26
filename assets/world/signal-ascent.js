// The Village replaces Signal Ascent's heightfield with actual solid
// terrace polygons and a continuous clipped road corridor mesh.
import * as T from './vendor/three.module.min.js';
import {villageSurfaceTexture,villageMasonry} from './keeper-village-art.js';
import {keeperStoryMaterials,keeperTheme,keeperSingleTerrainMaterial} from './keeper-story-surfaces.js';
import {TERRAIN_DATA} from './keeper-terrain-data.js';
import {coastStudy,coastGreybox} from './coast-greybox.js';
function bakedTerrain(){const decode=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer);},g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(decode(TERRAIN_DATA.position,Float32Array),3));const palette=decode(TERRAIN_DATA.colorPalette,Float32Array),ci=decode(TERRAIN_DATA.colorIndices,Uint16Array),c=new Float32Array(ci.length*3);for(let i=0;i<ci.length;i++){const j=ci[i]*3;c[i*3]=palette[j];c[i*3+1]=palette[j+1];c[i*3+2]=palette[j+2];}g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(decode(TERRAIN_DATA.uv,Float32Array),2));g.setIndex(new T.BufferAttribute(decode(TERRAIN_DATA.index,TERRAIN_DATA.indexBytes===2?Uint16Array:Uint32Array),1));for(const v of TERRAIN_DATA.groups)g.addGroup(v.start,v.count,v.materialIndex);g.computeVertexNormals();return g;}
import {makeVillageGreybox,villageRoutes,villagePaths} from './signal-village-geometry.js';
export const chapterHeights={quack:.32,robot:.55,factory:.80,library:1.35,lighthouse:3.45};
export const ascentPaths=villageRoutes.map(r=>r.p);
export const paths=villagePaths;
export function makeSignalAscentGeometry(story=false){
 const geometry=story&&(typeof location==='undefined'||new URLSearchParams(location.search).get('keeperTerrain')!=='source')?bakedTerrain():makeVillageGreybox({includeSkirt:false,story});return {geometry,samples:geometry.attributes.position.count,triangles:geometry.index.count/3};
}
export function greyTerrain(base,{phone=false}={}){
 if(coastStudy()){coastGreybox(base);return;}
 const story=new URLSearchParams(location.search).get('keeperDirection')!=='legacy',top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeSignalAscentGeometry(story);if(!top)throw Error('Village requires actual rendered terrain');
 top.geometry.dispose();top.geometry=m.geometry;top.name='SignalAscentTerrain';if(story){const one=phone&&!['off','legacy'].includes(new URLSearchParams(location.search).get('keeperBatch'))?keeperSingleTerrainMaterial(top.geometry,keeperTheme()):null;top.material=one||keeperStoryMaterials(keeperTheme());top.userData.storyGround=true;top.userData.keeperSingleTerrain=!!one;}else{top.material=new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',map:villageSurfaceTexture(),side:T.DoubleSide});base.add(villageMasonry(m.geometry,{phone}));}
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
