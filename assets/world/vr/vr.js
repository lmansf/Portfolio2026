// Walk the sky islands as yourself (/vr). First person, at human height, in a headset through WebXR or on a
// normal screen with mouse and keys. It draws the light, pre-lit copy of the islands that scripts/vr/bake.mjs
// makes from the 3D world, so nothing here touches /world. No build step: this file is served as it is.
//
// Headset budget (the first Quest is the floor): Meta suggests 50 to 150 draw calls and 350k to 500k triangles a
// frame, and three.js draws the scene once per eye, so one eye gets about half of that. `?stats` shows the numbers.
import * as THREE from '../vendor/three.module.min.js';

const EYE = 1.62, BODY = .28, SPEED = 2.4, TURN = Math.PI / 6, FAR = 620, V = THREE.Vector3;
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s), base = new URL('./', import.meta.url).href;
const clamp = THREE.MathUtils.clamp, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ── Load ──
// Some servers unzip .gz files on the way, so look at the first bytes before unzipping.
async function unzip(b) { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Response(b).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }
async function load(progress) {
  const J = await (await fetch(base + 'island.json')).json(); let done = 0; const names = Object.keys(J.files), all = names.length + 1, tick = () => progress(++done / all);
  const bin = fetch(base + 'island.bin.gz').then(r => { if (!r.ok) throw new Error('island.bin.gz ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => { tick(); return b; });
  const L = new THREE.TextureLoader(), tex = {};
  await Promise.all(names.map(async n => { const t = tex[n] = await L.loadAsync(base + n); if (/^light/.test(n)) t.channel = 1; else { t.colorSpace = THREE.SRGBColorSpace; if (/^tile/.test(n)) t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = /^atlas/.test(n) ? 4 : 2; tick(); }));
  const f = document.fonts && document.fonts.load ? Promise.all(['700 40px "Schibsted Grotesk"', '400 30px "Schibsted Grotesk"'].map(q => document.fonts.load(q))).catch(() => {}) : null;
  await Promise.race([f, new Promise(r => setTimeout(r, 1500))]);
  return { J, bin: await bin, tex };
}

// ── Scene ──
const SKY = { vs: 'varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
  fs: `uniform vec3 uTint; varying vec3 vP; void main(){ vec3 d = normalize(vP); float h = d.y, sd = max(0., dot(d, normalize(vec3(-.78,.08,-.56))));
    vec3 c = mix(.016+uTint*.15, .085+uTint*.38, smoothstep(-.40,-.018,h)); c = mix(c, .022+uTint*.19, smoothstep(-.015,.28,h)); c = mix(c, .009+uTint*.07, smoothstep(.30,.80,h));
    c += vec3(.16,.075,.027)*pow(sd,13.)*smoothstep(-.25,-.02,h)*(1.-smoothstep(.05,.35,h)); gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` };
function build({ J, bin, tex }, scene) {
  const mats = new Map(), isle = Object.fromEntries(J.islands.map((d, i) => [d.id, { ...d, i, o: new V(d.pos[0], 0, d.pos[2]), near: new THREE.Group(), far: new THREE.Group() }])), shared = new THREE.Group();
  const mat = m => { const k = m.map + '|' + m.light + '|' + m.kind; if (mats.has(k)) return mats.get(k);
    const t = new THREE.MeshBasicMaterial({ map: tex[m.map] || null, lightMap: tex[m.light] || null, vertexColors: true, alphaTest: m.kind === 'cut' ? .5 : 0 });
    t.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `vColor = vec4(color.rgb * color.rgb * ${J.colMax.toFixed(1)}, 1.);`); }; t.customProgramCacheKey = () => 'vrbake'; mats.set(k, t); return t; };
  for (const m of J.meshes) {
    const g = new THREE.BufferGeometry(), at = (T, off, n, size, norm) => new THREE.BufferAttribute(new T(bin, off, n * size), size, norm);
    g.setAttribute('position', at(Uint16Array, m.pos, m.verts, 4, true)); g.setAttribute('color', at(Uint8Array, m.col, m.verts, 4, true));
    if (m.uv !== undefined) g.setAttribute('uv', at(Float32Array, m.uv, m.verts, 2)); if (m.uv1 !== undefined) g.setAttribute('uv1', at(Float32Array, m.uv1, m.verts, 2));
    g.setIndex(at(m.wide ? Uint32Array : Uint16Array, m.index, m.tris * 3, 1)); g.boundingSphere = new THREE.Sphere(new V(.5, .5, .5), .87);
    const o = new THREE.Mesh(g, mat(m)), I = isle[m.isle]; o.scale.fromArray(m.sz); o.position.fromArray(m.lo); if (I) o.position.add(I.o); o.updateMatrix(); o.matrixAutoUpdate = false; o.name = `${m.isle}-${m.lod}-${m.kind}`;
    (I ? (m.lod === 'near' ? I.near : I.far) : shared).add(o);
  }
  for (const d of Object.values(isle)) scene.add(d.near, d.far); scene.add(shared);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTint: { value: new THREE.Color(J.islands[0].sky) } }, vertexShader: SKY.vs, fragmentShader: SKY.fs })); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky); // drawn last, behind everything, so hidden sky costs nothing
  return { isle, list: J.islands.map(d => isle[d.id]), shared, sky };
}

