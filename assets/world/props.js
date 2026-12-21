// Characters & Props: Blender-built props and critters for the sky islands.
// models/props.glb  hollow oak, tinker desk, career island set, lantern,
//                   signpost, entry frame, ring (one file, roots by name)
// models/critters.glb  crow, goose, cat
// models/city.glb   the Data island's cyberpunk city kit
// Everything is painted in vertex colour (colour x top-light gradient x baked
// occlusion; see /mnt/project-files/sky-islands/blender/charprops/). Each
// builder returns a fresh Group, or null when its file couldn't load, so the
// caller can keep its code-built fallback. Node names lose their dots in
// three.js ("TinkerDesk.Screen" -> "TinkerDeskScreen").
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/jsm/GLTFLoader.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { PM, screen as twScreen } from './twilight.js';
import { EXHIBITS } from './exhibits.js';

const ROOTS = {};
// Painted colour keeps reading on faces the dusk lights barely reach (the same
// trick models.js uses for Environments' pieces). Glow materials stay unlit.
const lit = new WeakSet();
function paintLit(m, k = .28) {
  if (lit.has(m)) return; lit.add(m);
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * ' + k.toFixed(2) + ';\n#endif'); };
  m.customProgramCacheKey = () => 'cpLit' + k;
}
function prep(scene) {
  scene.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    if (/^glow/.test(m.name)) {
      // Screens, bulbs and data strips: unlit and bright so bloom picks them up.
      if (/Arcade(Screen|Marquee)/.test(o.name) && o.geometry.attributes.color) { o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, name: m.name }); o.material.userData.unlit = true; } // painted game picture
      else if (!m.userData.unlit) { const c = m.emissive && m.emissive.getHex() ? m.emissive.clone() : m.color.clone(); o.material = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, name: m.name }); o.material.userData.unlit = true; }
      o.castShadow = false;
    } else { o.castShadow = o.receiveShadow = true; if (o.geometry.attributes.color) paintLit(m); }
  });
  for (const r of scene.children) ROOTS[r.name] = r;
}
if (!/[?&](nomodels|noprops)\b/.test(location.search)) {
  const L = new GLTFLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
  const files = await Promise.all(['props.glb', 'critters.glb', 'city.glb'].map(f => L.loadAsync(u(f)).catch(() => null)));
  for (const g of files) if (g) prep(g.scene);
}
// A fresh copy of a root: geometry and materials are shared, transforms are not.
export function prop(name) { const r = ROOTS[name]; if (!r) return null; const c = r.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); return c; }
export const hasProps = () => !!ROOTS.HollowOak;
const find = (g, n) => g.getObjectByName(n);
// Fewer draw calls: fold every static mesh of a group into one mesh per
// material (and attribute set). Meshes whose name matches `keep`, and
// everything under a kept node, stay separate so code can still move, hide or
// repaint them. Cached per root, so each prop is merged once.
const merged = new Map();
function mergeStatic(g, keep) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), buckets = new Map(), drop = [];
  const kept = o => { for (let p = o; p && p !== g; p = p.parent) if (keep.test(p.name)) return true; return false; };
  g.traverse(o => {
    if (!o.isMesh || kept(o) || o.children.length) return;
    const geo = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid + '|' + Object.keys(geo.attributes).sort().join() + '|' + !!geo.index;
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], shadow: o.castShadow }); buckets.get(key).geos.push(geo); drop.push(o);
  });
  for (const o of drop) o.parent.remove(o);
  for (const { mat, geos, shadow } of buckets.values()) { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = g.name + 'Static'; g.add(m); }
  return g;
}
const KEEP = {
  HollowOak: /Wall\d|Screen|Glow/, TinkerDesk: /Monitor|RingPad|Bulb|TabletScreen/, EsportsCorner: /Screen/, ZooGate: /Spinner|Glow|Globe|Sign|Window/,
  PosCorner: /Led|Screen/, CredBoard: /Cert\d$/, Postbox: /Flag/, Lantern: /Lamp/, Signpost: /Front|Back/, EntryFrame: /Glow|Panel/, Ring: /Strip/,
  Crow: /Wing/, Goose: /Wing/, Cat: /Tail/, City: /Screen(Back)?$|Stream/,
};
for (const n of Object.keys(ROOTS)) if (KEEP[n]) mergeStatic(ROOTS[n], KEEP[n]);
// The city kit is merged as one group (its roots never move on their own).
// Project spots on the Data island are exhibits.js's (Animation & Gameplay own
// them, QA-24); the round 2 skyline is laid out so every ring clears its
// building by .5 or more.
if (ROOTS.CityHQ) { const city = new THREE.Group(); city.name = 'City'; for (const n of Object.keys(ROOTS).filter(n => /^City/.test(n))) city.add(ROOTS[n]); mergeStatic(city, KEEP.City); ROOTS.City = city; }

