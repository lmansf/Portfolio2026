// HQ: a restrained, stepped crown and structural bronze buttresses. The existing
// city kit owns collision, screens, streams and distant LOD; this is close geometry.
import * as THREE from './vendor/three.module.min.js';

export function decorateCityHQ(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  function bounds(name) {
    const o = root.getObjectByName('CityHQ' + name);
    if (!o?.geometry) return null;
    o.geometry.computeBoundingBox();
    return o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  }
  const body = bounds('Body'), crown = bounds('Crown'), ledges = bounds('Ledges');
  const podium = bounds('Podium'), finL = bounds('FinL'), finR = bounds('FinR');
  const blade = bounds('BladeFrame');
  if (![body,crown,ledges,podium,finL,finR,blade].every(Boolean)) return;
  const p = [], color = [];
  const slate = new THREE.Color('#675b70'), bronze = new THREE.Color('#bb9266'), dark = new THREE.Color('#70584d');
  // Eight-sided sections retain a cut-metal edge rather than plain box silhouettes.
  function ring(x0,x1,z0,z1,y,ch) {
    ch = Math.min(ch,(x1-x0)*.24,(z1-z0)*.24);
    return [[x0+ch,y,z0],[x1-ch,y,z0],[x1,y,z0+ch],[x1,y,z1-ch],
      [x1-ch,y,z1],[x0+ch,y,z1],[x0,y,z1-ch],[x0,y,z0+ch]];
  }
  function triangle(a,b,c,tint,factor) {
    for (const point of [a,b,c]) {p.push(...point); color.push(tint.r*factor,tint.g*factor,tint.b*factor);}
  }
  function prism(lo,hi,tint,top=bronze) {
    for (let i=0;i<8;i++) { const j=(i+1)%8, k=i%2?.81:1;
      triangle(lo[i],hi[i],hi[j],tint,k); triangle(lo[i],hi[j],lo[j],tint,k);
    }
    for (let i=1;i<7;i++) {triangle(hi[0],hi[i+1],hi[i],top,1.04); triangle(lo[0],lo[i],lo[i+1],dark,.7);}
  }
  const x0=body.min.x,x1=body.max.x,y=body.max.y,z1=body.max.z;
  // Stepped shoulder wrapped around the upper tower, intentionally heavier away
  // from the existing cyan blade. Crown ring and mast remain unobstructed.
  prism(ring(x0-.028,crown.min.x+.06,-.195,.21,y-.24,.032),
        ring(x0-.015,crown.min.x+.095,-.173,.193,y-.11,.029),slate);
  prism(ring(x0+.025,crown.min.x+.095,-.153,.17,y-.11,.025),
        ring(x0+.065,crown.min.x+.105,-.137,.146,y+.025,.020),dark);
  prism(ring(crown.max.x-.035,Math.min(x1+.028,blade.min.x+.035),-.19,.16,y-.22,.027),
        ring(crown.max.x-.013,x1+.007,-.15,.134,y-.10,.021),slate);
  // Tapered corner ribs resolve visibly into the existing ledge and podium trim.
  // The cyan centre stream stays clear because the fins sit outside its frame.
  const foot=podium.max.y+.025, tip=y-.24;
  for (const [edge,oldFin,sign] of [[x0,finL,-1],[x1,finR,1]]) {
    const outer=edge+sign*.012, inner=edge-sign*Math.min(.085, Math.abs(edge-(oldFin.min.x+oldFin.max.x)*.5)*.42);
    const a=Math.min(outer,inner), b=Math.max(outer,inner);
    prism(ring(a,b,z1-.11,z1+.045,foot,.016),
          ring(a+(b-a)*.19,b-(b-a)*.19,z1-.11,z1+.015,tip,.011),dark,bronze);
    // Small collars aligned with the existing upper ledge, not another glow band.
    const cap=ledges.max.y-.045;
    prism(ring(a-.008,b+.008,z1-.12,z1+.05,cap,.014),
          ring(a-.002,b+.002,z1-.12,z1+.036,cap+.045,.012),bronze);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.2});
  // Only this geometry receives subtle painted fill; no additional point lights.
  material.onBeforeCompile = s => {s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * .14;\n#endif');};
  material.customProgramCacheKey=()=> 'wren-hq-architecture';
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='CityHQArchitecturalDetail'; mesh.castShadow=false; mesh.receiveShadow=true; mesh.userData.noCollide=true;
  root.add(mesh);
}