// ── Ground: where feet can be ──
export function makeGround(J, list) {
  const bridges = J.bridges.map(b => ({ ...b })), raised = list.map(d => new Map((d.raised || []).map(([x, z, h]) => [x + ',' + z, h]))), G = J.grid || .4;
  const edge = (d, x, z) => { const n = d.edge.length, a = (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1 * n, i = Math.floor(a) % n; return d.edge[i] + (d.edge[(i + 1) % n] - d.edge[i]) * (a - Math.floor(a)); };
  function at(x, z) { // { y, isle } or null over open sky
    for (const d of list) { const lx = x - d.pos[0], lz = z - d.pos[2]; if (Math.hypot(lx, lz) < edge(d, lx, lz) - BODY * .5) return { y: d.pos[1] + .05 + (raised[d.i].get(Math.round(lx / G) + ',' + Math.round(lz / G)) || 0), isle: d.i }; }
    for (const b of bridges) { let best = 1e9, y = 0; for (let k = 1; k < b.pts.length; k++) { const [ax, ay, az] = b.pts[k - 1], [bx, by, bz] = b.pts[k], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1), q = Math.hypot(x - ax - ux * t, z - az - uz * t); if (q < best) { best = q; y = ay + (by - ay) * t; } } if (best < b.half - .1) return { y: y + .07, isle: -1, bridge: b }; }
    return null;
  }
  const hits = (d, x, z) => { for (const s of d.solids) if (Math.hypot(x - d.pos[0] - s[0], z - d.pos[2] - s[1]) < s[2] + BODY) return s; return null; };
  function free(x, z) { const g = at(x, z); if (!g || (g.isle >= 0 && hits(list[g.isle], x, z))) return null; return g; }
  // Move from a to b, sliding along whatever is in the way. Standing inside something (you stepped there in your room), any move that leads out is allowed.
  function slide(ax, az, bx, bz) {
    const go = (x, z) => { const g = at(x, z); if (!g) return null; if (g.isle < 0) return { x, z, g }; const d = list[g.isle], s = hits(d, x, z); if (!s) return { x, z, g }; const cx = d.pos[0] + s[0], cz = d.pos[2] + s[1]; return Math.hypot(ax - cx, az - cz) < s[2] + BODY && Math.hypot(x - cx, z - cz) > Math.hypot(ax - cx, az - cz) ? { x, z, g } : null; };
    const dx = bx - ax, dz = bz - az, r = go(bx, bz); if (r) return r;
    for (const a of [.45, -.45, .9, -.9, 1.3, -1.3]) { const c = Math.cos(a), s = Math.sin(a), q = go(ax + (dx * c - dz * s) * c, az + (dx * s + dz * c) * c); if (q) return q; } return null;
  }
  return { at, free, slide };
}

