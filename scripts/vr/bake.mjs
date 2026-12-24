// Bakes the 3D world's islands into one light, static scene for the VR walk (/vr).
//   VR_TOOLS=/path/with/node_modules xvfb-run -a node scripts/vr/bake.mjs
// It runs the world's own code (assets/world/world.js, unchanged) in Node, then per island:
//   - works out the scene's lights, tint and colour grade per vertex, so the headset computes no lighting
//   - packs every sign, screen and prop texture into one atlas, and merges meshes that share a texture
//   - writes a full version (when you're on it) and a simplified one (seen from another island)
// Output: assets/world/vr/{island.bin,island.json,*.webp}, in metres (1 world unit = SCALE metres).
// Rerun it after the islands change; nothing here edits the world.
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { setup, url, REPO } from './page-env.mjs';
const OUT = path.join(REPO, 'assets/world/vr'), SCALE = 2.5, GROUND = 1.45; fs.mkdirSync(OUT, { recursive: true });
const { NC } = setup({ url: 'https://site.test/world?debug&stepped', coarse: false });
const { html, init } = await import(url('assets/world/world.js'));
const { EXHIBITS } = await import(url('assets/world/exhibits.js')), { MOODS, GRADE } = await import(url('assets/world/fx.js'));
const stage = document.getElementById('stage'); stage.innerHTML = html; await init(stage);
const W = window.__world, { THREE, scene, isles } = W, IDS = isles.map(g => g.userData.def.id);
for (let i = 0; i < 100 && !document.querySelector('.tw').dataset.baked; i++) await new Promise(r => setTimeout(r, 100));
const V = THREE.Vector3, C = THREE.Color, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };

// ── Lights, as three.js r170 adds them (Lambert, no highlights) ──
const suns = [], hemis = [], points = [];
scene.traverse(o => { if (o.isDirectionalLight) suns.push(o); else if (o.isHemisphereLight) hemis.push(o); else if (o.isPointLight) points.push(o); });
const lum = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
function lightAt(p, n, pls) {
  const L = [0, 0, 0];
  for (const h of hemis) { const k = n.y * .5 + .5; for (let i = 0; i < 3; i++) { const g = h.groundColor.toArray()[i], s = h.color.toArray()[i]; L[i] += (g + (s - g) * k) * h.intensity; } }
  for (const s of suns) { const d = s.userData.vrDir, k = Math.max(0, n.dot(d)) * s.intensity, c = s.color; L[0] += c.r * k; L[1] += c.g * k; L[2] += c.b * k; }
  for (const q of pls) { const dx = q.p.x - p.x, dy = q.p.y - p.y, dz = q.p.z - p.z, d = Math.hypot(dx, dy, dz); if (d > q.r) continue; const k = Math.max(0, (n.x * dx + n.y * dy + n.z * dz) / (d || 1)) * q.i / Math.max(d * d, .04) * clamp(1 - (d / q.r) ** 4, 0, 1) ** 2; L[0] += q.c.r * k; L[1] += q.c.g * k; L[2] += q.c.b * k; }
  return L.map(v => v / Math.PI);
}
for (const s of suns) { const t = new V(), a = new V(); s.getWorldPosition(a); s.target.getWorldPosition(t); s.userData.vrDir = a.sub(t).normalize(); }
// Colour grade (fx.js GradeShader and each island's mood), done here instead of in a full-screen pass.
function grade(c, id) {
  const m = MOODS[id] || {}, g = m.gain || [1, 1, 1], mix = m.mix ?? GRADE.mix, sat = m.sat ?? GRADE.sat, e = m.edge ?? .12, kn = m.knee ?? 0;
  c = c.map((v, i) => v * g[i]); let l = lum(c); const w = mix * (1 - sstep(e * kn, e, l)), sl = lum(GRADE.shadow); c = c.map((v, i) => v + (GRADE.shadow[i] / sl * l - v) * w); l = lum(c); return c.map(v => Math.max(0, l + (v - l) * sat));
}
const SHADE = [0.0177, 0.0331, 0.1070];
function matInfo(m) { // what the islands' shader patches (models.js paintLit, coolShadow) add, read from their cache keys
  const k = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '', p = /painted([\d.]+?)(?=cool|$)/.exec(k); return { glow: p ? +p[1] : 0, cool: /cool/.test(k) };
}

