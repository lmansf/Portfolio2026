// Models built in Blender (models/*.glb), loaded once before the islands start.
// Each piece is looked up by name; if a file can't load, MODELS stays empty
// and the code-built fallbacks are used.
import { GLTFLoader } from './vendor/jsm/GLTFLoader.js';
export const MODELS = {};
if (!/[?&]nomodels\b/.test(location.search)) {
  try {
    const L = new GLTFLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
    const g = await L.loadAsync(u('trees.glb')).catch(() => L.loadAsync(u('trees.json')));
    g.scene.traverse(o => { if (o.isMesh) { o.material.roughness = .9; o.material.metalness = 0; o.castShadow = o.receiveShadow = true; MODELS[o.name] = o; } });
  } catch (e) { /* fall back to code-built trees */ }
}
export const model = name => { const m = MODELS[name]; if (!m) return null; const c = m.clone(); return c; };
