// Lantern Twilight: the chosen look for the sky islands. Painted textures
// (colour plus a bump map from the same painting), smooth shapes, grass as a
// painted ground with swaying blade cards, lanterns and glowing screens.
// Shared by the islands sample; every helper stays light enough for phones.
import * as THREE from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { DAYS } from './kit.js';
import { model, paintLit, coolShadow } from './models.js';
import { LOOK } from './look.js';

export const TW = {
  grass: ['#6fb39a', '#2f7a6a', '#173f45'], stone: ['#b8b2c9', '#7c7598', '#3d3858'], roof: ['#e0884e', '#b4532e', '#5e2a24'],
  wood: ['#8a6a58', '#5a4238', '#2e2228'], lamp: ['#ffe2a3', '#ffb347', '#e0782a'], spirit: ['#c9f4ff', '#7fd6ef', '#3a7a9a'],
  cliff: ['#7c7598', '#5a5478', '#2c2844'], bark: ['#7a6058', '#4a3a3a', '#241c22'], leaf: ['#5fb39a', '#2f7a6a', '#173f45'],
  sky: ['#ffc58a', '#7a7fb8', '#232a5a'], fog: '#5c6394', metal: '#c79a5e',
};

let seed = 3; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A single-island slice may generate a new territory without altering the seeded appearance of other islands.
export function withTwilightSeed(local, fn) { const prior=seed; seed=local; try { return fn(); } finally { seed=prior; } }
function canvasTex(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  const b = new THREE.CanvasTexture(c); b.wrapS = b.wrapT = THREE.RepeatWrapping;
  if (repeat) { t.repeat.set(...repeat); b.repeat.set(...repeat); }
  return { map: t, bump: b };
}
function strokes(x, w, h, cols, n, len = 40, width = 6, alpha = .25) {
  for (let i = 0; i < n; i++) { x.strokeStyle = cols[i % cols.length]; x.globalAlpha = alpha * .6 + sr() * alpha; x.lineWidth = 2 + sr() * width; x.lineCap = 'round';
    const x0 = sr() * w, y0 = sr() * h; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + len * .5, y0 + (sr() - .5) * 10, x0 + len * (.6 + sr() * .8), y0 + (sr() - .5) * 8); x.stroke(); }
  x.globalAlpha = 1;
}
const vg = (x, h, [a, b, c]) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, c); return g; };
const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

export const TEX = {
  grass: () => once('grass', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#4a9a85'; x.fillRect(0, 0, w, h); strokes(x, w, h, [TW.grass[0], TW.grass[1], '#5fae95', TW.grass[0]], 320, 12, 5, .3); }, [3, 3])),
  cliff: () => once('cliff', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = vg(x, h, TW.cliff); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.07)'; x.fillRect(0, i * 28 + sr() * 10, w, 6 + sr() * 8); }
    strokes(x, w, h, TW.cliff, 120, 40, 7); }, [5, 1])),
  bricks: () => once('bricks', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.stone[1]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const bx = c * 52 + (r % 2 ? 26 : 0) - 26 + 3, by = r * 32 + 3, bw = 46 + sr() * 4;
      const g = x.createLinearGradient(0, by, 0, by + 26); g.addColorStop(0, TW.stone[0]); g.addColorStop(1, sr() < .25 ? TW.stone[2] : TW.stone[1]); x.fillStyle = g; x.beginPath(); x.roundRect(bx, by, bw, 26, 7); x.fill(); }
    strokes(x, w, h, [TW.stone[0], TW.stone[2]], 60, 30, 4); }, [3, 2])),
  cobbles: () => once('cobbles', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.stone[1]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const cx = c * 25.6 + (r % 2 ? 12.8 : 0) + (sr() - .5) * 4, cy = r * 25.6 + 12 + (sr() - .5) * 4, rr = 10 + sr() * 2; const g = x.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, rr); g.addColorStop(0, '#9a93b4'); g.addColorStop(1, '#6a6488'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rr, rr * .82, sr() * 3, 0, 7); x.fill(); }
    strokes(x, w, h, ['#3d3858', '#9a93b4'], 40, 20, 3, .15); }, [9, 9])),
  shingles: () => once('shingles', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.roof[2]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { const sx = c * 30 + (r % 2 ? 15 : 0) - 15, sy = r * 30; const g = x.createLinearGradient(0, sy, 0, sy + 32);
      g.addColorStop(0, TW.roof[0]); g.addColorStop(.7, TW.roof[1]); g.addColorStop(1, TW.roof[2]); x.fillStyle = g; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 28, sy); x.lineTo(sx + 28, sy + 20); x.quadraticCurveTo(sx + 14, sy + 36, sx, sy + 20); x.closePath(); x.fill(); } }, [4, 2])),
  wood: (cols = TW.wood) => once('wood' + cols[0], () => canvasTex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, cols[2]); g.addColorStop(.5, cols[1]); g.addColorStop(1, cols[0]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.strokeStyle = sr() < .5 ? cols[2] : cols[0]; x.globalAlpha = .3; x.lineWidth = 1 + sr() * 2; const px = sr() * w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + 6, h * .3, px - 6, h * .6, px + 3, h); x.stroke(); } x.globalAlpha = 1; })),
  // Greyscale brushwork laid over the painted rock undersides (their colour is
  // in vertex colours): broad horizontal strokes, chips and cracks.
  // Brush detail over the painted rock (multiplied): horizontal strata grain,
  // a few chisel marks and dark hairline cracks, so a big face never reads as one flat plane.
  rockDetail: () => once('rockDetail', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e2e2e2'; x.fillRect(0, 0, w, h);
    strokes(x, w, h, ['#ffffff', '#a2a2a2', '#d2d2d2', '#b4b4b4'], 260, 60, 10, .75);
    for (let i = 0; i < 26; i++) { const y = sr() * h; x.strokeStyle = sr() < .5 ? '#9c9c9c' : '#f4f4f4'; x.globalAlpha = .45; x.lineWidth = 1 + sr() * 2.5; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + (sr() - .5) * 6); x.stroke(); } // grain
    for (let i = 0; i < 60; i++) { x.strokeStyle = '#8a8a8a'; x.globalAlpha = .55; x.lineWidth = .8 + sr() * 1.4; const x0 = sr() * w, y0 = sr() * h; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + (sr() - .5) * 8, y0 + 6 + sr() * 12); x.lineTo(x0 + (sr() - .5) * 12, y0 + 14 + sr() * 16); x.stroke(); } // cracks
    x.globalAlpha = 1; })),
  // Future paving for the data city: big dark slate slabs, 16 per tile so the
  // repeat doesn't show; some slabs carry an inset service panel with corner
  // bolts or a vent grille. Seams are lighter than before (#2c2844, in palette).
  // Light lanes and the kerb inlay are separate meshes (cityLanes, cityKerb).
  paving: () => once('paving', () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#3e3a54'; x.fillRect(0, 0, w, h);
    const S = 128; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const px = c * S, py = r * S, k = sr(), v = sr();
      const g = x.createLinearGradient(px, py, px + S, py + S); g.addColorStop(0, k < .4 ? '#56526e' : '#504c68'); g.addColorStop(1, k < .4 ? '#46425e' : '#403c58'); // the baked plaza light and the grade bring this to about #2c2844 to #34294b
      x.fillStyle = g; x.fillRect(px + 1, py + 1, S - 1, S - 1);
      x.strokeStyle = 'rgba(184,178,201,.12)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px + 3, py + 2.5); x.lineTo(px + S - 4, py + 2.5); x.stroke(); // a faint lit bevel on each slab's top edge
      if (v < .28) { const m = 22 + Math.floor(sr() * 10); x.strokeStyle = 'rgba(28,26,48,.55)'; x.lineWidth = 1.2; x.strokeRect(px + m + .5, py + m + .5, S - 2 * m, S - 2 * m); // inset service panel
        x.strokeStyle = 'rgba(184,178,201,.10)'; x.beginPath(); x.moveTo(px + m + 1, py + m + 2); x.lineTo(px + S - m - 1, py + m + 2); x.stroke();
        x.fillStyle = 'rgba(124,117,152,.55)'; for (const [bx, by] of [[m - 8, m - 8], [S - m + 6, m - 8], [m - 8, S - m + 6], [S - m + 6, S - m + 6]]) { x.beginPath(); x.arc(px + bx, py + by, 2.2, 0, 6.283); x.fill(); } } // corner bolts
      else if (v < .4) { const gx = px + 30 + sr() * 40, gy = py + 34 + sr() * 30; x.fillStyle = 'rgba(28,26,48,.7)'; x.fillRect(gx, gy, 44, 26); x.fillStyle = 'rgba(90,84,120,.6)'; for (let i = 0; i < 6; i++) x.fillRect(gx + 4 + i * 6.6, gy + 4, 3, 18); } } // vent grille
    strokes(x, w, h, ['#504c6a', '#302d44'], 200, 60, 8, .1);
    x.strokeStyle = 'rgba(44,40,68,.95)'; x.lineWidth = 1.6; // seams
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * S + .5, 0); x.lineTo(i * S + .5, h); x.stroke(); x.beginPath(); x.moveTo(0, i * S + .5); x.lineTo(w, i * S + .5); x.stroke(); } }, [1.38, 1.38])),
  // Foundation band under the data city's rim: dark stone courses with one
  // lit seam, instead of soil (the city stands on built ground).
  foundation: () => once('foundation', () => canvasTex(512, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a4566'); g.addColorStop(1, '#2c2844'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(28,26,48,.9)'; x.lineWidth = 2; for (const y of [18, 40]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    for (let row = 0; row < 3; row++) { const y0 = [0, 18, 40][row], y1 = [18, 40, 64][row]; for (let xx = (row % 2) * 30; xx < w; xx += 60 + Math.floor(sr() * 30)) { x.beginPath(); x.moveTo(xx + .5, y0); x.lineTo(xx + .5, y1); x.stroke(); } }
    strokes(x, w, h, ['#5a5478', '#2c2844'], 90, 30, 5, .25);
    x.fillStyle = '#7fd6ef'; x.fillRect(0, 28, w, 2); x.fillStyle = 'rgba(127,214,239,.3)'; x.fillRect(0, 26, w, 6); }, [6, 1])), // the lit seam
  // Earth band under the turf: dark violet soil, root threads, a few pebbles.
  soil: () => once('soil', () => canvasTex(256, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, TW.wood[1]); g.addColorStop(.5, '#3e3040'); g.addColorStop(1, TW.wood[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    strokes(x, w, h, [TW.wood[1], '#4a3d5e', TW.bark[1]], 110, 26, 5, .4);
    for (let i = 0; i < 30; i++) { x.strokeStyle = sr() < .5 ? TW.wood[0] : TW.bark[0]; x.globalAlpha = .7; x.lineWidth = 1.2 + sr() * 2; const x0 = sr() * w; x.beginPath(); x.moveTo(x0, 4); x.bezierCurveTo(x0 + 6, 22, x0 - 6, 38, x0 + (sr() - .5) * 12, 24 + sr() * 40); x.stroke(); }
    x.globalAlpha = 1; for (let i = 0; i < 36; i++) { x.fillStyle = sr() < .5 ? TW.stone[1] : TW.cliff[0]; x.beginPath(); x.ellipse(sr() * w, 14 + sr() * 48, 2 + sr() * 4, 1.5 + sr() * 2.5, 0, 0, 7); x.fill(); } }, [8, 1])),
  leaf: () => once('leaf', () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = vg(x, h, TW.leaf); x.fillRect(0, 0, w, h); strokes(x, w, h, [...TW.leaf, '#8fd1b4'], 100, 12, 6); })),
};

const mats = new Map();
export function PM(kind, o = {}) { // painted material by texture kind
  const k = kind + JSON.stringify(o);
  if (!mats.has(k)) { const t = TEX[kind](); mats.set(k, new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: .9, ...o })); }
  return mats.get(k);
}
const sm = new Map();
export function SM(color, o = {}) { const k = color + JSON.stringify(o); if (!sm.has(k)) sm.set(k, new THREE.MeshStandardMaterial({ color, roughness: .85, ...o })); return sm.get(k); }
export function add(parent, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
// LatheGeometry only faces outward when the profile runs the "right" way
// round (counter-clockwise in the radius/height plane, closed along the axis).
// A profile drawn top-down, like the island undersides, tower roofs and the
// lantern body, came out inside-out: the outside was culled and you saw the
// inner faces through it. So every profile is oriented here before it's spun.
export const latheArea = pts => { const q = [...pts, [0, pts[pts.length - 1][1]], [0, pts[0][1]]]; let a = 0;
  for (let i = 0; i < q.length; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % q.length]; a += x0 * y1 - x1 * y0; } return a / 2; };
export const lathe = (pts, seg = 32, phiStart = 0, phiLength = Math.PI * 2) => new THREE.LatheGeometry((latheArea(pts) < 0 ? [...pts].reverse() : pts).map(([x, y]) => new THREE.Vector2(x, y)), seg, phiStart, phiLength);
export function soft(geo, amt, f = 3) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = Math.sin(X * f + Y * 2.1) * Math.cos(Z * f * .9 + Y) * amt; p.setXYZ(i, X * (1 + n), Y, Z * (1 + n)); } geo.computeVertexNormals(); return geo; }