// ── Collect: which triangles belong to which output mesh ──
const tex = new Map(); // three texture -> { id, img, repeat }
const imgOf = t => { const s = t.image; if (!s) return null; const src = s._napi || s; if (s.data) { const c = NC.createCanvas(s.width, s.height), x = c.getContext('2d'), im = x.createImageData(s.width, s.height); im.data.set(s.data); x.putImageData(im, 0, 0); return c; } return src; };
const shown = o => { if (!o.layers.isEnabled(0)) return false; for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const skipName = /^(Exhibit|SkyBirds|FootDust|OwlContact|CatContact|LandingRing|VolumetricSun|WifiRing|IslandUndersideDetail|Goose|CrowWing|CrowStatic)/;
const bags = []; // { isle, lod, key, map, light, cut, tris: {pos, nor?, col, uv, uv1} }
function bag(isle, lod, kind, map, light) { let b = bags.find(q => q.isle === isle && q.lod === lod && q.kind === kind && q.map === map && q.light === light); if (!b) bags.push(b = { isle, lod, kind, map, light, pos: [], col: [], uv: [], uv1: [] }); return b; }
const va = [new V(), new V(), new V()], nn = [new V(), new V(), new V()], fn = new V(), e1 = new V(), e2 = new V(), nm = new THREE.Matrix3(), im = new THREE.Matrix4(), mw = new THREE.Matrix4(), ic = new C();
const stats = {};
function add(o, isle, lod, pls, origin) {
  if (skipName.test(o.name) || o.userData.vrSkip) return; const g = o.geometry, P = g.attributes.position, mats = [o.material].flat(); if (!P || !mats[0]) return;
  if (o.isSprite || o.isPoints || o.isLine) return;
  const N = g.attributes.normal, K = g.attributes.color, U = g.attributes.uv, U1 = g.attributes.uv1, I = g.index, cnt = I ? I.count : P.count, inst = o.isInstancedMesh ? o.count : 1;
  const groups = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: cnt, materialIndex: 0 }];
  for (const gr of groups) {
    const m = mats[gr.materialIndex] || mats[0]; if (!m || m.visible === false) continue;
    let base, basic = m.isMeshBasicMaterial;
    if (m.isShaderMaterial) { if (o.name !== 'SkyBridgeLanterns') continue; base = [1.6, .92, .42]; basic = true; }
    else { if (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < .6)) continue; base = m.color.toArray(); }
    const info = matInfo(m), metal = m.metalness || 0, em = m.emissive ? m.emissive.clone().multiplyScalar(m.emissiveIntensity ?? 1).toArray() : [0, 0, 0];
    let map = m.map || null; if (map && !imgOf(map)) map = null; const emMap = m.emissiveMap && m.emissiveMap === m.map; if (!map && m.emissiveMap) map = m.emissiveMap;
    const flat = basic && m.lightMap && !IDS.includes(isle), light = basic && m.lightMap && !flat ? m.lightMap : null, cut = m.alphaTest > 0 && map ? 1 : 0; if (map && !tex.has(map)) tex.set(map, {}); if (light && !tex.has(light)) tex.set(light, {});
    const b = bag(isle, lod, light ? 'ground' : cut ? 'cut' : 'solid', map, light), sides = m.side === THREE.DoubleSide ? [1, -1] : m.side === THREE.BackSide ? [-1] : [1];
    if (map) map.updateMatrix(); const tm = map && map.matrix.elements;
    for (let q = 0; q < inst; q++) {
      mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, im); mw.multiply(im); } const det = mw.determinant(); if (Math.abs(det) < 1e-12) continue; nm.getNormalMatrix(mw); const icol = o.instanceColor ? (o.getColorAt(q, ic), ic.toArray()) : null;
      for (let t = gr.start; t + 2 < Math.min(cnt, gr.start + gr.count); t += 3) {
        const id = [0, 1, 2].map(k => I ? I.getX(t + k) : t + k); if (det < 0) id.reverse();
        for (let k = 0; k < 3; k++) va[k].fromBufferAttribute(P, id[k]).applyMatrix4(mw);
        e1.subVectors(va[1], va[0]); e2.subVectors(va[2], va[0]); fn.crossVectors(e1, e2); if (fn.lengthSq() < 1e-14) continue; fn.normalize();
        for (let k = 0; k < 3; k++) { if (m.flatShading || !N) nn[k].copy(fn); else nn[k].fromBufferAttribute(N, id[k]).applyMatrix3(nm).normalize(); }
        for (const sd of sides) for (const k of sd > 0 ? [0, 1, 2] : [2, 1, 0]) {
          const n = sd > 0 ? nn[k] : nn[k].clone().negate(), vc = m.vertexColors && K ? [K.getX(id[k]), K.getY(id[k]), K.getZ(id[k])] : [1, 1, 1]; let c = base.map((v, i) => v * vc[i] * (icol ? icol[i] : 1));
          if (flat) c = c.map(v => v * .34); if (light) { const kk = (m.lightMapIntensity ?? 1) / Math.PI * GROUND; c = c.map(v => v * kk); }
          else if (!basic && !flat) { const L = lightAt(va[k], n, pls), d = c; c = d.map((v, i) => v * (1 - metal * .55) * L[i] + (map && !emMap ? em[i] * .6 : em[i]) + info.glow * vc[i] * (map ? .8 : 1));
            if (info.cool) { const lu = lum(c), f = clamp(lu / lum(SHADE), .6, 1.4), w = .9 * (1 - sstep(.015, .08, lu)); c = c.map((v, i) => v + (SHADE[i] * f - v) * w); } }
          if (light || (map && !basic)) { const g = MOODS[isle]?.gain || [1, 1, 1]; c = c.map((v, i) => v * g[i]); } else if (!basic) c = grade(c, isle);
          b.pos.push((va[k].x - origin.x) * SCALE, (va[k].y - origin.y) * SCALE, (va[k].z - origin.z) * SCALE); b.col.push(...c);
          if (map) { let u = U ? U.getX(id[k]) : 0, v = U ? U.getY(id[k]) : 0; const uu = tm[0] * u + tm[3] * v + tm[6], vv = tm[1] * u + tm[4] * v + tm[7]; b.uv.push(uu, vv); }
          if (light) b.uv1.push(U1.getX(id[k]), U1.getY(id[k]));
        }
        const s = stats[isle] ||= {}; s[o.name || '?'] = (s[o.name || '?'] || 0) + sides.length;
      }
    }
  }
}
function walk(o, f) { if (o.isLOD) { f(o); const l = o.levels[0]?.object; for (const c of o.children) if (c === l || !o.levels.some(v => v.object === c)) { const was = c.visible; if (c === l) c.visible = true; walk(c, f); c.visible = was; } return; } f(o); for (const c of [...o.children]) walk(c, f); }
const freeze = () => { isles.forEach(g => { g.position.y = g.userData.base; }); scene.updateMatrixWorld(true); }; // no bobbing: the ground must hold still under your feet
const plOf = () => points.filter(l => l.intensity > 0).map(l => { const p = l.getWorldPosition(new V()); return { p, c: l.color, i: l.intensity, r: l.distance || 6 }; });
// Which way to face at each project (the world's own view for it, else its station, else the nearest solid thing), and how far a
// board can stand in front of you there before it runs into a sign or a wall.
const OAK_VIEW = { 'owl-park': .26, 'crow-game': .12, 'patch-board': -1.06 }, ROOM = [], FACE = {};
function measure(i) { const g = isles[i], rc = new THREE.Raycaster(), o = new V(), d = new V();
  for (const e of W.ex.list.filter(q => q.isle === IDS[i])) { let a = g.userData.slice?.views?.[e.id] ?? OAK_VIEW[e.id]; if (!Number.isFinite(a)) { let q = (g.userData.slice?.stations || []).find(s => s.id === e.id)?.pos, bd = 1e9; if (!q) for (const c of W.colliders[i]) { const dd = Math.hypot(c[0] - e.at[0], c[1] - e.at[1]) - c[2]; if (dd < bd) { bd = dd; q = c; } } a = Math.atan2(e.at[0] - q[0], e.at[1] - q[1]); }
    let room = 9; g.localToWorld(o.set(e.at[0], .02 + 1.55 / SCALE, e.at[1])); for (let u = -.52; u <= .53; u += .13) for (let w = -.3; w <= .13; w += .1) { d.set(-Math.sin(a) + Math.cos(a) * u, w, -Math.cos(a) - Math.sin(a) * u); rc.set(o, d.normalize()); rc.near = .06; rc.far = 1.4; const h = rc.intersectObjects(ROOM[i].boxes, false)[0]; if (h) room = Math.min(room, h.distance * SCALE * Math.max(.5, -(d.x * Math.sin(a) + d.z * Math.cos(a)))); } FACE[e.id] = { look: a, room }; } }
