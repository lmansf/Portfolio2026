// A small, round, friendly owl, modeled in code: a big soft head, large
// glossy eyes with bright catchlights, rosy cheeks, a tiny beak, rounded ear
// tufts and stubby wings. Smooth shading and warm colours, nothing sharp.
// It keeps the same handles as the first owl (neck, head, eyes, lids, body,
// wingL, wingR) plus rig, an inner group for idle bobbing.
import * as THREE from './vendor/three.module.min.js';
import { gltfLoader } from './gltf.js'; // meshopt-aware loader (Tech Art & QA)
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { loadArtisanScout, buildArtisanScout } from './artisan-scout.js';
const useArtisan = !/[?&](legacyowl|codeowl)\b/.test(location.search) && await loadArtisanScout();

// The sculpted owl from Blender (models/owl.glb): body, head with a carved
// facial disc, feathered ear tufts, layered wings, a tail fan, toes and beak,
// each hand-painted (procedural brushwork and occlusion baked to textures).
// The eyes, lids and cheeks stay live here so the owl can blink and look.
// If the file can't load, the code-built owl below is used instead.
let PARTS = null, OWL_LOD = null;
if (!useArtisan && !/[?&]codeowl\b/.test(location.search)) {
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
    const lodNode = g.scene.getObjectByName('OwlLod');
    if (lodNode) {
      lodNode.traverse(o => { if (o.isMesh) { if (!/^Eye/.test(o.name)) { o.material.roughness = .8; addRim(o.material); } o.material.metalness = 0; o.castShadow = true; } });
      if (lodNode.parent) lodNode.parent.remove(lodNode);
      OWL_LOD = lodNode;
    }
    PARTS = {}; g.scene.traverse(o => { if (o.isMesh) { if (!/^Eye/.test(o.name)) { o.material.roughness = .8; addRim(o.material); } o.material.metalness = 0; PARTS[o.name] = o; } });
    if (!PARTS.Body || !PARTS.Head) PARTS = null;
  } catch (e) { PARTS = null; OWL_LOD = null; }
}
const part = (name, parent, origin) => { const m = PARTS[name].clone(); m.position.sub(origin); m.castShadow = true; parent.add(m); return m; };

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .72, ...o });

export function buildOwl() {
  if(useArtisan){const scout=buildArtisanScout();if(scout)return scout;}
  const owl = new THREE.Group();
  const rig = new THREE.Group(); owl.add(rig);
  const fluff = mat('#c98b5a'), wingC = mat('#a86d43'), cream = mat('#fbe7c6'), dark = mat('#2b1a12', { roughness: .12 });
  const orange = mat('#f2a23a', { roughness: .5 }), blush = mat('#ff9e94', { roughness: .9, transparent: true, opacity: .85 });
  const add = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); parent.add(o); return o; };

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