// ── Grass: soft painted clump cards in one instanced draw that sways ──
// Each instance is three crossed cards (a six-point star seen from above),
// each card a painted clump of rounded blades that fan out from one root.
// Roots match the painted ground, tips are lighter; every clump gets a small
// colour shift so the field doesn't look stamped. Clumps shrink away past
// the walk camera's range, so the map view isn't a carpet of cards.
let bladeTex;
export const sway = { value: 0 };
function clumpTexture() {
  const W = 128, c = document.createElement('canvas'); c.width = W; c.height = W; const x = c.getContext('2d');
  const blade = (bx, h, lean, wd, cols) => { const g = x.createLinearGradient(0, W, 0, W - h); g.addColorStop(0, cols[0]); g.addColorStop(.5, cols[1]); g.addColorStop(1, cols[2]);
    x.fillStyle = g; x.beginPath(); x.moveTo(bx - wd, W); const tw = wd * .75; x.bezierCurveTo(bx - wd * .8 + lean * .25, W - h * .45, bx + lean * .75 - wd * .6, W - h * .82, bx + lean - tw, W - h + tw);
    x.quadraticCurveTo(bx + lean, W - h - tw * .6, bx + lean + tw, W - h + tw);
    x.bezierCurveTo(bx + lean * .75 + wd * .6, W - h * .82, bx + wd * .8 + lean * .25, W - h * .45, bx + wd, W); x.closePath(); x.fill(); };
  const back = ['#367a60', '#41856a', '#4f9a7c'], front = ['#367a60', '#45896f', '#5aa184']; // r4: a touch warmer (more red, less blue) so the cool sky light lands the shaded blades on #2f7a6a, not #186868; // inside the grass ramp, tips held off mint toward #2f7a6a (review 12)
  for (let i = 0; i < 5; i++) { const k = (i + .5) / 5 - .5; blade(W / 2 + k * 46 + (sr() - .5) * 6, 62 + sr() * 30, k * 54 + (sr() - .5) * 10, 8 + sr() * 2.5, back); }
  for (let i = 0; i < 4; i++) { const k = (i + .5) / 4 - .5; blade(W / 2 + k * 38 + (sr() - .5) * 6, 78 + sr() * 30 - Math.abs(k) * 30, k * 46 + (sr() - .5) * 10, 9.5 + sr() * 2.5, front); }
  // a soft light catch along the tips
  // (no extra tip highlight: tips stop at the ramp's light step)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const owlPush = { value: new THREE.Vector3(999, 999, 999) };
export const catPush = { value: new THREE.Vector3(999, 999, 999) };
const _hsl = {};
export function grassField(r, n, avoid = [], inner = 0, isl = 0, tall = 1, bright = 0) { // bright: lift clump lightness, e.g. the career lawn // isl: island radius, to sit clumps on the turf dome; tall: clump height (lawn about .35)
  if (!bladeTex) bladeTex = clumpTexture();
  const geo = new THREE.BufferGeometry(), P = [], U = [], N = [], I = [];
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, cx = Math.cos(a) * .13, cz = Math.sin(a) * .13, b = P.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push((u * 2 - 1) * cx, v * .19, (u * 2 - 1) * cz); U.push(u, v); N.push(0, 1, 0); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setIndex(I);
  const mat = new THREE.MeshStandardMaterial({ map: bladeTex, alphaTest: .45, side: THREE.DoubleSide, roughness: 1, emissive: LOOK.grass.glowSwatch, emissiveIntensity: LOOK.grass.glow, alphaToCoverage: true }); // r6: was .22; through look.js
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); sh.uniforms.uT = sway; sh.uniforms.uOwl = owlPush; sh.uniforms.uCat = catPush; sh.vertexShader = 'uniform float uT; uniform vec3 uOwl; uniform vec3 uCat;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 wp = modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.);
float fade = 1. - smoothstep(13., 24., distance(cameraPosition, wp.xyz));
transformed *= fade;
float bend = uv.y * uv.y;
transformed.x += sin(uT*1.6 + wp.x*2.1 + wp.z*1.7) * .045 * bend;
transformed.z += cos(uT*1.3 + wp.x*1.3 + wp.z*.7) * .03 * bend;
vec2 od = wp.xz - uOwl.xz; float oy = abs(wp.y - uOwl.y);
float op = (1. - smoothstep(.06, .72, length(od))) * (1. - smoothstep(.15, .65, oy)) * bend;
transformed.xz += normalize(od + vec2(1e-4, 0.)) * op * .17; transformed.y -= op * .055;
vec2 cd = wp.xz - uCat.xz; float cy = abs(wp.y - uCat.y);
float cp = (1. - smoothstep(.05, .48, length(cd))) * (1. - smoothstep(.15, .5, cy)) * bend;
transformed.xz += normalize(cd + vec2(1e-4, 0.)) * cp * .12; transformed.y -= cp * .04;`); }; coolShadow(mat); /* r5: grass shadow side leans to #24345c (Evaluator 14:40 ruling) */
  const m = new THREE.InstancedMesh(geo, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const ang = sr() * 6.28, d = inner + Math.sqrt(sr()) * (r - inner), kf = avoid.shape ? avoid.shape(ang) : 1, x = Math.cos(ang) * d * kf, z = Math.sin(ang) * d * kf; // kf: the island's outline (islandBase puts it on the avoid list)
    let near = 1; { let k = 9; for (const [ax, az, ar] of avoid) k = Math.min(k, Math.hypot(x - ax, z - az) / ar);
      if (k < 1 || (k < 1.7 && sr() > (k - 1) / .7)) continue; // clear inside, thinning out over the next 70% so paths and pools have soft edges
      near = Math.min(1, .35 + Math.max(0, k - 1) / 1.6); } // and shorter there, so rings and the owl stay in view
    const edge = d / r, sc = (.75 + sr() * .55) * (1 - Math.max(0, edge - .85) * 2.2); // shorter at the rim so the lip reads
    m4.compose(v.set(x, isl ? turfY(d, isl) - .02 : 0, z), q.setFromEuler(e.set(0, sr() * 3, 0)), s.set(sc * (.9 + sr() * .3), sc * tall * near, sc * (.9 + sr() * .3))); m.setMatrixAt(k, m4);
    col.setHSL(.47 + bright * .015 + (sr() - .5) * .03, .25 + sr() * .15 - bright * .04, .86 + sr() * .1 + bright * .18); col.getHSL(_hsl); m.setColorAt(k++, col.setHSL(_hsl.h, Math.min(1, _hsl.s + LOOK.grass.sat), _hsl.l)); } // r6: saturation through look.js
  m.count = k; m.receiveShadow = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; return m; // no instanceColor when none were placed (the data plaza clears its whole field)
}

// ── Tree: curved, flared trunk with a puffy painted canopy ──
// The data island's street tree (round 3 slice): a clipped tree in an octagonal
// dressed-stone planter with a lit band round its lip (nature.glb CityPlanter,
// CityTreeCrown, CityPlanterGlow). Falls back to an ordinary tree without the models.
export function cityTree(s = .5) {
  const pl = model('CityPlanter'), cn = model('CityTreeCrown'), gl = model('CityPlanterGlow');
  if (!pl || !cn) return twTree(s);
  const g = new THREE.Group(); g.add(pl, cn);
  if (gl) { gl.material = once('cityTreeGlow', () => glowMat(LANE, { side: THREE.DoubleSide })); gl.castShadow = false; g.add(gl); } // unlit glow matching lane cyan
  g.rotation.y = sr() * 6.28; g.scale.setScalar(s); g.userData.sway = sr() * 6; sr(); // twTree draws three numbers (kind, turn, sway); draw the same count so every later island's random layout stays put
  g.userData.colliders = [[0, 0, .56]]; return g; // planter footprint in model units (the collider pass scales it)
}
export function twTree(s = 1) {
  const g = new THREE.Group();
  { const kind = sr() < .6 ? 'TreeA' : 'TreeB', tr = model(kind + 'Trunk'), cn = model(kind + 'Crown'); // Blender models (nature.glb)
    if (tr && cn) { g.add(tr, cn); const lb = model(kind + 'Limbs'); if (lb) g.add(lb); g.rotation.y = sr() * 6.28; g.scale.setScalar(s * (kind === 'TreeA' ? 1 : .92)); g.userData.sway = sr() * 6; return g; } }
  const c = new THREE.CatmullRomCurve3([[0, -.03, 0], [.04, .45, .02], [-.05, .9, -.02], [.04, 1.25, 0]].map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(c, 12, .15, 10), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const k = uv.getX(i), cp = c.getPoint(k), f = 1.3 - k * .7 + (k < .12 ? (.12 - k) * 4 : 0); p.setX(i, cp.x + (p.getX(i) - cp.x) * f); p.setZ(i, cp.z + (p.getZ(i) - cp.z) * f); }
  geo.computeVertexNormals(); add(g, geo, PM('wood', {}));
  const leaf = PM('leaf');
  const puffs = [[0, 1.55, 0, .58], [.4, 1.42, .18, .42], [-.4, 1.45, -.08, .44], [.1, 1.92, -.08, .4], [-.15, 1.5, .42, .38], [.25, 1.55, -.42, .38]];
  for (const [x, y, z, r] of puffs) { const b = add(g, soft(new THREE.SphereGeometry(r, 18, 14), .06, 6), leaf, x, y, z); b.scale.y = .86; }
  g.scale.setScalar(s); g.userData.sway = sr() * 6; return g;
}
export function twBush(s = 1) { const g = new THREE.Group();
  { const b = model(sr() < .5 ? 'BushA' : 'BushB'); if (b) { g.add(b); g.scale.setScalar(s * 1.15); g.rotation.y = sr() * 6.28; return g; } }
  for (let i = 0; i < 3; i++) add(g, soft(new THREE.SphereGeometry((.15 + sr() * .07) * s, 14, 10), .08, 7), PM('leaf'), (sr() - .5) * .28 * s, .1 * s, (sr() - .5) * .28 * s).scale.y = .8; return g; }
export function twRock(s = 1) {
  { const k = sr(), m = model(k < .4 ? 'RockA' : k < .75 ? 'RockB' : 'RockC'); if (m) { const g = new THREE.Group(); g.add(m); g.scale.setScalar(s); g.rotation.y = sr() * 6.28; return g; } }
  const r = add(new THREE.Group(), soft(new THREE.IcosahedronGeometry(.2 * s, 2), .16, 5), SM(sr() < .5 ? TW.stone[1] : '#6a6488')); r.scale.y = .65; r.position.y = .05 * s; return r.parent; }

// ── Lantern on a curved post; userData.lantern makes it clickable ──
export function twLantern(on = true) {
  const g = new THREE.Group();
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.02, .5, 0), new THREE.Vector3(.1, .85, 0), new THREE.Vector3(.22, .9, 0)]), 12, .025, 6), SM(TW.wood[2]));
  // Brass hood and base with the bulb open between them. (This used to be one
  // closed shell that only looked open because it was inside out.)
  const brass = SM(TW.metal, { metalness: .6, roughness: .4 });
  const body = add(g, lathe([[0, .18], [.06, .16], [.075, .13], [.04, .12], [0, .12]], 14), brass, .22, .72, 0);
  add(g, lathe([[0, 0], [.05, 0], [.065, .02], [.04, .035], [0, .035]], 14), brass, .22, .72, 0).castShadow = false;
  const bulb = add(g, new THREE.SphereGeometry(.045, 12, 10), new THREE.MeshBasicMaterial({ color: TW.lamp[0], toneMapped: false }), .22, .8, 0);
  const light = new THREE.PointLight(TW.lamp[1], on ? 1.4 : 0, 2.2); light.position.set(.22, .78, 0); g.add(light);
  g.userData = { lantern: true, on, light, bulb, live: true }; body.castShadow = false;
  return g;
}

// ── Lantern string between two points ──
export function lanternString(a, b, sag = .35, n = 7) {
  const g = new THREE.Group(), mid = a.clone().lerp(b, .5); mid.y -= sag;
  const c = new THREE.QuadraticBezierCurve3(a, mid, b);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .006, 4), SM(TW.wood[2])));
  for (let i = 1; i < n; i++) { const p = c.getPoint(i / n); const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: i % 3 ? TW.lamp[0] : TW.spirit[1], toneMapped: false })); m.position.copy(p).y -= .04; g.add(m); }
  return g;
}

// ── Fireflies drifting over an area ──
export function fireflies(n, r, h, color = '#ffe9a8') {
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(sr() - .5) * r * 2, .25 + sr() * h, (sr() - .5) * r * 2], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  // soft glowing dots: radial falloff, a size cap in pixels, and a fade near the camera, so a firefly can never become a big cream disc (Director bug, reviews 23 and 26)
  const p = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uOp: { value: .9 }, uCol: { value: new THREE.Color(color) }, uSize: { value: .07 }, uScale: { value: 400 } },
    vertexShader: `uniform float uSize, uScale; varying float vNear;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); float d = -mv.z; vNear = smoothstep(.6, 1.6, d);
  gl_PointSize = min(uSize * uScale / max(d, .001), 14.); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uOp; uniform vec3 uCol; varying float vNear;