// Each island as it looks when you stand on it, then as the world shows it from afar.
for (let i = 0; i < isles.length; i++) {
  W.go(i); W.step(240); freeze(); const o0 = new V(isles[i].position.x, 0, isles[i].position.z), pls = plOf().filter(q => q.p.distanceTo(isles[i].position) < 12);
  walk(isles[i], o => { if (o.isMesh && shown(o) && !/^IslandUnderside/.test(o.name)) add(o, IDS[i], 'near', pls, o0); });
  ROOM[i] = { boxes: [] }; walk(isles[i], o => { if (o.isMesh && shown(o) && !o.userData.ground && !skipName.test(o.name) && !(o.material.transparent && o.material.opacity < .6)) ROOM[i].boxes.push(o); }); measure(i);
  walk(isles[i], o => { if (o.isMesh && /^IslandUnderside/.test(o.name) && shown(o)) add(o, IDS[i], 'under', [], o0); });
}
// Bridges, islets and clouds: shared scenery round the islands.
W.go(0); W.step(60); freeze(); { const z = new V(0, 0, 0), own = o => { for (let p = o; p; p = p.parent) if (isles.includes(p) || p === W.owl) return true; return false; };
  const mid = new V(), crowd = c => { if (c.userData.speed === undefined) return false; new THREE.Box3().setFromObject(c).getCenter(mid); return mid.y > -4 && isles.some(g => Math.hypot(mid.x - g.position.x, mid.z - g.position.z) < g.userData.def.r * 1.3 + 7); }; // clouds that would sit right in your face
  for (const c of scene.children) if (!own(c) && !crowd(c)) walk(c, o => { if (!o.isMesh || !shown(o) || o.material?.isShaderMaterial && o.name !== 'SkyBridgeLanterns') return; add(o, /^SkyBridge/.test(o.name) || /^SkyBridge/.test(o.parent?.name || '') ? 'bridges' : 'sky', 'near', [], z); }); }

