// A tiny civic wayfinding fixture: cast slate sleeves rise from the old feet,
// shoulder in under the sign frame, and terminate in a warm metal seam.
// Dimensions are derived in the billboard's own (rotated) local frame.
import * as THREE from './vendor/three.module.min.js';

export function reinforceBillboard(root, paintLit) {
  if (!root) return;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const part = n => root.getObjectByName('CityBillboard' + n);
  const box = o => {
    if (!o?.isMesh) return null;
    o.geometry.computeBoundingBox();
    return o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld));
  };
  const frame = box(part('ScreenFrame'));
  const screen = box(part('Screen'));
  if (!frame || !screen) return;
  const pos = [], rgb = [];
  const slate = new THREE.Color('#77718e'), edge = new THREE.Color('#aea3bc');
  const dark = new THREE.Color('#514b64'), bronze = new THREE.Color('#b68e63');
  function tri(a,b,c,col) {
    for (const p of [a,b,c]) {
      pos.push(...p);
      rgb.push(col.r,col.g,col.b);
    }
  }
  // No sampled maps: all color lives in the authored facets.
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.18});
  // Same low ambient paint lift used by the neighboring city architecture.
  paintLit(material, .16);
  for (const suffix of ['L','R']) {
    const post = part('Post'+suffix), p = box(post), foot = box(part('Foot'+suffix));
    if (!p || !foot) return;
    const x = (p.min.x+p.max.x)/2, z = (p.min.z+p.max.z)/2;
    const sign = suffix === 'L' ? 1 : -1;
    const footW = (foot.max.x-foot.min.x)/2, footD = (foot.max.z-foot.min.z)/2;
    const base = foot.max.y + .002, rim = frame.min.y, H = rim-base;
    // Remain within the original feet through the whole walking-collision band.
    // Above it the gusset projects inward just enough to actually seat the rim.
    const reach = Math.abs(x - (sign===1 ? frame.min.x : frame.max.x)) + .084;
    const levels = [
      [base,footW*.94,footW*.94,footD*.94,dark],
      [base+H*.08,footW*.93,footW*.93,footD*.91,edge],
      [base+H*.66,footW*.75,footW*.75,footD*.73,slate],
      [base+H*.83,footW*.83,footW*.83,footD*.80,slate],
      [rim-.032,footW*.83,reach,footD*.77,dark],
      [rim-.011,footW*.83,reach,footD*.77,bronze],
      [Math.min(screen.min.y-.012,rim+.016),footW*.82,reach,footD*.64,slate]
    ];
    // Octagonal cross-section; front remains behind the active screen.
    const rings = levels.map(([y,outer,inner,d])=>{
      const lo = x-(sign===1 ? outer:inner), hi=x+(sign===1 ? inner:outer);
      const back=z-d, front=Math.min(z+d, screen.min.z-.002);
      const chamfer = Math.min(.014,(hi-lo)*.22,(front-back)*.24);
      return [[lo,back+chamfer],[lo+chamfer,back],[hi-chamfer,back],[hi,back+chamfer],
        [hi,front-chamfer],[hi-chamfer,front],[lo+chamfer,front],[lo,front-chamfer]].map(([x,z])=>[x,y,z]);
    });
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<8;i++) {
      const next=(i+1)%8;
      const col = levels[j][4].clone().multiplyScalar(i%2===0?1.15:.87);
      tri(rings[j][i],rings[j+1][i],rings[j+1][next],col);
      tri(rings[j][i],rings[j+1][next],rings[j][next],col);
    }
    const last=rings.length-1;
    for(let i=1;i<7;i++) {
      tri(rings[0][0],rings[0][i],rings[0][i+1],dark);
      tri(rings[last][0],rings[last][i+1],rings[last][i],slate);
    }
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g,material);
  m.name='CityBillboardCastSleeves';
  m.castShadow=false; m.receiveShadow=true; m.userData.noCollide=true;
  root.add(m);
}