// ── Text ──
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x: c.getContext('2d'), t }; }
function lines(x, text, w) { const out = []; let l = ''; for (const word of text.split(' ')) { if (l && x.measureText(l + ' ' + word).width > w) { out.push(l); l = word; } else l = l ? l + ' ' + word : word; } if (l) out.push(l); return out; }
const box = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
// Every project's name in one picture, floating over its spot, always turned to you: one draw call for all of them.
function nameTags(stops) {
  const cols = 2, rows = Math.ceil(stops.length / cols), W = 1024, H = THREE.MathUtils.ceilPowerOfTwo(rows * 80), T = canvasTex(W, H), x = T.x, pos = [], cen = [], uv = [], ix = [];
  stops.forEach((s, i) => { const cx = (i % cols) * 512, cy = Math.floor(i / cols) * 80; let f = 36; x.font = `700 ${f}px ${FONT}`; while (x.measureText(s.title).width > 440 && f > 20) x.font = `700 ${--f}px ${FONT}`;
    const w = Math.min(500, x.measureText(s.title).width + 52); x.fillStyle = '#12172a'; box(x, cx + 256 - w / 2, cy + 8, w, 64, 32); x.fill(); x.lineWidth = 3; x.strokeStyle = s.ring; x.stroke(); x.fillStyle = '#fff4de'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.title, cx + 256, cy + 41);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(a * .8, b * .125, 0); cen.push(s.p.x, s.p.y + 2.35, s.p.z); uv.push((cx + 256 + a * 256) / W, 1 - (cy + 40 - b * 40) / H); } const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cen', new THREE.Float32BufferAttribute(cen, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: T.t }, eye: { value: new V() }, hide: { value: new V(0, -999, 0) } },
    vertexShader: 'attribute vec3 cen; uniform vec3 eye, hide; varying vec2 vU; varying float vA; void main(){ vU = uv; vec3 d = eye - cen; float l = length(d); vec3 r = normalize(vec3(d.z, 0., -d.x)); float k = clamp(l / 6., .8, 2.4); vA = smoothstep(46., 34., l) * smoothstep(.5, 1.6, distance(cen, hide)); gl_Position = projectionMatrix * viewMatrix * vec4(cen + (r * position.x + vec3(0., position.y, 0.)) * k + vec3(0., (k - 1.) * .3, 0.), 1.); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying float vA; void main(){ vec4 c = texture2D(map, vU); if (c.a * vA < .02) discard; gl_FragColor = vec4(c.rgb, c.a * vA);\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 6; m.name = 'names'; return m;
}
const PW = 1024, PH = 704, PM = 1.5; // panel: pixels, and width in metres
function makePanel() {
  const T = canvasTex(PW, PH), o = new THREE.Mesh(new THREE.PlaneGeometry(PM, PM * PH / PW), new THREE.MeshBasicMaterial({ map: T.t, transparent: true, fog: false, toneMapped: false })); o.visible = false; o.renderOrder = 7; o.name = 'panel';
  const all = { next: [48, PH - 124, 440, 84], close: [PW - 268, PH - 124, 220, 84], start: [PW / 2 - 200, PH - 118, 400, 84] }, btn = all; let live = ['next', 'close'];
  function draw(s, n, total, hot) { const x = T.x; x.clearRect(0, 0, PW, PH); x.fillStyle = 'rgba(18,23,42,.995)'; box(x, 4, 4, PW - 8, PH - 8, 40); x.fill(); x.lineWidth = 5; x.strokeStyle = s.ring; x.stroke();
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = s.ring; x.font = `600 30px ${FONT}`; x.fillText(s.tag ? `${s.label} · ${s.tag}` : s.label, 52, 78); x.textAlign = 'right'; x.fillStyle = '#aeb9cc'; x.fillText(`${n} of ${total}`, PW - 52, 78); x.textAlign = 'left';
    let f = 58; x.font = `700 ${f}px ${FONT}`; while (x.measureText(s.title).width > PW - 104 && f > 36) x.font = `700 ${--f}px ${FONT}`; x.fillStyle = '#fff4de'; x.fillText(s.title, 52, 158);
    let b = 38, L; do { x.font = `400 ${b}px ${FONT}`; L = lines(x, s.text, PW - 104); } while (L.length * b * 1.36 > PH - 350 && b-- > 26); x.fillStyle = '#e8e3da'; L.forEach((l, i) => x.fillText(l, 52, 158 + b * 1.75 + i * b * 1.36));
    for (const [k, t] of [['next', 'Next project'], ['close', 'Close']]) { const [a, c, w, h] = btn[k]; x.fillStyle = hot === k ? s.ring : k === 'next' ? '#f0be86' : '#2b3350'; box(x, a, c, w, h, 24); x.fill(); x.fillStyle = k === 'next' || hot === k ? '#1a1d2e' : '#fff4de'; x.font = `700 36px ${FONT}`; x.textAlign = 'center'; x.fillText(t, a + w / 2, c + 54); x.textAlign = 'left'; }
    T.t.needsUpdate = true; }
  const over = uv => { const a = uv.x * PW, b = (1 - uv.y) * PH; for (const k of live) { const [x, y, w, h] = btn[k]; if (a > x - 12 && a < x + w + 12 && b > y - 12 && b < y + h + 12) return k; } return null; };
  return { o, draw, over, btn, x: T.x, t: T.t, use(k) { live = k; } };
}

