// Needs puppeteer-core and @sparticuz/chromium (npm), a local server on the repo root,
// and world.js's ?debug hook. Usage: node scripts/world_bake.mjs http://localhost:8794 data 1024 64
// Writes /tmp/bake/<id>-{sun,sky,pts}.f32; then python3 scripts/world_bake_fit.py <id>.
// A 5th argument adds to the page query: `node scripts/world_bake.mjs <base> data 512 64 layout=v2`, then
// OUT=light-data-v2.webp python3 scripts/world_bake_fit.py data writes the v2 map beside the default one.
// Bakes the light a sky island's ground receives, in the page with three.js:
// renders the ground top-down (matching world.js's uv1 = x/2R+.5, z/2R+.5)
// under the sun, many sky directions (soft occlusion) and the island's point
// lights, each with shadow maps, and returns the three passes as floats.
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [base, id = 'data', N = '1024', K = '96', extra = '', Rset = ''] = process.argv.slice(2); // Rset: bake radius override (v2: r x max outline x 1.03, A&G) // extra: more query, e.g. layout=v2 (bakes that layout's island sizes)
const browser = await puppeteer.launch({ args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], executablePath: await chromium.executablePath(), headless: true, protocolTimeout: 900000, defaultViewport: { width: 400, height: 300 } });
const page = await browser.newPage(); page.on('pageerror', e => console.log('ERR ' + e.message)); page.on('console', m => console.log('page:', m.text()));
await page.goto(base + '/world.html?debug&nobake&nobloom' + (extra ? '&' + extra : ''), { waitUntil: 'networkidle0', timeout: 120000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(async (id, N, K, Rset) => {
  const T = await import('/assets/world/vendor/three.module.min.js');
  const W = window.__world, g = W.isles.find(x => x.userData.def.id === id);
  const R = Rset ? +Rset : g.userData.def.r * 1.03; g.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(g.matrixWorld).invert();
  const live = o => { for (let p = o; p && p !== g.parent; p = p.parent) if (p.userData && p.userData.live) return true; return false; };
  const scene = new T.Scene(), ground = new T.MeshLambertMaterial({ color: 0x808080 });
  let nG = 0, nC = 0; const pts = [], glows = [];
  g.traverse(o => {
    if (o.isPointLight && !live(o)) { const p = new T.Vector3(); o.getWorldPosition(p); p.applyMatrix4(inv); pts.push([p.x, p.y, p.z, o.color.r, o.color.g, o.color.b, o.intensity, o.distance, o.decay]); return; }
    if (!o.isMesh || !o.visible || live(o) || o.isInstancedMesh) return; // grass cards aren't in the bake
    const em = (Array.isArray(o.material) ? o.material[0] : o.material);
    if (em && em.emissive && em.emissiveIntensity * Math.max(em.emissive.r, em.emissive.g, em.emissive.b) > .25) { const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()); c.applyMatrix4(inv); glows.push([c.x, c.y, c.z, em.emissive.r, em.emissive.g, em.emissive.b, em.emissiveIntensity * Math.max(sz.x * sz.y, sz.y * sz.z, sz.x * sz.z)]); }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.some(m => (m.transparent && !m.alphaTest) || m.blending === 2 || m.isShaderMaterial && m.transparent)) return;
    let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
    const local = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const src = mats[0], cm = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, depthWrite: false });
    if (src.alphaTest) { cm.map = src.map; cm.alphaMap = src.alphaMap; cm.alphaTest = src.alphaTest; }
    const isG = !!o.userData.ground;
    const m = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, isG ? ground : cm, o.count) : new T.Mesh(o.geometry, isG ? ground : cm);
    if (o.isInstancedMesh) { m.instanceMatrix = o.instanceMatrix; m.count = o.count; }
    m.matrixAutoUpdate = false; m.matrix.copy(local);
    if (isG) { m.layers.set(1); m.receiveShadow = true; nG++; } else { m.castShadow = true; nC++; }
    scene.add(m);
  });
  const rd = new T.WebGLRenderer({ antialias: false }); rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
  const rt = new T.WebGLRenderTarget(N, N, { type: T.FloatType });
  const cam = new T.OrthographicCamera(-R, R, R, -R, .1, 40); cam.position.set(0, 20, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.layers.enableAll(); // the shadow cameras follow these layers; casters draw no colour or depth
  const read = () => { rd.setRenderTarget(rt); rd.setClearColor(0, 1); rd.clear(); rd.render(scene, cam); const px = new Float32Array(N * N * 4); rd.readRenderTargetPixels(rt, 0, 0, N, N, px); rd.setRenderTarget(null); return px; };
  const dirLight = (d, inten, size) => { const L = new T.DirectionalLight(0xffffff, inten); L.position.copy(d).multiplyScalar(15); L.target.position.set(0, 0, 0); L.castShadow = true; L.shadow.mapSize.set(size, size);
    Object.assign(L.shadow.camera, { left: -R * 1.6, right: R * 1.6, top: R * 1.6, bottom: -R * 1.6, near: .5, far: 40 }); L.shadow.bias = -.0004; L.shadow.normalBias = .01; L.shadow.radius = 3; L.layers.enableAll(); scene.add(L, L.target); return L; };
  const enc = a => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const lum = px => { const o = new Float32Array(N * N); for (let i = 0; i < N * N; i++) o[i] = px[i * 4]; return o; };
  // sun (same direction as the live sun in world.js)
  let L = dirLight(new T.Vector3(-14, 9, -10).normalize(), Math.PI, 4096); const sun = lum(read()); scene.remove(L, L.target); L.dispose();
  // sky: K directions spread over the upper hemisphere (Fibonacci), each with its own shadow
  const sky = new Float32Array(N * N);
  for (let k = 0; k < K; k++) { const y = .08 + .92 * (k + .5) / K, rr = Math.sqrt(1 - y * y), a = k * 2.39996; L = dirLight(new T.Vector3(rr * Math.cos(a), y, rr * Math.sin(a)), Math.PI, 1024);
    const px = read(); for (let i = 0; i < N * N; i++) sky[i] += px[i * 4] / K; scene.remove(L, L.target); L.dispose(); }
  // the island's own point lights (lanterns, windows), shadowed
  for (const [x, y, z, r, gg, b, inten, dist, decay] of pts) { const P = new T.PointLight(new T.Color(r, gg, b), inten, dist, decay); P.position.set(x, y, z); P.castShadow = true; P.shadow.mapSize.set(512, 512); P.shadow.bias = -.002; P.layers.enableAll(); scene.add(P); }
  glows.sort((a, b) => b[6] - a[6]); for (const [x, y, z, r, gg, b, a] of glows.slice(0, 16)) { const P = new T.PointLight(new T.Color(r, gg, b), Math.min(6, 3 + a * 20), 2.6, 2); P.position.set(x, Math.max(y, .25), z); P.layers.enableAll(); scene.add(P); }
  const pp = read(); const pr = new Float32Array(N * N * 3); for (let i = 0; i < N * N; i++) { pr[i * 3] = pp[i * 4]; pr[i * 3 + 1] = pp[i * 4 + 1]; pr[i * 3 + 2] = pp[i * 4 + 2]; }
  return { nG, nC, nP: pts.length + Math.min(16, glows.length), sun: enc(sun), sky: enc(sky), pts: enc(pr) };
}, id, +N, +K, Rset);
console.log('grounds', out.nG, 'casters', out.nC, 'points', out.nP);
for (const k of ['sun', 'sky', 'pts']) fs.writeFileSync(`/tmp/bake/${id}-${k}.f32`, Buffer.from(out[k], 'base64'));
await browser.close();