// ── Atlas: every clamped texture on an island goes into one picture ──
const inUnit = b => { for (const v of b.uv) if (v < -.002 || v > 1.002) return false; return true; };
const files = {}; const pot = v => 2 ** Math.ceil(Math.log2(v));
const save = (cv, name, q = 90) => { fs.writeFileSync(path.join(OUT, name), cv.toBuffer('image/webp', q)); files[name] = [cv.width, cv.height]; return name; };
const isleKeys = [...new Set(bags.map(b => b.isle))], repeatName = new Map(); let rn = 0;
for (const id of isleKeys) {
  const bs = bags.filter(b => b.isle === id && b.map && b.kind !== 'ground' && inUnit(b)); const maps = [...new Set(bs.map(b => b.map))]; if (!maps.length) continue;
  const cap = 1024, items = maps.map(t => { const im = imgOf(t); return { t, im, w: Math.min(cap, im.width), h: Math.min(cap, im.height) }; }).sort((a, b) => b.h - a.h || b.w - a.w), pad = 6;
  let best = null; for (const wide of [512, 1024, 2048]) { let x = 0, y = 0, row = 0, ok = true; const at = []; for (const it of items) { const w = it.w + pad * 2, h = it.h + pad * 2; if (w > wide) { ok = false; break; } if (x + w > wide) { x = 0; y += row; row = 0; } at.push([x + pad, y + pad]); x += w; row = Math.max(row, h); } if (!ok) continue; const H = pot(y + row); if (H <= 2048 && (!best || wide * H < best.wide * best.H)) best = { wide, H, at }; }
  if (!best) throw new Error('atlas too big: ' + id); const cv = NC.createCanvas(best.wide, best.H), x = cv.getContext('2d');
  items.forEach((it, k) => { const [px, py] = best.at[k]; for (const [dx, dy] of [[-pad, 0], [pad, 0], [0, -pad], [0, pad]]) x.drawImage(it.im, px + dx, py + dy, it.w, it.h); x.clearRect(px, py, it.w, it.h); x.drawImage(it.im, px, py, it.w, it.h); it.at = [px, py]; });
  for (const b of bs) { const it = items.find(q => q.t === b.map); const flip = b.map.flipY; for (let k = 0; k < b.uv.length; k += 2) { const u = clamp(b.uv[k], 0, 1), v = clamp(b.uv[k + 1], 0, 1); b.uv[k] = (it.at[0] + .5 + u * (it.w - 1)) / best.wide; const py = flip ? 1 - v : v; b.uv[k + 1] = 1 - (it.at[1] + .5 + py * (it.h - 1)) / best.H; } b.map = 'atlas'; }
  b_save(id, cv);
}
function b_save(id, cv) { save(cv, `atlas-${id}.webp`); }
for (const b of bags) { if (b.map === 'atlas') b.file = `atlas-${b.isle}.webp`; else if (b.map) { if (!repeatName.has(b.map)) { const im = imgOf(b.map), s = Math.min(512, im.width), cv = NC.createCanvas(s, Math.round(s * im.height / im.width)), x = cv.getContext('2d'); if (!b.map.flipY) { x.translate(0, cv.height); x.scale(1, -1); } x.drawImage(im, 0, 0, cv.width, cv.height); repeatName.set(b.map, save(cv, `tile-${rn++}.webp`, 88)); } b.file = repeatName.get(b.map); }
  if (b.light) { if (!repeatName.has(b.light)) { const im = imgOf(b.light), cv = NC.createCanvas(im.width, im.height); cv.getContext('2d').drawImage(im, 0, 0); repeatName.set(b.light, save(cv, `light-${b.isle}.webp`, 95)); } b.lightFile = repeatName.get(b.light); } }
