// Light & lens round (Claude, Dec 23): one lighting rig over the whole world.
// The islands used to be lit mostly by a strong sky light plus a "self-glow"
// that almost every material added to itself (vertex colour into emissive),
// which flattened every shape into one dark purple mass. This rig:
//   1. scales that self-glow down (one shared uniform), so form comes from light;
//   2. adds a soft view-angle rim (Fresnel) so silhouettes separate from the sky;
//   3. leaves real glow sources alone: lanterns, screens and streams keep their
//      emissive maps, unlit markers and bright emissive colours.
// ?rig=off turns it off for before/after captures. ?rig=glow,rim,dim tunes it.
import * as THREE from './vendor/three.module.min.js';

export const RIG = { glow: .32, rim: .34, dim: .5 };
const q = location.search.match(/[?&]rig=([\d.]+),([\d.]+),([\d.]+)/);
if (q) Object.assign(RIG, { glow: +q[1], rim: +q[2], dim: +q[3] });
export const RIG_OFF = /[?&]rig=off\b/.test(location.search);

const U = { uSelfGlow: { value: RIG.glow }, uRigRim: { value: RIG.rim }, uRigRimCol: { value: new THREE.Color('#ffc9a8') } };
const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;

function patch(m) {
  if (m.userData.rig || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
  m.userData.rig = true;
  // Dim the flat fill emissive (dark, map-less emissive colours added to lift
  // the shadows). Bright emissive colours and emissive maps are real lights.
  if (m.emissive && !m.emissiveMap && m.emissiveIntensity > 0 && lum(m.emissive) < .3) m.emissiveIntensity *= RIG.dim;
  if (m.transparent && m.blending === THREE.AdditiveBlending) return;
  const prev = m.onBeforeCompile;
  const prevKey = m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => (prev ? prev.toString() : '');
  m.onBeforeCompile = (s, r) => {
    if (prev) prev.call(m, s, r);
    Object.assign(s.uniforms, U);
    s.fragmentShader = 'uniform float uSelfGlow; uniform float uRigRim; uniform vec3 uRigRimCol;\n' + s.fragmentShader
      .replace(/totalEmissiveRadiance \+= vColor\.rgb \*/g, 'totalEmissiveRadiance += uSelfGlow * vColor.rgb *')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float rimF = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += uRigRimCol * diffuseColor.rgb * rimF * uRigRim; }');
  };
  m.customProgramCacheKey = () => 'rig|' + prevKey();
  m.needsUpdate = true;
}

// Walks the scene once the islands are built; call again for anything added later.
export function applyRig(root) {
  if (RIG_OFF) return;
  root.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) patch(m); });
}
export const rigUniforms = U;

// A sea of clouds under the archipelago (one draw call): the islands' dark
// undersides now sit over a soft lit floor instead of melting into a flat
// lavender, so every island reads as a separate shape. Warm on the sun side,
// violet away from it, drifting slowly (still under reduced motion: no time).
export function addCloudSea(scene, timeU, { y = -8.5, r = 84 } = {}) {
  if (RIG_OFF || /[?&]nosea\b/.test(location.search)) return null;
  const geo = new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uT: timeU, uR: { value: r } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT, uR; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 4; k++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){
        vec2 p = vW.xz * .085 + vec2(uT * .006, uT * .0035);
        float c = fbm(p), d = fbm(p * 2.3 + 3.7);
        float puff = smoothstep(.36, .72, c * .75 + d * .35);
        vec3 sunD = normalize(vec3(-.78, 0., -.56));
        float toward = clamp(dot(normalize(vW.xz), sunD.xz) * .5 + .5, 0., 1.);
        vec3 shade = vec3(.20, .17, .36), lit = mix(vec3(.62, .52, .78), vec3(1.25, .66, .44), toward);
        vec3 col = mix(shade, lit, puff * (.55 + .45 * d));
        float edge = 1. - smoothstep(uR * .55, uR * .98, length(vW.xz));
        float a = (.55 + .45 * puff) * edge;
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(geo, mat); m.position.y = y; m.name = 'CloudSea'; m.renderOrder = -1; m.frustumCulled = false; m.raycast = () => {};
  mat.userData.unlit = true; scene.add(m); return m;
}
