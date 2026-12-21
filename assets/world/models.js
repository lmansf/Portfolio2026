// Models built in Blender (models/*.glb), loaded once before the islands start.
// Each piece is looked up by name; if a file can't load, MODELS stays empty
// and the code-built fallbacks are used.
import { gltfLoader } from './gltf.js'; // meshopt-aware loader (Tech Art & QA)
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
if (!/[?&]nomodels\b/.test(location.search)) {
  try {
    const L = gltfLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
    // trees.glb: the big oak and home tree; nature.glb: island undersides,
    // scatter trees, bushes and rocks (Environments). Loaded side by side.
    const [g, n] = await Promise.all([L.loadAsync(u('trees.glb')).catch(() => L.loadAsync(u('trees.json'))), L.loadAsync(u('nature.glb')).catch(() => null)]);
    for (const s of [g, n]) if (s) s.scene.traverse(o => { if (o.isMesh) { o.material.roughness = .9; o.material.metalness = 0; o.castShadow = o.receiveShadow = true; if (o.geometry.attributes.color) paintLit(o.material, /^IslandBase/.test(o.name) ? .42 : /^Workshop/.test(o.name) ? .05 : /^Home/.test(o.name) ? .5 : .3); MODELS[o.name] = o; } });
  } catch (e) { /* fall back to code-built trees */ }
}
export const model = name => { const m = MODELS[name]; if (!m) return null; const c = m.clone(); return c; };