// The board you see on entering: how to move, before anything else.
const HELP = [['Left stick', 'walk where you look'], ['Trigger', 'point at the ground and click to jump there'], ['Right stick', 'left or right to turn'], ['A or X', 'go to the next project'], ['B or Y', 'show this board again']];
const HELP_HANDS = [['Pinch', 'point at the ground and pinch to jump there'], ['Next project', 'pinch that button on any project board'], ['Look', 'turn your head and body, or step around'], ['Close boards', 'pinch their Close button']];
function drawHelp(p, handsOnly, hot) { const x = p.x, k = p.btn; x.clearRect(0, 0, PW, PH); x.fillStyle = 'rgba(18,23,42,.995)'; box(x, 4, 4, PW - 8, PH - 8, 40); x.fill(); x.lineWidth = 5; x.strokeStyle = '#f0be86'; x.stroke(); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff4de'; x.font = `700 62px ${FONT}`; x.fillText('How to move', 52, 98); (handsOnly ? HELP_HANDS : HELP).forEach(([a, b], i) => { const y = 178 + i * 82; x.fillStyle = '#f0be86'; x.font = `700 38px ${FONT}`; x.fillText(a, 52, y); x.fillStyle = '#e8e3da'; let f = 36; x.font = `400 ${f}px ${FONT}`; while (x.measureText(b).width > PW - 340 && f > 24) x.font = `400 ${--f}px ${FONT}`; x.fillText(b, 298, y); });
  const [a, c, w, h] = k.start; x.fillStyle = hot === 'start' ? '#ffe2a3' : '#f0be86'; box(x, a, c, w, h, 24); x.fill(); x.fillStyle = '#1a1d2e'; x.font = `700 38px ${FONT}`; x.textAlign = 'center'; x.fillText('Start walking', a + w / 2, c + 55); x.textAlign = 'left'; p.t.needsUpdate = true; }

