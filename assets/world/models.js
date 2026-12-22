// Models built in Blender (models/*.glb), loaded once before the islands start.
// Each piece is looked up by name; if a file can't load, MODELS stays empty
// and the code-built fallbacks are used.
import * as THREE from './vendor/three.module.min.js';
import { gltfLoader } from './gltf.js'; // meshopt-aware loader (Tech Art & QA)
import { LOOK } from './look.js'; // shared look table (Environments r6)
export const MODELS = {};
// Painted models carry their colour (top-light gradient, violet shadows,
// baked occlusion) in vertex colours. Let part of that colour glow on its own
// so the painting still reads on faces the dusk lights barely reach (island
// undersides, the shaded side of crowns), the way hand-painted games keep
// their shadows coloured instead of black. Leaf cards use alpha to coverage
// so their cut edges stay soft with antialiasing.
const painted = new WeakSet();
export function paintLit(m, k) {
  if (painted.has(m)) return; painted.add(m);
  // Leaf cards carry their own back faces, so draw each side once (two-sided
  // drawing made front and back fight in the depth buffer: dithered patches).
  if (m.alphaTest > 0) m.side = 0; // THREE.FrontSide
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * ' + k.toFixed(2) + ';\n#endif'); };
  m.customProgramCacheKey = () => 'painted' + k;
}
// Cool shadow side (Evaluator 14:40 ruling, bible grass shadow #24345c): where a
// painted surface falls into shade, its colour leans to the blue-hour shadow
// instead of going dark teal. The darkest pixels (linear luminance under lo..hi) move to the
// shadow tone itself, held within 0.6x to 1.4x of its brightness, so they stay on the bible ramp. Chains any onBeforeCompile already set.
const SHADE = [0.0177, 0.0331, 0.1070]; // #24345c in linear light
export function coolShadow(m, lo = .015, hi = .08, amt = .9, floor = .6) {
  if (m.userData.coolShadow) return m; m.userData.coolShadow = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  const sl = (SHADE[0] * .2126 + SHADE[1] * .7152 + SHADE[2] * .0722);
  m.onBeforeCompile = (s, r) => { if (prev) prev(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float lu = dot(outgoingLight, vec3(.2126,.7152,.0722)); vec3 cs = vec3(${SHADE.map(v => v.toFixed(4)).join(',')}) * clamp(lu / ${sl.toFixed(4)}, ${floor.toFixed(2)}, 1.4); outgoingLight = mix(outgoingLight, cs, ${amt.toFixed(2)} * (1. - smoothstep(${lo.toFixed(3)}, ${hi.toFixed(3)}, lu))); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => key() + 'cool' + lo + hi + amt + floor; m.needsUpdate = true; return m;
}
if (!/[?&]nomodels\b/.test(location.search)) {
  try {
    const L = gltfLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
    // trees.glb: the big oak and home tree; nature.glb: island undersides,
    // scatter trees, bushes and rocks (Environments). Loaded side by side.
    const [g, n] = await Promise.all([L.loadAsync(u('trees.glb')).catch(() => L.loadAsync(u('trees.json'))), L.loadAsync(u('nature.glb')).catch(() => null)]);
    for (const s of [g, n]) if (s) s.scene.traverse(o => { if (o.isMesh) { o.material.roughness = .9; o.material.metalness = 0; o.castShadow = o.receiveShadow = true; if (o.geometry.attributes.color) paintLit(o.material, /^IslandBase/.test(o.name) ? .42 : /^Workshop/.test(o.name) ? .05 : /^Home/.test(o.name) ? .5 : .3); if (/^HomeCanopy|Crown|^Bush/.test(o.name)) coolShadow(o.material); if (/^IslandBaseB/.test(o.name)) { o.material.color.set(LOOK.rockB.tint); o.material.emissive.set(LOOK.rockB.glow); o.material.emissiveIntensity = LOOK.rockB.glowK; } if (/^HomeTrunk/.test(o.name)) o.material.color.set(LOOK.homeTrunk.tint); if (/^HomeCanopy/.test(o.name)) o.material.color.set(LOOK.homeCanopy.tint); /* r6 palette: graded through look.js */ /* not OakCanopy: it tipped the oak close-up's shadows past 290 (build-14) */ MODELS[o.name] = o; } });
  } catch (e) { /* fall back to code-built trees */ }
}
export const model = name => {
  const m = MODELS[name]; if (!m) return null;
  const c = m.clone();
  // OakTrunk is never accessed for .material directly; HomeTrunk is wrapped in props.js after world.js clones its material.
  if (name === 'OakTrunk' && MODELS.OakTrunkLod) {
    const lod = new THREE.LOD(); lod.name = 'OakTrunkLOD'; lod.autoUpdate = true;
    const lo = MODELS.OakTrunkLod.clone(); lo.visible = false; lo.userData.noCollide = true;
    lod.addLevel(c, 0); lod.addLevel(lo, 14);
    return lod;
  }
  return c;
};
