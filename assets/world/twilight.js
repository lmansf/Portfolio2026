// Lantern Twilight: the chosen look for the sky islands. Painted textures
// (colour plus a bump map from the same painting), smooth shapes, grass as a
// painted ground with swaying blade cards, lanterns and glowing screens.
// Shared by the islands sample; every helper stays light enough for phones.
import * as THREE from './vendor/three.module.min.js';
import { DAYS } from './kit.js';

export const TW = {
  grass: ['#6fb39a', '#2f7a6a', '#173f45'], stone: ['#b8b2c9', '#7c7598', '#3d3858'], roof: ['#e0884e', '#b4532e', '#5e2a24'],
  wood: ['#8a6a58', '#5a4238', '#2e2228'], lamp: ['#ffe2a3', '#ffb347', '#e0782a'], spirit: ['#c9f4ff', '#7fd6ef', '#3a7a9a'],
  cliff: ['#7c7598', '#5a5478', '#2c2844'], bark: ['#7a6058', '#4a3a3a', '#241c22'], leaf: ['#5fb39a', '#2f7a6a', '#173f45'],
  sky: ['#ffc58a', '#7a7fb8', '#232a5a'], fog: '#5c6394', metal: '#c79a5e',
};

let seed = 3; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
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
  grass: () => once('grass', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.grass[1]; x.fillRect(0, 0, w, h); strokes(x, w, h, [TW.grass[0], TW.grass[2], TW.grass[1], '#4a9a85'], 320, 12, 5, .3); }, [3, 3])),
  cliff: () => once('cliff', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = vg(x, h, TW.cliff); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.07)'; x.fillRect(0, i * 28 + sr() * 10, w, 6 + sr() * 8); }
    strokes(x, w, h, TW.cliff, 120, 40, 7); }, [5, 1])),
  bricks: () => once('bricks', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.stone[2]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const bx = c * 52 + (r % 2 ? 26 : 0) - 26 + 3, by = r * 32 + 3, bw = 46 + sr() * 4;
      const g = x.createLinearGradient(0, by, 0, by + 26); g.addColorStop(0, TW.stone[0]); g.addColorStop(1, sr() < .25 ? TW.stone[2] : TW.stone[1]); x.fillStyle = g; x.beginPath(); x.roundRect(bx, by, bw, 26, 7); x.fill(); }
    strokes(x, w, h, [TW.stone[0], TW.stone[2]], 60, 30, 4); }, [3, 2])),
  cobbles: () => once('cobbles', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.stone[2]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const cx = c * 25.6 + (r % 2 ? 12.8 : 0) + (sr() - .5) * 4, cy = r * 25.6 + 12 + (sr() - .5) * 4, rr = 10 + sr() * 2; const g = x.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, rr); g.addColorStop(0, '#9a93b4'); g.addColorStop(1, '#6a6488'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rr, rr * .82, sr() * 3, 0, 7); x.fill(); }
    strokes(x, w, h, ['#3d3858', '#9a93b4'], 40, 20, 3, .15); }, [9, 9])),
  shingles: () => once('shingles', () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = TW.roof[2]; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { const sx = c * 30 + (r % 2 ? 15 : 0) - 15, sy = r * 30; const g = x.createLinearGradient(0, sy, 0, sy + 32);
      g.addColorStop(0, TW.roof[0]); g.addColorStop(.7, TW.roof[1]); g.addColorStop(1, TW.roof[2]); x.fillStyle = g; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 28, sy); x.lineTo(sx + 28, sy + 20); x.quadraticCurveTo(sx + 14, sy + 36, sx, sy + 20); x.closePath(); x.fill(); } }, [4, 2])),
  wood: (cols = TW.wood) => once('wood' + cols[0], () => canvasTex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, cols[2]); g.addColorStop(.5, cols[1]); g.addColorStop(1, cols[0]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.strokeStyle = sr() < .5 ? cols[2] : cols[0]; x.globalAlpha = .3; x.lineWidth = 1 + sr() * 2; const px = sr() * w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + 6, h * .3, px - 6, h * .6, px + 3, h); x.stroke(); } x.globalAlpha = 1; })),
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
export const lathe = (pts, seg = 32) => new THREE.LatheGeometry((latheArea(pts) < 0 ? [...pts].reverse() : pts).map(([x, y]) => new THREE.Vector2(x, y)), seg);
export function soft(geo, amt, f = 3) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = Math.sin(X * f + Y * 2.1) * Math.cos(Z * f * .9 + Y) * amt; p.setXYZ(i, X * (1 + n), Y, Z * (1 + n)); } geo.computeVertexNormals(); return geo; }