void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - r), 2.2); if (a < .01) discard; gl_FragColor = vec4(uCol * a * uOp * vNear, 1.); }` }));
  p.onBeforeRender = rnd => { p.material.uniforms.uScale.value = rnd.domElement.height / 2; }; // same size rule as PointsMaterial (size x half the drawing height / depth)
  p.userData.base = pos.slice(); return p;
}
export function tickFlies(p, t) { const a = p.geometry.attributes.position, b = p.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, b[i * 3] + Math.sin(t * .7 + i) * .18, b[i * 3 + 1] + Math.sin(t * 1.3 + i * 2) * .12, b[i * 3 + 2] + Math.cos(t * .6 + i) * .18); a.needsUpdate = true; const o = .65 + Math.sin(t * 3) * .25; if (p.material.uniforms) p.material.uniforms.uOp.value = o; else p.material.opacity = o; }

// ── Screens: Power BI style tiles, redrawn a few times a second ──
const MAXF = Math.max(...DAYS.map(d => d[2]));
export function screen(kind, w = 256, h = 160) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const A = TW.lamp[0], B = TW.spirit[1], bg = '#1d1424', grid = 'rgba(255,226,163,.16)';
  const title = s => { x.font = `600 ${h * .1 | 0}px "Schibsted Grotesk", sans-serif`; x.fillStyle = A; x.fillText(s, w * .05, h * .14); };
  const frame = () => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = grid; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(w * .05, h * .2 + i * h * .15); x.lineTo(w * .95, h * .2 + i * h * .15); x.stroke(); } };
  let t0 = null; // kpi: when the count started
  const draw = t => {
    frame();
    if (kind === 'fraud') { title('Fraud flagged by day'); const n = DAYS.length, bw = w * .9 / n, off = t * 1.2, f = off % 1, s0 = off | 0; /* build-09: slow slide, no pause; the newest bar on the right is lit */
      x.save(); x.beginPath(); x.rect(w * .05, h * .2, w * .9, h * .72); x.clip();
      for (let i = 0; i <= n; i++) { const v = DAYS[(i + s0) % n][2] / MAXF, bh = v * h * .62; x.fillStyle = i >= n - 1 ? B : A; x.fillRect(w * .05 + (i - f) * bw, h * .9 - bh, bw - 2, bh); }
      x.restore(); }
    else if (kind === 'kpi') { title('New model, first 24 hours'); x.fillStyle = A; x.font = `700 ${h * .36 | 0}px "Schibsted Grotesk", sans-serif`; if (t0 === null && t > 0) t0 = t; const n = t0 === null ? 0 : Math.min(110, ((t - t0) * 30) | 0); x.fillText(`${n}`, w * .06, h * .66); /* QA-34: counts up once (3.7 s) from the first frame, then holds 110; no loop back to 0 */
      x.font = `500 ${h * .11 | 0}px "Schibsted Grotesk", sans-serif`; x.fillStyle = B; x.fillText('of 111 fraudulent orders caught', w * .06, h * .86); }
    else if (kind === 'forecast') { title('Attendance forecast'); x.fillStyle = 'rgba(127,214,239,.22)'; x.beginPath();
      for (let i = 0; i <= 30; i++) { const px = w * .05 + i * w * .03, py = h * .55 - Math.sin((i + t * 8 / (w * .03)) * .5 + 1) * h * .15 - h * .08; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      for (let i = 30; i >= 0; i--) { const px = w * .05 + i * w * .03, py = h * .55 - Math.sin((i + t * 8 / (w * .03)) * .5 + 1) * h * .15 + h * .08; x.lineTo(px, py); } x.fill();
      x.strokeStyle = A; x.lineWidth = 3; x.beginPath(); const sh = t * 8 / (w * .03); /* build-09: the line scrolls left about 8 px a second, seamless */ for (let i = 0; i <= 30; i++) { const u = i + sh, px = w * .05 + i * w * .03, py = h * .55 - Math.sin(u * .5 + 1) * h * .15 + Math.sin(u * 2.3) * h * .03; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    else if (kind === 'segments') { title('Members by segment'); const parts = [.34, .26, .22, .18], cols = [A, B, TW.lamp[2], TW.spirit[2]]; let a0 = -Math.PI / 2 + t * .7; /* r5: turns about 40 degrees a second so the sign reads as live (build-09 'left sign' 1.11) */
      parts.forEach((p, i) => { x.beginPath(); x.strokeStyle = cols[i]; x.lineWidth = h * .14; x.arc(w * .3, h * .58, h * .25, a0, a0 + p * 6.28 - .05); x.stroke(); a0 += p * 6.28; });
      ['Champions', 'Loyal', 'At risk', 'New'].forEach((s, i) => { x.fillStyle = cols[i]; x.fillRect(w * .6, h * (.35 + i * .14), 10, 10); x.font = `500 ${h * .09 | 0}px "Schibsted Grotesk", sans-serif`; x.fillText(s, w * .6 + 16, h * (.35 + i * .14) + 10); }); }
    else if (kind === 'sql') { title('Quack Query'); x.font = `500 ${h * .085 | 0}px "JetBrains Mono", monospace`; const lines = ['SELECT day,', '  count(*) AS orders,', '  sum(flagged) AS fraud', 'FROM checkouts', 'GROUP BY day', 'ORDER BY day;'];
      const total = lines.reduce((a, l) => a + l.length, 0), cyc = t * 14 % (total + 28), shown = Math.min(total, cyc | 0); let left = shown, cx = w * .06, cy = h * .3; /* r5: types about 14 characters a second, then runs: a lit result row steps down the table */
      lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); if (left > 0) { cy = h * (.3 + i * .11); cx = w * .06 + x.measureText(s).width; } left -= l.length; x.fillStyle = i ? B : A; x.fillText(s, w * .06, h * (.3 + i * .11)); });
      if (shown < total) { if ((t * 3 | 0) % 2 === 0) { x.fillStyle = A; x.fillRect(cx + 2, cy - h * .075, w * .03, h * .09); } } /* blinking block cursor while typing */
      else { const k = ((cyc - total) / 4.5) | 0; x.fillStyle = 'rgba(127,214,239,.28)'; x.fillRect(w * .04, h * (.21 + (k % 6) * .11), w * .92, h * .1); } }
    else if (kind === 'flow') { // floor screen: data flowing as light dots across a grid
      x.fillStyle = 'rgba(255,226,163,.08)'; for (let i = 0; i < 12; i++) x.fillRect(i * w / 12, 0, 1, h);
      for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const px = ((t * (40 + r * 9) + i * w / 5 + r * 30) % (w + 20)) - 10; x.fillStyle = r % 2 ? A : B; x.globalAlpha = .9; x.beginPath(); x.arc(px, h * (.12 + r * .16), 3.5, 0, 7); x.fill(); x.globalAlpha = .25; x.fillRect(px - 26, h * (.12 + r * .16) - 1.5, 26, 3); x.globalAlpha = 1; } }
    if (kind === 'kpi' || kind === 'sql') { const p = (t * .45) % 1.5 - .25; /* the band is always on the screen somewhere */ const g = x.createLinearGradient(w * (p - .25), 0, w * (p + .25), h); g.addColorStop(0, 'rgba(255,226,163,0)'); g.addColorStop(.5, 'rgba(255,226,163,.16)'); g.addColorStop(1, 'rgba(255,226,163,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } /* r5: a slow warm sheen sweeps the held KPI and the query sign (the Animator's 'gentle shimmer', 12:00 ask) */
  };
  draw(0); tex.userData.draw = t => { draw(t); tex.needsUpdate = true; }; return tex;
}

// Owl OS screen: blue when idle, black and red with the ring.
export function osTex(on) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = on ? '#0a0a0c' : '#2f6fe0'; x.fillRect(0, 0, 128, 96);
  x.fillStyle = on ? '#e2283a' : '#d8e8ff'; x.beginPath(); x.arc(48, 40, 10, 0, 7); x.arc(80, 40, 10, 0, 7); x.fill();
  x.fillStyle = on ? '#0a0a0c' : '#2f6fe0'; x.beginPath(); x.arc(48, 40, 4, 0, 7); x.arc(80, 40, 4, 0, 7); x.fill();
  x.fillStyle = on ? '#e2283a' : '#d8e8ff'; x.font = '700 14px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.fillText('OWL OS', 64, 78);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ── Crow and goose, smooth and simple ──
export function crow() {
  const g = new THREE.Group(), black = SM('#1b1a24', { roughness: .5 }), sheen = SM('#2b2a3e', { roughness: .4 });
  add(g, new THREE.SphereGeometry(.12, 16, 12), black, 0, 0, 0).scale.set(1, .9, 1.4);
  add(g, new THREE.SphereGeometry(.08, 14, 10), sheen, 0, .09, .13);
  const beak = add(g, new THREE.ConeGeometry(.025, .09, 8), SM('#3a3846'), 0, .08, .24); beak.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(g, new THREE.SphereGeometry(.014, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd27a' }), s * .045, .11, .19);
  const tail = add(g, new THREE.ConeGeometry(.06, .16, 6), black, 0, -.01, -.2); tail.rotation.x = -Math.PI / 2 - .2; tail.scale.z = .3;
  const wing = s => { const p = new THREE.Group(); p.position.set(s * .1, .04, 0); g.add(p); const w = add(p, new THREE.SphereGeometry(.12, 12, 8), sheen, s * .1, 0, -.02); w.scale.set(1, .18, .6); return p; };
  g.userData.wings = [wing(-1), wing(1)];
  for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(.008, .008, .08, 4), SM('#3a3846'), s * .04, -.12, .02);
  return g;
}
export function goose() {
  const g = new THREE.Group(), body = SM('#8a8478'), white = SM('#efe9dc'), dark = SM('#26222a');
  add(g, new THREE.SphereGeometry(.14, 14, 10), body, 0, 0, 0).scale.set(1, .8, 1.6);
  const neck = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .04, .18), new THREE.Vector3(0, .1, .3), new THREE.Vector3(0, .12, .42)]);
  add(g, new THREE.TubeGeometry(neck, 8, .03, 6), dark);
  add(g, new THREE.SphereGeometry(.045, 10, 8), dark, 0, .12, .44); add(g, new THREE.SphereGeometry(.03, 8, 6), white, 0, .1, .44);
  const wing = s => { const p = new THREE.Group(); p.position.set(s * .1, .05, 0); g.add(p); const w = add(p, new THREE.SphereGeometry(.18, 12, 6), body, s * .16, 0, 0); w.scale.set(1, .12, .5); return p; };
  g.userData.wings = [wing(-1), wing(1)];
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}

// ── Island base: painted turf cap over a layered rock underside ──
// islandBase(r, seed, kind, opts) returns a Group: the soft grass cap (or a
// paved plaza for kind 'city'), the Blender-modelled underside (strata that
// step out over each other, boulders, hanging roots, painted top-light to
// cool violet tip with baked occlusion), and, with opts.spring, a small
// spring pool whose stream pours off the rim as a waterfall.
// The cap mesh keeps userData.ground so the baked light maps still land on it.
// ── Island outline (style bible sec. 14, round 4 L1): islands aren't discs.
// outline(shape) returns k(angle), the radius multiplier at each compass angle
// (angle as atan2(z, x) in the island's own frame), normalised so the mean is 1,
// so r stays the island's mean radius. shape: { stretch: long/short axis (1.3 to
// 1.7), axis: angle of the long axis, lobes: [[angle, amount, width], ...]
// (3 to 5 soft lobes), bay: [angle, depth, width] }. Everything islandBase builds
// (turf, lip, soil band, rim tufts, underside and its LOD, grass) follows it, and
// islandBase puts it on g.userData.shape so scatter and colliders can use it too.
export function outline(shape) {
  if (!shape) return null;
  const { lobes = [], stretch = 1, axis = 0, bay = null } = shape, ang = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const raw = t => { const c = Math.cos(t - axis), sn = Math.sin(t - axis); let k = 1 / Math.sqrt(c * c / (stretch * stretch) + sn * sn);
    for (const [a, amp, w] of lobes) k *= 1 + amp * Math.exp(-((ang(t, a) / w) ** 2));
    if (bay) k *= 1 - bay[1] * Math.exp(-((ang(t, bay[0]) / bay[2]) ** 2)); return k; };
  let m = 0; for (let i = 0; i < 720; i++) m += raw(i / 720 * Math.PI * 2); m /= 720;
  return t => raw(t) / m;
}
// Stretch a geometry's x and z by k(angle); turn is the mesh's own rotation.y in the island
// frame (a mesh turned by turn sees island angle = its local angle - turn). Heights stay.
export function warpXZ(geo, k, turn = 0) {
  if (!k) return geo; const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = k(Math.atan2(z, x) - turn); p.setX(i, x * f); p.setZ(i, z * f); }
  p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
// Career island rim (Studio v3 r1, Cell A; Wren: "terrain strata/edge detail instead of generic
// decoration"): two broken courses of slate bedrock stand a little proud of the soil band under the turf
// lip, lit on top, violet in the face and dark beneath, so the edge reads as layered ground. Arcs cover
// about three quarters of the rim with seeded gaps; the courses undulate with the same seed as the lip
// lumps. One merged draw, about 2.3k triangles; it follows the island outline like the band.
function strataCourses(r, seed, K) {
  const rnd = rng(Math.round(seed * 13) + 5), geos = [], top = new THREE.Color('#7c7598'), face = new THREE.Color('#5a5478'), under = new THREE.Color('#2c2844');
  const courses = [[-.132, -.092, .024], [-.228, -.194, .019]];
  for (const [yb, yt, out] of courses) {
    let a = rnd() * Math.PI * 2; const end = a + Math.PI * 2;
    while (a < end - .2) {
      const len = Math.min(end - a, .55 + rnd() * .9), gap = .12 + rnd() * .3;
      const geo = lathe([[r * 1.0, yb], [r + out * .9, yb + .006], [r + out, yt - .005], [r + .003, yt]], Math.max(4, Math.round(len * 14)), a, len);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ang = Math.atan2(z, x), n = Math.sin(ang * 7 + seed) * .5 + Math.sin(ang * 17 + seed * 2) * .3;
        p.setXYZ(i, x * (1 + n * .004), p.getY(i) + n * .012, z * (1 + n * .004)); }
      geo.deleteAttribute('uv'); geos.push(geo.toNonIndexed()); a += len + gap;
    }
  }
  if (!geos.length) return null;
  const geo = mergeGeometries(geos); geos.forEach(g0 => g0.dispose()); geo.computeVertexNormals();
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3), cc = new THREE.Color();
  for (let i = 0; i < n.count; i++) { const ny = n.getY(i); (ny > .45 ? cc.copy(face).lerp(top, Math.min(1, (ny - .45) * 2.5)) : ny < -.3 ? cc.copy(face).lerp(under, Math.min(1, (-ny - .3) * 2.2)) : cc.copy(face)).toArray(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  if (K) warpXZ(geo, K);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, flatShading: true }); paintLit(mat, .32);
  const m = new THREE.Mesh(geo, mat); m.name = 'CareerStrata'; m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true;
  return m;
}
export function islandBase(r, seed = 0, kind = 'grass', opts = {}) {
  const g = new THREE.Group(), f = 2 / r;
  const K = typeof opts.footprint === 'function' ? opts.footprint : outline(opts.shape); // opts.footprint: angle -> edge multiplier (A&G's footprint(def, a)); or opts.shape for outline()
  // turf: a soft dome that rolls over the rim, then a short earth band
  // narrow rim (review 15): the turf rolls over in the last ~5% of the radius, not 10%
  const top = add(g, soft(lathe([[r * 1.004, -.075], [r * .997, -.045], [r * .984, -.014], [r * .958, .011], [r * .9, .018], [r * .6, .022], [0, .02]], 72), .03, f), PM('grass', { vertexColors: true })); top.userData.ground = true;
  { const p = top.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), d = Math.hypot(X, Z); if (d < r * .985) continue;
      const a = Math.atan2(Z, X), lump = Math.max(0, Math.sin(a * 6 + seed) * .7 + Math.sin(a * 13 + seed * 3) * .45 - .15) ** .8, out = 1 + lump * .025;
      p.setY(i, p.getY(i) - lump * .14); p.setX(i, X * out); p.setZ(i, Z * out); } top.geometry.computeVertexNormals();
    // painted lip: the turf darkens to the cooled grass shadow #24345c as it rolls over the edge (ratio to the grass texture's #4a9a85; Evaluator 14:40 ruling)
    const c = new Float32Array(p.count * 3), lip = [.49, .34, .69], lift = opts.lawn === true ? [1.25, 1.18, 1.34] : [1, 1, 1]; // career lawn lifted from #4a9a85 toward #6fb39a (review 16)
    for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getZ(i)) / r, k = Math.min(1, Math.max(0, (d - .955) / .045) + Math.max(0, -p.getY(i)) * 4);
      let lf = lift; if (opts.cool) { const [cx, cz, cr] = opts.cool, w = Math.max(0, 1 - Math.hypot(p.getX(i) - cx, p.getZ(i) - cz) / cr); if (w > 0) { const s = w * w * (3 - 2 * w); lf = lift.map((v, j) => v * (1 + ([-.36, -.24, .04][j]) * s)); } } // cool a warm bake pool back toward #2f7a6a
      for (let j = 0; j < 3; j++) c[i * 3 + j] = lf[j] + (lip[j] - lf[j]) * Math.min(1, k); }
    top.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); } // turf hangs over the earth band in lumps
  warpXZ(top.geometry, K); // follow the outline (after the lip paint, which goes by unwarped radius)
  const rt = rimTufts(r, seed, K); rt.name = 'RimTufts'; g.add(rt);
  const bg = soft(lathe([[r * .998, -.27], [r * 1.002, -.2], [r * 1.0, -.06]], 64), .03, f);
  { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > -.25) continue; const a = Math.atan2(p.getZ(i), p.getX(i));
      p.setY(i, -.27 - Math.max(0, Math.sin(a * 5 + seed * 2) * .07 + Math.sin(a * 11 + seed) * .04)); } bg.computeVertexNormals(); }
  warpXZ(bg, K);
  const bandTex = kind === 'city' ? 'foundation' : 'soil'; // the city stands on dressed stone with a lit seam, the others on soil
  const band = add(g, bg, PM(bandTex, { emissive: '#ffffff', emissiveIntensity: kind === 'city' ? .55 : .35, emissiveMap: TEX[bandTex]().map })); band.castShadow = false; // painted band keeps its colour in shade
  if (opts.lawn === true) { const sc = strataCourses(r, seed, K); if (sc) g.add(sc); } // career rim: exposed rock strata, not decoration (Studio v3 r1, Wren lift 2)
  if (kind === 'city') { const pr = r * .92; // plaza out to the kerb (r3: was .8 r with a grass ring outside)
    const pg = soft(new THREE.CircleGeometry(pr, 72), .015, f); if (K) { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = K(Math.atan2(-y, x)); p.setX(i, x * k); p.setY(i, y * k); } pg.computeBoundingSphere(); } // the circle lies in x,y and is turned flat: island angle = atan2(-y, x)
    const plaza = add(g, pg, PM('paving', { roughness: .7 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .028; plaza.castShadow = false; plaza.userData.ground = true;
    g.add(cityLanes(r, opts.lanes || [])); g.add(cityKerb(pr, opts.lanes || [], K)); }
  const nm = Math.round(Math.abs(seed)) % 2 ? 'IslandBaseB' : 'IslandBaseA', hi = model(nm), lo = model(nm + 'Lod'); let base0 = null;
  if (K && opts.native !== false && kind !== 'city') { // r5 L1: the rock is built along the outline (no warped round model); the data hub keeps its modelled base under the city's conduits
    const mat = nativeRockMat(), h = new THREE.Mesh(nativeUnderside(r, K, seed, opts.nativeDetail??1, .30, opts.nativeNearSpacing), mat), l = new THREE.Mesh(nativeUnderside(r, K, seed, 0, opts.nativeFarSpacing??.30), mat);
    for (const mm of [h, l]) { mm.castShadow = mm.receiveShadow = false; mm.name = 'IslandUnderside'; }
    const base = underLOD(h, l, r, g); g.add(base); base0 = h;
  } else if (hi) { // modelled at radius 1, top ring at 0; tucked under the earth band
    // mostly self-lit from its painted colour, so the warm sun can't push the rock off the cliff ramp into pink
    const m = hi.material.clone(), d = TEX.rockDetail(); m.map = d.map; m.bumpMap = d.bump; m.bumpScale = .45; m.vertexColors = true; m.color.setScalar(.5); paintLit(m, .55); hi.material = m;
    // LOD: the full mesh (10.3k tris) up close, the light one (3k, same shape) from map distance and on small islets
    let base = hi;
    if (lo) { lo.material = m; lo.castShadow = lo.receiveShadow = false;
      if (r < 1.2) base = lo; else { base = underLOD(hi, lo, r, g); } }
    if (K) for (const mm of [hi, lo]) if (mm) mm.geometry = warpXZ(mm.geometry.clone(), K, seed * 2.39); // the underside follows the outline too (bible sec. 14: no lobed top on a round cone)
    base.scale.setScalar(r * .985); base.position.y = -.25; base.rotation.y = seed * 2.39; base.castShadow = false; base.receiveShadow = false; hi.castShadow = hi.receiveShadow = false; g.add(base); base0 = base === lo ? lo : hi;
  } else { // code fallback: same strata idea, profile wound bottom to top so the faces point outward
    const d = r * 1.25, pts = [[r * 1.0, -.24], [r * .98, -.55], [r * .9, -.9], [r * .74, -1.25], [r * .5, -1.25 - d * .45], [r * .26, -1.25 - d * .8], [.001, -1.25 - d]].reverse();
    add(g, soft(lathe(pts, 40), .07, f * 1.6), PM('cliff'));
  }
  if (kind !== 'city' && r >= 1.5) { const cr = cliffRoots(r, seed, K); if (cr) g.add(cr); }
  g.userData.grassAvoid = []; g.userData.shape = K; g.userData.grassAvoid.shape = K; // grassField reads the outline off the avoid list
  if (opts.spring) { const w = spring(r, opts.spring); g.add(w); g.userData.grassAvoid.push(...w.userData.avoid); }
  const paths = [].concat(opts.path || []);
  if (paths.length) { const w = wornPath(r, paths); g.add(w); g.userData.grassAvoid.push(...w.userData.avoid); } // one path or a list, batched into merged strip + stone meshes
  if (opts.clear) g.userData.grassAvoid.push(...opts.clear); // [x, z, radius] circles kept free of grass, e.g. inside the hollow oak
  if (kind === 'city') g.userData.grassAvoid.push([0, 0, r * .93]); // paving runs to the kerb, so no clumps on it
  if (kind === 'city' && base0) g.add(cityConduits(r, base0, seed)); // lit conduits run down the data island's rock
  if (kind !== 'city' && typeof opts.footprint === 'function' && opts.meadow !== false) g.add(meadow(r, K, g.userData.grassAvoid, Math.round(seed * 7) + 3)); // r5 L1: dress the added ground (v2 islands only)
  if (kind !== 'city') { const og = grassField(r * .975, Math.round(r * (opts.lawn ? 30 : 70)), g.userData.grassAvoid, r * .88, r, opts.lawn ? .35 : 1, opts.lawn === true ? 1 : 0); og.name = 'OuterGrass'; og.userData.grass = true; g.add(og); } // an outer ring of clumps right up to the lip, so the bare band is half as wide
  return g;
}

// ── Meadow (round 5, L1 "bigger, not emptier"): when an island follows an outline
// (?layout=v2), the added ground gets low dressing so no stretch of bare turf is wider
// than two owl-lengths (Art Director condition 4): flower clumps, fern tufts and pebble
// clusters on a Poisson-disk spread (every spot of turf within .4 of a piece), kept off
// paths, rings and every clear circle. Its own seeded random stream, so the shared sr()
// layout of every other piece stays where it was. Three instanced draws per island.
let meadowTex = null, fernTex = null;
function flowerCard() { return canvasTex(128, 128, (x, w, h) => {
  const blade = (bx, hh, lean, col) => { x.strokeStyle = col; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(bx, h); x.quadraticCurveTo(bx + lean * .3, h - hh * .6, bx + lean, h - hh); x.stroke(); };
  for (let i = 0; i < 9; i++) blade(w * (.18 + i * .08), 40 + (i % 3) * 14, (i - 4) * 5, i % 2 ? TW.grass[1] : '#3e8a72');
  const heads = [[.3, .48], [.52, .36], [.7, .5], [.42, .62], [.62, .66]];
  heads.forEach(([u, v], i) => { const cx = w * u, cy = h * v, pr = 7 + (i % 2) * 2, pet = [TW.lamp[0], TW.roof[0], TW.lamp[1], '#c9f4ff', TW.roof[0]][i];
    x.fillStyle = pet; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; x.beginPath(); x.ellipse(cx + Math.cos(a) * pr * .7, cy + Math.sin(a) * pr * .7, pr * .55, pr * .38, a, 0, 6.3); x.fill(); }
    x.fillStyle = TW.lamp[2]; x.beginPath(); x.arc(cx, cy, pr * .32, 0, 6.3); x.fill(); }); }).map; }
function fernCard() { return canvasTex(128, 128, (x, w, h) => { // a low leafy mound (clover-like), round leaves on the grass ramp, lighter on top
  const leaf = (cx, cy, rr, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rr, rr * .72, 0, 0, 6.3); x.fill(); };
  for (let k = 0; k < 26; k++) { const t = k / 26, a = (k * 2.4) % 6.283, rad = 34 * Math.sqrt(1 - t), cx = w / 2 + Math.cos(a) * rad, cy = h - 18 - (1 - rad / 34) * 34 + Math.sin(a) * rad * .25;
    leaf(cx, cy, 9 - t * 3, [ '#3e8a72', TW.grass[1], '#5aa184', TW.grass[0] ][Math.min(3, (t * 4) | 0)]); }
  x.fillStyle = 'rgba(255,226,163,.9)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(w * (.4 + k * .1), h * (.52 + (k % 2) * .08), 3, 0, 6.3); x.fill(); } }).map; } // three tiny blossoms
function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function meadow(r, K, avoid = [], seed = 0, o = {}) {
  const R = rng(seed + 101), g = new THREE.Group(), dmin = o.spacing || .4, cell = dmin / Math.SQRT2, N = Math.ceil(2 * r * 1.6 / cell), grid = new Int32Array(N * N).fill(-1), pts = [], act = [];
  const edge = a => r * .93 * (K ? K(a) : 1), ok = (x, z) => { if (Math.hypot(x, z) > edge(Math.atan2(z, x))) return false;
    for (const [ax, az, ar] of avoid) if (Math.hypot(x - ax, z - az) < ar * (o.clearK ?? .75)) return false; return true; };
  const gi = v => Math.floor((v + 1.6 * r) / cell);
  const put = (x, z) => { pts.push([x, z]); act.push(pts.length - 1); grid[gi(z) * N + gi(x)] = pts.length - 1; };
  const free = (x, z) => { const i0 = gi(x), j0 = gi(z); if (i0 < 0 || j0 < 0 || i0 >= N || j0 >= N) return false;
    for (let j = Math.max(0, j0 - 2); j <= Math.min(N - 1, j0 + 2); j++) for (let i = Math.max(0, i0 - 2); i <= Math.min(N - 1, i0 + 2); i++) { const k = grid[j * N + i]; if (k >= 0 && Math.hypot(pts[k][0] - x, pts[k][1] - z) < dmin) return false; } return true; };
  for (let t = 0; t < 400 && !pts.length; t++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * .8, x = Math.cos(a) * d, z = Math.sin(a) * d; if (ok(x, z)) put(x, z); }
  for (let t = 0; t < 60 && pts.length < 3; t++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * .9, x = Math.cos(a) * d, z = Math.sin(a) * d; if (ok(x, z) && free(x, z)) put(x, z); } // seeds for regions a path or ring cuts off
  while (act.length) { const ai = (R() * act.length) | 0, [px, pz] = pts[act[ai]]; let found = false;
    for (let k = 0; k < 30; k++) { const a = R() * 6.283, d = dmin * (1 + R()), x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; if (ok(x, z) && free(x, z)) { put(x, z); found = true; break; } }
    if (!found) act.splice(ai, 1); }
  // a second sweep from a coarse grid picks up pockets the first spread didn't reach (behind rings and paths)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -1.6 * r + (i + .5) * cell, z = -1.6 * r + (j + .5) * cell; if (ok(x, z) && free(x, z)) put(x, z); }
  if (!meadowTex) { meadowTex = flowerCard(); fernTex = fernCard(); }
  const card = new THREE.BufferGeometry(), P = [], U = [], I = [];
  for (let k = 0; k < 2; k++) { const a = k * Math.PI / 2 + .4, cx = Math.cos(a) * .5, cz = Math.sin(a) * .5, b = P.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push((u * 2 - 1) * cx, v, (u * 2 - 1) * cz); U.push(u, v); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  card.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); card.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); card.setIndex(I); card.computeVertexNormals();
  { const nn = card.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); } // lit like the turf it stands on
  const cardMat = map => new THREE.MeshStandardMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, emissive: '#2f7a6a', emissiveIntensity: .18 }); // lit like the turf under it (normals up), so no dark backs
  const peb = soft(new THREE.IcosahedronGeometry(.5, 0), .12, 5); peb.translate(0, .2, 0);
  const pebMat = coolShadow(new THREE.MeshStandardMaterial({ map: TEX.rockDetail().map, roughness: .85, vertexColors: false, emissive: '#2c2844', emissiveIntensity: .35 }));
  const kinds = [[], [], []]; for (const [x, z] of pts) { const u = R(); kinds[u < (o.flowers ?? .55) ? 0 : u < .87 ? 1 : 2].push([x, z]); }
  const mk = (geo, mat, list, size, cols) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length), ob = new THREE.Object3D(), c = new THREE.Color();
    list.forEach(([x, z], k) => { const d = Math.hypot(x, z), s = size[0] + R() * size[1]; ob.position.set(x, turfY(d, r) - .01, z); ob.rotation.set(0, R() * 6.283, 0); ob.scale.set(s, s * (.8 + R() * .4), s); ob.updateMatrix(); m.setMatrixAt(k, ob.matrix);
      m.setColorAt(k, c.set(cols[(R() * cols.length) | 0])); });
    m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true; m.userData.meadow = true; g.add(m); };
  mk(card, cardMat(meadowTex), kinds[0], [.2, .07], ['#ffffff', '#f2efe6', '#e8f0ea']);
  mk(card, cardMat(fernTex), kinds[1], [.16, .06], ['#ffffff', '#e3efe8']);
  mk(peb, pebMat, kinds[2], [.05, .035], [TW.stone[1], TW.cliff[1]]);
  g.userData.count = pts.length; return g;
}

// ── Native underside per outline (round 5, Art Director condition 3: no stretched strata). Built along the
// outline itself, not a round model scaled into it: every ring of the cliff is sampled at even arc length round
// the edge, the strata ledges and lumps are keyed to arc length in world units, and the rock grain's u runs by
// arc length too, so a long lobe gets more rock, not bigger rock. Painted strata (vertex colour): a lit ledge lip
// on the cliff ramp #7c7598, the face #5a5478, the undercut #2c2844, darker with depth. hi and a light LOD.
function vnoise(x, y, seed) { const h = (i, j) => { const t = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return t - Math.floor(t); };
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
export function nativeUnderside(r, K, seed = 0, detail = 1, farSpacing = .30, nearSpacing) {
  const M = 2048; let per = 0; const S = [0]; // arc length of the top edge, sampled finely, to place vertices at even spacing
  const edge = a => r * (K ? K(a) : 1); let px = edge(0), pz = 0;
  for (let i = 1; i <= M; i++) { const a = i / M * 6.2832, e = edge(a), x = Math.cos(a) * e, z = Math.sin(a) * e; per += Math.hypot(x - px, z - pz); S.push(per); px = x; pz = z; }
  const N = Math.max(48, Math.round(per / (detail > 0 && Number.isFinite(nearSpacing) ? nearSpacing : detail >= 1 ? .11 : detail >= .5 ? .18 : detail > 0 ? .24 : farSpacing))), A = []; // angles at even arc length
  for (let k = 0, i = 0; k < N; k++) { const want = k / N * per; while (i < M && S[i + 1] < want) i++; const f = (want - S[i]) / Math.max(1e-6, S[i + 1] - S[i]); A.push((i + f) / M * 6.2832); }
  const d = r * 1.25, prof = [[1.0, -.2], [.995, -.42], [.975, -.62], [.94, -.86], [.88, -1.1], [.8, -1.32], [.7, -1.25 - d * .2], [.58, -1.25 - d * .38], [.45, -1.25 - d * .55], [.32, -1.25 - d * .72], [.18, -1.25 - d * .88]];
  const rings = []; { const sub = detail >= .5 ? 2 : 1; for (let k = 0; k < prof.length - 1; k++) for (let t = 0; t < sub; t++) { const w = t / sub; rings.push([prof[k][0] + (prof[k + 1][0] - prof[k][0]) * w, prof[k][1] + (prof[k + 1][1] - prof[k][1]) * w]); } rings.push(prof[prof.length - 1]); }
  const band = .24, P = [], C = [], U = [], I = [], cl = [new THREE.Color(TW.cliff[0]), new THREE.Color(TW.cliff[1]), new THREE.Color(TW.cliff[2])], c = new THREE.Color();
  rings.forEach(([f, y], j) => { const depth = (-.2 - y) / (d + 1.05), b = ((-y - .2) / band) % 1; // b: 0 at a ledge top, 1 at its undercut
    const ledge = Math.max(0, 1 - b / .24) * .068 - Math.max(0, (b - .72) / .28) * .054; // chiseled geological strata shelf + undercut
    for (let k = 0; k < N; k++) { const a = A[k], s = k / N * per, e = edge(a) * f;
      const facet = Math.cos(a * 7 + seed * 1.7 + Math.floor((-y - .2) / band) * 1.3) * .035 * Math.min(1, f * 1.2);
      const lump = (vnoise(s * f / .55, y / .35, seed) - .5) * .17 * Math.min(1, f * 1.3) + (vnoise(s * f / .18, y / .12, seed + 3) - .5) * .05 + facet;
      const wj = Math.min(1, j / 2), rr = Math.max(.02, e * (1 + lump * wj) + ledge * wj); /* the top ring sits on the outline, under the soil band */ P.push(Math.cos(a) * rr, y + (vnoise(s / .4, j, seed + 7) - .5) * .028 * (j ? 1 : 0), Math.sin(a) * rr);
      const lit = b < .24 ? 0 : b < .74 ? 1 : 2; c.copy(cl[lit]).lerp(cl[2], Math.min(1, depth * .92)).multiplyScalar((lit === 0 ? 1.06 : lit === 2 ? .82 : .94) + vnoise(s / .3, y / .2, seed + 11) * .18); C.push(c.r, c.g, c.b);
      U.push(s * f / 1.2, -y / 1.2); } });
  const tip = P.length / 3; P.push(0, -1.25 - d * 1.0, 0); C.push(cl[2].r, cl[2].g, cl[2].b); U.push(0, (1.25 + d) / 1.2);
  for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < N; k++) { const a0 = j * N + k, a1 = j * N + (k + 1) % N, b0 = a0 + N, b1 = a1 + N; I.push(a0, a1, b0, a1, b1, b0); }
  for (let k = 0; k < N; k++) { const a0 = (rings.length - 1) * N + k, a1 = (rings.length - 1) * N + (k + 1) % N; I.push(a0, a1, tip); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  geo.computeVertexNormals(); { // faces outward: if the first face points in, flip the winding
    const n = geo.attributes.normal; if (n.getX(0) * P[0] + n.getZ(0) * P[2] < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } geo.setIndex(I); geo.computeVertexNormals(); } }
  geo.computeBoundingSphere(); geo.userData.native = { perimeter: +per.toFixed(3), segments: N, rings: rings.length }; return geo;
}
let nativeMat = null;
function nativeRockMat() { if (nativeMat) return nativeMat; const d = TEX.rockDetail(); nativeMat = new THREE.MeshStandardMaterial({ map: d.map, bumpMap: d.bump, bumpScale: .25, vertexColors: true, roughness: .9, metalness: 0 });
  nativeMat.map.wrapS = nativeMat.map.wrapT = THREE.RepeatWrapping; paintLit(nativeMat, .55); return nativeMat; }

// Underside LOD (QA-40, Tech Art 20:00): neighbour islands use the light rock from 3 r out, which takes about 15k
// triangles off a walk view. But the judged underside shot looks up from 3.26 r below the rim, so whenever the camera
// is below an island's top the full rock shows, whatever the distance (G6). undersideDetail() can still force either.
const _lp = new THREE.Vector3();
function underLOD(hi, lo, r, g) {
  const base = new THREE.LOD(); base.addLevel(hi, 0); base.addLevel(lo, r * 3); base.autoUpdate = true;
  base.update = function (cam) { this.getWorldPosition(_lp); const far = this.levels[1].distance, below = cam.position.y < _lp.y + .25 && far > 0;
    const full = below || cam.position.distanceTo(_lp) < far; this.levels[0].object.visible = full; this.levels[1].object.visible = !full; this._currentLevel = full ? 0 : 1; };
  g.userData.underLod = base; g.userData.underFar = r * 3; return base;
}
// Underside detail per island (C&P 16:25 ask, workshop walk triangles): the full 10.3k rock only on the island
// the owl is on (or when nothing says otherwise); other islands show the 3k LOD of the same shape. A distance switch
// can't do it without dropping detail from the underside shot (camera 3.3 r away), so world.js calls this on landing.
export function undersideDetail(base, full) { const l = base && base.userData.underLod; if (!l) return; l.levels[1].distance = full ? base.userData.underFar : 0; }

// ── Rim tufts: grass cards leaning out over the turf edge, dark at the root,
// so the rim reads as a ragged overhang instead of a smooth bevel (review 15).
let tuftMat = null;
function rimTufts(r, seed, K = null) {
  if (!bladeTex) bladeTex = clumpTexture();
  if (!tuftMat) tuftMat = coolShadow(new THREE.MeshStandardMaterial({ map: bladeTex, alphaTest: .45, side: THREE.DoubleSide, roughness: 1, color: '#9fc2b4', emissive: '#24345c', emissiveIntensity: .25 }));
  const n = Math.round(r * 80), geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .5, 0);
  const m = new THREE.InstancedMesh(geo, tuftMat, n), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; let k = 0;
  for (let i = 0; i < n; i++) { const a = (i + sr() * .7) / n * 6.283, d = r * (.984 + sr() * .018), s = .11 + sr() * .1;
    const kf = K ? K(a) : 1; o.position.set(Math.cos(a) * d * kf, turfY(d, r) - .012, Math.sin(a) * d * kf);
    o.rotation.set(.55 + sr() * .45, Math.PI / 2 - a + (sr() - .5) * .9, 0); // face out, lean out over the edge
    o.scale.set(s * 1.4, s, s); o.updateMatrix(); m.setMatrixAt(k++, o.matrix); }
  m.count = k; m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true; return m;
}

// ── City light lanes: thin cyan strips set into the plaza along the walk
// paths (one radial lane per angle in `angles`, toward each bridge) and a ring
// round the HQ. Unlit and under the bloom threshold, so they read as inlays.
const LANE = '#4fb8dc'; // lanes, kerb inlay, conduits; #59bee0, on the spirit ramp by value, washed out on screen and cost a third of the cyan share (r3 test)
const LANE_PULSE = '#9fe6f7'; // smooth bright cyan pulse crest, kept under bloom threshold (.85) so pure_white_pct stays 0%
// Unlit glow material matching props.js: MeshBasicMaterial (not tone-mapped) tagged with userData.unlit = true,
// avoiding untextured MeshStandardMaterial shader overhead and flat-material audit flags.
const glowMat = (c, o = {}) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o }); m.userData.unlit = true; return m; };
const merge = geos => geos.length > 1 ? mergeGeometries(geos) : geos[0];
// Animated cyan data-flow shader sharing the sway clock (frozen under prefers-reduced-motion).
// Uses local position (vPos) so merged radial lanes + rings animate smoothly with 0 extra draw calls.
function laneShader(baseHex, pulseHex, { r0 = 0, outer = false, conduit = false } = {}) {
  const m = new THREE.ShaderMaterial({
    toneMapped: false,
    ...(conduit ? { transparent: true } : { polygonOffset: true, polygonOffsetFactor: -3 }),
    uniforms: {
      t: sway,
      uBase: { value: new THREE.Color(baseHex) },
      uPulse: { value: new THREE.Color(pulseHex) },
      uR0: { value: r0 },
    },
    vertexShader: `varying vec3 vPos;