// ── Games island: the hollow great oak ──
// Island-local frame, origin = trunk centre (world.js puts the oak at (0, 0, -.2)).
export const OAK_META = {"exhibits": [{"id": "owlpark", "at": [-0.562, -0.144], "face": -1.822, "screen": "HollowOakAlcove0Screen"}, {"id": "crow", "at": [-0.247, -0.525], "face": -2.702, "screen": "HollowOakAlcove1Screen"}, {"id": "patch", "at": [0.247, -0.525], "face": 2.702, "screen": "HollowOakAlcove2Screen"}, {"id": "lighthouse", "at": [0.562, -0.144], "face": 1.822, "screen": "HollowOakAlcove3Screen"}], "colliders": [[0.517, 0.993, 0.2], [0.704, 0.871, 0.2], [0.863, 0.714, 0.2], [0.988, 0.528, 0.2], [1.073, 0.321, 0.2], [1.115, 0.102, 0.2], [1.113, -0.122, 0.2], [1.067, -0.341, 0.2], [0.978, -0.546, 0.2], [0.85, -0.729, 0.2], [0.688, -0.884, 0.2], [0.499, -1.003, 0.2], [0.29, -1.082, 0.2], [0.069, -1.118, 0.2], [-0.155, -1.109, 0.2], [-0.372, -1.056, 0.2], [-0.574, -0.962, 0.2], [-0.754, -0.828, 0.2], [-0.903, -0.662, 0.2], [-1.017, -0.469, 0.2], [-1.09, -0.258, 0.2], [-1.119, -0.036, 0.2], [-1.104, 0.187, 0.2], [-1.045, 0.403, 0.2], [-0.944, 0.602, 0.2], [-0.806, 0.778, 0.2], [-0.635, 0.922, 0.2], [-0.4, 0.98, 0.1], [-0.4, 1.16, 0.1], [-0.4, 1.34, 0.1], [0.4, 0.98, 0.1], [0.4, 1.16, 0.1], [0.4, 1.34, 0.1], [-0.828, 1.205, 0.2], [-0.84, 1.448, 0.15], [-0.863, 1.659, 0.11], [0.839, 1.221, 0.2], [0.855, 1.475, 0.15], [0.882, 1.695, 0.11], [1.432, -0.182, 0.2], [1.603, -0.363, 0.15], [1.757, -0.505, 0.11], [-1.46, -0.083, 0.2], [-1.659, -0.224, 0.15], [-1.84, -0.334, 0.11], [0.751, -1.188, 0.2], [0.74, -1.399, 0.15], [0.746, -1.578, 0.11], [-0.847, -1.169, 0.2], [-0.877, -1.39, 0.15], [-0.916, -1.582, 0.11], [0.63, 0.305, 0.19]], "cutaway": ["HollowOakWall00", "HollowOakWall01", "HollowOakWall02", "HollowOakWall03", "HollowOakWall04", "HollowOakWall05", "HollowOakWall06", "HollowOakWall07", "HollowOakWall08", "HollowOakWall09"], "door": {"at": [0, 1.447], "width": 0.6, "height": 0.88, "face": 3.141592653589793}, "canopySeat": {"y": 2.3, "r": 1.25}, "lights": {"lantern": [0.016, 0.91, -0.881], "doorLantern": [0.014, 0.83, 1.31], "lantern2": [-0.768, 0.86, 0.298]}};
export function hollowOak() {
  const g = prop('HollowOak'); if (!g) return null;
  const m = OAK_META, d = m.door.at;
  g.userData = {
    exhibits: m.exhibits.map(e => ({ id: e.id, at: e.at, face: e.face })),
    colliders: m.colliders,
    cutaway: m.cutaway.map(n => find(g, n)).filter(Boolean),
    screens: m.exhibits.map(e => ({ mesh: find(g, e.screen), kind: e.id })).filter(s => s.mesh),
    // For world.js's wall ring: centre, radius, door angle (atan2(x, z), as world.js lays the ring) and
    // half-width of the opening in radians.
    hollow: { x: 0, z: 0, r: 1.1, door: Math.atan2(d[0], d[1]), gap: (m.door.width / 2) / Math.hypot(d[0], d[1]) + .05 },
    door: m.door, canopySeat: m.canopySeat,
    lanterns: ['HollowOakLanternGlow', 'HollowOakDoorLanternGlow'].map(n => find(g, n)).filter(Boolean),
  };
  return g;
}

