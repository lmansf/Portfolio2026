// A small, round, friendly owl, modeled in code: a big soft head, large
// glossy eyes with bright catchlights, rosy cheeks, a tiny beak, rounded ear
// tufts and stubby wings. Smooth shading and warm colours, nothing sharp.
// It keeps the same handles as the first owl (neck, head, eyes, lids, body,
// wingL, wingR) plus rig, an inner group for idle bobbing.
import * as THREE from './vendor/three.module.min.js';
import { gltfLoader } from './gltf.js'; // meshopt-aware loader (Tech Art & QA)
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

// The sculpted owl from Blender (models/owl.glb): body, head with a carved
// facial disc, feathered ear tufts, layered wings, a tail fan, toes and beak,
// each hand-painted (procedural brushwork and occlusion baked to textures).
// The eyes, lids and cheeks stay live here so the owl can blink and look.
// If the file can't load, the code-built owl below is used instead.
let PARTS = null, OWL_LOD = null, V4 = null;
if (!/[?&]codeowl\b/.test(location.search)) {
  try {
    const L = gltfLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
    const g = await L.loadAsync(u('owl.glb')).catch(() => L.loadAsync(u('owl.json')));
    const rimMats = new Set();
    const addRim = m => {
      if (!m || rimMats.has(m)) return; rimMats.add(m);
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (s, r) => {
        if (prev) prev(s, r);
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nfloat owlFr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.7);\ntotalEmissiveRadiance += vec3(0.92, 0.64, 0.44) * owlFr * 0.36;');
      };
      m.customProgramCacheKey = () => 'owlSunsetRim';
    };
    const lodNode = g.scene.getObjectByName('OwlSkin') ? null : g.scene.getObjectByName('OwlLod');
    if (lodNode) {
      lodNode.traverse(o => { if (o.isMesh) { if (!/^Eye/.test(o.name)) { o.material.roughness = .8; addRim(o.material); } o.material.metalness = 0; o.castShadow = true; } });
      if (lodNode.parent) lodNode.parent.remove(lodNode);
      OWL_LOD = lodNode;
    }
    if (g.scene.getObjectByName('OwlSkin')) { V4 = prepV4(g.scene); }
    else {
    PARTS = {}; g.scene.traverse(o => { if (o.isMesh) { if (!/^Eye/.test(o.name)) { o.material.roughness = .8; addRim(o.material); } o.material.metalness = 0; PARTS[o.name] = o; } });
    if (!PARTS.Body || !PARTS.Head) PARTS = null; }
  } catch (e) { console.error("owl.glb " + (e && e.stack || e)); PARTS = null; OWL_LOD = null; V4 = null; }
}
// v5 blink, drawn on the painted face in the approved picture's pixel space. Each upper lid slides down
// from where it rests (the half-closed, unimpressed look) to the bottom of the eye, its lower edge a soft
// curve with a dark lash line, the lid itself the face's own white, a touch darker toward its edge.
const OWL_BLINK_GLSL = `
vec3 owlLid1(vec3 col, vec2 P, vec2 c, float k) {
  vec2 d = P - c; float rx = 35.0, ry = 24.0;
  float e = length(d / vec2(rx, ry)); if (e > 1.15 || k < 0.02) return col;
  float inside = 1.0 - smoothstep(0.92, 1.08, e);
  float xn = clamp(d.x / rx, -1.0, 1.0);
  float yl = mix(c.y - 13.0, c.y + 20.0, k) + 6.0 * (1.0 - xn * xn) * k;
  float cover = inside * (1.0 - smoothstep(yl - 0.8, yl + 0.8, P.y)) * smoothstep(0.02, 0.12, k);
  vec3 lid = vec3(0.94, 0.925, 0.90) * mix(1.0, 0.84, smoothstep(yl - 16.0, yl, P.y));
  col = mix(col, lid, cover);
  float lash = inside * (1.0 - smoothstep(1.0, 2.6, abs(P.y - yl))) * smoothstep(0.1, 0.3, k);
  return mix(col, vec3(0.20, 0.11, 0.06), lash);
}
vec3 owlLid(vec3 col, vec2 P, float k) { return owlLid1(owlLid1(col, P, vec2(427.0, 264.0), k), P, vec2(577.0, 265.0), k); }
`;
const part = (name, parent, origin) => { const m = PARTS[name].clone(); m.position.sub(origin); m.castShadow = true; parent.add(m); return m; };

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .72, ...o });

