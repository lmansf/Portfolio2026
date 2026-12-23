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
// Light & lens round: the violet shadow grade is eased off now that real light shapes the islands (?rig=off: as before).
const GRADE_K = /[?&]rig=off\b/.test(location.search) ? 1 : +((location.search.match(/[?&]gradek=([\d.]+)/) || [0, .5])[1]);
export const GRADE = { shadow: [.046, .040, .098], mix: .35, sat: 1.06 };
const gt = location.search.match(/[?&]grade=([\d.]+),([\d.]+)/); if (gt) { GRADE.mix = +gt[1]; GRADE.sat = +gt[2]; }
const GradeShader = { uniforms: { tDiffuse: { value: null }, uShadow: { value: GRADE.shadow }, uMix: { value: GRADE.mix }, uSat: { value: GRADE.sat }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uEdge: { value: .12 }, uKnee: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec3 uShadow, uGain; uniform float uMix, uSat, uEdge, uKnee; varying vec2 vUv;\n' +
    'void main(){ vec4 c = texture2D(tDiffuse, vUv); c.rgb *= uGain; float l = dot(c.rgb, vec3(.2126, .7152, .0722));\n' +
    ' float w = uMix * (1. - smoothstep(uEdge * uKnee, uEdge, l)); vec3 tint = uShadow / max(dot(uShadow, vec3(.2126, .7152, .0722)), 1e-4) * l;\n' +
    ' vec3 g = mix(c.rgb, tint, w); g = mix(vec3(dot(g, vec3(.2126, .7152, .0722))), g, uSat); gl_FragColor = vec4(g, c.a); }' };

// Light & lens round: a gentle miniature (tilt-shift) blur on desktop. Sharp in a band around
// the owl, softening toward the top and bottom of the frame, so the islands read as a hand-made
// diorama. 12 taps in one pass, after the grade. ?notilt turns it off; phones skip it.
const TiltShader = { uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uFocus: { value: .55 }, uBand: { value: .2 }, uAmt: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uFocus, uBand, uAmt; varying vec2 vUv;\n' +
    'void main(){ float d = max(0., abs(vUv.y - uFocus) - uBand); float r = clamp(d * 2.6, 0., 1.) * 5.5 * uAmt; vec4 c = texture2D(tDiffuse, vUv);\n' +
    ' if (r < .05) { gl_FragColor = c; return; } vec4 acc = c; float wsum = 1.;\n' +
    ' for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996; float rr = sqrt((float(i) + .5) / 12.) * r; vec2 o = vec2(cos(a), sin(a)) * rr / uRes; acc += texture2D(tDiffuse, vUv + o); wsum += 1.; }\n' +
    ' gl_FragColor = acc / wsum; }' };

// Per-island mood (style bible sec. 7): the grade eases toward the island the camera looks at.
// gain = linear RGB multiplier before tone mapping; mix / sat as GRADE. Off with ?nomood.
export const MOODS = {
  data: { gain: [.93, .98, 1.0], mix: .4, sat: 1.06, fog: 1.1, tint: [.5, 1.05, 1.2], glow: 1.15, sky: [.36, .38, .48] }, // sky: a deeper dusk over the night city, so cyan leads amber (Lighting 1; the amber was all horizon band) // tint: bloom halos lean #7fd6ef, so pale #c9f4ff cores get a cyan halo (slice bar)     // cool night city, darkest content island
  ai: { gain: [.94, .95, .96], mix: .68, edge: .22, knee: .04, sat: 1.06, fog: .95, tint: [.58, 1.05, 1.2], glow: 1.1, sky: [.42, .42, .62] }, // electric twilight indigo-cyan for AI & agents
  workshop: { gain: [.94, .97, .84], mix: .72, edge: .24, knee: 0, /* edge/mix: darks up to l .24 smoothly lean blue-violet (GRADE.shadow), so dark teal grass shadows stay in 220-290 deg on desktop and phone */ sat: 1.06, sky: [.485, .455, .757] }, // sky: dusk lavender horizon (review 29), 3% lower so the desk shot sky mean sits under 150, lamp stays the hottest point // lamplight in a dark room: blues held down
  oak: { gain: [1.0, .99, .96], mix: .35, sat: 1.06 },       // warm interior glowing out
  about: { gain: [1.34, 1.24, 1.08], mix: 1, edge: .12, knee: .88, sat: 1.06, fog: .7 }, // knee: only darks under l .106 to .12 turn violet, fully, so career shadows read blue (hue 220-290) without half-mixed off-palette greys // bright, open golden hour, warmest; key about 120%, lighter fog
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

// Spirit halo (slice bar: "pale #c9f4ff cores need a #7fd6ef halo"): a thin #7fd6ef rim around
// pale cyan cores on the HQ tower only (its screen rectangle), drawn in screen space, data island only.
// Twelve taps on two rings; off when no data mood is in view. ?nohalo turns it off.
const HaloShader = { uniforms: { tDiffuse: { value: null }, uAmt: { value: 0 }, uR: { value: new THREE.Vector2(.004, .006) }, uRect: { value: new THREE.Vector4(0, 0, 0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uAmt; uniform vec2 uR; uniform vec4 uRect; varying vec2 vUv;\n' +
    'float pale(vec3 c){ float m = max(c.g, c.b); return step(.6, m) * step(.55 * m, c.g) * step(c.r, .7 * m); }\n' + // bright cyan before tone mapping = pale core after it

    'void main(){ vec4 c = texture2D(tDiffuse, vUv); float h = 0.;\n' +
    ' if (any(lessThan(vUv, uRect.xy)) || any(greaterThan(vUv, uRect.zw))) { gl_FragColor = c; return; }\n' +
    ' for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .52; vec2 d = vec2(cos(a), sin(a));\n' +
    '  h = max(h, pale(texture2D(tDiffuse, vUv + d * uR).rgb)); h = max(h, .7 * pale(texture2D(tDiffuse, vUv + d * uR * 2.).rgb)); }\n' +
    ' h *= 1. - pale(c.rgb); gl_FragColor = vec4(mix(c.rgb, vec3(0., .58, 1.42), step(.5, h) * smoothstep(.0, .3, uAmt)), c.a); }' }; // (0, .58, 1.42) before ACES at exposure 1.2 renders #88d6ef, the closest to #7fd6ef

// Screen rectangle (UV) of the HQ tower, so the halo stays on the hero and off lanes, owl and plaza.
const _hv = new THREE.Vector3();
function hqRect(scene, camera, kit, out) {
  if (!kit.hq) { const hq = scene.getObjectByName('CityHQ'); kit.hq = null;
    if (hq) { hq.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(hq), inv = hq.matrixWorld.clone().invert(); kit.hq = { o: hq, pts: [] };
      for (let i = 0; i < 8; i++) kit.hq.pts.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(inv)); } }
  if (!kit.hq) { out.set(0, 0, 0, 0); return; }
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0; kit.hq.o.updateWorldMatrix(true, false);
  for (const p of kit.hq.pts) { _hv.copy(p).applyMatrix4(kit.hq.o.matrixWorld).project(camera); if (_hv.z > 1) continue; const u = _hv.x * .5 + .5, v = _hv.y * .5 + .5; x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); }
  const pad = (x1 - x0) * .7 + .01; out.set(x0 - pad, y0 - .01, x1 + pad, y1 + .01); // the node holds the strip; the tower body (and its bands) is about twice as wide
}

export function makeBloom(renderer, scene, camera, { phone = false } = {}) {
  // Off with ?nobloom (QA before/after) or without float render targets.
  if (/[?&]nobloom\b/.test(location.search) || !renderer.capabilities.isWebGL2) return null;
  const size = renderer.getSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: phone ? 0 : 2 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  // The glow is drawn at half (phone: a third) resolution; it's a blur anyway.
  const scale = phone ? 1 / 3 : 1 / 2;
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x * scale, size.y * scale), BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  composer.addPass(bloom);
  let grade = null;
  if (!/[?&]nograde\b/.test(location.search)) { grade = new ShaderPass(GradeShader); composer.addPass(grade); }
  const mood = grade && !/[?&]nomood\b/.test(location.search), isles = [], cur = { gain: [1, 1, 1], mix: GRADE.mix, sat: GRADE.sat, edge: .12, knee: 0, fog: 1, sky: [1, 1, 1], tint: [1, 1, 1], glow: 1 }, glow0 = bloom.strength, kit = { sky: undefined, lamp: /[?&]nolamp\b/.test(location.search), owl: /[?&]noowlrim\b/.test(location.search) ? false : undefined }, fog0 = scene.fog ? [scene.fog.near, scene.fog.far] : null;
  let halo = null; if (grade && !phone && !/[?&]nohalo\b/.test(location.search)) { halo = new ShaderPass(HaloShader); halo.enabled = false; composer.addPass(halo); }
  let tilt = null; if (!phone && !/[?&](notilt|rig=off)\b/.test(location.search)) { tilt = new ShaderPass(TiltShader); composer.addPass(tilt); }
  composer.addPass(new OutputPass()); // tone mapping and colour space, as the plain render had
  let economy = false;
  const _t = { gain: [0, 0, 0], mix: 0, sat: 0, edge: 0, knee: 0, fog: 0, sky: [0, 0, 0], tint: [0, 0, 0], glow: 0 };
  return {
    bloom,
    prepare() { if (mood) { if (kit.sky === undefined) kit.sky = skyPatch(scene); if (!kit.lamp) kit.lamp = lampKit(scene); if (kit.owl === undefined || kit.owl === null) kit.owl = owlKit(scene); } },
    setEconomy(value) { economy = value; if (tilt) tilt.enabled = !value; },
    // Light & lens round: where the sharp band sits (0 bottom, 1 top of the frame) and how strong the blur is.
    setFocus(y, amt = 1, band = .2) { if (!tilt) return; const u = tilt.uniforms; u.uFocus.value += (y - u.uFocus.value) * .15; u.uAmt.value += (amt - u.uAmt.value) * .1; u.uBand.value = band; },
    render() {
      if (!kit.wrap) kit.wrap = (renderer.domElement && renderer.domElement.closest('.tw')) || document.querySelector('.tw');
      const inMap = kit.wrap && kit.wrap.dataset.mode ? kit.wrap.dataset.mode === 'map' : (() => { if (!kit.mapBtn) kit.mapBtn = document.querySelector('.tw [aria-pressed]'); return !!(kit.mapBtn && kit.mapBtn.getAttribute('aria-pressed') === 'true'); })();
      if (mood) {
        const { w, sum } = moodWeights(scene, camera, isles), t = _t;
        t.gain[0] = t.gain[1] = t.gain[2] = t.mix = t.sat = t.edge = t.knee = t.fog = t.sky[0] = t.sky[1] = t.sky[2] = t.tint[0] = t.tint[1] = t.tint[2] = t.glow = 0;
        const tot = Math.max(sum, .05), rest = Math.max(0, .05 - sum) / .05; // the island in view gets its whole mood; base only when none is in view (map)
        for (const id in w) { const m = MOODS[id], a = w[id] / tot * (1 - rest); for (let i = 0; i < 3; i++) t.gain[i] += m.gain[i] * a; t.mix += m.mix * a; t.sat += m.sat * a; t.edge += (m.edge || .12) * a; t.knee += (m.knee || 0) * a; t.fog += (m.fog || 1) * a; for (let i = 0; i < 3; i++) t.sky[i] += (m.sky ? m.sky[i] : 1) * a; for (let i = 0; i < 3; i++) t.tint[i] += (m.tint ? m.tint[i] : 1) * a; t.glow += (m.glow || 1) * a; }
        const now = performance.now(), e = 1 - Math.exp(-Math.min(.25, (now - (cur.t || now)) / 1000) * 2.5); cur.t = now; // eases over about a second, whatever the frame rate
        const b = rest; for (let i = 0; i < 3; i++) t.gain[i] += b; t.mix += GRADE.mix * b; t.sat += GRADE.sat * b; t.edge += .12 * b; t.fog += b; for (let i = 0; i < 3; i++) t.sky[i] += b; for (let i = 0; i < 3; i++) t.tint[i] += b; t.glow += b;
        for (let i = 0; i < 3; i++) cur.gain[i] += (t.gain[i] - cur.gain[i]) * e; cur.mix += (t.mix - cur.mix) * e; cur.sat += (t.sat - cur.sat) * e; cur.edge += (t.edge - cur.edge) * e; cur.knee += (t.knee - cur.knee) * e; cur.fog += (t.fog - cur.fog) * e; for (let i = 0; i < 3; i++) cur.sky[i] += (t.sky[i] - cur.sky[i]) * e; for (let i = 0; i < 3; i++) cur.tint[i] += (t.tint[i] - cur.tint[i]) * e; cur.glow += (t.glow - cur.glow) * e;
        for (const v of bloom.bloomTintColors) v.set(...cur.tint); bloom.strength = glow0 * cur.glow;
        if (kit.sky === undefined) kit.sky = skyPatch(scene); if (kit.sky) kit.sky.value.set(...cur.sky);
        if (!kit.lamp) kit.lamp = lampKit(scene);
        if ((kit.owl === undefined || kit.owl === null) && (kit.n = (kit.n || 0) + 1) % 30 === 1) kit.owl = owlKit(scene);
        if (kit.owl) { const d = (w.data || 0) / tot * (1 - rest); cur.owl = (cur.owl || 0) + (d - (cur.owl || 0)) * e; kit.owl.uRim.value.setRGB(.21, .67, .86).multiplyScalar(.55 * cur.owl); kit.owl.uFill.value.setRGB(1, .58, .27).multiplyScalar(.14 * cur.owl); }
        if (!inMap && fog0 && scene.fog && scene.fog.isFog) { scene.fog.near = fog0[0] / cur.fog; scene.fog.far = fog0[1] / cur.fog; } // fog > 1 is denser; map mode keeps world.js's extended fog
        if (halo) { const d = inMap ? 0 : (/halotest/.test(location.search) ? 1 : (w.data || 0) / tot * (1 - rest)); cur.halo = (cur.halo || 0) + (d - (cur.halo || 0)) * e; halo.enabled = !economy && !inMap && cur.halo > .02; const hu = halo.uniforms; hu.uAmt.value = cur.halo; hu.uR.value.set(2.2 / Math.max(1, innerWidth), 2.2 / Math.max(1, innerHeight)); if (halo.enabled) hqRect(scene, camera, kit, hu.uRect.value); } // about 2 CSS px, so phones get the same thin rim
        const u = grade.uniforms; u.uGain.value.set(...cur.gain); u.uMix.value = cur.mix * GRADE_K; u.uSat.value = cur.sat; u.uEdge.value = cur.edge; u.uKnee.value = cur.knee;
      }
      bloom.enabled = !economy && (!phone || !inMap); // phone map view: skip the bloom passes (about 13 draw calls) to keep the map under the 300 cap
      composer.render();
    },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); if (tilt) tilt.uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()); // UnrealBloomPass internally halves the supplied size. Reapply the intended
      // mobile third-resolution buffers after EffectComposer resizes every pass.
      if (phone) bloom.setSize(Math.max(2, w * renderer.getPixelRatio() * 2 / 3), Math.max(2, h * renderer.getPixelRatio() * 2 / 3)); },
  };
}