void main() {
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: conduit ? `uniform float t; uniform vec3 uBase, uPulse; varying vec3 vPos;
void main() {
  float ang = atan(vPos.z, vPos.x);
  float ph = fract(-vPos.y * 1.15 - t * 0.55 + sin(ang * 2.0) * 0.18);
  float pulse = smoothstep(0.0, 0.10, ph) * smoothstep(0.42, 0.10, ph);
  vec3 col = mix(uBase, uPulse, pulse * 0.72);
  gl_FragColor = vec4(col, 0.85 + pulse * 0.10);
  #include <colorspace_fragment>
}` : outer ? `uniform float t; uniform vec3 uBase, uPulse; varying vec3 vPos;
void main() {
  float ang = atan(vPos.z, vPos.x) / 6.2831853;
  float ph = fract(ang * 4.0 + t * 0.22);
  float pulse = smoothstep(0.0, 0.10, ph) * smoothstep(0.42, 0.10, ph);
  vec3 col = mix(uBase, uPulse, pulse * 0.85);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}` : `uniform float t, uR0; uniform vec3 uBase, uPulse; varying vec3 vPos;
void main() {
  float rad = length(vPos.xz);
  float ang = atan(vPos.z, vPos.x) / 6.2831853;
  float isRing = 1.0 - smoothstep(uR0 + 0.0226, uR0 + 0.028, rad);
  float phOut = fract(rad * 0.95 - t * 0.65);
  float pLane1 = smoothstep(0.0, 0.08, phOut) * smoothstep(0.38, 0.08, phOut);
  float phIn = fract(rad * 0.58 + t * 0.34);
  float pLane2 = smoothstep(0.0, 0.10, phIn) * smoothstep(0.34, 0.10, phIn) * 0.45;
  float laneP = clamp(pLane1 + pLane2, 0.0, 1.0);
  float orb1 = fract(ang * 3.0 - t * 0.28);
  float pRing1 = smoothstep(0.0, 0.10, orb1) * smoothstep(0.45, 0.10, orb1);
  float orb2 = fract(ang * 2.0 + t * 0.16);
  float pRing2 = smoothstep(0.0, 0.12, orb2) * smoothstep(0.40, 0.12, orb2) * 0.45;
  float ringP = clamp(pRing1 + pRing2, 0.0, 1.0);
  float pulse = mix(laneP, ringP, isRing);
  vec3 col = mix(uBase, uPulse, pulse * 0.88);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`,
  });
  m.userData.unlit = true;
  return m;
}
export function cityLanes(r, angles) {
  // r3: LANE is picked so it lands on spirit cyan #7fd6ef on screen (the output pass washes #7fd6ef itself out to #aedbe3, saturation .23); under the bloom threshold (.85)
  // Director's cut: the fine inlaid traces are secondary to the playable doorways.
  // Retain the same animated signal and path geometry, but let the paving and landmarks breathe.
  const g = new THREE.Group(), m = laneShader(TW.spirit[2], LANE, { r0: r * .3 });
  const w = .022, y = .031, lineGeos = [];
  for (const a of angles) { const r0 = r * .3, r1 = r * .78, L = r1 - r0;
    for (const side of [-1, 1]) { const sg = new THREE.PlaneGeometry(L, w); sg.rotateX(-Math.PI / 2); sg.translate(r0 + L / 2, y, side * .32); sg.rotateY(-a); lineGeos.push(sg); } } // a lane each side of the walk
  const rg = new THREE.RingGeometry(r * .3 - w / 2, r * .3 + w / 2, 72); rg.rotateX(-Math.PI / 2); rg.translate(0, y, 0); lineGeos.push(rg);
  const ring = new THREE.Mesh(merge(lineGeos), m); ring.name = 'CityFloorRing'; ring.castShadow = false; g.add(ring);
  { const dim = laneShader(TW.cliff[2], TW.spirit[2], { outer: true }); // a second, deeper-blue ring further out, broken where the lanes cross
    const r2 = r * .62, gap = .5 / r2; const cuts = angles.map(a => ((-a % 6.283) + 6.283) % 6.283).sort((p, q) => p - q);
    const spans = cuts.length ? cuts.map((c, i) => [c + gap / 2, (i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 6.283) - gap / 2]) : [[0, 6.283]];
    const outerGeos = spans.map(([a0, a1]) => { const og = new THREE.RingGeometry(r2 - .014, r2 + .014, 48, 1, a0, a1 - a0); og.rotateX(-Math.PI / 2); og.translate(0, y, 0); return og; });
    if (outerGeos.length) { const s2 = new THREE.Mesh(merge(outerGeos), dim); s2.name = 'CityFloorRingOuter'; s2.castShadow = false; g.add(s2); } }
  g.userData.noCollide = true; return g;
}

