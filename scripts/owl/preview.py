# Quick look at the heavy feathered owl: Workbench renders (vertex colour, studio light, shadow) from
# behind, the side, three-quarter back and the front, plus a small "play size" shot.
import bpy, math, os
from mathutils import Vector

def shoot(objs, out, size=int(os.environ.get('PV_SIZE', '420'))):
    scn = bpy.context.scene
    for o in scn.objects:
        o.hide_render = o not in objs
    scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(os.environ.get('PV_S', '24')); scn.cycles.use_denoising = False
    if scn.world is None: scn.world = bpy.data.worlds.new('w')
    scn.world.use_nodes = True; bg = scn.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.22, .22, .3, 1); bg.inputs[1].default_value = .9
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scn.collection.objects.link(sun)
    sun.data.energy = 3.2; sun.data.angle = .2; sun.rotation_euler = (math.radians(50), 0, math.radians(150))
    scn.view_settings.view_transform = 'Standard'
    scn.render.film_transparent = False
    scn.render.resolution_x = scn.render.resolution_y = size
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scn.collection.objects.link(cam); scn.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.9
    tgt = Vector((0, .1, 1.05))
    for nm, yaw, pit in (('back', 180, 8), ('side', 90, 5), ('q', 140, 14), ('front', 0, 5), ('top', 180, 60), ('backc', 180, 10)):
        a, b = math.radians(yaw), math.radians(pit)
        d = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)))
        cam.data.ortho_scale = 1.3 if nm == 'backc' else 2.9
        cam.location = tgt + d * 6 + (Vector((0, 0, -.05)) if nm == 'backc' else Vector())
        cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
        scn.render.filepath = os.path.join(out, f'pv_{nm}.png'); bpy.ops.render.render(write_still=True)
