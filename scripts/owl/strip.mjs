// node strip.mjs in.glb out.glb : drop unused colour attributes, then: no morph normals, bone weights as normalized bytes, quantized geometry
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { reorder, prune, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
const [inp, out] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(inp);
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  if (/^OwlSkin/.test(m.getName()) || m.getName() === 'Tail') for (const a of ['COLOR_0', 'COLOR_1']) if (p.getAttribute(a) && !p.getMaterial()?.getName()?.match(/Lid|Beak|Toes/)) p.setAttribute(a, null);
  for (const t of p.listTargets()) if (t.getAttribute('NORMAL')) t.setAttribute('NORMAL', null);
  for (const nm of ['_BW', '_LG']) { const bw = p.getAttribute(nm);
  if (bw) { const f = bw.getArray(), u = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) u[i] = Math.round(Math.min(1, Math.max(0, f[i])) * 255);
    bw.setArray(u).setNormalized(true); } }
}
await doc.transform(prune({ keepLeaves: true, keepAttributes: false }), quantize({ pattern: /^(POSITION|NORMAL|TEXCOORD_0|COLOR_0)$/, quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }), reorder({ encoder: MeshoptEncoder, target: 'size' }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(out, doc);
