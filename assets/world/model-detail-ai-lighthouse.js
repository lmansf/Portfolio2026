// Lighthouse station: a hand-built beacon cap on the existing local-first rack.
// All measurements are PosCorner local units. Rack cabinet center (.36,-.03),
// top=.56, unrotated half-extents (.13,.12); beacon radius <= .111.
import * as THREE from './vendor/three.module.min.js';

export function addLighthouseBeacon(station) {
  const positions = [], colors = [];
  const slate = 0x596477, dark = 0x394453, bronze = 0xab7958;
  const brass = 0xc59a73, ivory = 0xd4c7ac, lens = 0xffe0a0;
  function tri(a,b,c,hex,shade=1) {
    const col = new THREE.Color(hex).multiplyScalar(shade);
    for (const p of [a,b,c]) {
      // Lift the gallery above the foreground lantern; extend only tower height.
      const y = p[1] + .20 * Math.max(0, Math.min(1, (p[1] - .616) / (.76 - .616)));
      positions.push(p[0],y,p[2]); colors.push(col.r,col.g,col.b);
    }
  }
  // Same seam across eight facets; subtle painted variation, no emissive.
  const point = (r,y,i) => {
    const a = (i + .5) * Math.PI / 4;
    return [.36+r*Math.cos(a), y, -.03+r*Math.sin(a)];
  };
  function span(r0,y0,r1,y1,hex) {
    for (let i=0;i<8;i++) {
      const a=point(r0,y0,i), b=point(r0,y0,i+1);
      const c=point(r1,y1,i), d=point(r1,y1,i+1);
      const s=[.93,1,.96,.89,1,.94,.98,.92][i];
      tri(a,c,b,hex,s); tri(b,c,d,hex,s);
    }
  }
  function lid(r,y,hex) {
    for (let i=0;i<8;i++) tri([.36,y,-.03],point(r,y,i+1),point(r,y,i),hex);
  }
  function prism(x,z,w,d,y0,y1,angle,hex) {
    const c=Math.cos(angle),s=Math.sin(angle);
    const corners = [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v]) =>
      [x+u*c-v*s,z+u*s+v*c]);
    for (let i=0;i<4;i++) {
      const [a,b]=corners[i], [u,v]=corners[(i+1)%4];
      tri([a,y0,b],[a,y1,b],[u,y0,v],hex);
      tri([u,y0,v],[a,y1,b],[u,y1,v],hex);
    }
    const [a,b,c2,d2]=corners.map(([u,v])=>[u,y1,v]);
    tri(a,d2,b,hex);tri(b,d2,c2,hex);
  }
  // Chamfered pedestal, cream tapered tower with a restrained bronze seam.
  span(.111,.56,.111,.574,dark);
  span(.111,.574,.086,.591,slate);
  span(.086,.591,.077,.616,bronze);
  span(.077,.616,.055,.76,ivory);
  span(.055,.76,.053,.783,bronze);
  span(.053,.783,.049,.816,ivory);
  // Stepped gallery, broad eaves and warm inset glass visible through the frame.
  span(.049,.816,.101,.837,dark);
  span(.101,.837,.101,.851,bronze);
  span(.101,.851,.086,.860,brass);
  lid(.086,.860,slate);
  span(.057,.860,.057,.953,lens);
  for (let i=0;i<4;i++) {
    const a=Math.PI/4+i*Math.PI/2;
    // Four free-standing corner piers leave the glass recessed visibly.
    prism(.36+.074*Math.cos(a),-.03+.074*Math.sin(a),
      .012,.012,.860,.957,a,dark);
  }
  span(.087,.953,.105,.966,bronze);
  span(.105,.966,.105,.977,dark);
  span(.105,.977,.023,1.046,slate);
  span(.023,1.046,.012,1.063,brass);
  lid(.012,1.063,brass);
  // A small access plate at front of tower, matching the bronze gallery.
  prism(.36,-.03+.073,.023,.006,.619,.668,0,dark);
  prism(.36,-.03+.080,.016,.002,.624,.662,0,bronze);

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const beacon=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
    color:0xffffff,vertexColors:true,roughness:.82,metalness:0
  }));
  beacon.name='LighthouseBeaconStatic';
  beacon.castShadow=true; beacon.receiveShadow=true;
  beacon.userData.noCollide=true;
  station.add(beacon);
}