// ── Data island: the cyberpunk city kit ──
// Roots sit at their suggested spots in island-local units.
export const CITY_META = {"colliders": [[0.5, -1.35, 0.546], [-3.05, 0.5, 0.303], [2.95, -0.35, 0.458], [-2.55, -1.75, 0.356], [-0.6, -2.75, 0.284], [-1.45, -1.25, 0.372], [1.9, -2.5, 0.282], [-1.6, -2.6, 0.314], [2.75, -1.45, 0.306], [2.05, 1.9, 0.186], [-1.982, 2.208, 0.07], [-1.118, 1.892, 0.07], [-2.1, -0.95, 0.05], [2.0, -0.95, 0.05], [-2.1, 1.75, 0.05]], "screens": [{"mesh": "CityHQScreen", "kind": "fraud"}, {"mesh": "CityTowerAScreen", "kind": "sql"}, {"mesh": "CityTowerBScreen", "kind": "forecast"}, {"mesh": "CityBlock3Screen", "kind": "kpi"}, {"mesh": "CityBlock1Screen", "kind": "flow"}, {"mesh": "CityKioskScreen", "kind": "segments"}, {"mesh": "CityKioskScreenBack", "kind": "segments"}, {"mesh": "CityBillboardScreen", "kind": "kpi"}], "streams": ["CityHQStream"]};
export function cyberCity() {
  if (!ROOTS.City) return null;
  const g = ROOTS.City.clone(true);
  const m = CITY_META;
  g.userData = { colliders: m.colliders,
    screens: m.screens.map(s => ({ mesh: find(g, s.mesh), kind: s.kind })).filter(s => s.mesh),
    streams: m.streams.map(n => find(g, n)).filter(Boolean) };
  return g;
}