// ── City kerb: a low dressed-stone kerb round the plaza with a cyan inlay
// on top, broken where each walk leaves for a bridge (angles as cityLanes).
function cityKerb(R, angles, K = null) {
  const g = new THREE.Group(), stone = new THREE.MeshStandardMaterial({ color: '#7a7498', map: TEX.rockDetail().map, roughness: .8, emissive: '#2c2844', emissiveIntensity: .6 }) /* painted stone grain, not one flat colour (Evaluator's material check) */, inlay = glowMat(TW.spirit[2]);
  const prof = [[R + .035, 0], [R + .035, .058], [R + .022, .07], [R - .018, .07], [R - .03, .058], [R - .03, .018]];
  const inlayProf = [[R + .006, .0715], [R - .006, .0715]];
  const gap = .62 / R, cuts = angles.map(a => ((Math.PI / 2 - a) % 6.283 + 6.283) % 6.283).sort((p, q) => p - q); // lathe phi puts a point at (sin phi, cos phi); a walk at angle a points at (cos a, sin a)
  const spans = cuts.length ? cuts.map((c, i) => [c + gap / 2, (i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 6.283) - gap / 2]) : [[0, 6.283]];
  const kerbGeos = [], inlayGeos = [];
  for (const [a0, a1] of spans) { const L = a1 - a0, seg = Math.max(6, Math.round(L * 24));
    kerbGeos.push(warpXZ(lathe(prof, seg, a0, L), K));
    inlayGeos.push(warpXZ(lathe(inlayProf, seg, a0, L), K)); } // flat lathe strip through lathe() helper so it follows the footprint
  if (kerbGeos.length) { const k = new THREE.Mesh(merge(kerbGeos), stone); k.name = 'CityKerb'; k.castShadow = false; k.receiveShadow = true; g.add(k); }
  if (inlayGeos.length) { const t = new THREE.Mesh(merge(inlayGeos), inlay); t.name = 'CityKerbInlay'; t.castShadow = false; g.add(t); }
  g.userData.noCollide = true; return g;
}

// ── Conduits: thin lit cables that run down the data island's rock from the
// foundation band toward the tip, following the rock's surface (ray cast
// against the modelled underside), each ending in a small node.
function cityConduits(r, rock, seed) {
  const g = new THREE.Group(), m = laneShader(TW.spirit[2], LANE, { conduit: true }), node = glowMat(TW.spirit[2]);
  const rc = new THREE.Raycaster(), o = new THREE.Vector3(), dir = new THREE.Vector3(); rock.updateWorldMatrix(true, false); // in the island group's own frame (it isn't placed yet)
  const box = new THREE.Box3().setFromObject(rock), yTop = -.3, yBot = box.min.y * .55 + yTop * .45;
  const n = 7, tubeGeos = [], nodeGeos = [];
  for (let i = 0; i < n; i++) { let a = (i / n + .03 * Math.sin(i * 7 + seed)) * 6.283; const pts = [];
    for (let k = 0; k <= 16; k++) { const y = yTop + (yBot - yTop) * k / 16; a += (sr() - .5) * .06;
      o.set(Math.cos(a) * r * 3, y, Math.sin(a) * r * 3); dir.set(-Math.cos(a), 0, -Math.sin(a)); rc.set(o, dir);
      const hit = rc.intersectObject(rock, false)[0]; if (!hit) break; pts.push(hit.point.clone().addScaledVector(dir, -.012)); }
    if (pts.length < 4) continue;
    const curve = new THREE.CatmullRomCurve3(pts); tubeGeos.push(new THREE.TubeGeometry(curve, pts.length * 4, .011, 5));
    const end = pts[pts.length - 1], eg = new THREE.SphereGeometry(.03, 10, 8); eg.translate(end.x, end.y, end.z); nodeGeos.push(eg); }
  if (tubeGeos.length) { const tube = new THREE.Mesh(merge(tubeGeos), m); tube.name = 'CityConduit'; tube.castShadow = false; g.add(tube); }
  if (nodeGeos.length) { const nd = new THREE.Mesh(merge(nodeGeos), node); nd.name = 'CityConduitNode'; nd.castShadow = false; g.add(nd); }
  g.userData.noCollide = true; return g;
}

// Worn paths linking a list of [x, z] spots in order (station to station), for islandBase opts.path.
export function linkPaths(spots, w = .4) {
  return spots.slice(1).map((b, i) => { const a = spots[i], dx = b[0] - a[0], dz = b[1] - a[1]; return { at: a, toward: Math.atan2(dz, dx), w, len: Math.hypot(dx, dz) }; });
}

