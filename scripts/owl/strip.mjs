// node strip.mjs in.glb out.glb : drop unused colour attributes from the owl skin and tail, then meshopt as world_compress.mjs
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { reorder, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
const [inp, out] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(inp);
for (const m of doc.getRoot().listMeshes()) if (/^OwlSkin/.test(m.getName()) || m.getName() === 'Tail')
  for (const p of m.listPrimitives()) for (const a of ['COLOR_0', 'COLOR_1']) if (p.getAttribute(a) && !p.getMaterial()?.getName()?.match(/Lid|Beak|Toes/)) p.setAttribute(a, null);
await doc.transform(prune({ keepLeaves: true, keepAttributes: false }), reorder({ encoder: MeshoptEncoder, target: 'size' }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(out, doc);