// ── Grass: blade cards (two crossed quads) in one instanced draw that sways ──
let bladeTex;
export const sway = { value: 0 };
export function grassField(r, n, avoid = [], inner = 0) {
  if (!bladeTex) bladeTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const bx = 6 + i * 6.5 + sr() * 3, h = 34 + sr() * 26, lean = (sr() - .5) * 14; const g = x.createLinearGradient(0, 64, 0, 64 - h); g.addColorStop(0, '#2f7a6a'); g.addColorStop(.55, '#5fae95'); g.addColorStop(1, '#a8e0c4');
      x.fillStyle = g; x.beginPath(); x.moveTo(bx - 3, 64); x.quadraticCurveTo(bx + lean * .3, 64 - h * .5, bx + lean, 64 - h); x.quadraticCurveTo(bx + lean * .3 + 2, 64 - h * .5, bx + 3, 64); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const a = new THREE.PlaneGeometry(.26, .2); a.translate(0, .1, 0); const b = a.clone(); b.rotateY(Math.PI / 2);
  const geo = new THREE.BufferGeometry(); const pa = [...a.attributes.position.array, ...b.attributes.position.array], ua = [...a.attributes.uv.array, ...b.attributes.uv.array], na = [...a.attributes.normal.array, ...b.attributes.normal.array].map((v, i) => i % 3 === 1 ? 1 : 0);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(ua, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(na, 3));
  geo.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]);
  const mat = new THREE.MeshStandardMaterial({ map: bladeTex, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, emissive: '#1d4a48', emissiveIntensity: .5 });
  mat.onBeforeCompile = s => { s.uniforms.uT = sway; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); transformed.x += sin(uT*1.6 + wp.x*2.1 + wp.z*1.7) * .05 * uv.y; transformed.z += cos(uT*1.3 + wp.x*1.3) * .03 * uv.y;'); };
  const m = new THREE.InstancedMesh(geo, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const ang = sr() * 6.28, d = inner + Math.sqrt(sr()) * (r - inner), x = Math.cos(ang) * d, z = Math.sin(ang) * d;
    if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
    m4.compose(v.set(x, 0, z), q.setFromEuler(e.set(0, sr() * 3, 0)), s.setScalar(.7 + sr() * .8)); m.setMatrixAt(k++, m4); }
  m.count = k; m.receiveShadow = true; return m;
}

// ── Tree: curved, flared trunk with a puffy painted canopy ──
export function twTree(s = 1) {
  const g = new THREE.Group();
  const c = new THREE.CatmullRomCurve3([[0, -.03, 0], [.04, .45, .02], [-.05, .9, -.02], [.04, 1.25, 0]].map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(c, 12, .15, 10), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const k = uv.getX(i), cp = c.getPoint(k), f = 1.3 - k * .7 + (k < .12 ? (.12 - k) * 4 : 0); p.setX(i, cp.x + (p.getX(i) - cp.x) * f); p.setZ(i, cp.z + (p.getZ(i) - cp.z) * f); }
  geo.computeVertexNormals(); add(g, geo, PM('wood', {}));
  const leaf = PM('leaf');
  const puffs = [[0, 1.55, 0, .58], [.4, 1.42, .18, .42], [-.4, 1.45, -.08, .44], [.1, 1.92, -.08, .4], [-.15, 1.5, .42, .38], [.25, 1.55, -.42, .38]];
  for (const [x, y, z, r] of puffs) { const b = add(g, soft(new THREE.SphereGeometry(r, 18, 14), .06, 6), leaf, x, y, z); b.scale.y = .86; }
  g.scale.setScalar(s); g.userData.sway = sr() * 6; return g;
}
export function twBush(s = 1) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) add(g, soft(new THREE.SphereGeometry((.15 + sr() * .07) * s, 14, 10), .08, 7), PM('leaf'), (sr() - .5) * .28 * s, .1 * s, (sr() - .5) * .28 * s).scale.y = .8; return g; }
export function twRock(s = 1) { const r = add(new THREE.Group(), soft(new THREE.IcosahedronGeometry(.2 * s, 2), .16, 5), SM(sr() < .5 ? TW.stone[1] : '#6a6488')); r.scale.y = .65; r.position.y = .05 * s; return r.parent; }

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
export function fireflies(n, r, h) {
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(sr() - .5) * r * 2, .25 + sr() * h, (sr() - .5) * r * 2], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffe9a8', size: .07, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  p.userData.base = pos.slice(); return p;
}
export function tickFlies(p, t) { const a = p.geometry.attributes.position, b = p.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, b[i * 3] + Math.sin(t * .7 + i) * .18, b[i * 3 + 1] + Math.sin(t * 1.3 + i * 2) * .12, b[i * 3 + 2] + Math.cos(t * .6 + i) * .18); a.needsUpdate = true; p.material.opacity = .65 + Math.sin(t * 3) * .25; }

