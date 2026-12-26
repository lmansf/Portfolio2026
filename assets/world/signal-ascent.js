// The Village replaces Signal Ascent's heightfield with actual solid
// terrace polygons and a continuous clipped road corridor mesh.
import * as T from './vendor/three.module.min.js';
import {villageSurfaceTexture,villageMasonry} from './keeper-village-art.js';
import {makeVillageGreybox,villageRoutes,villagePaths} from './signal-village-geometry.js';
export const chapterHeights={quack:.32,robot:.55,factory:.80,library:1.35,lighthouse:3.45};
export const ascentPaths=villageRoutes.map(r=>r.p);
export const paths=villagePaths;
export function makeSignalAscentGeometry(){
 const geometry=makeVillageGreybox({includeSkirt:false});return {geometry,samples:geometry.attributes.position.count,triangles:geometry.index.count/3};
}
export function greyTerrain(base){
 const top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeSignalAscentGeometry();if(!top)throw Error('Village requires actual rendered terrain');
 top.geometry.dispose();top.geometry=m.geometry;top.material=new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',map:villageSurfaceTexture(),side:T.DoubleSide});top.name='SignalAscentTerrain';base.add(villageMasonry(m.geometry));
 base.traverse(o=>{if(/^(OuterGrass|RimTufts|CliffRoots)$/.test(o.name)&&o.isInstancedMesh)o.count=0;});
}