// Merge bags that now share a picture.
const merged = []; for (const b of bags) { const m = merged.find(q => q.isle === b.isle && q.lod === b.lod && q.kind === b.kind && q.file === b.file && q.lightFile === b.lightFile); if (!m) { merged.push(b); continue; } for (const k of ['pos', 'col', 'uv', 'uv1']) for (const v of b[k]) m[k].push(v); }

// Paving slabs overlap at the same height, which flickers when you stand over them: give each slab its own few millimetres.
for (const b of merged) { if (b.lod !== 'near' || b.kind !== 'solid' || !IDS.includes(b.isle)) continue; const y0 = isles[IDS.indexOf(b.isle)].userData.base * SCALE, n = b.pos.length / 3, up = new Map(), par = [], find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, flat = [];
  for (let t = 0; t < n; t += 3) { const y = [b.pos[t * 3 + 1], b.pos[t * 3 + 4], b.pos[t * 3 + 7]]; if (Math.max(...y) - Math.min(...y) > .003 || y[0] < y0 || y[0] > y0 + .3) continue; const c = par.length; par.push(c); flat.push([t, c]); for (let k = 0; k < 3; k++) { const q = (t + k) * 3, key = b.pos.slice(q, q + 3).map(v => Math.round(v * 2000)).join(); if (up.has(key)) par[find(c)] = find(up.get(key)); else up.set(key, c); } }
  const rank = new Map(); for (const [t, c] of flat) { const r = find(c); if (!rank.has(r)) rank.set(r, rank.size); const dy = (rank.get(r) % 9) * .0022; for (let k = 0; k < 3; k++) b.pos[(t + k) * 3 + 1] += dy; } }
