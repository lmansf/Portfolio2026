// Joinery detail for the Blender TinkerDesk. Coordinates follow its measured
// GLB slab (1.0 x .494, underside y=.50), leg centers (+/-.43,+/-.19),
// apron (y=.465, z=.19) and existing drawer (x=.2, z=.207).
// All detail fits inside the slab projection; the desk collider is unchanged.
import * as THREE from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

export function addTinkerDeskJoinery(root, paintLit) {
  const pieces = [];
  const shades = {
    frame: '#996942', rim: '#ae8050', brace: '#85603e',
    shelf: '#96714e', edge: '#72503c', iron: '#4e514e',
  };
  function add(raw, shade, x, y, z, rotate = 0) {
    let geo = raw;
    if (geo.index) {
      geo = raw.toNonIndexed();
      raw.dispose();
    }
    geo.deleteAttribute('uv');
    geo.deleteAttribute('uv1');
    geo.rotateZ(rotate);
    geo.translate(x, y, z);
    const p = geo.attributes.position, n = geo.attributes.normal;
    const base = new THREE.Color(shades[shade]);
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      // Baked top-light gradient in the same soft-painted convention as props.glb.
      const f = (.85 + .22 * Math.max(0, n.getY(i))) * (.88 + .12 * Math.min(1, p.getY(i) / .5));
      colors.set([base.r * f, base.g * f, base.b * f], 3 * i);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pieces.push(geo);
  }
  function rail(w, h, d, x, y, z, shade = 'frame', angle = 0) {
    add(new THREE.BoxGeometry(w, h, d), shade, x, y, z, angle);
  }
  // Small chamfers on the exposed drawer lip and brackets catch warm light
  // without changing the existing drawer face, knob or apron.
  function chamfer(w, h, d, c, x, y, z, shade, angle = 0) {
    const a = w / 2, b = h / 2;
    const s = new THREE.Shape();
    s.moveTo(-a + c, -b);
    s.lineTo(a - c, -b); s.lineTo(a, -b + c);
    s.lineTo(a, b - c); s.lineTo(a - c, b);
    s.lineTo(-a + c, b); s.lineTo(-a, b - c);
    s.lineTo(-a, -b + c); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 });
    geo.translate(0, 0, -d / 2);
    add(geo, shade, x, y, z, angle);
  }
  // Reframe the original apron, leaving its dark central field visible.
  rail(.745, .022, .026, 0, .431, .203, 'edge');
  rail(.745, .014, .016, 0, .492, .208, 'rim');
  for (const x of [-.367, .367]) rail(.025, .065, .02, x, .46, .208, 'frame');
  // Existing right-sided drawer knob protrudes to z=.229; surround, don't bury it.
  chamfer(.327, .011, .019, .004, .2, .434, .216, 'rim');
  for (const x of [.042, .358]) rail(.009, .043, .014, x, .46, .215, 'edge');
  // Structural knee braces connect existing legs to the underside frame,
  // tucked in rather than flared into the player's path.
  for (const x of [-1, 1]) for (const z of [-1, 1])
    chamfer(.175, .043, .043, .012, x * .359, .36, z * .19, 'brace', -x * Math.PI / 4);
  // Low rearward shelf leaves knee clearance on the front side.
  for (const z of [-.15, -.075, 0]) rail(.79, .027, .07, 0, .148, z, 'shelf');
  rail(.806, .044, .025, 0, .133, .041, 'edge');
  rail(.83, .04, .025, 0, .131, -.18, 'brace');
  for (const x of [-.419, .419]) rail(.055, .04, .31, x, .131, -.035, 'brace');
  // Inset square iron pegs express the joints. No additional material/draw call.
  for (const x of [-.367, .367]) rail(.013, .013, .005, x, .46, .22, 'iron');
  const merged = mergeGeometries(pieces);
  for (const geo of pieces) geo.dispose();
  if (!merged) return;
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  paintLit(material, .28);
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = 'TinkerDeskJoinery';
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.userData.noCollide = true;
  root.add(mesh);
}