export function buildOwl() {
  const owl = new THREE.Group();
  const rig = new THREE.Group(); owl.add(rig);
  const fluff = mat('#c98b5a'), wingC = mat('#a86d43'), cream = mat('#fbe7c6'), dark = mat('#2b1a12', { roughness: .12 });
  const orange = mat('#f2a23a', { roughness: .5 }), blush = mat('#ff9e94', { roughness: .9, transparent: true, opacity: .85 });
  const add = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); parent.add(o); return o; };

  if (V4) return buildV4();
  if (PARTS) return sculpted(owl, rig, { fluff, dark, blush, add });
  // Body: a round pear with a cream belly.
  const body = add(rig, new THREE.SphereGeometry(.72, 40, 28), fluff, 0, .72, 0, 1, .98, .92);
  add(rig, new THREE.SphereGeometry(.56, 36, 24), cream, 0, .64, .4, .9, .98, .62);
  // Three soft chevrons on the belly.
  for (const [x, y] of [[-.14, .74], [.14, .74], [0, .56]]) {
    const v = add(rig, new THREE.TorusGeometry(.06, .016, 8, 16, Math.PI), mat('#e7c79c'), x, y, .67);
    v.rotation.z = Math.PI;
  }
  // Wings hang from the shoulders, so flapping swings them from the top.
  const wing = side => {
    const piv = new THREE.Group(); piv.position.set(side * .62, 1.02, -.02); rig.add(piv);
    const w = add(piv, new THREE.SphereGeometry(.3, 28, 20), wingC, side * .06, -.32, 0, .42, 1, .78);
    w.rotation.z = side * .12; return piv;
  };
  const wingL = wing(-1), wingR = wing(1);
  wingL.rotation.z = -.14; wingR.rotation.z = .14;
  // Stubby tail and feet.
  const tail = add(rig, new THREE.SphereGeometry(.18, 20, 14), wingC, 0, .3, -.66, 1, .5, 1); tail.rotation.x = .6;
  for (const s of [-1, 1]) add(rig, new THREE.SphereGeometry(.13, 20, 12), orange, s * .24, .05, .42, 1, .45, 1.25);

  // Head, on its own pivot so it can tilt and turn a little.
  const neck = new THREE.Group(); neck.position.y = 1.34; rig.add(neck);
  const head = new THREE.Group(); head.position.y = .24; neck.add(head);
  add(head, new THREE.SphereGeometry(.8, 48, 32), fluff, 0, 0, 0, 1.08, .94, .98);
  // Face: a cream heart made of two overlapping discs.
  for (const s of [-1, 1]) { const f = add(head, new THREE.SphereGeometry(.34, 36, 24), cream, s * .23, -.03, .6, 1, 1.05, .5); f.rotation.y = s * .25; }
  // Rounded ear tufts.
  for (const s of [-1, 1]) { const t = add(head, new THREE.SphereGeometry(.17, 24, 16), fluff, s * .5, .6, .02, .7, 1.25, .7); t.rotation.z = s * -.45; }

  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(s * .25, .04, .78); head.add(eye);
    add(eye, new THREE.SphereGeometry(.19, 32, 24), dark, 0, 0, 0, 1, 1.08, .8);
    add(eye, new THREE.SphereGeometry(.055, 16, 12), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .6 }), -.06, .07, .13);
    add(eye, new THREE.SphereGeometry(.024, 12, 8), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .6 }), .05, -.04, .14);
    eyes.push(eye);
    // Lid: a soft cap that rolls down over the eye to blink.
    const lidPivot = new THREE.Group(); lidPivot.position.copy(eye.position); head.add(lidPivot);
    add(lidPivot, new THREE.SphereGeometry(.205, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), fluff, 0, 0, 0, 1, 1.08, .85);
    lidPivot.rotation.x = -1.5; lids.push(lidPivot);
    add(head, new THREE.SphereGeometry(.09, 16, 12), blush, s * .46, -.2, .6, 1, .6, .35);
  }
  // A tiny beak, pointing down.
  const beak = add(head, new THREE.ConeGeometry(.06, .13, 16), orange, 0, -.16, .82); beak.rotation.x = Math.PI + .35;

  owl.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  Object.assign(owl.userData, { neck, head, eyes, lids, body, wingL, wingR, rig });
  return owl;
}