export async function start({ canvas, progress = () => {}, context } = {}) {
  const data = await load(progress), { J } = data;
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.info.autoReset = false;
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(1); // sharp in the middle, coarser at the edges
  if (Q.has('scale')) renderer.xr.setFramebufferScaleFactor(clamp(+Q.get('scale') || 1, .5, 1.4));
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(J.islands[0].fog, 50, 120);
  const camera = new THREE.PerspectiveCamera(70, 1, .08, FAR), rig = new THREE.Group(); rig.add(camera); scene.add(rig); camera.position.y = EYE;
  const world = build(data, scene), { list } = world, ground = makeGround(J, list);
  const stops = list.flatMap(d => d.projects.map(p => { const x = d.pos[0] + p.at[0], z = d.pos[2] + p.at[1], g = ground.at(x, z); return { ...p, isle: d.i, label: d.label, ring: d.ring, p: new V(x, g ? g.y : d.pos[1], z), look: p.look }; }));
  const tags = nameTags(stops), panel = makePanel(); scene.add(tags, panel.o);
  // Rings on the ground, one instanced draw.
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(.75, .035, 5, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false }), stops.length), M4 = new THREE.Matrix4(), col = new THREE.Color(); stops.forEach((s, i) => { rings.setMatrixAt(i, M4.makeTranslation(s.p.x, s.p.y + .03, s.p.z)); rings.setColorAt(i, col.set(s.ring)); }); rings.frustumCulled = false; rings.name = 'rings'; scene.add(rings);
  // Comfort veil: darkens the edge of your view while you glide, and blinks shut for a moment when you jump.
  const veil = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { edge: { value: 2 }, shut: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float edge, shut; varying vec3 vP; void main(){ float a = acos(clamp(-normalize(vP).z, -1., 1.)); gl_FragColor = vec4(.02, .025, .05, max(shut, smoothstep(edge, edge + .22, a))); }' })); veil.renderOrder = 50; veil.frustumCulled = false; veil.visible = false; camera.add(veil);
  // Jump marker and arc.
  const mark = new THREE.Mesh(new THREE.RingGeometry(.26, .36, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe2a3', transparent: true, opacity: .95, depthWrite: false, toneMapped: false, fog: false })); mark.visible = false; mark.renderOrder = 8; scene.add(mark);
  const ARC = 24, arc = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC * 3), 3)), new THREE.LineBasicMaterial({ color: '#ffe2a3', toneMapped: false, fog: false })); arc.visible = false; arc.frustumCulled = false; scene.add(arc);
  // Hands: a small wand for each controller or hand.
  const wandG = new THREE.CylinderGeometry(.006, .01, .13, 8).rotateX(-Math.PI / 2), wandM = new THREE.MeshBasicMaterial({ color: '#f0be86', toneMapped: false, fog: false });
  const hands = [0, 1].map(i => { const c = renderer.xr.getController(i), w = new THREE.Mesh(wandG, wandM), beam = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(0, 0, -.1), new V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#ffe2a3', transparent: true, opacity: .7, toneMapped: false, fog: false })); beam.visible = false; c.add(w, beam); rig.add(c); const h = { c, w, beam, src: null, down: false, aim: null };
    c.addEventListener('connected', e => { h.src = e.data; }); c.addEventListener('disconnected', () => { h.src = null; h.down = false; });
    c.addEventListener('selectstart', () => { h.down = true; if (panelRay(h, true)) h.down = false; }); c.addEventListener('selectend', () => { if (h.down && !h.aim) { aimArc(h); arc.visible = mark.visible = false; } if (h.down && h.aim) jump(h.aim.x, h.aim.z, h.aim.look); h.down = false; h.aim = null; }); return h; });

  // ── State ──
  const S = { yaw: 0, pitch: 0, open: null, shutT: 0, pend: null, cur: 0, gliding: 0, tier: 0, fps: 0, dismissed: null, draws: 0, tris: 0 };
  const head = new V(), hdir = new V(), t1 = new V(), t2 = new V(), q1 = new THREE.Quaternion(), ray = new THREE.Raycaster(), tint = new THREE.Color(), pose = new THREE.Matrix4(), pq = new THREE.Quaternion(), ps = new V();
  const presenting = () => renderer.xr.isPresenting;
  // Where your head is right now, in the world.
  function readHead(frame) {
    rig.updateMatrixWorld(); const vp = frame && presenting() && frame.getViewerPose(renderer.xr.getReferenceSpace());
    if (vp) { pose.fromArray(vp.transform.matrix).premultiply(rig.matrixWorld); pose.decompose(head, pq, ps); } else { camera.updateMatrixWorld(); camera.matrixWorld.decompose(head, pq, ps); }
    hdir.set(0, 0, -1).applyQuaternion(pq); if (Math.hypot(hdir.x, hdir.z) < .2) hdir.set(0, 1, 0).applyQuaternion(pq); hdir.y = 0; hdir.normalize();
  }
  function place(x, z, look) { // put your head over (x, z), optionally facing a way
    if (look !== undefined) { if (presenting()) turn(wrapA(look - Math.atan2(-hdir.x, -hdir.z))); else { S.yaw = look; S.pitch = 0; } }
    rig.position.x += x - head.x; rig.position.z += z - head.z; const g = ground.at(x, z); if (g) rig.position.y = g.y; head.x = x; head.z = z;
  }
  function turn(a) { t1.set(head.x - rig.position.x, 0, head.z - rig.position.z); t2.copy(t1).applyAxisAngle(rig.up, a); rig.rotation.y += a; rig.position.x += t1.x - t2.x; rig.position.z += t1.z - t2.z; rig.updateMatrixWorld(); hdir.applyAxisAngle(rig.up, a); }
  function jump(x, z, look) { if (S.pend) return; S.pend = { x, z, look }; S.shutT = 1; }
  function visit(i) { const s = stops[(i + stops.length) % stops.length]; S.dismissed = null; jump(s.p.x, s.p.z, s.look); }
  const next = () => visit(S.open ? stops.indexOf(S.open) + 1 : S.last === undefined ? 0 : S.last + 1);
  // How far a board can stand from you before its middle or edges go into something solid.
  function clear(a, want) { const D = list[S.cur]; for (let d = want; d > .8; d -= .05) { const cx = head.x - Math.sin(a) * d, cz = head.z - Math.cos(a) * d, w = PM / 2 * d / want; if (![-1, -.5, 0, .5, 1].some(k => D.solids.some(q => Math.hypot(cx + Math.cos(a) * w * k - D.pos[0] - q[0], cz - Math.sin(a) * w * k - D.pos[2] - q[1]) < q[2] + .12))) return d; } return .8; }
  function showHelp() { S.open = null; S.help = { x: head.x, z: head.z }; panel.use(['start']); S.handsOnly = hands.some(h => h.src && h.src.hand) && !hands.some(h => h.src && h.src.gamepad && !h.src.hand); drawHelp(panel, S.handsOnly); const a = Math.atan2(-hdir.x, -hdir.z), d = clear(a, 1.5); panel.o.scale.setScalar(d / 1.5); panel.o.position.set(head.x - Math.sin(a) * d, head.y - .05, head.z - Math.cos(a) * d); panel.o.rotation.set(0, a, 0); panel.o.visible = true; }
  function showPanel(s) { S.help = null; panel.use(['next', 'close']); S.open = s; S.last = stops.indexOf(s); panel.draw(s, S.last + 1, stops.length); const a = s.look, d = Math.max(.75, Math.min(1.55, s.room - .12 - (s.p.x - head.x) * Math.sin(a) - (s.p.z - head.z) * Math.cos(a))); panel.o.scale.setScalar(d / 1.55); panel.o.position.set(head.x - Math.sin(a) * d, clamp(head.y - .12, s.p.y + 1, s.p.y + 1.75), head.z - Math.cos(a) * d); panel.o.rotation.set(0, a, 0); panel.o.visible = true; tags.material.uniforms.hide.value.set(s.p.x, s.p.y + 2.35, s.p.z); }
  function hidePanel(dismiss) { if (dismiss) S.dismissed = S.open; S.open = S.help = null; panel.o.visible = false; tags.material.uniforms.hide.value.set(0, -999, 0); }
  function press(k) { if (k === 'next') next(); else if (k === 'close') hidePanel(true); else if (k === 'start') hidePanel(); }
  let hot = null;
  function panelHit(o, d) { if (!panel.o.visible) return null; ray.set(o, d); panel.o.updateMatrixWorld(); return ray.intersectObject(panel.o)[0] || null; }
  function panelRay(h, click) { h.c.getWorldPosition(t1); t2.set(0, 0, -1).applyQuaternion(h.c.getWorldQuaternion(q1)); const r = panelHit(t1, t2); if (!r) return false; const k = panel.over(r.uv); if (k !== hot && S.help) { hot = k; drawHelp(panel, S.handsOnly, k); } else if (k !== hot && S.open) { hot = k; panel.draw(S.open, stops.indexOf(S.open) + 1, stops.length, k); } h.beam.visible = true; h.beam.scale.z = r.distance; if (click && k) press(k); return true; }
  // A thrown arc from a hand to the ground; near a project's ring it settles on the ring.
  function aimArc(h) { const P = arc.geometry.attributes.position; h.c.getWorldPosition(t1); t2.set(0, 0, -1).applyQuaternion(h.c.getWorldQuaternion(q1)).multiplyScalar(9.5); let hit = null, n = 0; for (; n < ARC; n++) { P.setXYZ(n, t1.x, t1.y, t1.z); const g = ground.at(t1.x, t1.z); if (g && t1.y <= g.y + .02 && n) { t1.y = g.y; hit = settle(t1.x, t1.z); break; } t1.addScaledVector(t2, .055); t2.y -= 9.8 * .055; } for (let k = n; k < ARC; k++) P.setXYZ(k, t1.x, t1.y, t1.z); P.needsUpdate = true; h.aim = hit; arc.visible = true; arc.material.color.set(hit ? '#ffe2a3' : '#e0605a'); mark.visible = !!hit; if (hit) mark.position.set(hit.x, hit.y + .05, hit.z); }
  function settle(x, z) { for (const s of stops) if (Math.hypot(s.p.x - x, s.p.z - z) < 1.1) return { x: s.p.x, z: s.p.z, y: s.p.y, look: s.look }; let g = ground.free(x, z); if (g) return { x, z, y: g.y };
    const ux = head.x - x, uz = head.z - z, l = Math.hypot(ux, uz) || 1; for (let d = .15; d < 2.2; d += .15) for (const a of [0, .8, -.8, 1.6, -1.6]) { const c = Math.cos(a), n = Math.sin(a), px = x + (ux * c - uz * n) / l * d, pz = z + (ux * n + uz * c) / l * d; if ((g = ground.free(px, pz))) return { x: px, z: pz, y: g.y }; } return null; } // pointed at a tree or a wall: the nearest clear spot on your side of it

  // ── Controls on a normal screen ──
  const keys = new Set(), KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr' }; let drag = null;
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('a,button,input') && e.code === 'Enter') return; if (KEY[e.code]) { keys.add(KEY[e.code]); e.preventDefault(); } else if (e.code === 'KeyN') next(); else if (e.code === 'Escape' && S.open) hidePanel(true); }); addEventListener('keyup', e => keys.delete(KEY[e.code])); addEventListener('blur', () => keys.clear());
  const flatRay = e => { const r = canvas.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camera); return ray.ray; };
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, far: 0 }; if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', e => { if (!drag || presenting()) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); S.yaw += dx * .0042; S.pitch = clamp(S.pitch + dy * .0036, -1.2, 1.2); });
  canvas.addEventListener('pointerup', e => { const tap = drag && drag.far < 8; drag = null; if (!tap || presenting()) return; const r = flatRay(e), h = panelHit(r.origin, r.direction); if (h) { const k = panel.over(h.uv); if (k) press(k); return; } // tap the ground to go there
    for (let d = 1; d < 40; d += .25) { const x = r.origin.x + r.direction.x * d, y = r.origin.y + r.direction.y * d, z = r.origin.z + r.direction.z * d, g = ground.at(x, z); if (g && y <= g.y) { const s = settle(x, z); if (s) jump(s.x, s.z, s.look); return; } } });

  // ── Frame ──
  const edgeOf = d => Math.hypot(head.x - d.pos[0], head.z - d.pos[2]) - Math.max(...(d._e || (d._e = d.edge.slice().sort((a, b) => b - a).slice(0, 1))));
  let snapped = false, bWas = [], perfT = 0, perfN = 0, slowN = 0, last = 0; const statsOn = Q.has('stats'), st = statsOn ? canvasTex(512, 128) : null; let stO = null; if (st) { stO = new THREE.Mesh(new THREE.PlaneGeometry(.5, .125), new THREE.MeshBasicMaterial({ map: st.t, depthTest: false, fog: false, toneMapped: false, transparent: true })); stO.position.set(0, -.5, -1.1); stO.renderOrder = 60; camera.add(stO); }
  function step(dt, frame) {
    readHead(frame); let fx = 0, fz = 0;
    if (presenting()) {
      let sx = 0, sy = 0, rx = 0, ry = 0, idx = 0;
      for (const h of hands) { const gp = h.src && h.src.gamepad, a = gp && gp.axes; h.beam.visible = false; h.w.visible = !!h.src; if (!gp) { idx++; continue; }
        const x = a.length > 3 ? a[2] : a[0] || 0, y = a.length > 3 ? a[3] : a[1] || 0; if (h.src.handedness === 'right') { rx = x; ry = y; h.stick = true; } else { sx = x; sy = y; }
        const b = gp.buttons[4] && gp.buttons[4].pressed; const y2 = gp.buttons[5] && gp.buttons[5].pressed; if (b && !bWas[idx]) next(); if (y2 && !bWas[idx + 2]) S.help ? hidePanel() : showHelp(); bWas[idx] = b; bWas[idx + 2] = y2; idx++; } // A or X: next project. B or Y: how to move
      const right = hands.find(h => h.src && h.src.handedness === 'right');
      if (Math.abs(rx) > .7 && Math.abs(ry) < .6) { if (!snapped) { turn(-Math.sign(rx) * TURN); snapped = true; S.shutT = Math.max(S.shutT, .35); } } else if (Math.abs(rx) < .4) snapped = false;
      if (right) { if (ry < -.7) right.stickAim = true; else if (right.stickAim && ry > -.3) { right.stickAim = false; if (right.aim) jump(right.aim.x, right.aim.z, right.aim.look); right.aim = null; } }
      arc.visible = mark.visible = false; for (const h of hands) { if (!h.src) continue; if (h.down || h.stickAim) aimArc(h); else panelRay(h, false); }
      const m = Math.hypot(sx, sy); if (m > .18) { const k = Math.min(1, (m - .18) / .7) / m; fx = (hdir.x * -sy - hdir.z * sx) * k; fz = (hdir.z * -sy + hdir.x * sx) * k; }
    } else {
      const f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0), r = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), n = Math.hypot(f, r) || 1; S.yaw += ((keys.has('tl') ? 1 : 0) - (keys.has('tr') ? 1 : 0)) * dt * 1.7;
      camera.rotation.set(S.pitch, S.yaw, 0, 'YXZ'); camera.position.set(0, EYE, 0); fx = (hdir.x * f - hdir.z * r) / n; fz = (hdir.z * f + hdir.x * r) / n;
    }
    const moving = !!(fx || fz); if (moving && !S.pend) { const r = ground.slide(head.x, head.z, head.x + fx * SPEED * dt, head.z + fz * SPEED * dt); if (r) { rig.position.x += r.x - head.x; rig.position.z += r.z - head.z; head.x = r.x; head.z = r.z; } }
    const g = ground.at(head.x, head.z); if (g) { rig.position.y += (g.y - rig.position.y) * Math.min(1, dt * 12); if (g.isle >= 0) S.cur = g.isle; }
    // Blink for jumps, soft edges while gliding (headset only).
    if (S.pend && S.shutT <= .62) { const p = S.pend; S.pend = null; place(p.x, p.z, p.look); S.shutT = .6; } S.shutT = Math.max(0, S.shutT - dt * (S.pend ? 4.5 : 3)); S.gliding += ((moving && presenting() ? 1 : 0) - S.gliding) * Math.min(1, dt * 8);
    const shut = S.pend ? 1 - (S.shutT - .62) / .38 : Math.min(1, S.shutT / .5); veil.material.uniforms.shut.value = clamp(shut, 0, 1); veil.material.uniforms.edge.value = 2 - S.gliding * 1.42; veil.visible = shut > .01 || S.gliding > .03;
    // Panels open when you stand by a project and close when you walk off.
    let near = null, nd = 1.5; for (const s of stops) { const d = Math.hypot(s.p.x - head.x, s.p.z - head.z); if (d < nd && Math.abs(s.p.y - rig.position.y) < 1.5) { nd = d; near = s; } } if (S.dismissed && S.dismissed !== near) S.dismissed = null;
    if (S.open && Math.hypot(S.open.p.x - head.x, S.open.p.z - head.z) > 2.3) hidePanel(); if (S.help && Math.hypot(S.help.x - head.x, S.help.z - head.z) > 1.4) hidePanel(); if (near && !S.help && near !== S.open && near !== S.dismissed && !S.pend && S.shutT < .5) showPanel(near);
    // What to draw: the island you're on in full, neighbours simplified, nothing past the haze.
    const home = list[S.cur]; for (const d of list) { const e = edgeOf(d), on = d === home || e < 9; d.near.visible = on && (d === home || e < 9); d.far.visible = !on && e < (S.tier > 1 ? 45 : d.id === 'oak' ? 80 : 100); d.near.children.forEach(o => { if (/cut$/.test(o.name)) o.visible = S.tier < 1; }); }
    tint.set(home.sky); const k = calm.matches ? 1 : 1 - Math.pow(.12, dt); world.sky.material.uniforms.uTint.value.lerp(tint, k); scene.fog.color.lerp(tint.set(home.fog), k); world.sky.position.set(head.x, head.y, head.z); tags.material.uniforms.eye.value.copy(head);
  }
  function loop(now, frame) {
    const gap = last ? now - last : 14, dt = Math.min(gap / 1000, .05); last = now; step(dt, frame); renderer.info.reset(); renderer.render(scene, camera); S.draws = renderer.info.render.calls; S.tris = renderer.info.render.triangles;
    perfT += gap; perfN++; if (perfT > 1000) { S.fps = perfN * 1000 / perfT; if (presenting()) { slowN = S.fps < 58 ? slowN + 1 : 0; if (slowN > 3 && S.tier < 2) { S.tier++; slowN = 0; } } if (st) { const x = st.x; x.fillStyle = '#12172a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#fff4de'; x.font = '600 34px monospace'; x.fillText(`${S.fps.toFixed(0)} fps  step ${S.tier}`, 16, 48); x.fillText(`${S.draws} draws ${(S.tris / 1000).toFixed(0)}k tris`, 16, 98); st.t.needsUpdate = true; } perfT = perfN = 0; }
  }
  function size() { if (presenting()) return; const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 80 : 68; camera.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  // Start on the data island's landing, looking at the city gate.
  const s0 = list[0]; rig.position.set(s0.pos[0] + s0.start[0], 0, s0.pos[2] + s0.start[1]); readHead(); place(rig.position.x, rig.position.z, Math.atan2(s0.start[0], s0.start[1])); scene.fog.color.set(s0.fog);
  async function enter() {
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers'] });
    readHead(); const x = head.x, z = head.z, look = S.yaw; camera.rotation.set(0, 0, 0); rig.rotation.y = 0; last = 0; S.tier = 0;
    try { await renderer.xr.setSession(session); } catch (e) { session.end().catch(() => {}); throw e; }
    rig.position.set(x, rig.position.y, z); S.fix = { x, z, look }; session.addEventListener('end', () => { const p = { x: head.x, z: head.z, a: Math.atan2(-hdir.x, -hdir.z) }; rig.rotation.y = 0; rig.position.x = p.x; rig.position.z = p.z; camera.position.set(0, EYE, 0); S.yaw = p.a; S.pitch = 0; hidePanel(); S.pend = null; arc.visible = mark.visible = false; last = 0; setTimeout(size, 50); }); return session;
  }
  // First headset frame: line your real position up with where you stood on the page.
  const run = (now, frame) => { if (S.fix && frame && presenting() && frame.getViewerPose(renderer.xr.getReferenceSpace())) { const f = S.fix; S.fix = null; readHead(frame); place(f.x, f.z, f.look); S.helpAt = now + 400; } if (S.helpAt && now > S.helpAt && presenting()) { S.helpAt = 0; readHead(frame); showHelp(); } loop(now, frame); };
  renderer.setAnimationLoop(run);
  return { THREE, renderer, scene, camera, rig, S, stops, ground, list, head, hands, panel, step, loop: run, enter, visit, next, press, place, jump, readHead, showHelp };
}
