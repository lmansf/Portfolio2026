// Lighting & effects for the sky islands (Tech Art & QA team).
// Gentle bloom: only the brightest things (lantern bulbs, screens, data
// streams, the ring) glow; the scene itself is never washed out (style
// bible section 7). Rendered through a small post chain at reduced
// resolution for the glow, so phones pay little for it.
import * as THREE from './vendor/three.module.min.js';
import { EffectComposer } from './vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from './vendor/jsm/postprocessing/ShaderPass.js';

// Colour grade (style bible sections 3 and 7): shadows lean blue-violet, never
// grey or teal; highlights keep their warmth. Done in linear light before tone
// mapping. ?grade=shadowMix,sat tunes it for QA; ?nograde turns it off.
export const GRADE = { shadow: [.046, .040, .098], mix: .35, sat: 1.06 };
const gt = location.search.match(/[?&]grade=([\d.]+),([\d.]+)/); if (gt) { GRADE.mix = +gt[1]; GRADE.sat = +gt[2]; }
const GradeShader = { uniforms: { tDiffuse: { value: null }, uShadow: { value: GRADE.shadow }, uMix: { value: GRADE.mix }, uSat: { value: GRADE.sat }, uGain: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec3 uShadow, uGain; uniform float uMix, uSat; varying vec2 vUv;\n' +
    'void main(){ vec4 c = texture2D(tDiffuse, vUv); c.rgb *= uGain; float l = dot(c.rgb, vec3(.2126, .7152, .0722));\n' +
    ' float w = uMix * (1. - smoothstep(.0, .12, l)); vec3 tint = uShadow / max(dot(uShadow, vec3(.2126, .7152, .0722)), 1e-4) * l;\n' +
    ' vec3 g = mix(c.rgb, tint, w); g = mix(vec3(dot(g, vec3(.2126, .7152, .0722))), g, uSat); gl_FragColor = vec4(g, c.a); }' };

// Per-island mood (style bible sec. 7): the grade eases toward the island the camera looks at.
// gain = linear RGB multiplier before tone mapping; mix / sat as GRADE. Off with ?nomood.
export const MOODS = {
  data: { gain: [.93, .98, 1.0], mix: .4, sat: 1.06, fog: 1.1 },     // cool night city, darkest content island
  workshop: { gain: [.94, .97, .84], mix: .38, sat: 1.06, sky: [.5, .47, .78] }, // sky: dusk lavender horizon (review 29), lamp stays the hottest point // lamplight in a dark room: blues held down
  oak: { gain: [1.0, .99, .96], mix: .35, sat: 1.06 },       // warm interior glowing out
  about: { gain: [1.34, 1.24, 1.08], mix: .2, sat: 1.06, fog: .7 }, // bright, open golden hour, warmest; key about 120%, lighter fog
};

// Per-island sky tint (review 29): patches the sky dome's shader once with a multiplier uniform,
// so the tinker island can have a dusk-lavender horizon while career keeps its golden one.
function skyPatch(scene) {
  let sky = null;
  scene.traverse(o => { if (!sky && o.isMesh && o.material && o.material.isShaderMaterial && /hor = vec3/.test(o.material.fragmentShader || '')) sky = o; });
  if (!sky) return null;
  const m = sky.material; m.uniforms = m.uniforms || {}; m.uniforms.uSkyMul = { value: new THREE.Vector3(1, 1, 1) };
  m.fragmentShader = 'uniform vec3 uSkyMul;\n' + m.fragmentShader.replace('gl_FragColor = vec4(c, 1.);', 'gl_FragColor = vec4(c * uSkyMul, 1.);');
  m.needsUpdate = true; return m.uniforms.uSkyMul;
}

// Tinker desk lamp (review 29): a cream core inside the amber halo C&P gave the bulb. Off with ?nolamp.
function lampKit(scene) {
  const bulb = scene.getObjectByName('TinkerDeskLampBulb'); if (!bulb) return false;
  const cm = new THREE.SpriteMaterial({ map: wispTexture(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false });
  cm.color.set('#ffe2a3').multiplyScalar(1.7); // over 1 on purpose: the bulb is the island's hottest point (review 29)
  const core = new THREE.Sprite(cm);
  core.scale.setScalar(.13); core.renderOrder = 9; core.userData.live = true;
  // Sit the core just below the bulb, in the shade's mouth, so it reads from the desk side (the bulb hides inside the shade).
  bulb.updateWorldMatrix(true, false); const bw = bulb.getWorldPosition(new THREE.Vector3()); bw.y -= .07; bulb.add(core); core.position.copy(bulb.worldToLocal(bw));
  // The warm pool on the desk top is not drawn here: an overlay quad spilt past the desk's edges onto
  // the shed wall. It belongs in the desk's own material or in a bake that includes the desk top.
  return true;
}
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
function moodWeights(scene, camera, isles) {
  if (!isles.length) scene.traverse(o => { if (o.userData && o.userData.def && o.userData.def.id && MOODS[o.userData.def.id] && !isles.includes(o)) isles.push(o); });
  camera.getWorldDirection(_d); camera.getWorldPosition(_v);
  // Weight each island by how close its centre is to the line of sight (closest approach of the view ray).
  const w = {}; let sum = 0;
  for (const g of isles) { const px = g.position.x - _v.x, py = g.position.y - _v.y, pz = g.position.z - _v.z, t = Math.max(0, px * _d.x + py * _d.y + pz * _d.z);
    const ex = px - _d.x * t, ey = py - _d.y * t, ez = pz - _d.z * t, r = (g.userData.def.r || 2) * .6;
    const k = Math.exp(-(ex * ex + ey * ey + ez * ez) / (r * r)); w[g.userData.def.id] = k; sum += k; }
  return { w, sum };
}

export const BLOOM = { strength: .45, radius: .4, threshold: .85 };
// QA tuning: ?bloom=strength,radius,threshold
const tune = location.search.match(/[?&]bloom=([\d.]+),([\d.]+),([\d.]+)/);
if (tune) Object.assign(BLOOM, { strength: +tune[1], radius: +tune[2], threshold: +tune[3] });

export function makeBloom(renderer, scene, camera, { phone = false } = {}) {
  // Off with ?nobloom (QA before/after) or without float render targets.
  if (/[?&]nobloom\b/.test(location.search) || !renderer.capabilities.isWebGL2) return null;
  const size = renderer.getSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: phone ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  // The glow is drawn at half (phone: a third) resolution; it's a blur anyway.
  const scale = phone ? 1 / 3 : 1 / 2;
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x * scale, size.y * scale), BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  composer.addPass(bloom);
  let grade = null;
  if (!/[?&]nograde\b/.test(location.search)) { grade = new ShaderPass(GradeShader); composer.addPass(grade); }
  const mood = grade && !/[?&]nomood\b/.test(location.search), isles = [], cur = { gain: [1, 1, 1], mix: GRADE.mix, sat: GRADE.sat, fog: 1, sky: [1, 1, 1] }, kit = { sky: undefined, lamp: /[?&]nolamp\b/.test(location.search) }, fog0 = scene.fog ? [scene.fog.near, scene.fog.far] : null;
  composer.addPass(new OutputPass()); // tone mapping and colour space, as the plain render had
  return {
    bloom,
    render() {
      if (mood) {
        const { w, sum } = moodWeights(scene, camera, isles), t = { gain: [0, 0, 0], mix: 0, sat: 0, fog: 0, sky: [0, 0, 0] };
        const base = { gain: [1, 1, 1], mix: GRADE.mix, sat: GRADE.sat }, tot = Math.max(sum, .05), rest = Math.max(0, .05 - sum) / .05; // the island in view gets its whole mood; base only when none is in view (map)
        for (const [id, k] of Object.entries(w)) { const m = MOODS[id], a = k / tot * (1 - rest); for (let i = 0; i < 3; i++) t.gain[i] += m.gain[i] * a; t.mix += m.mix * a; t.sat += m.sat * a; t.fog += (m.fog || 1) * a; for (let i = 0; i < 3; i++) t.sky[i] += (m.sky ? m.sky[i] : 1) * a; }
        const now = performance.now(), e = 1 - Math.exp(-Math.min(.25, (now - (cur.t || now)) / 1000) * 2.5); cur.t = now; // eases over about a second, whatever the frame rate
        const b = rest; for (let i = 0; i < 3; i++) t.gain[i] += base.gain[i] * b; t.mix += base.mix * b; t.sat += base.sat * b; t.fog += b; for (let i = 0; i < 3; i++) t.sky[i] += b;
        for (let i = 0; i < 3; i++) cur.gain[i] += (t.gain[i] - cur.gain[i]) * e; cur.mix += (t.mix - cur.mix) * e; cur.sat += (t.sat - cur.sat) * e; cur.fog += (t.fog - cur.fog) * e; for (let i = 0; i < 3; i++) cur.sky[i] += (t.sky[i] - cur.sky[i]) * e;
        if (kit.sky === undefined) kit.sky = skyPatch(scene); if (kit.sky) kit.sky.value.set(...cur.sky);
        if (!kit.lamp) kit.lamp = lampKit(scene);
        if (fog0 && scene.fog && scene.fog.isFog) { scene.fog.near = fog0[0] / cur.fog; scene.fog.far = fog0[1] / cur.fog; } // fog > 1 is denser
        const u = grade.uniforms; u.uGain.value.set(...cur.gain); u.uMix.value = cur.mix; u.uSat.value = cur.sat;
      }
      composer.render();
    },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); bloom.resolution.set(w * scale, h * scale); },
  };
}

