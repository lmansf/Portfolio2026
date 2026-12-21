// One GLTF loader for every model file (Tech Art & QA). It decodes meshopt-compressed glbs
// (EXT_meshopt_compression, see scripts/world_compress.mjs) and turns any byte-packed normals back
// into floats after loading, so merged geometries and code that reads normals see the same data as
// an uncompressed export. Positions are never quantized, so vertex positions are unchanged.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/jsm/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/jsm/libs/meshopt_decoder.module.js';

function floatNormals(root) {
  root.traverse(o => {
    const g = o.geometry; if (!g) return;
    for (const name of ['normal', 'tangent']) {
      const a = g.getAttribute(name); if (!a || a.array instanceof Float32Array) continue;
      const f = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k);
      g.setAttribute(name, new THREE.BufferAttribute(f, a.itemSize));
    }
  });
}

export function gltfLoader() {
  const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), load = L.loadAsync.bind(L);
  L.loadAsync = async (...args) => { const gl = await load(...args); floatNormals(gl.scene); return gl; };
  return L;
}
