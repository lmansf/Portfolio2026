// Two optional real three-dimensional geology studies. Rock mantle is a solid
// closed mesh, with a traversable opening, welded/embedded into exact terrain.
// Its collision is not a top-down box: grounded feet have authored circles and
// flying bodies sweep against the real triangle surface.
import * as T from './vendor/three.module.min.js';
const rockMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide,emissive:0x29382f,emissiveIntensity:.09});
function meshOf(positions,faces,name){
 const color=[];for(const [x,y,z] of positions){const v=.5+.5*Math.sin(6.7*y+.68*x+.35*Math.sin(z*1.1));const c=new T.Color('#3f4946').lerp(new T.Color('#849084'),v*.42).multiplyScalar(.87+.10*Math.sin(2.4*x+3.5*z));color.push(c.r,c.g,c.b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions.flat(),3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(faces.flat());g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 const m=new T.Mesh(g,rockMat);m.name=name;m.userData.terrainCameraSolid=true;m.userData.workshopCaveSolid=true;return m;
}
// A closed annular arch slice: interior and exterior rings, endcaps, and two
// real foot soles. No opaque plane inside the open arch or artificial floor.
function arch(centers,heightAt,{inside=1.68,rise=2.8,thick=.52,name}){
 const M=14,positions=[],faces=[],colliders=[];
 for(let j=0;j<centers.length;j++){
  const [cx,cz]=centers[j],base=heightAt(cx,cz);if(base==null)throw Error('arch center unsupported');
  for(let side=0;side<2;side++)for(let i=0;i<=M;i++){
   const t=i*Math.PI/M,r=inside+(side?thick:0),wave=1+.045*Math.sin(i*1.7+j*.9),x=cx+r*Math.cos(t)*wave,z=cz+.055*Math.sin(i*1.3+j*.85),h=heightAt(x,z);
   if(h==null&&Math.sin(t)<.18)throw Error('arch foot unsupported '+[x,z]);
   const near=Math.max(0,1-Math.sin(t)*4),y=(base+(rise+(side?thick*.84:0))*Math.sin(t)+(side?.11:0))*(1-near)+((h??base)-.28)*near;
   positions.push([x,y,z]);
  }
  for(const sign of [-1,1])colliders.push([cx+sign*(inside+thick*.48),cz,thick*.58]);
 }
 const N=2*(M+1),idx=(j,s,i)=>j*N+s*(M+1)+i,quad=(a,b,c,d)=>faces.push([a,b,c],[a,c,d]);
 for(let j=0;j<centers.length-1;j++){
  for(let i=0;i<M;i++){quad(idx(j,0,i),idx(j+1,0,i),idx(j+1,0,i+1),idx(j,0,i+1));quad(idx(j,1,i+1),idx(j+1,1,i+1),idx(j+1,1,i),idx(j,1,i));}
  for(const i of [0,M])quad(idx(j,0,i),idx(j,1,i),idx(j+1,1,i),idx(j+1,0,i));
 }
 for(const j of [0,centers.length-1])for(let i=0;i<M;i++)quad(idx(j,0,i),idx(j,0,i+1),idx(j,1,i+1),idx(j,1,i));
 const m=meshOf(positions,faces,name);m.userData.colliders=colliders;return m;
}
// A naturally rooted fin, variable in height and thickness. The exposed
// strata shape a slot canyon instead of an arbitrary building wall.
function fin(points,heightAt,name){
 const positions=[],faces=[],colliders=[];const N=7;
 for(let j=0;j<points.length;j++){
  const [x,z,wx,wz,h]=points[j],base=heightAt(x,z);if(base==null)throw Error('fin base unsupported '+[x,z]);
  for(let k=0;k<N;k++){
   const a=k*Math.PI*2/N,px=x+Math.cos(a)*wx*(1+.08*Math.sin(j+k)),pz=z+Math.sin(a)*wz;
   const floor=heightAt(px,pz);if(floor==null)throw Error('fin perimeter unsupported '+[px,pz]);positions.push([px,floor-.22,pz]);
  }
  for(let k=0;k<N;k++){
   const a=k*Math.PI*2/N;positions.push([x+wx*.47*Math.cos(a)+.085*Math.sin(j),base+h*(.86+.12*Math.sin(a+j)),z+wz*.55*Math.sin(a)]);
  }
  for(let i=0;i<N;i++){const k=(i+1)%N,b=j*N*2;faces.push([b+i,b+k,b+N+k],[b+i,b+N+k,b+N+i]);}
  // Internal fins are distinct anchored boulders with a coherent overlapping
  // root profile. Each solid is individually closed (not a floating deco).
  for(let k=1;k<N-1;k++){const b=j*N*2;faces.push([b,b+k+1,b+k],[b+N,b+N+k,b+N+k+1]);}
  colliders.push([x,z,Math.max(wx,wz)*.95]);
 }
 const m=meshOf(positions,faces,name);m.userData.colliders=colliders;return m;
}
export function buildWorkshopGeode(form,heightAt){
 if(!['E','F'].includes(form))return null;const g=new T.Group();g.name='WorkshopNaturalForm';
 if(form==='E'){
  g.add(arch([[-1.00,-5.95],[-.91,-6.45],[-.83,-6.95],[-.76,-7.45],[-.66,-7.95],[-.62,-8.35]],heightAt,{inside:1.80,rise:3.1,thick:.52,name:'WorkshopGeodeVault'}));
  // Asymmetric opening at the upper threshold, visible ridge pointing into
  // the continuing terminal approach. Grounded rock mantel, not a dome roof.
  g.add(fin([[-2.75,-8.65,.58,.65,1.75],[-2.66,-9.37,.51,.58,1.15]],heightAt,'WorkshopGeodeLeftButtress'));
 }else{
  g.add(arch([[-1.42,-7.48],[-1.42,-7.94],[-1.39,-8.38]],heightAt,{inside:1.74,rise:2.85,thick:.55,name:'WorkshopFaultStoneBridge'}));
  g.add(fin([[-2.55,-5.04,.58,.66,2.1],[-2.83,-5.90,.59,.69,2.8],[-3.00,-6.72,.60,.70,2.4]],heightAt,'WorkshopFaultWestWall'));
  g.add(fin([[1.32,-5.16,.49,.60,1.9],[.90,-5.88,.50,.63,2.5],[.62,-6.64,.52,.66,2.3]],heightAt,'WorkshopFaultEastWall'));
 }
 // Real geologic courts sheltered from the wind; preserve Atlas's stage and
 // Key model footprints. Only construct where exact top supports every root.
 for(const [n,p] of [['ListeningBank',[[3.4,5.5,.55,.43,1.05],[4.28,5.1,.48,.43,.85]]],['KeyBank',[[6.45,-2.15,.39,.41,1.0]]]]){
  try{g.add(fin(p,heightAt,'Workshop'+n))}catch(e){if(!String(e).includes('unsupported'))throw e;}
 }
 return g;
}
const ray=new T.Raycaster(),origin=new T.Vector3(),direction=new T.Vector3(),box=new T.Box3(),cache=new WeakMap();
// Body sweep from old to new center against the exact closed rock, using a
// small capsule proxy of foot/head and horizontal shoulder offsets. No raywork
// for the ordinary world. Existing ground and camera physics remain native.
export function workshopRockHit(meshes,from,to){
 const len=direction.subVectors(to,from).length();if(!meshes.length||len<1e-8)return false;direction.multiplyScalar(1/len);
 const near=meshes.filter(m=>{let b=cache.get(m);if(!b){b=box.setFromObject(m).clone();cache.set(m,b);}return Math.max(from.x,to.x)+.25>=b.min.x&&Math.min(from.x,to.x)-.25<=b.max.x&&Math.max(from.z,to.z)+.25>=b.min.z&&Math.min(from.z,to.z)-.25<=b.max.z&&Math.max(from.y,to.y)+.65>=b.min.y&&Math.min(from.y,to.y)<=b.max.y;});if(!near.length)return false;
 for(const [dx,dy,dz] of [[0,.08,0],[0,.35,0],[0,.59,0],[.15,.35,0],[-.15,.35,0],[0,.35,.15],[0,.35,-.15]]){
  ray.set(origin.set(from.x+dx,from.y+dy,from.z+dz),direction);ray.far=len+.015;
  if(ray.intersectObjects(near,false).some(h=>h.distance<=len+.015))return true;
 }
 return false;
}