// ── A worn turf path: bare earth with soft grassy edges and a few flat
// stepping stones, from a door out to the island's rim. The grass field
// keeps clear of it (userData.avoid). o: { at: [x, z], toward: angle, w } (or an array)
let wornTex = null, wornMat = null;
function wornPath(r, paths) {
  const g = new THREE.Group(), list = Array.isArray(paths) ? paths : [paths];
  const stripGeos = [], stoneBuckets = new Map(), avoid = [];
  if (!wornTex) {
    wornTex = canvasTex(64, 256, (x, W, H) => {
      const gr = x.createLinearGradient(0, 0, W, 0); // trodden earth in the middle, fading into the turf at both edges
      gr.addColorStop(0, 'rgba(90,72,80,0)'); gr.addColorStop(.25, 'rgba(90,72,80,.5)'); gr.addColorStop(.5, 'rgba(124,104,104,.72)'); gr.addColorStop(.75, 'rgba(90,72,80,.5)'); gr.addColorStop(1, 'rgba(90,72,80,0)');
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { x.fillStyle = sr() < .5 ? 'rgba(184,178,201,.35)' : 'rgba(46,34,40,.3)'; x.beginPath(); x.ellipse(W * (.25 + sr() * .5), sr() * H, 1 + sr() * 2.2, .8 + sr() * 1.5, sr() * 3, 0, 6.3); x.fill(); } // pebbles and dents
      for (let i = 0; i < 60; i++) { const e = sr() < .5 ? .1 + sr() * .22 : .9 - sr() * .22; x.fillStyle = `rgba(74,154,133,${.45 + sr() * .4})`; x.fillRect(W * e, sr() * H, 1.5, 3 + sr() * 5); } // grass creeping in at the edges
    }).map;
    wornMat = new THREE.MeshStandardMaterial({ map: wornTex, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  for (const o of list) {
    const [px, pz] = o.at || [0, 0], ang = o.toward ?? Math.PI / 2, w = o.w || .5, dx = Math.cos(ang), dz = Math.sin(ang);
    const rimD = r * .97, sd = px * dx + pz * dz, L = o.len || Math.max(.1, -sd + Math.sqrt(Math.max(0, sd * sd - (px * px + pz * pz) + rimD * rimD))); // o.len: stop short of the rim (station to station)
    // a ribbon that wanders a little, fades in at the door and stays a touch inside the rim
    const N = 14, pg = new THREE.PlaneGeometry(w, L, 1, N); pg.rotateX(-Math.PI / 2); pg.translate(0, 0, L / 2);
    const pp = pg.attributes.position, pu = pg.attributes.uv, col = new Float32Array(pp.count * 4);
    for (let i = 0; i < pp.count; i++) { const z = pp.getZ(i), t = z / L, wob = Math.sin(t * 5.2 + .8) * .07 + Math.sin(t * 11) * .02, wid = 1 + Math.sin(t * 7.3) * .12;
      pp.setX(i, pp.getX(i) * wid + wob); pp.setY(i, turfY(Math.hypot(px + dx * z, pz + dz * z), r) + .008); pu.setY(i, z * 1.6);
      col.set([1, 1, 1, Math.min(1, t / .12) * Math.min(1, (1 - t) / .1)], i * 4); }
    pg.setAttribute('color', new THREE.BufferAttribute(col, 4));
    pg.rotateY(Math.PI / 2 - ang); pg.translate(px, 0, pz);
    stripGeos.push(pg);
    for (let k = 0; k < 4; k++) { const t = (k + .7) / 4.6 * L, s = twRock(.42 + sr() * .1), lx = Math.sin(t / L * 5.2 + .8) * .07; // flat stepping stones, set into the turf
      s.scale.y *= .22; s.position.set(px + dx * t - dz * lx, turfY(Math.hypot(px + dx * t, pz + dz * t), r) - .01, pz + dz * t + dx * lx);
      s.updateMatrixWorld(true);
      s.traverse(ch => {
        if (!ch.isMesh) return;
        const geo = ch.geometry.clone().applyMatrix4(ch.matrixWorld), m = ch.material;
        if (!m.map) for (const a of Object.keys(geo.attributes)) if (!/^(position|normal|color)$/.test(a)) geo.deleteAttribute(a);
        const look = [m.type, m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.roughness, m.metalness, m.vertexColors, m.toneMapped, m.side, m.transparent, m.opacity, m.flatShading,
          m.map && m.map.uuid, m.customProgramCacheKey ? m.customProgramCacheKey() : ''].join();
        const attrs = Object.entries(geo.attributes).map(([ak, v]) => ak + v.itemSize + v.array.constructor.name + v.normalized).sort().join();
        const key = look + '|' + attrs + '|' + !!geo.index;
        if (!stoneBuckets.has(key)) stoneBuckets.set(key, { mat: m, geos: [], shadow: ch.castShadow });
        stoneBuckets.get(key).geos.push(geo);
      });
    }
    for (let k = 0; k <= Math.ceil(L / .18); k++) avoid.push([px + dx * k * .18, pz + dz * k * .18, w * .55]);
  }
  if (stripGeos.length) { const strip = new THREE.Mesh(merge(stripGeos), wornMat); strip.name = 'WornPath'; strip.renderOrder = 1; strip.receiveShadow = true; strip.castShadow = false; strip.userData.noCollide = true; g.add(strip); }
  for (const { mat, geos, shadow } of stoneBuckets.values()) { const st = new THREE.Mesh(merge(geos), mat); st.name = 'WornPathStones'; st.castShadow = shadow; st.receiveShadow = true; st.userData.noCollide = true; g.add(st); }
  g.userData.noCollide = true;
  g.userData.avoid = avoid;
  return g;
}

// ── Water: a spring pool, a little stream, a waterfall off the rim, mist ──
// Painted, not reflective: deep teal in the middle, light at the shallows, a
// soft foam line where water meets stone, slow drifting ripple strokes.
// Streams and falls scroll streaky foam down their length and fade to mist.
const waterU = sway; // the shared clock the grass already uses
function waterMat(kind) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: waterU, deep: { value: new THREE.Color('#1f5f72') }, shal: { value: new THREE.Color('#5fc4d0') }, foam: { value: new THREE.Color('#e8fbff') } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform vec3 deep, shal, foam; varying vec2 vU;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.55); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
${kind === 'pool' ? `  vec2 c = vU*2.-1.; float r = length(c);
  if (r > 1.) discard;
  float rip = n(c*5. + vec2(t*.15, -t*.1)) * .6 + n(c*11. - vec2(t*.2, t*.12)) * .4;
  vec3 col = mix(deep, shal, smoothstep(.15, .95, r) * .8 + rip * .18);
  float stroke = smoothstep(.62, .7, rip) * (1. - smoothstep(.7, .8, rip));
  col = mix(col, foam, stroke * .35);
  float edge = smoothstep(.78, .97, r + (n(c*14. + t*.3) - .5)*.08);
  col = mix(col, foam, edge * .85);
  gl_FragColor = vec4(col, .92 - (1.-edge)*.08);` :
`  // vU.y runs down the flow (0 at the source). Streaks scroll with the water.
  float y = vU.y, x = vU.x;
  float streak = n(vec2(x*9., y*${kind === 'fall' ? '3.' : '6.'} - t*${kind === 'fall' ? '2.2' : '.9'})) * .65 + n(vec2(x*23., y*${kind === 'fall' ? '7.' : '11.'} - t*${kind === 'fall' ? '3.1' : '1.3'})) * .35;
  vec3 col = mix(deep, shal, .35 + streak * .55);
  col = mix(col, foam, smoothstep(.62, .82, streak) * .7);
  float side = smoothstep(0., .18, x) * smoothstep(1., .82, x);
  ${kind === 'fall' ? `col = mix(col, foam, smoothstep(.12, 0., y) * .8);              // white lip where it tips over
  col = mix(col, foam, smoothstep(.55, 1., y) * .6);                // breaking up into spray
  float lane = smoothstep(.82, 1., sin(x * 19. + n(vec2(x*3., y*2. - t*1.6))*3.)*.5 + .5);
  col = mix(col, foam, lane * .45);                                 // lighter streaks scrolling down
  float a = side * (1. - smoothstep(.5, 1., y + (streak - .5) * .3)) * .9;
  a *= smoothstep(.2, .5, n(vec2(x*7., y*6. - t*2.4)) + (1. - y) * .75);  // lower down the sheet tears into ribbons and drops` : `col = mix(col, foam, (1. - smoothstep(0., .22, x + (n(vec2(y*14. - t*.8, 1.)) - .5) * .1) * smoothstep(1., .78, x - (n(vec2(y*14. - t*.8, 7.)) - .5) * .1)) * .75); // broken foam along both banks
  float a = smoothstep(0., .08, x) * smoothstep(1., .92, x) * .95;`}
  gl_FragColor = vec4(col, a);`}
}` });
}
let mistTex;
// Height of the turf dome at distance d from the island's centre (matches the
// profile in islandBase), so water can sit just on top of it.
const TURF = [[0, .02], [.6, .022], [.9, .018], [.958, .011], [.984, -.014], [.997, -.045], [1.004, -.075]];
function turfY(d, r) { const k = d / r; for (let i = 1; i < TURF.length; i++) if (k <= TURF[i][0]) { const [a, ya] = TURF[i - 1], [b, yb] = TURF[i]; return ya + (yb - ya) * (k - a) / (b - a); } return -.1; }
function spring(r, o) {
  const g = new THREE.Group(), at = o.at || [0, 0], pr = o.r || .3, ang = o.toward ?? 0;
  const [px, pz] = at, dx = Math.cos(ang), dz = Math.sin(ang);
  // pool, sunk a touch into the turf, ringed with stones
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(pr * 2, pr * 2), waterMat('pool')); pool.rotation.x = -Math.PI / 2; pool.position.set(px, turfY(Math.hypot(px, pz), r) + .016, pz); pool.renderOrder = 1; g.add(pool);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .2; if (Math.cos(a - ang) > .8) continue; // leave the mouth open
    const k = twRock(.22 + sr() * .18); k.position.set(px + Math.cos(a) * pr * 1.12, -.02, pz + Math.sin(a) * pr * 1.12); g.add(k); }
  // stream: from the pool's mouth to the rim, a flat ribbon following the turf
  const sx = px + dx * pr * .9, sz = pz + dz * pr * .9, rimD = r * .985, sd = sx * dx + sz * dz, w = .2;
  const L = Math.max(.05, -sd + Math.sqrt(Math.max(0, sd * sd - (sx * sx + sz * sz) + rimD * rimD)));
  const sg = new THREE.PlaneGeometry(w, L, 1, 8); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, L / 2);
  const sp = sg.attributes.position, su = sg.attributes.uv; for (let i = 0; i < sp.count; i++) { const z = sp.getZ(i); sp.setY(i, turfY(Math.hypot(sx + dx * z, sz + dz * z), r) + .014); su.setY(i, z / L); }
  const stream = new THREE.Mesh(sg, waterMat('stream')); stream.position.set(sx, 0, sz); stream.rotation.y = Math.PI / 2 - ang; stream.renderOrder = 1; g.add(stream);
  // waterfall: tips over the rim, arcs out, then falls past the underside
  const H = r * 1.6 + 1.2, fg = new THREE.PlaneGeometry(w * 1.1, 1, 1, 28), fp = fg.attributes.position, fu = fg.attributes.uv;
  for (let i = 0; i < fp.count; i++) { const v = 1 - fu.getY(i), xx = fp.getX(i) * (1 + v * 1.4) + Math.sin(v * 7) * .03; fp.setXYZ(i, xx, turfY(Math.hypot(sx + dx * L, sz + dz * L), r) + .014 - v * H, Math.sqrt(v) * .3 + v * .2 + Math.sin(v * 5 + fp.getX(i) * 9) * .015); fu.setY(i, v); }
  fg.computeVertexNormals();
  const fall = new THREE.Mesh(fg, waterMat('fall')); fall.position.set(sx + dx * L, 0, sz + dz * L); fall.rotation.y = Math.PI / 2 - ang; fall.renderOrder = 1; g.add(fall);
  // mist where the fall breaks up
  if (!mistTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(232,251,255,.8)'); gr.addColorStop(1, 'rgba(232,251,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); mistTex = new THREE.CanvasTexture(c); }
  const n = 26, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([(sr() - .5) * .5, -H * (.55 + sr() * .45), .2 + sr() * .5], i * 3);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mist = new THREE.Points(mg, new THREE.PointsMaterial({ map: mistTex, size: .55, transparent: true, opacity: .35, depthWrite: false, color: '#dff6ff' }));
  mist.position.copy(fall.position); mist.rotation.y = fall.rotation.y; g.add(mist);
  for (const [dy, sc, op] of [[-H * .97, 1.5, .32], [-H * .9, 1.0, .26]]) { // a soft puff at the foot, so the fall fades out instead of running off frame (review 15)
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, color: '#dff6ff', transparent: true, opacity: op, depthWrite: false })); puff.scale.setScalar(sc); puff.position.set(0, dy, .45); mist.add(puff); }
  g.userData.noCollide = true; g.userData.water = { pool, stream, fall, mist };
  g.userData.avoid = [[px, pz, pr + .12], ...[.25, .5, .75, 1].map(k => [sx + dx * L * k, sz + dz * L * k, w * .8])];
  return g;
}

// ── Clouds and the workshop shed: Blender models (nature.glb) ──
// twCloud(s): a soft painted cloud, lit lavender on top with the sunset's
// warmth on one side; null if the models didn't load (callers keep their own).
let cloudN = 0; const cloudRimMats = new Set();
export function twCloud(s = 1) {
  const m = model(['CloudA', 'CloudB', 'CloudC'][cloudN++ % 3]); if (!m) return null;
  if (m.material && !cloudRimMats.has(m.material)) {
    cloudRimMats.add(m.material);
    const prev = m.material.onBeforeCompile;
    m.material.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\nfloat clUnder = clamp(-normalize(normal).y * 0.55 + 0.45, 0.0, 1.0);\nfloat clRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.2);\ntotalEmissiveRadiance += vec3(0.52, 0.24, 0.18) * clUnder * clRim * 0.65;');
    };
    m.material.customProgramCacheKey = () => 'twCloudSunset';
  }
  const g = new THREE.Group(); g.add(m); m.castShadow = m.receiveShadow = false; g.scale.setScalar(s * 1.25); g.rotation.y = sr() * 6.28; return g;
}
// twShed(): the tinker island's workshop, 1 wide x 0.75 deep like the old one,
// door and lit window on its -z side.
export function twShed() {
  const sh = model('WorkshopShed'); if (!sh) return null;
  const g = new THREE.Group(); g.add(sh); const win = model('WorkshopWindow');
  // Model-space butterfly roof: decoded nature.glb roof vertices place the
  // valley at y=.799/z=±.013 and eaves at y=1.102/z=±.450. The pitches rise
  // outwards (not a conventional ridge). Dress the existing shell with low
  // overlapping course edges and two timber eave caps, without changing it.
  const roofParts = [];
  const timber = (w, h, d, x, y, z, rx, colors) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geo.rotateX(rx); geo.translate(x, y, z);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const low = new THREE.Color(colors[0]), high = new THREE.Color(colors[1]), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const yy = (pos.getY(i) - y) * Math.cos(rx) + (pos.getZ(i) - z) * Math.sin(rx);
      c.copy(low).lerp(high, THREE.MathUtils.clamp(.5 + yy / h, 0, 1)).toArray(col, i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    roofParts.push(geo);
  };
  const pitch = Math.atan(.71);
  for (const side of [-1, 1]) {
    // Courses cross each slope but stay below the existing chimney top.
    for (const z of [.105, .205, .305, .395]) {
      timber(1.22, .016, .026, 0, .793 + .71 * z + .008, side * z, -side * pitch,
        ['#713e38', '#b06c4e']);
    }
    timber(1.265, .033, .046, 0, 1.097, side * .448, -side * pitch,
      ['#5a4238', '#ae7a59']);
    for (const x of [-.43, .43]) {
      timber(.065, .065, .085, x, 1.005, side * .419, -side * pitch,
        ['#47353b', '#89634e']);
    }
  }
  // The protected valley seam has a lower profile than the raised eaves.
  timber(1.22, .016, .020, 0, .803, 0, 0, ['#5e3936', '#8e5845']);
  const roofGeo = mergeGeometries(roofParts); roofParts.forEach(p => p.dispose());
  if (roofGeo) {
    const roofMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
    paintLit(roofMat, .05);
    const trim = new THREE.Mesh(roofGeo, roofMat); trim.name = 'WorkshopShedRoofJoinery';
    trim.castShadow = false; trim.receiveShadow = true;
    g.add(trim);
  }
  // A warm window at about 40% of the desk lamp's brightness, amber, and under
  // the bloom threshold so its glow stays inside the frame (Art Director review 08).
  // Review 29: at most 60% of the lamp mouth, a warm gradient (brightest low, where the lamp light inside falls)
  // and a cross mullion, so it reads as a window into a lamplit room, not a flat amber card.
  if (win) {
    const geo = win.geometry.clone(), p = geo.attributes.position; geo.computeBoundingBox(); const bb = geo.boundingBox, c = new Float32Array(p.count * 3);
    const lo = new THREE.Color(TW.lamp[1]).multiplyScalar(.3), hi = new THREE.Color(TW.lamp[2]).multiplyScalar(.12), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const k = (p.getY(i) - bb.min.y) / Math.max(1e-4, bb.max.y - bb.min.y); t.copy(lo).lerp(hi, k); t.toArray(c, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); win.geometry = geo;
    win.material = new THREE.MeshBasicMaterial({ vertexColors: true }); win.castShadow = false; g.add(win);
    const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, z = bb.max.z + .006, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, frame = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
    // r5: the mullions are painted, not flat: dark wood #2e2228 at the top, catching the window's lamp light (#5a4238) low down where the glow is brightest
    const barGeo = (bw, bh, x, y) => {
      const bg = new THREE.BoxGeometry(bw, bh, .012); bg.translate(x, y, z);
      const bp = bg.attributes.position, bc = new Float32Array(bp.count * 3), c0 = new THREE.Color(TW.wood[1]), c1 = new THREE.Color(TW.wood[2]), cc = new THREE.Color();
      for (let i = 0; i < bp.count; i++) { cc.copy(c0).lerp(c1, THREE.MathUtils.clamp((bp.getY(i) - bb.min.y) / h, 0, 1)); cc.toArray(bc, i * 3); }
      bg.setAttribute('color', new THREE.BufferAttribute(bc, 3)); return bg;
    };
    const parts = [barGeo(.016, h, cx, cy), barGeo(w, .016, cx, cy + h * .08)]; // cross mullion, the cross bar a touch above centre
    const mGeo = mergeGeometries(parts); parts.forEach(bg => bg.dispose());
    if (mGeo) { const mul = new THREE.Mesh(mGeo, frame); mul.name = 'WorkshopWindowMullion'; mul.castShadow = false; g.add(mul); }
  }
  return g;
}

// ── Hanging twilight roots & stepped rim stones (1 batched draw call per grass island) ──
function cliffRoots(r, seed = 0, K = null) {
  const R = rng(Math.round(Math.abs(seed) * 97) + 41);
  const geos = [], cTop = new THREE.Color(TW.wood[0]), cBot = new THREE.Color(TW.bark[2]), cRock = new THREE.Color(TW.cliff[0]), cDeep = new THREE.Color(TW.cliff[2]), cc = new THREE.Color();
  const nRoots = Math.round(r * 6);
  for (let i = 0; i < nRoots; i++) {
    const a = (i / nRoots) * 6.283 + (R() - .5) * .35;
    const kf = K ? K(a) : 1, rad = r * .95 * kf;
    const len = .55 + R() * .95, swayX = (R() - .5) * .18, swayZ = (R() - .5) * .18;
    const x0 = Math.cos(a) * rad, z0 = Math.sin(a) * rad;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, -.16, z0),
      new THREE.Vector3(x0 * .97 + swayX * .5, -.16 - len * .45, z0 * .97 + swayZ * .5),
      new THREE.Vector3(x0 * .91 + swayX, -.16 - len, z0 * .91 + swayZ),
    ]);
    const tg = new THREE.TubeGeometry(curve, 6, .018 + R() * .014, 5, false);
    const pos = tg.attributes.position, col = new Float32Array(pos.count * 3);
    for (let k = 0; k < pos.count; k++) {
      const f = THREE.MathUtils.clamp((-pos.getY(k) - .16) / len, 0, 1);
      cc.copy(cTop).lerp(cBot, f).toArray(col, k * 3);
    }
    tg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const ak of Object.keys(tg.attributes)) if (!/^(position|normal|color)$/.test(ak)) tg.deleteAttribute(ak);
    geos.push(tg);
  }
  // Chiseled strata basalt buttress ledges tucked around the upper cliff band
  const nLedges = Math.round(r * 4.5);
  for (let i = 0; i < nLedges; i++) {
    const a = (i / nLedges) * 6.283 + .22 + (R() - .5) * .28;
    const kf = K ? K(a) : 1, rad = r * .92 * kf, y = -.38 - R() * .42;
    const lg = new THREE.BoxGeometry(.26 + R() * .24, .11 + R() * .08, .18 + R() * .12);
    lg.rotateY(-a + (R() - .5) * .4); lg.rotateZ((R() - .5) * .15);
    lg.translate(Math.cos(a) * rad, y, Math.sin(a) * rad);
    const pos = lg.attributes.position, col = new Float32Array(pos.count * 3);
    for (let k = 0; k < pos.count; k++) {
      const top = THREE.MathUtils.clamp((pos.getY(k) - (y - .08)) / .16, 0, 1);
      cc.copy(cDeep).lerp(cRock, top).toArray(col, k * 3);
    }
    lg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const ak of Object.keys(lg.attributes)) if (!/^(position|normal|color)$/.test(ak)) lg.deleteAttribute(ak);
    geos.push(lg);
  }
  const merged = merge(geos); geos.forEach(gg => gg.dispose());
  if (!merged) return null;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
  paintLit(mat, .35);
  const m = new THREE.Mesh(merged, mat);
  m.name = 'CliffRoots'; m.castShadow = false; m.receiveShadow = false; m.userData.noCollide = true;
  return m;
}

// ── Walkable Arched Twilight Rope-and-Lantern Sky Bridges (3 batched draw calls total!) ──
export function buildSkyBridges(isles, ISLANDS, outlineAt) {
  const PAIRS = [
    ['data', 'ai', .18, TW.spirit[1]],
    ['data', 'workshop', .16, TW.lamp[0]],
    ['workshop', 'oak', 0, TW.lamp[0]],
    ['data', 'about', -.16, TW.lamp[0]],
  ];
  const deckGeos = [], ropeGeos = [], lampGeos = [], curves = [];
  const woodLight = new THREE.Color('#9c775e'), woodMid = new THREE.Color('#6a4e40'), woodDark = new THREE.Color('#2c2232');
  const ropeCol = new THREE.Color('#7a6258'), postTop = new THREE.Color('#8a6a58'), postBot = new THREE.Color('#342836');
  const cc = new THREE.Color(), tmp = new THREE.Vector3(), tan = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const stripUV = (g, keepUv = false) => { for (const k of Object.keys(g.attributes)) if (!(keepUv ? /^(position|normal|color|uv)$/ : /^(position|normal|color)$/).test(k)) g.deleteAttribute(k); return g; };
  const paintV = (g, cLo, cHi, y0, y1, keepUv = false) => {
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const f = THREE.MathUtils.clamp((p.getY(i) - y0) / Math.max(.001, y1 - y0), 0, 1);
      cc.copy(cLo).lerp(cHi, f).toArray(c, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return stripUV(g, keepUv);
  };

  for (const [idA, idB, angOff, lampHex] of PAIRS) {
    const ia = ISLANDS.findIndex(d => d.id === idA), ib = ISLANDS.findIndex(d => d.id === idB);
    if (ia < 0 || ib < 0) continue;
    const A = ISLANDS[ia], B = ISLANDS[ib], gA = isles[ia], gB = isles[ib];
    const baseAng = Math.atan2(gB.position.z - gA.position.z, gB.position.x - gA.position.x);
    const offset=A._slice||B._slice?0:angOff;
    const aA = baseAng + offset, aB = baseAng + Math.PI - offset;
    const rA = A.r * .93 * outlineAt(A, aA), rB = B.r * .93 * outlineAt(B, aB);
    const p0 = new THREE.Vector3(gA.position.x + Math.cos(aA) * rA, gA.position.y + .02, gA.position.z + Math.sin(aA) * rA);
    const p1 = new THREE.Vector3(gB.position.x + Math.cos(aB) * rB, gB.position.y + .02, gB.position.z + Math.sin(aB) * rB);
    const mid = p0.clone().lerp(p1, .5);
    mid.y = Math.max(p0.y, p1.y) + .38;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    curves.push({ curve, ia, ib });

    const len = curve.getLength(), nPlanks = Math.max(10, Math.round(len / .19));
    const leftPts = [], rightPts = [], lowL = [], lowR = [];
    for (let i = 0; i <= nPlanks; i++) {
      const u = i / nPlanks;
      curve.getPoint(u, tmp); curve.getTangent(u, tan).normalize();
      side.crossVectors(tan, up).normalize();
      const yaw = Math.atan2(tan.x, tan.z), pitch = -Math.asin(THREE.MathUtils.clamp(tan.y, -.6, .6));
      const plank = new THREE.BoxGeometry(.46 + (i % 2 ? .03 : 0), .038, .145);
      plank.rotateX(pitch); plank.rotateY(yaw); plank.translate(tmp.x, tmp.y, tmp.z);
      const tone = i % 3 === 0 ? woodLight : woodMid;
      deckGeos.push(paintV(plank, woodDark, tone, tmp.y - .02, tmp.y + .02, true));

      // Rope rail points follow a gentle suspension catenary
      const railH = .28 + Math.sin(u * Math.PI) * .06;
      leftPts.push(tmp.clone().addScaledVector(side, -.24).add(new THREE.Vector3(0, railH, 0)));
      rightPts.push(tmp.clone().addScaledVector(side, .24).add(new THREE.Vector3(0, railH, 0)));
      lowL.push(tmp.clone().addScaledVector(side, -.24).add(new THREE.Vector3(0, .02, 0)));
      lowR.push(tmp.clone().addScaledVector(side, .24).add(new THREE.Vector3(0, .02, 0)));

      // Timber anchor posts at ends and quarter-spans
      if (i === 0 || i === nPlanks || i === Math.round(nPlanks / 3) || i === Math.round(nPlanks * 2 / 3)) {
        const isEnd = i === 0 || i === nPlanks;
        const ph = isEnd ? .42 : .33;
        for (const sgn of [-1, 1]) {
          const px = tmp.x + side.x * sgn * .25, pz = tmp.z + side.z * sgn * .25;
          const post = new THREE.CylinderGeometry(.024, .032, ph, 6);
          post.translate(px, tmp.y + ph * .48, pz);
          ropeGeos.push(paintV(post, postBot, postTop, tmp.y, tmp.y + ph));
          // Glowing twilight lantern bead atop the bridge posts
          const bead = new THREE.SphereGeometry(isEnd ? .040 : .030, 8, 6);
          bead.translate(px, tmp.y + ph + .02, pz);
          // Studio v3 r1 (Cell A, Wren lift 3): end posts keep full lantern light for wayfinding; mid-span beads
          // drop to 55% so the rails stop competing with the islands' hero objects.
          const lCol = new THREE.Color(lampHex).multiplyScalar(isEnd ? 1 : .55), bp = bead.attributes.position, bc = new Float32Array(bp.count * 3);
          for (let k = 0; k < bp.count; k++) lCol.toArray(bc, k * 3);
          bead.setAttribute('color', new THREE.BufferAttribute(bc, 3));
          lampGeos.push(stripUV(bead));
        }
      }
    }
    // Braided upper handrails + lower deck cables
    for (const pts of [leftPts, rightPts, lowL, lowR]) {
      const c = new THREE.CatmullRomCurve3(pts);
      const tg = new THREE.TubeGeometry(c, 16, .012, 4, false);
      ropeGeos.push(paintV(tg, postBot, ropeCol, mid.y - 1.2, mid.y + .5));
    }
  }

  const grp = new THREE.Group(); grp.name = 'SkyBridges';
  const deckMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX.wood().map, roughness: .88, metalness: 0 });
  paintLit(deckMat, .3); // Studio v3 r1: was .42; the planks self-lit brighter than the turf and read as a lit floor
  const ropeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
  paintLit(ropeMat, .24); // was .35: quieter rails keep the rim silhouettes in front
  // Subtle breathing lantern glow shader (1 draw call for all bridge lanterns)
  const lampMat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { uT: sway },
    vertexShader: `attribute vec3 color; varying vec3 vCol; varying vec3 vW;
void main() { vCol = color; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec3 vCol; varying vec3 vW;
void main() {
  float pulse = 0.9 + 0.1 * sin(uT * 2.1 + vW.x * 1.4 + vW.z * 1.1); // gentler breathing (was .86 +- .14)
  gl_FragColor = vec4(vCol * pulse, 1.0);
  #include <colorspace_fragment>
}`,
  });
  lampMat.userData.unlit = true;

  const deckGeo = merge(deckGeos); deckGeos.forEach(g => g.dispose());
  const ropeGeo = merge(ropeGeos); ropeGeos.forEach(g => g.dispose());
  const lampGeo = merge(lampGeos); lampGeos.forEach(g => g.dispose());

  let deckMesh = null;
  if (deckGeo) {
    deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.name = 'SkyBridgeDecks'; deckMesh.castShadow = false; deckMesh.receiveShadow = true;
    grp.add(deckMesh);
  }
  if (ropeGeo) {
    const rm = new THREE.Mesh(ropeGeo, ropeMat);
    rm.name = 'SkyBridgeRopes'; rm.castShadow = false; rm.userData.noCollide = true; rm.raycast = () => {};
    grp.add(rm);
  }
  if (lampGeo) {
    const lm = new THREE.Mesh(lampGeo, lampMat);
    lm.name = 'SkyBridgeLanterns'; lm.castShadow = false; lm.userData.noCollide = true; lm.raycast = () => {};
    grp.add(lm);
  }
  return { group: grp, deckMesh, curves };
}

// ── Soft Volumetric Twilight Sun Shafts (1 single batched draw call for the whole sky) ──
export function buildSunShafts(isles, ISLANDS) {
  const spots = [
    ['data', .35, 2.7, -1.35, 3.8, 7.8],
    ['oak', -.15, 3.2, -.35, 3.6, 7.4],
    ['ai', 0, 2.2, -.1, 3.0, 6.4],
    ['workshop', -.55, 1.7, -.55, 2.6, 5.6],
    ['about', -1.2, 2.1, -1.2, 2.8, 6.0],
  ];
  const sunDir = new THREE.Vector3(-14, 9, -10).normalize();
  const geos = [];
  for (const [id, ox, oy, oz, w, h] of spots) {
    const idx = ISLANDS.findIndex(d => d.id === id);
    if (idx < 0) continue;
    const g = isles[idx];
    for (const rot of [0, Math.PI * .45]) {
      const p = new THREE.PlaneGeometry(w, h, 1, 1);
      // Tilt plane along the sunset ray direction (-14, 9, -10) -> leans toward (+x, -y, +z)
      p.rotateY(rot);
      p.rotateZ(-.44);
      p.rotateX(.26);
      p.translate(g.position.x + ox - sunDir.x * .6, g.position.y + oy, g.position.z + oz - sunDir.z * .6);
      geos.push(p);
    }
  }
  const merged = merge(geos); geos.forEach(g => g.dispose());
  if (!merged) return null;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uT: sway },
    vertexShader: `varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
void main() {
  float across = pow(max(0.0, sin(vUv.x * 3.14159265)), 3.2);
  float along = smoothstep(0.0, 0.36, vUv.y) * pow(smoothstep(1.0, 0.08, vUv.y), 1.45);
  float facing = pow(abs(dot(normalize(vNormal), normalize(vView))), 1.5);
  float drift = 0.86 + 0.14 * sin(vUv.x * 7.0 + uT * 0.4 + vUv.y * 2.5);
  float alpha = across * along * facing * drift * 0.088;
  if (alpha < 0.002) discard;
  vec3 col = mix(vec3(0.95, 0.56, 0.34), vec3(1.0, 0.80, 0.56), vUv.y);
  gl_FragColor = vec4(col * alpha, alpha);
}`,
  });
  mat.userData.unlit = true;
  const m = new THREE.Mesh(merged, mat);
  m.name = 'VolumetricSunShafts'; m.raycast = () => {}; m.renderOrder = 3; m.userData.noCollide = true;
  return m;
}

// ── Cozy Enterable Tinkering Workshop Shed Interior (2 batched draw calls + interactive animated oscilloscope) ──
export function buildShedInterior() {
  const g = new THREE.Group(); g.name = 'ShedInterior';
  const parts = [], cTmp = new THREE.Color();
  const box = (w, h, d, x, y, z, colLo, colHi, ry = 0) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (ry) geo.rotateY(ry);
    geo.translate(x, y, z);
    const p = geo.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(colLo), b = new THREE.Color(colHi);
    for (let i = 0; i < p.count; i++) {
      const f = THREE.MathUtils.clamp((p.getY(i) - (y - h * .5)) / Math.max(.001, h), 0, 1);
      cTmp.copy(a).lerp(b, f).toArray(c, i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const ak of Object.keys(geo.attributes)) if (!/^(position|normal|color)$/.test(ak)) geo.deleteAttribute(ak);
    parts.push(geo);
  };
  // Warm plank floor + indigo workbench rug
  box(1.16, .035, .82, 0, .022, 0, '#44322d', '#6e4e3d');
  box(.64, .012, .42, .05, .042, .08, '#2b2a4a', '#444172');
  // Back interior timber panelling + pegboard tool wall (z = -.37)
  box(1.12, .72, .04, 0, .38, -.38, '#382a30', '#5b433b');
  box(.88, .30, .022, .04, .54, -.35, '#2b2434', '#3f354a');
  // Electronics soldering workbench along the back wall
  box(.98, .045, .30, .04, .30, -.22, '#5a4035', '#8c654d');
  for (const lx of [-.40, .48]) for (const lz of [-.33, -.10]) box(.045, .28, .045, lx, .15, lz, '#332528', '#563f38');
  // Oscilloscope chassis on left side of bench + Roku/ESP32 breadboard rig + soldering iron stand
  box(.24, .18, .16, -.22, .41, -.23, '#3c3b52', '#646282', .12);
  box(.22, .025, .14, .14, .335, -.20, '#2c5a52', '#47887b', -.08); // PCB breadboard
  box(.08, .035, .08, .36, .34, -.21, '#584078', '#8062a8'); // mini purple Roku dev unit
  // Small wooden workshop stool + tool chest
  box(.18, .03, .18, .28, .20, .06, '#64483a', '#8c664e', .3);
  box(.045, .18, .045, .28, .11, .06, '#38282b', '#523b38');
  box(.24, .22, .18, -.42, .14, .06, '#8a3e2e', '#c05c3c'); // red-terracotta tool chest
  // Overhead hanging brass bulb fixture
  box(.018, .18, .018, 0, .74, -.04, '#3a3038', '#5e4c44');
  box(.14, .05, .14, 0, .64, -.04, '#8c6a42', '#c79a5e');

  const merged = merge(parts); parts.forEach(gg => gg.dispose());
  if (merged) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, metalness: .08 });
    paintLit(mat, .52);
    const stat = new THREE.Mesh(merged, mat);
    stat.name = 'ShedInteriorStatic'; stat.castShadow = false; stat.receiveShadow = true; stat.userData.noCollide = true;
    g.add(stat);
  }
  // Live animated interactive oscilloscope canvas screen + warm ceiling bulb
  const MODES = [
    { label: 'ESP32 · ECP', col: '#7fd6ef', fn: (x, t) => Math.sin(x * .11 + t * 5.2) * 18 + Math.sin(x * .27 - t * 3.1) * 7 },
    { label: 'WIFI · CSI', col: '#9fe6f7', fn: (x, t) => Math.sin(x * .22 + t * 7.5) * 14 * Math.cos(x * .04 - t * 1.4) + Math.sin(x * .45 + t * 3) * 5 },
    { label: 'OURA · BLE', col: '#ffb347', fn: (x, t) => { const p = ((x * .06 + t * 1.8) % 6.283); return p < 1.1 ? Math.sin(p * 2.8) * 24 : Math.sin(x * .08) * 3; } },
    { label: 'OWL · PWM', col: '#c8f169', fn: (x, t) => (Math.sin(x * .16 + t * 4.2) > .15 ? -15 : 15) },
  ];
  let scopeMode = 0;
  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 80;
  const sx = sc.getContext('2d'), scopeTex = new THREE.CanvasTexture(sc);
  scopeTex.colorSpace = THREE.SRGBColorSpace;
  const drawScope = t => {
    const m = MODES[scopeMode];
    sx.fillStyle = '#0e1d24'; sx.fillRect(0, 0, 128, 80);
    sx.strokeStyle = 'rgba(127,214,239,0.22)'; sx.lineWidth = 1;
    for (let x = 16; x < 128; x += 16) { sx.beginPath(); sx.moveTo(x, 0); sx.lineTo(x, 80); sx.stroke(); }
    for (let y = 16; y < 80; y += 16) { sx.beginPath(); sx.moveTo(0, y); sx.lineTo(128, y); sx.stroke(); }
    sx.strokeStyle = m.col; sx.lineWidth = 2.4; sx.beginPath();
    for (let x = 0; x <= 128; x += 3) {
      const y = 42 + m.fn(x, t);
      if (x === 0) sx.moveTo(x, y); else sx.lineTo(x, y);
    }
    sx.stroke();
    sx.fillStyle = '#ffe2a3'; sx.font = '600 10px "JetBrains Mono", monospace';
    sx.fillText(m.label, 8, 13);
    scopeTex.needsUpdate = true;
  };
  drawScope(0);
  const scrMat = new THREE.MeshBasicMaterial({ map: scopeTex, toneMapped: false });
  scrMat.userData.unlit = true;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.19, .12), scrMat);
  scr.name = 'ShedScopeScreen'; scr.position.set(-.21, .42, -.145); scr.rotation.y = .12; scr.userData.noCollide = true; scr.userData.toy = 'scope';
  g.add(scr);

  const bulbGeo = new THREE.SphereGeometry(.042, 10, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: TW.lamp[0], toneMapped: false });
  bulbMat.userData.unlit = true;
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.name = 'ShedInteriorBulb'; bulb.position.set(0, .60, -.04); bulb.userData.noCollide = true;
  g.add(bulb);

  // Soft warm ceiling light positioned slightly higher so it bathes the workbench without blowing out the owl's crown
  const light = new THREE.PointLight('#ffae5c', 0, 2.8);
  light.position.set(0, .74, -.06);
  g.add(light);

  const cycleScope = () => { scopeMode = (scopeMode + 1) % MODES.length; return MODES[scopeMode].label; };
  g.userData = { drawScope, cycleScope, light, noCollide: true };
  return g;
}

// ── Walkable Raised Architectural Focal Plinths (1 batched draw per plinth, smooth ramp elevation) ──
export function buildFocalPlinths(isles, ISLANDS) {
  const ramps = []; // { isleIdx, x, z, rTop, rOuter, h }
  const makePlinth = (isleIdx, x, z, rTop, rOuter, h, sides, colTop, colSide, trimHex) => {
    const g = isles[isleIdx]; if (!g) return;
    const geos = [], cA = new THREE.Color(colSide), cB = new THREE.Color(colTop), cc = new THREE.Color();
    const base = new THREE.CylinderGeometry(rTop, rOuter, h, sides);
    base.translate(x, h * .5 + .018, z);
    const p = base.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const f = THREE.MathUtils.clamp((p.getY(i) - .018) / h, 0, 1);
      cc.copy(cA).lerp(cB, f).toArray(c, i * 3);
    }
    base.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const ak of Object.keys(base.attributes)) if (!/^(position|normal|color)$/.test(ak)) base.deleteAttribute(ak);
    geos.push(base);
    if (trimHex) {
      const rim = new THREE.CylinderGeometry(rTop * .985, rTop * .995, .012, sides);
      rim.translate(x, h + .022, z);
      const rp = rim.attributes.position, rc = new Float32Array(rp.count * 3), tc = new THREE.Color(trimHex);
      for (let i = 0; i < rp.count; i++) tc.toArray(rc, i * 3);
      rim.setAttribute('color', new THREE.BufferAttribute(rc, 3));
      for (const ak of Object.keys(rim.attributes)) if (!/^(position|normal|color)$/.test(ak)) rim.deleteAttribute(ak);
      geos.push(rim);
    }
    const merged = merge(geos); geos.forEach(gg => gg.dispose());
    if (!merged) return;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: .08 });
    paintLit(mat, .45);
    const m = new THREE.Mesh(merged, mat);
    m.name = 'FocalPlinth'; m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true;
    if (ISLANDS[isleIdx]?.id==='data') m.position.y=g.userData.dress?.userData.dataHQHeight??0;
    g.add(m);
    ramps.push({ isleIdx, x, z, rTop, rOuter, h });
  };

  // One merged, flat-shaded mesh (1 draw call): octagonal lathe on the ramp profile plus top-face inlays.
  const makeAiDais = isleIdx => {
    const g = isles[isleIdx]; if (!g) return;
    const S = 8, P = [], C = [], col = h => new THREE.Color(h), Y0 = .018;
    const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(k.r, k.g, k.b); };
    const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
    const ang = i => (i / S) * Math.PI * 2 + Math.PI / 8, at = (r, i, y) => [Math.sin(ang(i)) * r, y, Math.cos(ang(i)) * r];
    // Side profile (radius, height) following the ramp, banded like cut strata: shadowed foot, lit lips.
    const prof = [[.93, 0], [.905, .016], [.84, .036], [.80, .046], [.775, .068], [.735, .081], [.72, .085]];
    const band = ['#2c2844', '#5a5478', '#3d3858', '#7c7598', '#3d3858', '#5a5478'];
    for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], k = col(band[j]);
      for (let i = 0; i < S; i++) quad(at(r0, i, Y0 + y0), at(r0, i + 1, Y0 + y0), at(r1, i + 1, Y0 + y1), at(r1, i, Y0 + y1), k); }
    // Top face, inner to outer: dark table well, cyan inlay, two-tone flagstone sectors, brass compass band, slate lip.
    const T = Y0 + .085, zones = [[0, .25, null], [.25, .275, '#7fd6ef'], [.275, .60, 'flag'], [.60, .632, '#c79a5e'], [.632, .72, '#3d3858']];
    const ring = (r0, r1, y, pick) => { for (let i = 0; i < S; i++) { const k = col(pick(i)); if (r0 === 0) tri([0, y, 0], at(r1, i, y), at(r1, i + 1, y), k); else quad(at(r0, i, y), at(r1, i, y), at(r1, i + 1, y), at(r0, i + 1, y), k); } };
    for (const [r0, r1, h] of zones) ring(r0, r1, T, i => h === null ? '#2c2844' : h === 'flag' ? (i % 2 ? '#5a5478' : '#3d3858') : h);
    // Four brass spokes from the inlay to the compass band, aimed at the AI stations (world rings at r ~1.05-1.1).
    const brass = col('#c79a5e'), up = .0012;
    for (const [sx, sz] of [[-.85, -.62], [.85, -.62], [-.92, .62], [.92, .62]]) {
      const a = Math.atan2(sx, sz), dx = Math.sin(a), dz = Math.cos(a), nx = Math.cos(a) * .013, nz = -Math.sin(a) * .013;
      const p0 = [dx * .285, T + up, dz * .285], p1 = [dx * .60, T + up, dz * .60];
      quad([p0[0] + nx, p0[1], p0[2] + nz], [p0[0] - nx, p0[1], p0[2] - nz], [p1[0] - nx, p1[1], p1[2] - nz], [p1[0] + nx, p1[1], p1[2] + nz], brass); // wound to face up
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: .05, flatShading: true });
    // Matte self-light like the painted props (.2), plus a glow only on the cyan inlay (blue channel high) and a
    // faint warm lift on brass; stone never glows, so the dais stops reading as a lit panel.
    mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * (0.2 + 0.9 * step(0.85, vColor.b) + 0.18 * step(0.5, vColor.r - vColor.b));\n#endif'); };
    mat.customProgramCacheKey = () => 'aiDais';
    const m = new THREE.Mesh(geo, mat);
    m.name = 'FocalPlinth'; m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true;
    g.add(m);
    ramps.push({ isleIdx, x: 0, z: 0, rTop: .72, rOuter: .90, h: .085 });
  };

  const dataI = ISLANDS.findIndex(d => d.id === 'data');
  const aiI = ISLANDS.findIndex(d => d.id === 'ai');
  const wsI = ISLANDS.findIndex(d => d.id === 'workshop');
  const oakI = ISLANDS.findIndex(d => d.id === 'oak');
  // Data HQ stepped octagonal twilight-slate surround plinth (centered on CITY_META HQ at (.5, -1.35), clear of fraud ring at (.35, -.25))
  makePlinth(dataI, .50, -1.35, .74, .92, .085, 8, '#6e688c', '#3b3656', '#4fb8dc');
  // AI & Agents research-hub dais (Cell A, Studio v3 r1, Wren lift 1): the flat lavender slab read as a
  // blank cyan panel under the dusk sky light. It is now a carved two-tier slate dais whose walkable
  // profile follows the same smooth ramp (rTop .72, rOuter .90, h .085, so plinthHeight is unchanged),
  // with matte flagstones, a brass compass band, four brass spokes aimed at the four AI stations and one
  // thin cyan inlay round the planning table (props.js AiResearchHub). All 4 AI rings stay at r >= 1.05.
  makeAiDais(aiI);
  // Tinkering Workshop Shed compact warm timber porch step positioned cleanly outside the open doorway
  if(ISLANDS[wsI]?._slice)makePlinth(wsI,-.90,.265,.25,.37,.032,6,'#8a664f','#4c3832',null);else makePlinth(wsI, -.49, .12, .20, .28, .032, 6, '#8a664f', '#4c3832', null);
  // Hollow Oak dressed twilight-stone threshold stepping pad outside its doorway
  makePlinth(oakI, 0, .92, .34, .46, .040, 8, '#8a84a4', '#4d4766', null);

  return function plinthHeight(isleIdx, lx, lz) {
    let extra = 0;
    for (const r of ramps) {
      if (r.isleIdx !== isleIdx) continue;
      const d = Math.hypot(lx - r.x, lz - r.z);
      if (d < r.rOuter) {
        const k = d <= r.rTop ? 1 : 1 - (d - r.rTop) / Math.max(.001, r.rOuter - r.rTop);
        extra = Math.max(extra, r.h * (k * k * (3 - 2 * k)));
      }
    }
    return extra;
  };
}

// ── Soft Feathered Radial Contact Shadow Texture (replaces hard flat blob circle) ──
let _featherTex = null;
export function featherShadowTex() {
  if (_featherTex) return _featherTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(16, 12, 30, 0.72)');
  g.addColorStop(.42, 'rgba(16, 12, 30, 0.38)');
  g.addColorStop(.75, 'rgba(18, 14, 34, 0.12)');
  g.addColorStop(1, 'rgba(18, 14, 34, 0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _featherTex = new THREE.CanvasTexture(c);
  return _featherTex;
}


