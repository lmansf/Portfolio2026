// Original geometry stays complete for physical support and all ray picks.
// One dynamic indexed render draw admits only conservative world-space
// frustum cells; no screen-space object removal, no extra material calls.
import * as T from './vendor/three.module.min.js';
export function keeperSpatialEnabled(){return typeof location!=='undefined'&&new URLSearchParams(location.search).get('keeperSpatial')==='on';}
export function installKeeperSpatialDraw(mesh,{cell=6,margin=.18}={}){
 if(!mesh?.isMesh||mesh.keeperFullGeometry||Array.isArray(mesh.material))return false;
 const geo=mesh.geometry,p=geo.attributes.position,ix=geo.index,n=ix?.count||p.count;if(n<3)return false;
 // Immutable geometry view shares the exact original position/normal/UV
 // attributes. It is never rendered separately; every existing raycast
 // uses it synchronously, so camera collision and gameplay cannot lose a
 // triangle when a render cell is outside the viewing frustum.
 const full=new T.BufferGeometry();for(const [k,a]of Object.entries(geo.attributes))full.setAttribute(k,a);if(ix)full.setIndex(ix);for(const g of geo.groups)full.addGroup(g.start,g.count,g.materialIndex);full.setDrawRange(geo.drawRange.start,geo.drawRange.count);full.computeBoundingSphere();full.computeBoundingBox();
 const map=new Map(),v=new T.Vector3();for(let i=0;i<n;i+=3){const ids=[0,1,2].map(k=>ix?ix.getX(i+k):i+k),cx=(p.getX(ids[0])+p.getX(ids[1])+p.getX(ids[2]))/3,cz=(p.getZ(ids[0])+p.getZ(ids[1])+p.getZ(ids[2]))/3,key=Math.floor(cx/cell)+','+Math.floor(cz/cell);let c=map.get(key);if(!c){c={box:new T.Box3(),indices:[]};map.set(key,c);}for(const j of ids)c.box.expandByPoint(v.fromBufferAttribute(p,j));c.indices.push(...ids);}
 const cells=[...map.values()],Index=p.count>65535?Uint32Array:Uint16Array,buffer=new Index(n),attr=new T.BufferAttribute(buffer,1).setUsage(T.DynamicDrawUsage);let offset=0;for(const c of cells){c.indices=new Index(c.indices);buffer.set(c.indices,offset);offset+=c.indices.length;}geo.setIndex(attr);geo.setDrawRange(0,n);
 Object.defineProperty(mesh,'keeperFullGeometry',{value:full,enumerable:false});
 const originalRaycast=mesh.raycast;mesh.raycast=function(rc,hits){const old=this.geometry;this.geometry=full;try{return originalRaycast.call(this,rc,hits);}finally{this.geometry=old;}};
 const matrix=new T.Matrix4(),frustum=new T.Frustum(),box=new T.Box3(),visible=new Uint8Array(cells.length).fill(1);let admitted=n;const before=mesh.onBeforeRender;mesh.userData.keeperSpatial={cells:cells.length,visible:cells.length,triangles:n/3,total:n/3,changes:0};
 mesh.onBeforeRender=function(renderer,scene,camera,geometry,material,group){before.call(this,renderer,scene,camera,geometry,material,group);frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let changed=false,visibleCount=0;for(let i=0;i<cells.length;i++){box.copy(cells[i].box).applyMatrix4(this.matrixWorld).expandByScalar(margin);const yes=frustum.intersectsBox(box)?1:0;if(visible[i]!==yes){visible[i]=yes;changed=true;}visibleCount+=yes;}if(!changed)return;admitted=0;for(let i=0;i<cells.length;i++)if(visible[i]){buffer.set(cells[i].indices,admitted);admitted+=cells[i].indices.length;}attr.clearUpdateRanges?.();if(admitted)attr.addUpdateRange?.(0,admitted);attr.needsUpdate=true;geo.setDrawRange(0,admitted);const s=this.userData.keeperSpatial;s.visible=visibleCount;s.triangles=admitted/3;s.changes++;};
 return true;
}