// ── Simplified version for seeing an island from another one: snap vertices to a grid and drop what collapses ──
function cluster(b, cell) {
  const q = new Map(), n = b.pos.length / 3, rep = new Int32Array(n); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(a => Math.round(b.pos[i * 3 + a] / cell)).join(); if (!q.has(k)) q.set(k, i); rep[i] = q.get(k); }
  const o = { ...b, lod: 'far', pos: [], col: [], uv: [], uv1: [] };
  for (let t = 0; t < n; t += 3) { const r = [rep[t], rep[t + 1], rep[t + 2]]; if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) continue; for (let k = 0; k < 3; k++) { const i = t + k, p = r[k]; o.pos.push(b.pos[p * 3], b.pos[p * 3 + 1], b.pos[p * 3 + 2]); o.col.push(b.col[i * 3], b.col[i * 3 + 1], b.col[i * 3 + 2]); if (b.uv.length) o.uv.push(b.uv[i * 2], b.uv[i * 2 + 1]); if (b.uv1.length) o.uv1.push(b.uv1[i * 2], b.uv1[i * 2 + 1]); } }
  return o;
}
// Fine detail a person can't see at arm's length (5 cm) goes from the densest island; clouds and undersides are only ever far away.
for (const b of merged) { const cell = b.isle === 'oak' && b.lod === 'near' && b.kind === 'solid' ? .05 : b.isle === 'sky' && b.kind !== 'cut' ? .5 : b.lod === 'under' ? .6 : 0; if (cell) Object.assign(b, cluster(b, cell), { lod: b.lod }); }
for (const b of [...merged]) if (IDS.includes(b.isle) && b.lod === 'near' && b.kind !== 'cut') merged.push(b.kind === 'ground' ? { ...b, lod: 'far' } : cluster(b, b.isle === 'oak' ? .7 : .45));

