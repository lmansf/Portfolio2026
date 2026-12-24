# Owl v4 (Claude, Dec 23): barn owlet, built from signed-distance shapes,
# painted with procedural feather textures baked to UV images, exported as one
# skinned-ready mesh (bone weights in a custom attribute) plus rigid parts.
# Budget: about 6,000 triangles with the far model, a 640 px feather map, about 145 KB gzip.
# usage: python owl_barn.py <out_dir>
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, bpy, bmesh
from mathutils import Vector
from sdf import Grid, ell, rcone, smin, ssub, mesh_from

OUT = sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
TEX = int(os.environ.get('OWL_TEX', '1024'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

def lin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
def sel(o):
    bpy.context.view_layer.objects.active = o
    for x in scn.objects: x.select_set(x == o)

# ── shape: barn owlet ──
HC, HR, BC, BR = (0, 0, 1.42), (.66, .56, .5), (0, .05, .6), (.52, .5, .58)
EX, EZ, ER = .21, 1.42, .2
FY = -HR[1] + .02
SHOULDER = (.36, .26, 1.04)

def skin(g):
    head = ell(g, (0, .03, 1.47), (.65, .56, .5))                                     # one rounded dome, as a real barn owl's: the heart is only the facial disc
    head = smin(head, ell(g, (0, 0, 1.36), (.64, .54, .4)), .1)
    d = smin(ell(g, BC, BR), head, float(os.environ.get('OWL_NECK', '.3')))                                               # a visible neck: tighter blend than the owlet
    d = smin(d, ell(g, (0, -.2, .62), (.44, .38, .48)), .16)                          # breast
    d = smin(d, ell(g, (0, .1, 1.06), (.55, .45, .3)), .14)                           # mantle: shoulders as wide as the head, so no neck shows from behind
    for s in (-1, 1):
        d = smin(d, rcone(g, (s * .17, -.02, .4), (s * .2, -.07, .07), .11, .075), .1)  # long feathered legs
        d = ssub(d, ell(g, (s * .2, FY - .26, 1.42), (.3, .3, .38)), .08)             # heart-shaped facial dish (two lobes)
    d = ssub(d, ell(g, (0, FY - .3, 1.2), (.2, .3, .2)), .08)                          # dish runs down to the chin point
    return d

def wing(s):
    def f(g):
        # folded on the back like a cape: the two wings meet over the spine and their long
        # primaries cross above the tail, the barn owl's back-view signature
        d = ell(g, (s * .31, .33, .8), (.29, .19, .52), rot=(-.2, 0, s * .26))          # broad: from behind the folded wings cover the sides of the back like a cape
        for k, (x, yt, zt) in enumerate([(-.07, .5, .22), (.04, .5, .24), (.14, .48, .28)]):
            d = smin(d, rcone(g, (s * .3, .36, .62), (s * x, yt, zt), .11 - k * .012, float(os.environ.get('OWL_PTIP', '.06')), squash=((0, 1, .15), .3)), .06)
        return d
    return f

class Warp:
    """Grid stand-in with bent coordinates, so the helpers model a flat wing that comes out cambered."""
    def __init__(self, g, fn): self.g, self.fn = g, fn
    def p(self): return self.fn(*self.g.p())

def swing(s):
    # The wing as it is spread in flight, modelled on its own: a leading-edge arm, a broad inner
    # sheet with a scalloped trailing edge, a rounded hand and five fanned primaries. It hangs from the
    # shoulder in the folded wing's frame (span down -z, chord back +y, top surface outward), so the
    # wing bone swings it out exactly as it swings the folded wing.
    S = np.array([s * SHOULDER[0], SHOULDER[1], SHOULDER[2]])
    def bend(X, Y, Z):
        lx, ly, lz = (X - S[0]) * s, Y - S[1], Z - S[2]
        lx = lx + .07 * np.clip(ly / .62, 0, 1.4) ** 2 - .1 * np.clip(-lz / 1.35, 0, 1) ** 1.5   # trailing edge droops, tips lift
        return S[0] + s * lx, Y, Z
    def f(g):
        w = Warp(g, bend); P = lambda lx, ly, lz: (S[0] + s * lx, S[1] + ly, S[2] + lz)
        fl = ((1, 0, 0), .5)
        d = rcone(w, P(0, -.02, .02), P(0, .06, -.82), .09, .058, squash=fl)                     # leading edge (the arm)
        d = smin(d, ell(w, P(0, .3, -.4), (.05, .34, .46)), .07)                                  # inner sheet
        d = smin(d, ell(w, P(0, .22, -.92), (.042, .27, .3)), .07)                                # hand
        for i in range(4):                                                                         # scalloped trailing edge (secondaries)
            d = smin(d, ell(w, P(0, .6, -.18 - .19 * i), (.036, .1, .11)), .04)
        for i in range(5):                                                                         # five fanned primaries, rounded tips: the hand's fingers
            a0 = P(0, .02 + .1 * i, -.84); tip = P(0, .0 + .155 * i, -1.5 + .1 * i)
            d = smin(d, rcone(w, a0, tip, .1, .082, squash=((1, 0, 0), .22)), .05)
        return d
    return f

def tail(g):
    d = None
    # short, square, barred tail: six feathers in a slight fan, with rounded tips
    for dx in (-.15, -.09, -.03, .03, .09, .15):
        e = rcone(g, (dx * .4, .4, .36), (dx * 1.1, .66, .12 - abs(dx) * .12), .075, .062, squash=((0, .5, 1), .3))
        d = e if d is None else smin(d, e, .03)
    return d

def beak(g):
    d = ell(g, (0, FY - .02, 1.33), (.045, .06, .1))
    d = smin(d, rcone(g, (0, FY - .05, 1.29), (0, FY - .08, 1.17), .04, .014), .03)
    return d

def toes(s):
    def f(g):
        d = None
        for a in (-.5, 0, .5):
            e = rcone(g, (s * .2, -.08, .05), (s * .2 + math.sin(a) * .16, -.08 - math.cos(a) * .16, .028), .042, .022)
            d = e if d is None else smin(d, e, .03)
        return smin(d, ell(g, (s * .2, -.05, .08), (.08, .07, .06)), .03)
    return f

def build(name, lo, hi, f, step, faces):
    g = Grid(lo, hi, step); ob = mesh_from(g, f(g), name); sel(ob)
    if faces and len(ob.data.polygons) > faces:
        d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = faces / len(ob.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth(); return ob

STEP = float(os.environ.get('OWL_STEP', '.012'))
body = build('Body', (-1, -1, -.05), (1, 1, 2.45), skin, STEP, int(os.environ.get('OWL_BODYF', '2450')))
wl = build('WingL', (-.8, -.1, -.05), (.35, .95, 1.4), wing(-1), STEP, int(os.environ.get('OWL_WINGF', '520')))
wr = build('WingR', (-.35, -.1, -.05), (.8, .95, 1.4), wing(1), STEP, int(os.environ.get('OWL_WINGF', '520')))
swl = build('WingSpreadL', (-.95, -.35, -.7), (.25, 1.05, 1.25), swing(-1), STEP, int(os.environ.get('OWL_SPRF', '330')))
swr = build('WingSpreadR', (-.25, -.35, -.7), (.95, 1.05, 1.25), swing(1), STEP, int(os.environ.get('OWL_SPRF', '330')))
tl = build('Tail', (-.4, .1, -.2), (.4, 1, .6), tail, .009, 320)
bk = build('Beak', (-.15, FY - .25, .95), (.15, FY + .15, 1.5), beak, .005, 130)
fl = build('FootL', (-.5, -.4, -.05), (0, .1, .18), toes(-1), .007, 110)
fr = build('FootR', (0, -.4, -.05), (.5, .1, .18), toes(1), .007, 110)

# part id per vertex (0 body, 1 wingL, 2 wingR, 3 tail) for weights and paint
for o, pid in ((body, 0), (wl, 1), (wr, 2), (tl, 3), (swl, 4), (swr, 5)):
    a = o.data.attributes.new('pid', 'FLOAT', 'POINT')
    for i in range(len(o.data.vertices)): a.data[i].value = pid
sel(body); body.select_set(True); wl.select_set(True); wr.select_set(True); tl.select_set(True); swl.select_set(True); swr.select_set(True)
bpy.ops.object.join(); skinobj = bpy.context.view_layer.objects.active; skinobj.name = 'OwlSkin'; skinobj.data.name = 'OwlSkin'

# ── UVs ──
sel(skinobj); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(float(os.environ.get('OWL_UVA', '38'))), island_margin=.012, area_weight=0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=.01); bpy.ops.object.mode_set(mode='OBJECT')

# ── bake helpers: position, normal, part id as float images ──
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = 1; scn.cycles.bake_type = 'EMIT'
scn.render.bake.margin = 14
def bake_emit(obj, build_node, name):
    img = bpy.data.images.new(name, TEX, TEX, float_buffer=True, alpha=False)
    m = bpy.data.materials.new('bake_' + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0], out.inputs[0])
    src = build_node(nt); nt.links.new(src, em.inputs['Color'])
    it = nt.nodes.new('ShaderNodeTexImage'); it.image = img; nt.nodes.active = it
    obj.data.materials.clear(); obj.data.materials.append(m); sel(obj)
    bpy.ops.object.bake(type='EMIT')
    return np.array(img.pixels[:], dtype=np.float32).reshape(TEX, TEX, 4)
def geo(key):
    def f(nt): return nt.nodes.new('ShaderNodeNewGeometry').outputs[key]
    return f
def attr(name):
    def f(nt): a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = name; return a.outputs['Fac']
    return f
# Object coordinates (no transform on the object)
P = bake_emit(skinobj, geo('Position'), 'pos')[..., :3]
N = bake_emit(skinobj, geo('Normal'), 'nrm')[..., :3]
PID = bake_emit(skinobj, attr('pid'), 'pid')[..., 0]
cover = (np.abs(P).sum(-1) > 1e-6)
np.save(os.path.join(OUT, 'P.npy'), P); np.save(os.path.join(OUT, 'N.npy'), N); np.save(os.path.join(OUT, 'PID.npy'), PID)

# ── paint (numpy) ──
from paint_barn import paint_skin
COL, HGT, ROUGH = paint_skin(P, N, PID, cover, dict(EX=EX, EZ=EZ, ER=ER, FY=FY))
def to_img(name, arr, linear):
    img = bpy.data.images.new(name, TEX, TEX, alpha=False, float_buffer=False)
    if not linear: img.colorspace_settings.name = 'sRGB'
    else: img.colorspace_settings.name = 'Non-Color'
    a = np.ones((TEX, TEX, 4), np.float32); a[..., :3] = arr if arr.ndim == 3 else arr[..., None]
    img.pixels[:] = a.ravel(); return img
img_col = to_img('owl_col', COL, False)      # COL already display-referred (sRGB values)
img_hgt = to_img('owl_hgt', HGT, True)
img_rgh = to_img('owl_rgh', ROUGH, True)

# ── bake the height into a tangent-space normal map ──
m = bpy.data.materials.new('bake_n'); m.use_nodes = True; nt = m.node_tree
bs = nt.nodes['Principled BSDF']; th = nt.nodes.new('ShaderNodeTexImage'); th.image = img_hgt
bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = float(os.environ.get('OWL_BUMP', '.95')); bump.inputs['Distance'].default_value = float(os.environ.get('OWL_BUMPD', '.026'))
nt.links.new(th.outputs['Color'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
img_nrm = bpy.data.images.new('owl_nrm', TEX, TEX, alpha=False); img_nrm.colorspace_settings.name = 'Non-Color'
tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img_nrm; nt.nodes.active = tn
skinobj.data.materials.clear(); skinobj.data.materials.append(m); sel(skinobj)
scn.cycles.bake_type = 'NORMAL'; scn.render.bake.normal_space = 'TANGENT'
bpy.ops.object.bake(type='NORMAL')

# ── final materials ──
def feather_mat():
    m = bpy.data.materials.new('OwlFeathers'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = img_col; nt.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    tr = nt.nodes.new('ShaderNodeTexImage'); tr.image = img_rgh; nt.links.new(tr.outputs['Color'], b.inputs['Roughness'])
    tnn = nt.nodes.new('ShaderNodeTexImage'); tnn.image = img_nrm; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tnn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Specular IOR Level'].default_value = .15
    return m
FM = feather_mat()
skinobj.data.materials.clear(); skinobj.data.materials.append(FM)

def solid(name, hexc, rough, grad=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(hexc), 1); b.inputs['Roughness'].default_value = rough
    if grad:  # vertex colour gradient
        vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; m.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color'])
    return m
def vgrad(o, fn):
    me = o.data; ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices): ca.data[i].color = (*fn(v.co), 1)
# beak: warm horn, darker hooked tip
vgrad(bk, lambda c: tuple(lin('#efdcc4') * (1 - .3 * min(1, max(0, (1.28 - c.z) / .12))) + lin('#b88f78') * .3 * min(1, max(0, (1.28 - c.z) / .12))))
bk.data.materials.append(solid('Beak', '#efdcc4', .38, True))
for f in (fl, fr):
    vgrad(f, lambda c: tuple(lin('#c9a9a0') * (1 - .6 * min(1, max(0, (.04 - c.z) / .04)))))
    f.data.materials.append(solid('Toes', '#c9a9a0', .5, True))

# ── eyes: lens with painted iris (planar UV from the front), lids ──
from paint_barn import iris_image
IR = iris_image(512)
img_iris = bpy.data.images.new('owl_iris', 512, 512, alpha=False); a = np.ones((512, 512, 4), np.float32); a[..., :3] = IR; img_iris.pixels[:] = a.ravel()
def eye_mat():
    m = bpy.data.materials.new('OwlEye'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img_iris; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .06; b.inputs['Specular IOR Level'].default_value = .8
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .45
    return m
EM = eye_mat()
eyes = []
for s, nm in ((-1, 'EyeL'), (1, 'EyeR')):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=ER, location=(s * EX, FY + .05, EZ))
    e = bpy.context.active_object; e.name = nm; e.scale = (1, .42, 1); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    # planar UV: x,z across the lens front
    me = e.data; uv = me.uv_layers.active.data
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = (min(1, max(0, (co.x - s * EX) / (2 * ER) + .5)), min(1, max(0, (co.z - EZ) / (2 * ER) + .5)))
    e.data.materials.append(EM); eyes.append(e)
# lid: a cap that rolls down over the lens (rest: open, rotated up out of view by the runtime)
bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=8, radius=ER * 1.04, location=(0, 0, 0))
lid = bpy.context.active_object; lid.name = 'OwlEyeLid'
bmL = bmesh.new(); bmL.from_mesh(lid.data)
for v in [v for v in bmL.verts if v.co.z < -1e-4]: bmL.verts.remove(v)
bmL.to_mesh(lid.data); bmL.free(); bpy.ops.object.shade_smooth()
# cream lid, warm toward its edge, and a dark crease along the edge: a closed eye reads as a sleepy curve,
# not a blank disc
def lidcol(c):
    t = min(1, c.z / (ER * .25)); base = lin('#f6ead8') * t + lin('#d9b48e') * (1 - t)
    k = max(0, 1 - c.z / (ER * .07)); return tuple(base * (1 - .85 * k) + lin('#5a3a2c') * .85 * k)
vgrad(lid, lidcol)
lid.data.materials.append(solid('Lid', '#c98d5c', .8, True))
# glints
bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=ER * .2); g1 = bpy.context.active_object; g1.name = 'OwlGlint'
bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=ER * .09); g2 = bpy.context.active_object; g2.name = 'OwlGlintSmall'
for g in (g1, g2): g.data.materials.append(solid('Glint', '#ffffff', .1)); bpy.ops.object.shade_smooth()

