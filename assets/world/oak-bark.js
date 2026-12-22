// Near-model bark relief: low-poly, hand-directed grain that hugs the actual
// HollowOak GLB shell. Geometry, not decals or another lantern-bright arch.
// Coordinates are angles from the +Z doorway, with heights in model units.
import * as THREE from './vendor/three.module.min.js';

const ribs = [
  // left of the arch: separate shorter ridges into the root flare
  [-1, -.43, .10, 1.30, .078, -.070, .029],
  [-1, -.64, .02, .91, .090,  .028, .037],
  // right of the arch: tall split grain, and layered shorter root shoulders
  [ 1,  .40, .07, 1.58, .059,  .062, .032],
  [ 1,  .60, .02, 2.02, .098, -.043, .050],
  [ 1,  .79, .04, 1.17, .076,  .090, .043],
  [ 1,  .98, .14, 1.86, .091, -.084, .048],
  [ 1, 1.17, .025,.84, .087, -.071, .039],
];
const knot = [0, .035, .07, .145, .22, .325, .43, .545, .66, .76, .86, .93, 1];
const taper = [.03, .34, .68, .87, 1, .95, .86, .76, .61, .50, .37, .19, .015];
const cross = [-1, -.40, .08, .56, 1];
const relief = [-.006, .52, 1, .63, -.006];
const pigment = new THREE.Color('#855a46');
const shade = new THREE.Color('#302329');

export function addOakBark(g, walls) {
  g.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), origin = new THREE.Vector3(), dir = new THREE.Vector3();
  const u=new THREE.Vector3(), v=new THREE.Vector3(), wv=new THREE.Vector3(), h=new THREE.Vector3(), bary=new THREE.Vector3();
  const buffers = new Map([[-1,{p:[],c:[]}],[1,{p:[],c:[]}]]);
  const surface = (a,y,offset,colour) => {
    // Radial projection lets every facet sit against the wonky GLB shell.
    const dx = Math.sin(a), dz = Math.cos(a);
    origin.set(dx * 3, y, dz * 3); dir.set(-dx,0,-dz);
    ray.set(origin, dir);
    const hit = ray.intersectObjects(walls, false)[0];
    if (!hit) return null;
    const pos = hit.point.clone().addScaledVector(dir, -offset);
    const base = new THREE.Color('#533a34'), ca = hit.object.geometry.attributes.color;
    if (ca && hit.face) {
      const {a,b,c} = hit.face;
      const pa=hit.object.geometry.attributes.position;
      u.fromBufferAttribute(pa,a); v.fromBufferAttribute(pa,b); wv.fromBufferAttribute(pa,c);
      hit.object.worldToLocal(h.copy(hit.point));
      THREE.Triangle.getBarycoord(h,u,v,wv,bary);
      base.setRGB(ca.getX(a)*bary.x+ca.getX(b)*bary.y+ca.getX(c)*bary.z,
        ca.getY(a)*bary.x+ca.getY(b)*bary.y+ca.getY(c)*bary.z,
        ca.getZ(a)*bary.x+ca.getZ(b)*bary.y+ca.getZ(c)*bary.z);
    }
    // Preserve underlying baked vertex colour; the facets are variably warm
    // aged bark and cool recessed seams rather than glowing or painted trim.
    base.lerp(colour < 0 ? shade : pigment, Math.abs(colour));
    return {pos, color:base};
  };
  for (let n=0;n<ribs.length;n++) {
    const [side,a,y0,y1,w,lean,depth] = ribs[n];
    const rows = [];
    for (let j=0;j<knot.length;j++) {
      const t=knot[j], y=y0+(y1-y0)*t;
      const mid=a+lean*(t-.34)+.019*Math.sin(t*6+n*1.9);
      const row=[];
      for (let k=0;k<cross.length;k++) {
        const x=mid + cross[k]*w*taper[j],
          d=relief[k]<0 ? relief[k] : depth*relief[k]*taper[j];
        const stain=k===0||k===4 ? -.32 : k===1 ? .19 : k===2 ? .54 : .29;
        const v=surface(x,y,d,stain*(.83+.16*Math.sin(n+j)));
        // Stay at least 9 cm outside the 0.6-wide doorway. Leave the
        // floor, lantern and step entirely unchanged.
        row.push(v && side*v.pos.x>.39 ? v : null);
      }
      rows.push(row);
    }
    const b=buffers.get(side);
    function tri(a,c,d) {
      if(!a||!c||!d) return;
      for (const v of [a,c,d]) {
        b.p.push(v.pos.x,v.pos.y,v.pos.z);
        b.c.push(v.color.r,v.color.g,v.color.b);
      }
    }
    // Two asymmetric bevels either side of the ridge. Narrow embedded end
    // tips and sunken seams avoid detached plates at the root or silhouette.
    for (let j=0;j<rows.length-1;j++) for(let k=0;k<cross.length-1;k++) {
      const a=rows[j][k], c=rows[j][k+1], d=rows[j+1][k], e=rows[j+1][k+1];
      tri(a,c,d); tri(c,e,d);
    }
  }
  const result=[];
  for(const [side,b] of buffers) {
    if(!b.p.length) continue;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geom.computeVertexNormals(); geom.computeBoundingBox();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide});
    const detail=new THREE.Mesh(geom,mat);
    detail.name=side>0?'HollowOakWallBarkRight':'HollowOakWallBarkLeft';
    detail.receiveShadow=true;
    detail.userData.noCollide=true;
    detail.raycast=()=>{};
    g.add(detail); result.push(detail);
  }
  return result;
}