// ── Tinker island: desk, monitor (Owl OS screen), ring pad ──
// Desk top about 1.0 x .5 at height .55; front faces +z.
export function tinkerDesk() {
  const g = prop('TinkerDesk'); if (!g) return null;
  g.userData = { desk: g, mon: find(g, 'TinkerDeskMonitor'), scr: find(g, 'TinkerDeskScreen'), tablet: find(g, 'TinkerDeskTabletScreen'),
    ringPad: find(g, 'TinkerDeskRingPad'), bulb: find(g, 'TinkerDeskLampBulb') };
  return g;
}
// Put a canvas texture (e.g. twilight.js osTex) on the monitor screen.
// glTF screens carry glTF UVs (v runs top to bottom), so a canvas texture on
// them must not be flipped the way three.js flips canvases by default; flipped,
// the charts and text read upside down/mirrored (QA-23). Each screen owns its
// texture, so this changes nothing elsewhere.
export function setScreen(mesh, tex) {
  if (!mesh) return;
  tex.flipY = false; tex.needsUpdate = true;
  mesh.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
export function ringModel() {
  const g = prop('Ring'); if (!g) return null; g.userData.live = true;
  // A warm strip, so the glow doesn't fight the gold (Art Director, r1 review).
  const strip = find(g, 'RingStrip'); if (strip) { strip.material = strip.material.clone(); strip.material.color.set('#ffcf7a'); }
  return g;
}

// ── Career island, in path order ──
export function esportsCorner() { const g = prop('EsportsCorner'); if (g) g.userData = { screens: ['EsportsCornerScreen', 'EsportsCornerMonScreen'].map(n => find(g, n)).filter(Boolean) }; return g; }
export function zooGate() { const g = prop('ZooGate'); if (g) { g.userData = { spinners: ['ZooGateSpinner0', 'ZooGateSpinner1'].map(n => find(g, n)).filter(Boolean) }; g.userData.spinners.forEach(s => { s.userData.live = true; }); } return g; }
export function posCorner() { const g = prop('PosCorner'); if (g) g.userData = { leds: [0, 1, 2, 3].map(i => find(g, 'PosCornerLed' + i)).filter(Boolean), screen: find(g, 'PosCornerScreen') }; return g; }
export function credBoard() { const g = prop('CredBoard'); if (g) g.userData = { certs: [0, 1, 2].map(i => find(g, 'CredBoardCert' + i)).filter(Boolean) }; return g; }
export function postbox() { const g = prop('Postbox'); if (g) { g.userData = { flag: find(g, 'PostboxFlag') }; if (g.userData.flag) g.userData.flag.userData.live = true; } return g; }

// ── Kit ──
export function lantern() { const g = prop('Lantern'); if (g) { const lamp = find(g, 'LanternLamp'); g.userData = { lantern: true, lamp, glass: find(g, 'LanternGlass'), live: true }; } return g; }
export function signpost() { const g = prop('Signpost'); if (g) g.userData = { boards: [0, 1].map(i => find(g, 'SignpostBoard' + i)).filter(Boolean) }; return g; }
export function entryFrame() { const g = prop('EntryFrame'); if (g) g.userData = { glow: find(g, 'EntryFrameGlow'), panel: find(g, 'EntryFramePanel') }; return g; }

// ── Critters (wings flap with rotation.z, like the code-built ones) ──
const winged = (name, l, r) => { const g = prop(name); if (g) g.userData.wings = [find(g, l), find(g, r)]; return g; };
export const crow = () => winged('Crow', 'CrowWingL', 'CrowWingR');
export const goose = () => { const g = winged('Goose', 'GooseWingL', 'GooseWingR'); if (g) g.traverse(o => { if (o.isMesh) o.castShadow = false; }); return g; };
export function cat() { const g = prop('Cat'); if (g) g.userData = { tail: find(g, 'CatTail'), live: true }; return g; }

// ── Swap the code-built pieces of an island for these models ──
// world.js calls dressProps(id, g) at the end of dress(def), where g is the
// island's dress group. It keeps every handle world.js and anim.js read
// (userData.ws fields, oak.userData.arcade/egg, gate spinners, pb.flag,
// screens), so nothing else has to change; with no models it does nothing.
// Career stations from the doorway list. Each id's ring is on the path; the
// station sits behind it on the path's inner side (toward the home tree),
// turned to face the path. The path counts as laid once an
// 'itpos' ring exists; until then the round 2 spots below hold. 'credentials'
// falls back to the résumé ring.
const LEGACY = { esports: { x: -1.3, z: -.1, ry: .35 }, zootampa: { x: 1.2, z: -.2, ry: -.3 }, itpos: { x: 1.9, z: .35, ry: -.6 },
  credentials: { x: -.25, z: .3, ry: .15 }, contact: { x: .8, z: 1.05, ry: -.4 } };
const CAREER = ['esports', 'zootampa', 'itpos', 'credentials', 'contact'], EDGE = 2.4 * .86, TREE = new THREE.Vector2(-.5, -.5); // world.js homeTree spot
// Per station: how far behind its ring (off), slide along the path (slide),
// scale (s), and the model's own centre in local x (cx; the zoo gate's booth
// end makes it lopsided). Tuned so neighbours keep at least .15 clear and the
// IT desk stands beside the zoo gate, not in front of it (Director 04:50 UTC).
const STN = { esports: { off: .6, s: .65, cx: 0, hw: .57 }, zootampa: { off: .65, s: .55, cx: -.255, hw: .86 },
  itpos: { off: .55, s: .72, cx: .09, hw: .42 }, credentials: { off: .5, s: .8, cx: 0, hw: .42 }, contact: { off: .45, s: 1, cx: 0, hw: .12 } };
const GAP = .3;   // lawn kept between neighbouring stations (review 22: 1.5 owl-widths or more)
// What blocks the owl, in each model's local units (x, z, r): only the solid
// parts, so the open stage and the turnstile lanes stay walkable.
const STN_COLLIDE = {
  esports: [[-.35, -.42, .14], [0, -.42, .14], [.35, -.42, .14], [-.13, -.15, .13], [.25, .2, .1]],
  zootampa: [[-.87, .05, .2], [-.28, 0, .09], [.12, 0, .09], [.52, 0, .09]],
  itpos: [[-.2, 0, .16], [.12, 0, .16], [.4, 0, .12]], credentials: [[-.3, 0, .1], [0, 0, .1], [.3, 0, .1]], contact: [[0, .04, .12]] };
export function careerStations(list = EXHIBITS) {
  const ring = {}; for (const e of list) if (e.isle === 'about') ring[e.id] = new THREE.Vector2(e.at[0], e.at[1]);
  if (!ring.itpos) return { ...LEGACY };   // path not laid yet: round 2 spots
  if (!ring.credentials && ring.resume) ring.credentials = ring.resume.clone();
  const ids = CAREER.filter(k => ring[k]), out = {}, base = {};
  ids.forEach((k, i) => {
    const p = ring[k], a = ring[ids[Math.max(0, i - 1)]], b = ring[ids[Math.min(ids.length - 1, i + 1)]];
    const t = b.clone().sub(a); if (t.lengthSq() < 1e-6) t.set(1, 0); t.normalize();
    // Stations stand on the path's inner side, toward the home tree the path
    // circles (review 22: a clock face round the tree), so they face out to
    // the path and the camera and never hang off the rim.
    const n = new THREE.Vector2(-t.y, t.x); if (n.dot(TREE.clone().sub(p)) < 0) n.negate();
    base[k] = { p, t, n, q: p.clone().addScaledVector(n, STN[k].off) };
  });
  // Neighbours too close? Each station is a segment along its own width
  // (hw x scale, turned to face the path); keep GAP of lawn plus a little for
  // depth between neighbouring segments, sliding the pair apart along the path.
  const seg = k => { const { q, n } = base[k], ax = new THREE.Vector2(-n.y, n.x), h = STN[k].hw * STN[k].s; return [q.clone().addScaledVector(ax, -h), q.clone().addScaledVector(ax, h)]; };
  const dps = (p, [a, b]) => { const ab = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, u)); };
  for (let pass = 0; pass < 8; pass++) for (let i = 0; i + 1 < ids.length; i++) {
    const A = base[ids[i]], B = base[ids[i + 1]], sa = seg(ids[i]), sb = seg(ids[i + 1]);
    const d = Math.min(...sa.map(p => dps(p, sb)), ...sb.map(p => dps(p, sa))), need = GAP + .15;
    if (d >= need) continue;
    // slide each along its own width (parallel to its front), away from the
    // other, so neither moves toward its ring
    const push = (need - d) / 2 + .01, away = (X, Y) => { const ax = new THREE.Vector2(-X.n.y, X.n.x); return ax.dot(X.q.clone().sub(Y.q)) < 0 ? ax.negate() : ax; };
    const da = away(A, B), db = away(B, A); A.q.addScaledVector(da, push); B.q.addScaledVector(db, push);
  }
  for (const k of ids) {
    const { p, n, q } = base[k], c = STN[k], lim = EDGE - c.hw * c.s * .6; if (q.length() > lim) q.setLength(lim);
    const ry = Math.atan2(-n.x, -n.y);   // local +x then runs along (cos ry, -sin ry)
    out[k] = { x: q.x - c.s * c.cx * Math.cos(ry), z: q.y + c.s * c.cx * Math.sin(ry), ry, s: c.s, ring: [p.x, p.y] };
  }
  return out;
}
const placed = (o, x, z, ry = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
function swapLanterns(g) {
  const found = []; g.traverse(o => { if (o.userData && o.userData.lantern && !o.userData.cp) found.push(o); });
  found.forEach(o => {
    const L = lantern(); if (!L) return; L.userData.lantern = false; L.userData.live = false;
    o.children.filter(c => c.isMesh).forEach(c => { c.visible = false; });
    o.add(L); o.userData.cp = true;
    // The old lantern's point light sat right under the new iron cap and washed
    // it pale pink; move it into the glass.
    if (o.userData.light && L.userData.lamp) o.userData.light.position.set(L.userData.lamp.position.x, L.userData.lamp.position.y - .145, 0);
    // world.js dims or lights the lantern through userData.bulb.
    if (L.userData.glass) o.userData.bulb = L.userData.glass;
  });
}
export function dressProps(id, g) {
  if (!hasProps()) return;
  const u = g.userData;
  if (id === 'workshop' && u.ws) {
    const ws = u.ws, w = ws.userData, D = tinkerDesk();
    if (D) {
      const old = w.desk; D.position.copy(old.position); D.rotation.copy(old.rotation); ws.remove(old); ws.add(D);
      const d = D.userData;
      setScreen(d.scr, w.offT); if (w.onT) { w.onT.flipY = false; w.onT.needsUpdate = true; } w.scr = d.scr;
      if (w.glow) { d.mon.add(w.glow); w.glow.position.set(0, .34, .4); }
      w.desk = D; w.mon = d.mon;
      // The desk lamp is the tinker island's brightest point (bible sec. 4/7):
      // a little bigger with a hot cream bulb. Its warm pool is baked by Tech
      // Art (a live point light here lit the shed gable, so there is none).
      const lamp = D.getObjectByName('TinkerDeskLamp');
      if (lamp && d.bulb) { lamp.scale.setScalar(1.3); d.bulb.material = d.bulb.material.clone(); d.bulb.material.color.set('#ffd9a0'); }
      // The ring: the same pivot conventions as the old torus (its axis on local z).
      const R = ringModel();
      if (R) {
        const ring = new THREE.Group(); R.rotation.x = -Math.PI / 2; R.scale.setScalar(1.35); ring.add(R); ring.userData.live = true;
        D.updateMatrixWorld(true); const p = d.ringPad.position.clone(); p.y += .03;
        ring.position.copy(p); ring.rotation.set(Math.PI / 2.4, 0, 0); D.add(ring);
        w.ring = ring; w.ringHome = ring.position.clone(); w.ringRot = ring.rotation.clone();
      }
    }
    // Wi-Fi mast for the cat finder: the Blender mast replaces the code pole;
    // the code's pulsing rings move to its glowing tip.
    const W = prop('WifiMast'), rings = w.rings || [];
    if (W && rings[0] && rings[0].parent) {
      const mast = rings[0].parent; mast.children.filter(c => c.isMesh && !rings.includes(c)).forEach(c => { c.visible = false; });
      mast.add(W); rings.forEach(r => r.position.set(.018, 1.28, 0));
    }
    const C = cat(); if (C && w.cat) { C.position.copy(w.cat.position); C.rotation.copy(w.cat.rotation); C.userData.live = true; ws.remove(w.cat); ws.add(C); w.cat = C; }
  }
  if (id === 'oak' && u.oak) {
    const o = u.oak, H = hollowOak();
    if (H) {
      // Keep Environments' canopy and the door light; the hollow replaces the
      // trunk, the painted door, the arcade cabinet, the crow stub and the sign.
      for (const c of [...o.children]) { if (c.isLight || c.name === 'OakCanopy' || c.position.y > 2 || c === o.userData.egg) continue; o.remove(c); }
      o.add(H);
      const frame = H.getObjectByName('HollowOakDoorFrame'); if (frame) frame.userData.oakEgg = true;
      if (o.userData.egg) o.userData.egg.position.set(-.16, .07, 1.25);
      o.userData.arcade = { material: {} }; // world.js pulses it; the alcove screens glow instead
      o.userData.hollow = H.userData.hollow; o.userData.exhibits = H.userData.exhibits; o.userData.cutaway = H.userData.cutaway; o.userData.screens = H.userData.screens;
    }
  }
  if (id === 'data') {
    const city = cyberCity();
    if (city) {
      const bricks = PM('bricks');
      for (const c of [...g.children]) {
        let brick = false; c.traverse(m => { if (m.material === bricks) brick = true; });
        if (brick) g.remove(c);
        else if (c.userData.noCollide) for (const d of [...c.children]) if (!(d.material && d.material.isShaderMaterial)) c.remove(d); // keep the light lanes, drop floor screens and strings
      }
      g.add(city);
      // An iron garden lantern doesn't belong in the future city (Art Director, r1 review).
      for (const c of [...g.children]) if (c.userData.lantern) g.remove(c);
      // The city's holo screens carry the same live charts world.js redraws.
      u.screens = city.userData.screens.map(sc => { const tex = twScreen(sc.kind); setScreen(sc.mesh, tex); return tex; });
      u.city = city;
    }
  }
  if (id === 'about') {
    // Career island (review 14): one curved path, esports -> zoo gate ->
    // IT/POS corner -> credentials board -> post box. The Level Designer owns
    // the path (EXHIBITS in exhibits.js); each station stands just behind its
    // ring, on the far side of the path from the walk camera, and faces the path.
    const rm = c => { if (c) g.remove(c); };
    const at = (c, x, z) => Math.abs(c.position.x - x) < .01 && Math.abs(c.position.z - z) < .01;
    for (const c of [...g.children]) if (at(c, -1.25, .75) || at(c, -.95, .9) || at(c, -.35, 1.25)) g.remove(c); // flamingos and bench
    // The owl's perch stump read as a hole on the pink ring (review 16): same
    // spot and size, painted as a cut log with a pale ring-marked top.
    for (const c of [...g.children]) if (c.isMesh && at(c, .35, .35) && c.geometry.type === 'CylinderGeometry') {
      const P = new THREE.Group(); P.position.copy(c.position); P.name = 'PerchStump';
      const side = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .25, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#8a6450', roughness: .85, side: THREE.DoubleSide }));
      const top = new THREE.Mesh(new THREE.CircleGeometry(.16, 20), new THREE.MeshStandardMaterial({ color: '#e6c79a', roughness: .8 })); top.rotation.x = -Math.PI / 2; top.position.y = .126;
      const ring = new THREE.Mesh(new THREE.RingGeometry(.07, .085, 20), new THREE.MeshStandardMaterial({ color: '#b98d63', roughness: .8 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .128;
      for (const m of [side, top, ring]) { m.castShadow = m.receiveShadow = true; P.add(m); }
      g.remove(c); g.add(P);
    }
    rm(u.gate); rm(u.pb);
    const st = careerStations(), E = esportsCorner(), Z = zooGate(), P = posCorner(), B = credBoard(), M = postbox();
    const put = (o, k, s) => { const q = st[k]; if (!o || !q) return; g.add(placed(o, q.x, q.z, q.ry, q.s || s)); if (q.s) o.userData.colliders = STN_COLLIDE[k]; };
    put(E, 'esports', .8); put(Z, 'zootampa', .8); put(P, 'itpos', .8); put(B, 'credentials', .85); put(M, 'contact', 1.05);
    u.gate = Z; u.pb = M;
    u.career = { esports: E, zoo: Z, pos: P, creds: B, postbox: M, spots: st };
  }
  swapLanterns(g);
}