// ── Owl v4 (Claude, Dec 23): the cinnamon owlet. One skinned mesh (body, head, tufts and
// wings, with painted feather colour, normal and roughness maps) on a small skeleton whose
// bones are the same handles anim.js already drives: rig (squash, waddle), body (a chest bone
// that breathes), neck and head, wingL and wingR. The neck and shoulders bend smoothly instead
// of hinging rigid parts. Eyes, lids, glints, beak, tail and feet stay rigid children.
// Bone weights come from Blender in a custom vertex attribute (_bw: head, wingL, wingR, chest;
// the rig bone takes the rest), and every pivot is an empty in the file.
function prepV4(root) {
  const get = n => root.getObjectByName(n), pos = n => { const o = get(n); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
  root.updateMatrixWorld(true);
  // MeshStandardMaterial everywhere (the file's specular extension made them physical, a heavier shader on phones)
  const std = new Map(), toStd = src => { if (!src.isMeshPhysicalMaterial) return src; if (!std.has(src)) { const m2 = new THREE.MeshStandardMaterial();
    for (const k of ['name', 'map', 'normalMap', 'normalScale', 'roughnessMap', 'roughness', 'metalness', 'color', 'emissive', 'emissiveMap', 'emissiveIntensity', 'vertexColors', 'side', 'transparent', 'opacity']) if (src[k] !== undefined) m2[k] = src[k] && src[k].clone && !src[k].isTexture ? src[k].clone() : src[k];
    std.set(src, m2); } return std.get(src); };
  root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(toStd) : toStd(o.material); });
  // The file stores quantized geometry (int16 positions, int8 normals) with the scale on the node, so
  // turn it back into floats before baking the node's transform in (a normalized attribute would clamp).
  const toF = a => { if (!a || (a.array instanceof Float32Array && !a.normalized && !a.isInterleavedBufferAttribute)) return a;
    const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c); return new THREE.BufferAttribute(f, a.itemSize); };
  const mesh = n => { const m = get(n); if (!m) return null; const g = m.geometry.clone();
    for (const k of ['position', 'normal', 'uv']) if (g.attributes[k]) g.setAttribute(k, toF(g.attributes[k]));
    for (const k of Object.keys(g.morphAttributes)) g.morphAttributes[k] = g.morphAttributes[k].map(toF);
    m.updateWorldMatrix(true, false); if (!m.matrixWorld.equals(new THREE.Matrix4())) { g.applyMatrix4(m.matrixWorld);
      const l3 = new THREE.Matrix3().setFromMatrix4(m.matrixWorld); for (const d of g.morphAttributes.position || []) d.applyMatrix3(l3); } // morph deltas take the scale, not the offset
    return { g, mat: m.material }; };
  const skin = mesh('OwlSkin'), bw = skin.g.getAttribute('_bw'), lg = skin.g.getAttribute('_lg'), n = skin.g.attributes.position.count;
  // bones: 0 rig, 1 chest, 2 neck, 3 head, 4 wingL, 5 wingR, 6 legL, 7 legR (the lower legs follow the feet)
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const h = bw.getX(i), wl = bw.getY(i), wr = bw.getZ(i), ch = bw.getW(i), ll = lg ? lg.getX(i) : 0, lr = lg ? lg.getY(i) : 0, rest = Math.max(0, 1 - h - wl - wr - ch - ll - lr);
    const ws = [[3, h], [4, wl], [5, wr], [1, ch], [6, ll], [7, lr], [0, rest]].sort((a, b) => b[1] - a[1]).slice(0, 4), tot = ws.reduce((a, b) => a + b[1], 0) || 1;
    ws.forEach(([b, w], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = w / tot; });
  }
  skin.g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); skin.g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  for (const a of ['_bw', '_lg', 'color', 'color_1']) skin.g.deleteAttribute(a);
  // Owl v5 (the Higgsfield barn owl): the eyes are painted on the face, so the blink is drawn there
  // too. The file's second UV set holds each vertex's place on the approved front picture (pixels / 1024).
  const blink = !!skin.g.getAttribute('uv1');
  if (blink) { skin.g.setAttribute('owlP', skin.g.getAttribute('uv1')); skin.g.deleteAttribute('uv1'); }
  skin.blink = blink;
  skin.g.computeBoundingSphere();
  const m = skin.mat; m.metalness = 0; m.vertexColors = false;
  if (m.normalMap) m.normalScale.set(.9, .9);   // the baked feather relief reads a touch stronger in the game's soft light
  // Character light: a soft warm fill (as if light passes through the down) and a warm sunset rim,
  // so the owl stays the warmest, most readable thing on every island, front or back.
  m.emissive = new THREE.Color('#ffcf9e'); m.emissiveMap = m.map; m.emissiveIntensity = .14;
  const prevC = m.onBeforeCompile;
  if (blink) {
    // v5: the light comes from the painted colour after the blink is drawn (so a closed lid glows like
    // the face, never the eye under it), a little stronger, so the pale owl stays bright at dusk.
    m.emissiveMap = null; m.emissive = new THREE.Color('#f6ece2'); m.emissiveIntensity = .3;
    m.userData.blink = { value: 0 };
    m.onBeforeCompile = (sh, r) => { if (prevC) prevC(sh, r); sh.uniforms.owlBlink = m.userData.blink;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 owlP;\nvarying vec2 vOwlP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOwlP = owlP;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float owlBlink;\nvarying vec2 vOwlP;\n' + OWL_BLINK_GLSL)
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = owlLid(diffuseColor.rgb, vOwlP * 1024.0, owlBlink);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = emissive * diffuseColor.rgb;\nfloat owlFr5 = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\ntotalEmissiveRadiance += vec3(0.92, 0.78, 0.64) * owlFr5 * 0.26;'); };
    m.customProgramCacheKey = () => 'owlV5';
  } else {
  m.onBeforeCompile = (sh, r) => { if (prevC) prevC(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\nfloat owlFr4 = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\ntotalEmissiveRadiance += vec3(0.95, 0.62, 0.40) * owlFr4 * 0.30;'); };
  m.customProgramCacheKey = () => 'owlV4'; }
  m.needsUpdate = true;
  const parts = {}; for (const k of ['Beak', 'FootL', 'FootR', 'EyeL', 'EyeR', 'Tail', 'OwlEyeLid', 'OwlGlint', 'OwlGlintSmall', 'WingSpreadL', 'WingSpreadR', 'MantleSpread']) parts[k] = mesh(k);
  const lod = get('OwlLod'); if (lod) lod.removeFromParent();
  return { skin, parts, lod, piv: { neck: pos('PivotNeck'), head: pos('PivotHead'), wingL: pos('PivotWingL'), wingR: pos('PivotWingR'), eyeL: pos('PivotEyeL'), eyeR: pos('PivotEyeR') } };
}
const WING_POSE = [.18, .7, 0];   // flight wings: sweep back, pitch the upper surface back towards the follow camera, roll
function buildV4() {
  const { skin, parts, piv } = V4, owl = new THREE.Group(), near = new THREE.Group(); near.name = 'OwlNear';
  const bone = (name, parent, at, from) => { const b = new THREE.Bone(); b.name = name; if (at) b.position.copy(at).sub(from || new THREE.Vector3()); parent.add(b); return b; };
  const rig = new THREE.Bone(); rig.name = 'OwlRig'; near.add(rig);
  const body = bone('OwlChest', rig);
  const neck = bone('OwlNeck', rig, piv.neck), head = bone('Head', neck, piv.head, piv.neck);
  const wingL = bone('OwlWingL', rig, piv.wingL), wingR = bone('OwlWingR', rig, piv.wingR);
  // leg bones at the ankles (the same points anim.js pivots the feet on), so a stepping foot carries the leg with it
  const legs = ['FootL', 'FootR'].map(k => { const b = new THREE.Bone(); b.name = 'Leg' + k.slice(4); const g = parts[k] && parts[k].g;
    if (g) { g.computeBoundingBox(); const bb = g.boundingBox, c = new THREE.Vector3(); bb.getCenter(c); b.position.set(c.x, bb.max.y, c.z); }
    b.userData.rest = b.position.clone(); rig.add(b); return b; });
  const sk = new THREE.SkinnedMesh(skin.g, skin.mat); sk.name = 'Body'; sk.castShadow = true; sk.frustumCulled = false;
  near.add(sk); owl.add(near); owl.updateMatrixWorld(true);
  // Owl v5 (flight mantle): the skin's folded wings follow proxy bones. On the ground they copy the
  // wing bones exactly; in the air they stay still while the folded wings tuck in (the 'Spread' key),
  // so the swung-out wing bone never drags folded feathers out from the body.
  const flightRig = !!(parts.WingSpreadL && parts.WingSpreadR && parts.MantleSpread);
  const skinWL = flightRig ? bone('OwlWingSkinL', rig, piv.wingL) : wingL, skinWR = flightRig ? bone('OwlWingSkinR', rig, piv.wingR) : wingR;
  owl.updateMatrixWorld(true);
  sk.bind(new THREE.Skeleton([rig, body, neck, head, skinWL, skinWR, ...legs]));
  // rigid parts, re-centred on their pivots so they turn about the right point
  const rigid = (k, parent, origin, name = k) => { const p = parts[k]; if (!p) return null; const g = p.g.clone(); g.translate(-origin.x, -origin.y, -origin.z);
    const o = new THREE.Mesh(g, p.mat); o.name = name; o.position.copy(origin); o.castShadow = true; parent.add(o); return o; };
  const headW = piv.head;
  const beak = rigid('Beak', head, new THREE.Vector3()); if (beak) { beak.position.set(0, 0, 0); beak.geometry.translate(-headW.x, -headW.y, -headW.z); }
  // the tail swings about its root
  let tail = null; if (parts.Tail) { parts.Tail.g.computeBoundingBox(); const tb = parts.Tail.g.boundingBox, tailRoot = new THREE.Vector3(0, tb.max.y - .04, tb.max.z - .04); tail = rigid('Tail', rig, tailRoot); }
  // feet: anim.js splits one 'Feet' mesh at x = 0 into two stepping pivots
  const fg = mergeGeometries([parts.FootL.g, parts.FootR.g].map(g => { const c = g.clone(); for (const a of Object.keys(c.attributes)) if (!['position', 'normal', 'color', ...(skin.blink ? ['uv'] : [])].includes(a)) c.deleteAttribute(a); return c; }));
  const feet = new THREE.Mesh(fg, parts.FootL.mat); feet.name = 'Feet'; feet.castShadow = true; rig.add(feet);
  // eyes, glints and lids on eye groups under the head bone
  const eyes = [], lids = [];
  const liveEyes = !!parts.EyeL; let ER = 0, ED = 0, gk = 1;
  if (liveEyes) { parts.EyeL.g.computeBoundingBox(); const eb = parts.EyeL.g.boundingBox; ER = (eb.max.x - eb.min.x) / 2; ED = (eb.max.z - eb.min.z) / 2; gk = ER / .27; }
  const hl = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .7, roughness: .2 }); hl.userData.unlit = true;
  for (const [s, k, pk] of liveEyes ? [[-1, 'EyeL', 'eyeL'], [1, 'EyeR', 'eyeR']] : []) {
    const at = piv[pk], eye = new THREE.Group(); eye.name = k; eye.position.copy(at).sub(headW); head.add(eye);
    const lens = new THREE.Mesh(parts[k].g.clone().translate(-at.x, -at.y, -at.z), parts[k].mat); lens.name = k + 'Lens'; eye.add(lens);
    const g1 = new THREE.Mesh(parts.OwlGlint.g, hl); g1.position.set(-.09 * gk, .1 * gk, ED + .006); g1.scale.set(1, 1, .4); eye.add(g1);
    const g2 = new THREE.Mesh(parts.OwlGlintSmall.g, hl); g2.position.set(.08 * gk, -.07 * gk, ED + .004); g2.scale.set(1, 1, .4); eye.add(g2);
    const lidPivot = new THREE.Group(); lidPivot.position.copy(eye.position); head.add(lidPivot);
    if (!parts.OwlEyeLid.mat.userData.warm) { const lm = parts.OwlEyeLid.mat; lm.userData.warm = true; lm.emissive = new THREE.Color('#f0d4b0'); lm.emissiveIntensity = .1; lm.roughness = .85; }
    if (!parts.OwlEyeLid.g.userData.seam) {
      // A closed lid wears the facial disc's own cream, warming toward its rim, with a soft dark seam
      // curving across it (a sleepy closed eye, not a blank disc). In the closed pose the lid's local -z is up.
      // (rebuilt here as a finer cap of the same size, so the seam has enough vertices to stay smooth)
      parts.OwlEyeLid.g.computeBoundingBox(); const R = (parts.OwlEyeLid.g.boundingBox.max.x - parts.OwlEyeLid.g.boundingBox.min.x) / 2;
      const lg = new THREE.SphereGeometry(R, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2); parts.OwlEyeLid.g = lg;
      const lp = lg.attributes.position, col = new Float32Array(lp.count * 3);
      const cream = new THREE.Color('#e6cba8'), shade = new THREE.Color('#c2915f'), seam = new THREE.Color('#4a2c1c'), c = new THREE.Color();
      for (let i = 0; i < lp.count; i++) {
        const x = lp.getX(i) / R, y = lp.getY(i) / R, z = lp.getZ(i) / R;
        c.copy(shade).lerp(cream, Math.min(1, Math.max(0, y / .55)));
        const z0 = .06 + .18 * (1 - x * x), k = Math.max(0, 1 - Math.abs(z - z0) / .11) * Math.min(1, Math.max(0, (y - .15) / .2));
        c.lerp(seam, .95 * k * k * (3 - 2 * k)); col.set([c.r, c.g, c.b], i * 3);
      }
      lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); lg.userData.seam = true;
      const lm = parts.OwlEyeLid.mat; lm.vertexColors = true; lm.color = new THREE.Color('#ffffff'); lm.needsUpdate = true;
    }
    const lid = new THREE.Mesh(parts.OwlEyeLid.g, parts.OwlEyeLid.mat); lid.name = 'Lid'; lid.scale.set(1.04, ED / ER * 1.15, 1.04); lid.position.z = .002; lidPivot.add(lid);
    lidPivot.rotation.x = -1.5; lids.push(lidPivot); eyes.push(eye);
  }
  // Flight wings: modelled spread, hung from each wing bone at the shoulder. In the air they grow out
  // along the span while the folded wings tuck into the shoulders (the skin's 'Spread' key).
  const spreadW = [];
  for (const [k, b, at] of [['WingSpreadL', wingL, piv.wingL], ['WingSpreadR', wingR, piv.wingR]]) {
    if (!parts[k]) continue; const g = parts[k].g.clone().translate(-at.x, -at.y, -at.z);
    if (skin.blink && !parts[k].mat.userData.warm) { const wm = parts[k].mat; wm.userData.warm = true; wm.metalness = 0; wm.roughness = .9; wm.emissive = new THREE.Color('#f6ece2'); wm.emissiveMap = wm.map; wm.emissiveIntensity = .28; wm.side = THREE.DoubleSide; }
    const w = new THREE.Mesh(g, skin.blink ? parts[k].mat : skin.mat); w.name = k; w.visible = false; w.scale.set(1, .3, .2); b.add(w); spreadW.push(w);
  }
  // Flight mantle (owl v5): a smooth shell of back feathers that settles over the tucked folded
  // wings in the air, so the back reads clean from the follow camera. It grows out from inside the body.
  let mantle = null;
  if (parts.MantleSpread && spreadW.length) { const mc = new THREE.Vector3(0, .7527, .0965);
    mantle = rigid('MantleSpread', rig, mc, 'MantleSpread'); if (mantle) { mantle.material = spreadW[0].material; mantle.visible = false; mantle.scale.setScalar(.9); } }
  owl.traverse(o => { if (o.isMesh) o.castShadow = true; });
  if (V4.lod) {
    owl.remove(near);
    const lod = new THREE.LOD(); lod.name = 'OwlLOD'; lod.autoUpdate = true;
    const lo = V4.lod.clone(true); lo.visible = false; lo.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCollide = true; } });
    lod.addLevel(near, 0); lod.addLevel(lo, 11); owl.add(lod); owl.userData.lod = lod;
    // Pick the level by how big the owl is on screen, not just how far: the small resident owls
    // (scale .1) switch to the far model sooner than the visitor's owl (.17).
    const cp = new THREE.Vector3(), op = new THREE.Vector3(), ws = new THREE.Vector3();
    lod.update = function (camera) { cp.setFromMatrixPosition(camera.matrixWorld); op.setFromMatrixPosition(this.matrixWorld); this.getWorldScale(ws);
      const d = cp.distanceTo(op) / (camera.zoom || 1) * (.17 / Math.max(.01, ws.x)), far = d > 11;
      this.levels[0].object.visible = !far; this.levels[1].object.visible = far; this._currentLevel = far ? 1 : 0; };
  }
  // Wings unfold in the air: the skin's 'Spread' key tucks the folded wings away as the flight wings grow out.
  const si = sk.morphTargetInfluences && sk.morphTargetInfluences.length ? (sk.morphTargetDictionary.Spread ?? 0) : undefined;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const spread = si === undefined ? null : v => {
    // and only while the wing is swung out: as it folds back down at a landing, the folded wing returns
    // and the flight wing shrinks away, so no flat flight wing hangs beside the body
    const out = Math.min(Math.abs(wingL.rotation.z), Math.abs(wingR.rotation.z)), g = ss(.4, .8, v) * ss(.25, .5, out);
    const m = spreadW.length ? ss(.25, .6, v) * ss(.2, .45, out) : v; sk.morphTargetInfluences[si] = m;
    if (flightRig) for (const [p, b] of [[skinWL, wingL], [skinWR, wingR]]) p.rotation.set(b.rotation.x * (1 - m), b.rotation.y * (1 - m), b.rotation.z * (1 - m));
    // the open wing pitches its upper surface back and up and sweeps its tip back a little, so the
    // feather rows face the follow camera behind the owl instead of meeting it edge-on
    const wp = flightRig ? ((typeof window !== 'undefined' && window.__owlWP) || WING_POSE) : [0, 0, 0];
    for (const w of spreadW) { w.visible = g > .02; w.scale.set(1, .3 + .7 * g, .2 + .8 * g); const sd = w.name.endsWith('L') ? -1 : 1, vb = owl.userData.viewBack ?? 1; w.rotation.set(wp[0] * g * vb, sd * wp[1] * g * vb, sd * (wp[2] || 0) * g * vb); }
    if (mantle) { const mg = ss(.3, .7, v) * ss(.2, .45, out); mantle.visible = mg > .02; mantle.scale.setScalar(.9 + .1 * mg); } };
  // v4 lids are full caps: open they sit rolled back inside the head, closed they cover the whole lens.
  const glints = []; for (const e of eyes) e.traverse(o => { if (o.isMesh && o.material === hl) glints.push(o); });
  const LID_REST = .2;   // gentle: the upper lid rests a little over the top of each eye
  const poseLids = skin.blink ? closed => { skin.mat.userData.blink.value = Math.min(1, Math.max(0, closed)); }
    : closed => { for (const l of lids) l.rotation.x = -1.62 + (LID_REST + closed * (1 - LID_REST)) * 3.2; for (const g of glints) g.visible = closed < .55; };
  poseLids(0);
  Object.assign(owl.userData, { neck, head, eyes, lids, body, wingL, wingR, rig, legs, sculpted: true, v4: true, tail, spread, poseLids });
  return owl;
}

