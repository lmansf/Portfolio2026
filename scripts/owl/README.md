# Owl v4 (barn owlet) build

`assets/world/models/owl.glb` is generated, not hand-edited:

1. `python owl_barn.py <out_dir>` in Blender's Python (bpy 4.2, numpy, scipy, scikit-image). It models the
   owl from signed-distance shapes (`sdf.py`) and unwraps the game mesh. Then, as in a sculpt-and-bake
   pipeline, it makes a heavy copy of each part, covers it in overlapping feathers (`feathers.py`:
   staggered rows that overlap one way down the back and over the wing coverts, smaller feathers on the
   crown, soft ones on the breast, long flight feathers side by side; each vertex is pushed out by the feather on top of it and coloured from that feather), and bakes the
   heavy owl's colour, tangent-space normals and ambient occlusion onto the game mesh with Cycles
   (selected to active, one part at a time). The occlusion is painted into the colour as a deeper, cooler
   shade, with a dark-to-light gradient up the body. `OWL_PREVIEW=1` renders the heavy owl (`preview.py`)
   and stops. It exports `owl.glb` with:
   - `OwlSkin`: body, head and wings in one mesh, bone weights in the `_bw` attribute
     (head, wingL, wingR, chest; the rig bone takes the rest; the body round each shoulder follows its wing a
     little), lower-leg weights in `_lg` (legL, legR: the leg bones at the ankles follow the stepping feet)
     and a `Spread` shape key that tucks the folded wings into the shoulders for flight;
   - `WingSpreadL` / `WingSpreadR`: the flight wings, modelled spread (leading edge, scalloped trailing edge,
     rounded hand, five fanned primaries, pale underside) in the folded wing's frame, so the wing bone swings
     them out; `owl.js` hangs them from the wing bones and grows them along the span as the owl takes off;
   - rigid parts: `Beak`, `FootL`, `FootR`, `EyeL`, `EyeR`, `Tail`, `OwlEyeLid`, `OwlGlint`, `OwlGlintSmall`;
   - pivots as empties: `PivotNeck`, `PivotHead`, `PivotWingL/R`, `PivotEyeL/R`; and `OwlLod` (far model).
2. `node strip.mjs <out_dir>/owl.glb assets/world/models/owl.glb` drops unused colour attributes and the
   wing morph's normals, stores the bone weights as bytes, quantizes the geometry and meshopt-compresses it
   (needs @gltf-transform/core, extensions, functions and meshoptimizer). Quantizing puts each mesh's scale
   on its node, so `prepV4` turns the attributes back into floats before it bakes that transform in, and
   scales the morph deltas by it; anything else that reads the owl's vertices must do the same.

`assets/world/owl.js` (`prepV4` / `buildV4`) turns the file into a skinned owl whose bones are the
handles `anim.js` drives (rig, body, neck, head, wingL, wingR), so the existing animation runs on it.
Keep the empty names and the `_bw` / `_lg` layouts in step with `prepV4`.

`paint_barn.py` is the earlier painted-only version, kept for its iris image (a warm brown iris).
