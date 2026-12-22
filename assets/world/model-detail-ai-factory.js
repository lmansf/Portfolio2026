// Software Factory: an open miniature assembly cell on the existing rack.
// PosCorner local rack top=.56, center (.36,-.03), half extents (.13,.12).
import * as THREE from './vendor/three.module.min.js';

export function addSoftwareFactoryGantry(station) {
  const positions=[], colors=[];
  const slate=0x596477, dark=0x394453, bronze=0xab7958;
  const brass=0xc59a73, ivory=0xd4c7ac, sage=0x82a69b;
  function tri(a,b,c,hex,shade=1) {
    const color=new THREE.Color(hex).multiplyScalar(shade);
    for (const p of [a,b,c]) {
      positions.push(...p); colors.push(color.r,color.g,color.b);
    }
  }
  // A tapered box has planar panels and paint variation tied to its facets.
  function prism(x,z,w0,d0,y0,w1,d1,y1,hex,angle=0) {
    const cos=Math.cos(angle), sin=Math.sin(angle);
    const points=(w,d,y)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>
      [x+a*cos-b*sin,y,z+a*sin+b*cos]);
    const lower=points(w0,d0,y0), upper=points(w1,d1,y1);
    for(let i=0;i<4;i++){
      const j=(i+1)%4, shade=[.88,.96,1,.92][i];
      tri(lower[i],upper[i],lower[j],hex,shade);
      tri(lower[j],upper[i],upper[j],hex,shade);
    }
    tri(upper[0],upper[3],upper[1],hex);
    tri(upper[1],upper[3],upper[2],hex);
    tri(lower[0],lower[1],lower[3],hex,.82);
    tri(lower[1],lower[2],lower[3],hex,.82);
  }
  function box(x,z,w,d,y0,y1,hex,angle=0){prism(x,z,w,d,y0,w,d,y1,hex,angle);}
  // Anchor plates and narrow tapered columns give a convincing open silhouette.
  for(const x of [.264,.456]){
    box(x,-.055,.028,.041,.56,.581,bronze);
    prism(x,-.055,.019,.028,.581,.014,.022,1.019,slate);
    box(x,-.055,.025,.030,.984,1.024,dark);
  }
  // High lintel with a second rail and an offset sliding carriage.
  box(.36,-.055,.118,.034,1.008,1.053,slate);
  box(.36,-.055,.111,.024,1.053,1.069,bronze);
  box(.389,-.055,.041,.043,.968,1.009,dark);
  box(.389,-.055,.027,.030,.939,.968,brass);
  box(.389,-.055,.009,.012,.835,.939,bronze);
  box(.389,-.055,.036,.021,.814,.838,dark);
  // Two clearly separated jaws; their inner tapered tips suggest a gripper.
  for(const x of [.363,.415]){
    box(x,-.055,.009,.016,.765,.817,bronze);
    prism(x,-.055,.013,.014,.747,.009,.016,.765,brass);
  }
  // Two stacked output packs on the platform; pale lids and a single sage pack.
  box(.335,.033,.041,.042,.56,.617,slate);
  box(.335,.033,.044,.044,.617,.630,ivory);
  box(.329,.034,.030,.031,.630,.670,sage);
  box(.329,.034,.033,.034,.670,.681,ivory);
  box(.433,.035,.040,.037,.56,.615,dark);
  box(.433,.035,.043,.040,.615,.628,ivory);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
    color:0xffffff,vertexColors:true,roughness:.82,metalness:0
  }));
  mesh.name='SoftwareFactoryGantryStatic';
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData.noCollide=true;
  station.add(mesh);
}