function sculpted(owl, rig, { fluff, dark, blush, add }) {
  // Owl v3 (Characters & Props, Dec 20): EyeL/EyeR are painted lenses seated in
  // the face, the blush is painted on the head and FootL/FootR are separate.
  // Older files (one Feet mesh, no eyes) still load: the code-built eyes and
  // cheeks below are used for them.
  const O = new THREE.Vector3(), v3 = !!(PARTS.EyeL && PARTS.FootL);
  const body = part('Body', rig, O); part('Tail', rig, O);
  if (PARTS.Feet) part('Feet', rig, O);
  else if (PARTS.FootL && PARTS.FootR) {
    // anim.js steps the feet by splitting one 'Feet' mesh at x = 0; hand it
    // the two feet merged in place so its rig keeps working.
    const geos = ['FootL', 'FootR'].map(n => { const m = PARTS[n]; m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix); return g; });
    const feet = new THREE.Mesh(mergeGeometries(geos), PARTS.FootL.material); feet.name = 'Feet'; feet.castShadow = true; rig.add(feet);
  }
  const wing = (side, name) => { const piv = new THREE.Group(); piv.position.set(side * .62, 1.02, -.02); rig.add(piv); part(name, piv, piv.position); return piv; };
  const wingL = wing(-1, 'WingL'), wingR = wing(1, 'WingR');
  const neck = new THREE.Group(); neck.position.y = 1.34; rig.add(neck);
  const head = new THREE.Group(); head.position.y = .24; neck.add(head);
  const HO = new THREE.Vector3(0, 1.58, 0);
  for (const n of ['Head', 'TuftL', 'TuftR', 'Beak']) part(n, head, HO);
  const hl = mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .6, roughness: .2 }); hl.userData.unlit = true;
  // Lids: cream with a soft painted crease along the rim and a warmer crown, so
  // they read as rounded lids, not flat cream discs (Evaluator, round 3).
  const lidM = mat('#ffffff', { roughness: .85, vertexColors: true });
  // Round 5: lids and catchlights come from owl.glb (OwlEyeLid / OwlGlint / OwlGlintSmall, Blender
  // extras.py, same shapes and paint) when the file has them; the code-built ones stay as the fallback.
  const fromGlb = n => PARTS[n] && PARTS[n].geometry;
  const lidGeo = fromGlb('OwlEyeLid') || (() => {
    const g = new THREE.SphereGeometry(.275, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, col = [];
    const cream = new THREE.Color('#ecd3ae'), crease = new THREE.Color('#a8825e'), crown = new THREE.Color('#d2ad86'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const t = p.getY(i) / .275;   // 0 at the rim, 1 at the crown
      if (t < .1) c.copy(crease).lerp(cream, t / .1); else c.copy(cream).lerp(crown, Math.pow((t - .1) / .9, 1.6));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  })();
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); head.add(eye);
    if (v3) {
      const m = PARTS[s < 0 ? 'EyeL' : 'EyeR'];
      eye.position.copy(m.position).sub(HO);
      const e = m.clone(); e.position.set(0, 0, 0); e.material = m.material.clone(); e.material.roughness = .15; eye.add(e);
      // Catchlights sit on the lens surface (light from the upper left), both
      // inside the iris (iris edge .229 from the lens centre): the big one on the
      // pupil's upper-left edge, the small one low right (Art Director review 17).
      add(eye, fromGlb('OwlGlint') || new THREE.SphereGeometry(.05, 12, 8), hl, -.077, .1, s < 0 ? -.035 : .041, 1, 1, .45);
      add(eye, fromGlb('OwlGlintSmall') || new THREE.SphereGeometry(.025, 12, 8), hl, .07, -.06, s < 0 ? .085 : .025, 1, 1, .45);
      // Lid: a soft cream cap that rolls down over the lens to blink.
      const lidPivot = new THREE.Group(); lidPivot.position.copy(eye.position); head.add(lidPivot);
      add(lidPivot, lidGeo, lidM, 0, 0, .01, 1, 1.02, .62);
      lidPivot.rotation.x = -1.5; lids.push(lidPivot);
    } else {
      eye.position.set(s * .25, .04, .74);
      add(eye, new THREE.SphereGeometry(.19, 32, 24), dark, 0, 0, 0, 1, 1.08, .8);
      add(eye, new THREE.SphereGeometry(.055, 16, 12), hl, -.06, .07, .13);
      add(eye, new THREE.SphereGeometry(.024, 12, 8), hl, .05, -.04, .14);
      const lidPivot = new THREE.Group(); lidPivot.position.copy(eye.position); head.add(lidPivot);
      add(lidPivot, new THREE.SphereGeometry(.205, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), fluff, 0, 0, 0, 1, 1.08, .85);
      lidPivot.rotation.x = -1.5; lids.push(lidPivot);
      add(head, new THREE.SphereGeometry(.09, 16, 12), blush, s * .46, -.2, .58, 1, .6, .35);
    }
    eyes.push(eye);
  }
  wingL.rotation.z = -.14; wingR.rotation.z = .14;
  owl.traverse(o => { if (o.isMesh) o.castShadow = true; });
  if (OWL_LOD) {
    owl.remove(rig);
    const lod = new THREE.LOD(); lod.name = 'OwlLOD'; lod.autoUpdate = true;
    const lo = OWL_LOD.clone(true); lo.visible = false;
    lo.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCollide = true; } });
    lod.addLevel(rig, 0); lod.addLevel(lo, 11);
    owl.add(lod); owl.userData.lod = lod;
  }
  Object.assign(owl.userData, { neck, head, eyes, lids, body, wingL, wingR, rig, sculpted: true });
  return owl;
}