// A quick burst of sparks at a point, for pickups (the ring) and opening a
// project. Returns an update(dt) that reports false once it has faded.
export function burst(parent, at, color = '#ffe2a3', n = 28) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) {
    pos.set([at.x, at.y, at.z], i * 3);
    const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, s = .6 + Math.random() * .9, r = Math.sqrt(1 - u * u);
    vel.push(new THREE.Vector3(Math.cos(a) * r * s, Math.abs(u) * s + .4, Math.sin(a) * r * s));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  // Brighter than 1 so the bloom picks the sparks up.
  const mat = new THREE.PointsMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), size: .07, transparent: true, depthWrite: false, toneMapped: false });
  const pts = new THREE.Points(geo, mat); parent.add(pts);
  let life = 0;
  return dt => {
    life += dt; const p = geo.attributes.position;
    for (let i = 0; i < n; i++) { vel[i].y -= 1.6 * dt; p.setXYZ(i, p.getX(i) + vel[i].x * dt, p.getY(i) + vel[i].y * dt, p.getZ(i) + vel[i].z * dt); }
    p.needsUpdate = true; mat.opacity = Math.max(0, 1 - life / .9);
    if (life > .9) { parent.remove(pts); geo.dispose(); mat.dispose(); return false; }
    return true;
  };
}

// A small soft wisp for project spots that have no glowing object of their own (review 20):
// additive, no hard edge, about 40% of the old orb, bobbing gently. Colour by island accent.
// Use: const w = wisp('about'); group.add(w); w.position.set(x, y, z); each frame w.userData.tick(t).
export const WISP_COLORS = { data: '#c9f4ff', workshop: '#ffb347', oak: '#ffb347', about: '#ffd27a' };
let wispTex = null;
function wispTexture() {
  if (wispTex) return wispTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); wispTex = new THREE.CanvasTexture(c); wispTex.colorSpace = THREE.SRGBColorSpace; return wispTex;
}
// The old orb is r .07; the wisp's visible core is about 40% of it.
export function wisp(isle = 'data', size = .12) {
  const m = new THREE.SpriteMaterial({ map: wispTexture(), color: WISP_COLORS[isle] || isle, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .85, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.renderOrder = 4; s.userData.live = true; // live: kept out of the light bake
  const seed = Math.random() * 6.28; let y0 = null;
  s.userData.tick = t => { if (y0 === null) y0 = s.position.y; s.position.y = y0 + Math.sin(t * 1.6 + seed) * .03; m.opacity = .7 + Math.sin(t * 2.3 + seed) * .15; };
  return s;
}