# ── bone weights in a custom attribute: _bw = (head, wingL, wingR, chest); rig gets the rest ──
me = skinobj.data; pid = me.attributes['pid']
bw = me.attributes.new('_bw', 'FLOAT_COLOR', 'POINT')
def ss(e0, e1, x): t = min(1, max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
for i, v in enumerate(me.vertices):
    c = v.co; p = int(round(pid.data[i].value))
    head = ss(1.04, 1.22, c.z)
    if p in (1, 2):
        wing = 1 - .65 * ss(.98, 1.14, c.z)
        rest = 1 - wing
        w = (0, wing if p == 1 else 0, wing if p == 2 else 0, rest)
    elif p >= 3:
        w = (0, 0, 0, 0)   # tail and spread wings are cut out below and stay rigid
    else:
        chest = (1 - head) * ss(.18, .42, c.z)
        # shoulder fairing: the body skin round each shoulder follows that wing a little, so a spread
        # wing grows out of the body instead of leaving a gap and a square end
        sd = c.x / max(1e-6, abs(c.x)) if abs(c.x) > 1e-6 else 0
        dsh = (Vector((c.x, c.y, c.z)) - Vector((sd * SHOULDER[0], SHOULDER[1], SHOULDER[2]))).length
        fw = float(os.environ.get('OWL_FAIR', '.7')) * (1 - ss(.06, .3, dsh)) * ss(.12, .3, abs(c.x)) * (1 - head)
        w = (head, fw if sd < 0 else 0, fw if sd > 0 else 0, chest * (1 - fw))
    bw.data[i].color = w
# "Spread" shape key: in flight the folded wings tuck into the shoulders (the runtime grows the
# separately modelled spread wings out over them), so a spread wing is a real wing, not a stretched fold.
sel(skinobj); skinobj.shape_key_add(name='Basis'); sk = skinobj.shape_key_add(name='Spread')
for i, v in enumerate(me.vertices):
    p = int(round(pid.data[i].value))
    if p not in (1, 2): continue
    sx = -1 if p == 1 else 1; S = Vector((sx * SHOULDER[0], SHOULDER[1], SHOULDER[2])); d = v.co - S
    sk.data[i].co = S + Vector((d.x * .35 - sx * .05, d.y * .35, d.z * .3))
# split the tail back out as its own rigid mesh (anim.js moves it)
sel(skinobj); bpy.ops.object.mode_set(mode='EDIT'); bm = bmesh.from_edit_mesh(me)
pl = bm.verts.layers.float.get('pid')
for v in bm.verts: v.select = abs(v[pl] - 3) < .5
bm.select_flush_mode(); bmesh.update_edit_mesh(me); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
tailobj = [o for o in scn.objects if o.name.startswith('OwlSkin') and o != skinobj][0]; tailobj.name = 'Tail'
spreads = []
for pv, nm in ((4, 'WingSpreadL'), (5, 'WingSpreadR')):
    sel(skinobj); bpy.ops.object.mode_set(mode='EDIT'); bm = bmesh.from_edit_mesh(me); pl = bm.verts.layers.float.get('pid')
    for v in bm.verts: v.select = abs(v[pl] - pv) < .5
    bm.select_flush_mode(); bmesh.update_edit_mesh(me); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
    o = [x for x in scn.objects if x.name.startswith('OwlSkin') and x != skinobj and x not in spreads][0]; o.name = nm; o.data.name = nm; spreads.append(o)
    if o.data.shape_keys: sel(o); o.shape_key_clear()
if tailobj.data.shape_keys: sel(tailobj); tailobj.shape_key_clear()
for o in (skinobj, tailobj, *spreads):
    for a in ('pid',):
        if a in o.data.attributes: o.data.attributes.remove(o.data.attributes[a])
for o in (tailobj, *spreads):
    if '_bw' in o.data.attributes: o.data.attributes.remove(o.data.attributes['_bw'])
for o in (skinobj, tailobj, *spreads):
    for ca in [c for c in o.data.color_attributes if c.name != '_bw']: o.data.color_attributes.remove(ca)

# pivots the runtime reads (empties)
for nm, co in (('PivotWingL', (-SHOULDER[0], SHOULDER[1], SHOULDER[2])), ('PivotWingR', SHOULDER), ('PivotNeck', (0, 0, 1.12)), ('PivotHead', (0, 0, 1.38)), ('PivotEyeL', (-EX, FY + .05, EZ)), ('PivotEyeR', (EX, FY + .05, EZ))):
    e = bpy.data.objects.new(nm, None); e.location = co; scn.collection.objects.link(e)

# ── far LOD: everything merged, decimated (map view) ──
lod_parts = [skinobj, tailobj, bk, fl, fr, *eyes]
copies = []
for o in lod_parts:
    c = o.copy(); c.data = o.data.copy(); scn.collection.objects.link(c); copies.append(c)
    if c.data.shape_keys: sel(c); c.shape_key_clear()
sel(copies[0])
for c in copies: c.select_set(True)
bpy.ops.object.join(); lodo = bpy.context.view_layer.objects.active; lodo.name = 'OwlLod'
if '_bw' in lodo.data.attributes: lodo.data.attributes.remove(lodo.data.attributes['_bw'])
d = lodo.modifiers.new('d', 'DECIMATE'); d.ratio = 500 / max(1, len(lodo.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')

tris = {}
for o in scn.objects:
    if o.type == 'MESH': o.data.calc_loop_triangles(); tris[o.name] = len(o.data.loop_triangles)
print('TRIS', tris, 'near', sum(v for k, v in tris.items() if k != 'OwlLod'))
CT = int(os.environ.get('OWL_COLT', '640')); img_col.scale(CT, CT); img_rgh.scale(128, 128);  img_nrm.scale(int(os.environ.get('OWL_NRMT', '384')), int(os.environ.get('OWL_NRMT', '384'))); img_iris.scale(128, 128)
for mm in bpy.data.materials: mm.use_backface_culling = True
for im in (img_col, img_nrm, img_rgh, img_iris):
    im.filepath_raw = os.path.join(OUT, im.name + '.png'); im.file_format = 'PNG'; im.save()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'owl.glb'), export_format='GLB', export_apply=True, export_attributes=True,
                          export_image_format='WEBP', export_image_quality=int(os.environ.get('OWL_Q', '66')), export_extras=True)
print('DONE')