// ── Hero pose (round 3, Characters & Props): a friendly, readable stance for
// the hero-owl camera on the data plaza. It only moves nodes anim.js never
// writes (the head group under the neck, the wing meshes inside their pivots
// and the right foot mesh inside its step pivot), so the idle anim (breathing,
// blinks, head turns, wing ruffles, steps) keeps playing on top of it.
// heroPose(owl) puts it on, heroPose(owl, false) restores the rest pose.
// Call it after createOwlAnim(owl) so the split feet exist (without them it
// still tilts the head and opens the wings).
const HERO = { pivot: .5, head: [.03, .08, .08], wing: [-.06, 0, -.12], foot: [0, .18, 0, .12] }; // head x/y/z rad; wing x/y/z rad (L, mirrored for R); foot rot y, slide z
export function heroPose(owl, on = true) {
  const u = owl && owl.userData; if (!u || !u.head) return owl;
  const wings = [u.wingL, u.wingR].map(p => p && p.children.find(c => c.isMesh)).filter(Boolean);
  let foot = null; owl.traverse(o => { if (!foot && o.isMesh && o.name === 'FootR' && o.visible && o.parent && !o.parent.isMesh && o.parent !== u.rig) foot = o; });
  const rest = u.heroRest || (u.heroRest = new Map());
  const keep = o => { if (o && !rest.has(o)) rest.set(o, { r: o.rotation.clone(), p: o.position.clone() }); };
  [u.head, ...wings, foot].forEach(keep);
  for (const [o, s] of rest) { o.rotation.copy(s.r); o.position.copy(s.p); }   // back to rest first
  u.heroPose = !!on;
  if (!on) return owl;
  // The head turns about a point low in the neck (HERO.pivot below the head origin), where it
  // meets the body, so its lower rim rolls in place instead of lifting out of the body.
  const [hx, hy, hz] = HERO.head, h0 = rest.get(u.head), d = HERO.pivot;
  u.head.rotation.set(h0.r.x + hx, h0.r.y + hy, h0.r.z + hz);
  const off = new THREE.Vector3(0, d, 0).applyEuler(new THREE.Euler(hx, hy, hz));
  u.head.position.set(h0.p.x + off.x, h0.p.y - d + off.y, h0.p.z + off.z);
  wings.forEach(w => { const s = w.parent === u.wingL ? 1 : -1, [wx, wy, wz] = HERO.wing, r0 = rest.get(w).r;
    w.rotation.set(r0.x + wx, r0.y + s * wy, r0.z + s * wz); });   // tips a touch forward and out from the body
  if (foot) { const [, fy, , fz] = HERO.foot, r0 = rest.get(foot).r; foot.rotation.y = r0.y + fy; foot.position.z = rest.get(foot).p.z + fz; }
  return owl;
}
