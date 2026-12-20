// Checks that the sky-islands lathe helper always builds outward-facing
// surfaces (the "inside out" island undersides and tower roofs came from
// top-down profiles), and that no code builds a LatheGeometry directly
// without going through the helper. Run: node scripts/test_world_normals.mjs
import * as THREE from '../assets/world/vendor/three.module.min.js';
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL('../assets/world/' + f, import.meta.url), 'utf8');
// Load just the helper (twilight.js touches the DOM on import of kit.js).
const helper = src('twilight.js').match(/export const latheArea[\s\S]*?\n(export const lathe = .*)/);
if (!helper) { console.error('FAIL: lathe helper not found in twilight.js'); process.exit(1); }
const { lathe } = new Function('THREE', helper[0].replace(/export /g, '') + '\nreturn { lathe };')(THREE);

function facing(geo) {
  const g = geo.toNonIndexed(), p = g.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let out = 0, inn = 0;
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)); if (n.lengthSq() < 1e-12) continue; n.normalize();
    const m = a.clone().add(b).add(c).divideScalar(3), radial = new THREE.Vector3(m.x, 0, m.z); if (radial.lengthSq() < 1e-8) continue;
    const d = n.dot(radial.normalize()); if (Math.abs(d) < .05) continue; d > 0 ? out++ : inn++;
  }
  return { out, inn };
}
// Every lathe profile in the world code today, written both ways round.
const profiles = {
  'island top': [[1.01, -.3], [.99, -.16], [.94, -.04], [.83, .02], [0, .02]],
  'island underside': [[1.01, -.28], [.98, -.55], [.9, -.9], [.74, -1.25], [.5, -1.7], [.26, -2], [0, -2.25]],
  'tower walls': [[0, 0], [1.15, 0], [1.1, .1], [1, .4], [.96, 1], [1.02, 1.7], [.98, 2], [1.08, 2.06], [1.08, 2.12], [0, 2.12]],
  'tower roof': [[0, 2.4], [.2, 2.1], [.55, 1.3], [1.05, .3], [1.35, 0], [1.25, -.05], [0, -.05]],
  'monitor base': [[0, 0], [.13, 0], [.12, .03], [.04, .06], [.035, .14], [0, .14]],
  'lantern body': [[0, .18], [.06, .16], [.075, .13], [.065, .02], [.05, 0], [0, 0]],
  'desk leg': [[0, 0], [.05, 0], [.045, .06], [.03, .15], [.045, .3], [.03, .45], [.04, .52], [0, .52]],
};
let fail = 0;
for (const [name, pts] of Object.entries(profiles)) for (const [way, p] of [['as written', pts], ['reversed', [...pts].reverse()]]) {
  const { out, inn } = facing(lathe(p, 24)); const ok = inn === 0 && out > 0;
  if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${way}): ${out} faces out, ${inn} in`);
}
for (const f of ['world.js', 'twilight.js', 'kit.js', 'owl.js']) {
  const n = (src(f).match(/new THREE\.LatheGeometry\(/g) || []).length - (f === 'twilight.js' ? 1 : 0);
  if (n) { console.log(`WARN ${f}: ${n} LatheGeometry built without the lathe() helper; check it faces outward`); }
}
if (fail) { console.error(`${fail} check(s) failed`); process.exit(1); }
console.log('All lathe surfaces face outward.');