// ── Screens: Power BI style tiles, redrawn a few times a second ──
const MAXF = Math.max(...DAYS.map(d => d[2]));
export function screen(kind, w = 256, h = 160) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const A = TW.lamp[0], B = TW.spirit[1], bg = '#1d1424', grid = 'rgba(255,226,163,.16)';
  const title = s => { x.font = `600 ${h * .1 | 0}px "Schibsted Grotesk", sans-serif`; x.fillStyle = A; x.fillText(s, w * .05, h * .14); };
  const frame = () => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = grid; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(w * .05, h * .2 + i * h * .15); x.lineTo(w * .95, h * .2 + i * h * .15); x.stroke(); } };
  const draw = t => {
    frame();
    if (kind === 'fraud') { title('Fraud flagged by day'); const n = DAYS.length, k = Math.min(n, (t * 4 % (n + 8)) | 0);
      for (let i = 0; i < n; i++) { const v = DAYS[i][2] / MAXF, bh = v * h * .62; x.fillStyle = i < k ? (i === k - 1 ? B : A) : 'rgba(255,226,163,.18)'; x.fillRect(w * .05 + i * w * .9 / n, h * .9 - bh, w * .9 / n - 2, bh); } }
    else if (kind === 'kpi') { title('New model, first 24 hours'); x.fillStyle = A; x.font = `700 ${h * .36 | 0}px "Schibsted Grotesk", sans-serif`; const n = Math.min(110, (t * 30 % 160) | 0); x.fillText(`${n}`, w * .06, h * .66);
      x.font = `500 ${h * .11 | 0}px "Schibsted Grotesk", sans-serif`; x.fillStyle = B; x.fillText('of 111 fraudulent orders caught', w * .06, h * .86); }
    else if (kind === 'forecast') { title('Attendance forecast'); x.fillStyle = 'rgba(127,214,239,.22)'; x.beginPath();
      for (let i = 0; i <= 30; i++) { const px = w * .05 + i * w * .03, py = h * .55 - Math.sin(i * .5 + 1) * h * .15 - h * .08; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      for (let i = 30; i >= 0; i--) { const px = w * .05 + i * w * .03, py = h * .55 - Math.sin(i * .5 + 1) * h * .15 + h * .08; x.lineTo(px, py); } x.fill();
      x.strokeStyle = A; x.lineWidth = 3; x.beginPath(); const end = (t * 6 % 40) | 0; for (let i = 0; i <= Math.min(30, end); i++) { const px = w * .05 + i * w * .03, py = h * .55 - Math.sin(i * .5 + 1) * h * .15 + Math.sin(i * 2.3) * h * .03; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    else if (kind === 'segments') { title('Members by segment'); const parts = [.34, .26, .22, .18], cols = [A, B, TW.lamp[2], TW.spirit[2]]; let a0 = -Math.PI / 2 + t * .2;
      parts.forEach((p, i) => { x.beginPath(); x.strokeStyle = cols[i]; x.lineWidth = h * .14; x.arc(w * .3, h * .58, h * .25, a0, a0 + p * 6.28 - .05); x.stroke(); a0 += p * 6.28; });
      ['Champions', 'Loyal', 'At risk', 'New'].forEach((s, i) => { x.fillStyle = cols[i]; x.fillRect(w * .6, h * (.35 + i * .14), 10, 10); x.font = `500 ${h * .09 | 0}px "Schibsted Grotesk", sans-serif`; x.fillText(s, w * .6 + 16, h * (.35 + i * .14) + 10); }); }
    else if (kind === 'sql') { title('Quack Query'); x.font = `500 ${h * .085 | 0}px "JetBrains Mono", monospace`; const lines = ['SELECT day,', '  count(*) AS orders,', '  sum(flagged) AS fraud', 'FROM checkouts', 'GROUP BY day', 'ORDER BY day;'];
      const shown = (t * 8 % 60) | 0; let left = shown; lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; x.fillStyle = i ? B : A; x.fillText(s, w * .06, h * (.3 + i * .11)); }); }
    else if (kind === 'flow') { // floor screen: data flowing as light dots across a grid
      x.fillStyle = 'rgba(255,226,163,.08)'; for (let i = 0; i < 12; i++) x.fillRect(i * w / 12, 0, 1, h);
      for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const px = ((t * (40 + r * 9) + i * w / 5 + r * 30) % (w + 20)) - 10; x.fillStyle = r % 2 ? A : B; x.globalAlpha = .9; x.beginPath(); x.arc(px, h * (.12 + r * .16), 3.5, 0, 7); x.fill(); x.globalAlpha = .25; x.fillRect(px - 26, h * (.12 + r * .16) - 1.5, 26, 3); x.globalAlpha = 1; } }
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
