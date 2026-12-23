# Owl v4 (barn owlet) build

`assets/world/models/owl.glb` is generated, not hand-edited:

1. `python owl_barn.py <out_dir>` in Blender's Python (bpy 4.2, numpy, scikit-image). It models the owl
   from signed-distance shapes (`sdf.py`), unwraps it, bakes object-space position/normal per texel,
   paints the feathers in numpy (`paint_barn.py`, helpers in `paint.py`), bakes the height into a
   tangent-space normal map and exports `owl.glb` with:
   - `OwlSkin`: body, head and wings in one mesh, bone weights in the `_bw` attribute
     (head, wingL, wingR, chest; the rig bone takes the rest) and a `Spread` shape key (wings unfold);
   - rigid parts: `Beak`, `FootL`, `FootR`, `EyeL`, `EyeR`, `Tail`, `OwlEyeLid`, `OwlGlint`, `OwlGlintSmall`;
   - pivots as empties: `PivotNeck`, `PivotHead`, `PivotWingL/R`, `PivotEyeL/R`; and `OwlLod` (far model).
2. `node strip.mjs <out_dir>/owl.glb assets/world/models/owl.glb` drops unused colour attributes and
   meshopt-compresses it (needs @gltf-transform/core, extensions, functions and meshoptimizer).

`assets/world/owl.js` (`prepV4` / `buildV4`) turns the file into a skinned owl whose bones are the
handles `anim.js` drives (rig, body, neck, head, wingL, wingR), so the existing animation runs on it.
Keep the empty names and the `_bw` layout in step with `prepV4`.