// Owl light on the data island (slice bar, "Owl light"): a cool #7fd6ef rim on the owl's
// sky side and a small warm #ffc58a fill on the face, faded in with the data mood. Eyes are
// left alone so both catchlights stay. ?noowlrim turns it off.
function owlKit(scene) {
  let owl = null; scene.traverse(o => { if (!owl && o.getObjectByName && o.getObjectByName('Beak') && o.getObjectByName('Body') && o.getObjectByName('Head')) owl = o; });
  if (!owl) return null;
  const u = { uRim: { value: new THREE.Color(0, 0, 0) }, uFill: { value: new THREE.Color(0, 0, 0) } };
  owl.traverse(o => {
    if (!o.isMesh || !/^(Body|Head|WingL|WingR|Tail|TuftL|TuftR)$/.test(o.name) || !o.material || !o.material.isMeshStandardMaterial || o.material.userData.rim) return;
    const m = o.material; m.userData.rim = true; const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, u);
      sh.fragmentShader = 'uniform vec3 uRim, uFill;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        'float fr = saturate(dot(normal, normalize(vViewPosition)));\n' +
        'outgoingLight += uRim * pow(1. - fr, 3.) * smoothstep(-.3, .5, normal.y) + uFill * diffuseColor.rgb * fr;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'owlrim'; m.needsUpdate = true;
  });
  return u;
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
export const WISP_COLORS = { data: '#c9f4ff', ai: '#9fe6f7', workshop: '#ffb347', oak: '#ffb347', about: '#ffd27a' };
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
