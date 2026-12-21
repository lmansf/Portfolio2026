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
const GradeShader = { uniforms: { tDiffuse: { value: null }, uShadow: { value: GRADE.shadow }, uMix: { value: GRADE.mix }, uSat: { value: GRADE.sat } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec3 uShadow; uniform float uMix, uSat; varying vec2 vUv;\n' +
    'void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.2126, .7152, .0722));\n' +
    ' float w = uMix * (1. - smoothstep(.0, .12, l)); vec3 tint = uShadow / max(dot(uShadow, vec3(.2126, .7152, .0722)), 1e-4) * l;\n' +
    ' vec3 g = mix(c.rgb, tint, w); g = mix(vec3(dot(g, vec3(.2126, .7152, .0722))), g, uSat); gl_FragColor = vec4(g, c.a); }' };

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
  if (!/[?&]nograde\b/.test(location.search)) composer.addPass(new ShaderPass(GradeShader));
  composer.addPass(new OutputPass()); // tone mapping and colour space, as the plain render had
  return {
    bloom,
    render() { composer.render(); },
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