// ── Write: indexed, quantised (position 16 bit, colour 8 bit square-root coded over 0..COLMAX, uv float) ──
const COLMAX = 3, chunks = []; let off = 0; const put = a => { const pad = (4 - off % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } const at = off; chunks.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); off += a.byteLength; return at; };
const meshes = merged.filter(b => b.pos.length).map(b => {
  const n = b.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], b.pos[i]); hi[i % 3] = Math.max(hi[i % 3], b.pos[i]); } const sz = lo.map((v, i) => Math.max(hi[i] - v, 1e-3));
  const p = [], c = [], u = [], u1 = [], ix = [], seen = new Map();
  for (let i = 0; i < n; i++) { const P = [0, 1, 2].map(k => Math.round((b.pos[i * 3 + k] - lo[k]) / sz[k] * 65535)), K = [0, 1, 2].map(k => Math.round(Math.sqrt(clamp(b.col[i * 3 + k] / COLMAX, 0, 1)) * 255)), T = b.uv.length ? [b.uv[i * 2], b.uv[i * 2 + 1]] : [], T1 = b.uv1.length ? [b.uv1[i * 2], b.uv1[i * 2 + 1]] : [];
    const key = P.join() + '|' + K.join() + '|' + T.map(v => v.toFixed(5)) + '|' + T1.map(v => v.toFixed(4)); let j = seen.get(key); if (j === undefined) { j = p.length / 4; seen.set(key, j); p.push(...P, 0); c.push(...K, 255); u.push(...T); u1.push(...T1); } ix.push(j); }
  const nv = p.length / 4, r = { isle: b.isle, lod: b.lod, kind: b.kind, map: b.file || null, light: b.lightFile || null, lo, sz, verts: nv, tris: ix.length / 3, pos: put(new Uint16Array(p)), col: put(new Uint8Array(c)) };
  if (u.length) r.uv = put(new Float32Array(u)); if (u1.length) r.uv1 = put(new Float32Array(u1)); r.wide = nv > 65535; r.index = put(r.wide ? new Uint32Array(ix) : new Uint16Array(ix)); return r;
});
// ── Walking data and copy ──
const tint = { data: '#6398b0', ai: '#797ab7', workshop: '#bd9a77', oak: '#6f9a92', about: '#b18b87' }, fog = { data: '#718fa4', ai: '#777999', workshop: '#a1908c', oak: '#4d7378', about: '#b3a2a2' }, ring = { data: '#7fd6ef', ai: '#7fd6ef', workshop: '#ffb347', oak: '#ffb347', about: '#ffc58a' };
const GRID = .4, r3 = v => +v.toFixed(3), LAY = W.layout, r2 = a => a.map(v => r3(v * SCALE));
const rooms = g => { const out = [], p = new V(); g.traverse(o => { const h = o.userData.hollow, s = o.userData.shedHollow; if (!h && !s) return; g.worldToLocal(o.localToWorld(p.set(h ? h.x : 0, 0, h ? h.z : 0))); out.push([p.x, p.z, (h ? h.r : Math.max(s.hw, s.hd)) * o.getWorldScale(new V()).x]); }); return out; }; // doors are owl sized: people walk round these
const steps = (g, i, r) => { const out = [], c = GRID / SCALE, n = Math.ceil(r / c); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const q = W.ground(g.position.x + a * c, g.position.z + b * c); if (q && q.isle === i) { const h = (q.y - g.position.y - .02) * SCALE; if (h > .015) out.push([a, b, r3(h)]); } } return out; };
const islands = isles.map((g, i) => { const L = LAY[i], P = L.perch || [0, 0], N = 120;
  return { id: IDS[i], label: g.userData.def.label, pos: r2([g.position.x, g.userData.base, g.position.z]), edge: Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2; return r3(L.r * .9 * (L.shape ? L.shape(Math.atan2(Math.sin(a), Math.cos(a))) : 1) * SCALE); }), start: r2(P), sky: tint[IDS[i]], fog: fog[IDS[i]], ring: ring[IDS[i]],
    raised: steps(g, i, L.r * 1.3), solids: [...W.colliders[i], ...rooms(g)].map(c => c.map(v => r3(v * SCALE))),
    projects: W.ex.list.filter(e => e.isle === IDS[i]).map(e => ({ id: e.id, at: r2(e.at), title: e.title, tag: e.tag, text: e.text.replace(/ (Bring|Pick up) the ring\b.*$/, ''), look: r3(FACE[e.id].look), room: r3(Math.min(3, FACE[e.id].room)), links: e.links.map(l => l[0]) })) }; });
const bridges = W.skyBridges.map(b => ({ from: IDS[b.ia], to: IDS[b.ib], half: r3(.34 * SCALE), pts: b.curve.getPoints(40).map(p => r2([p.x, p.y, p.z])) }));
const out = { note: 'Generated by scripts/vr/bake.mjs from the 3D world. Do not edit by hand.', scale: SCALE, grid: GRID, colMax: COLMAX, bytes: off, islands, bridges, meshes, files };
const gz = zlib.gzipSync(Buffer.concat(chunks), { level: 9 }); fs.writeFileSync(path.join(OUT, 'island.bin.gz'), gz); fs.writeFileSync(path.join(OUT, 'island.json'), JSON.stringify(out));
const T = {}; for (const m of meshes) { const k = m.isle + '/' + m.lod, t = T[k] ||= [0, 0]; t[0]++; t[1] += m.tris; } console.table(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, { draws: v[0], tris: v[1] }])));
if (process.argv.includes('--names')) for (const k in stats) console.log(k, Object.entries(stats[k]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x.join(':')).join(' '));
console.log('bin', (off / 1e6).toFixed(2), 'MB,', (gz.length / 1e6).toFixed(2), 'MB zipped'); process.exit(0);
