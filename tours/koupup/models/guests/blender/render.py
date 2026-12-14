# Renders a design sheet's views of a built character: blender -b <char.blend> -P render.py -- <outprefix> [views]
import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
out = args[0]
views = args[1].split(',') if len(args) > 1 else ['front', 'three', 'side', 'back', 'face', 'face3']
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
import os; sc.eevee.taa_render_samples = int(os.environ.get('SAMPLES', 64))
sc.eevee.use_gtao = True
sc.eevee.use_soft_shadows = True
sc.eevee.shadow_cube_size = '2048'
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.45
sc.render.film_transparent = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.82, 0.80, 0.78, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
# floor
bpy.ops.mesh.primitive_plane_add(size=20)
fl = bpy.context.object
m = bpy.data.materials.new('floor'); m.use_nodes = True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.75, 0.73, 0.70, 1)
fl.data.materials.append(m)
def light(name, loc, energy, size, col=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.size = size; d.color = col
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
H = max((o.matrix_world @ Vector(c)).z for o in sc.objects if o.type == 'MESH' and o.name != fl.name for c in o.bound_box)
light('key', (1.5, -2.5, 2.3), 260, 1.5, (1, 0.96, 0.9))
light('fill', (-2.4, -1.8, 1.5), 110, 2.5, (0.9, 0.95, 1))
light('rim', (-0.6, 2.6, 2.6), 320, 1.2)
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
eye_z = H - 0.11
for v in views:
    face = v.startswith('face')
    ang = {'front': 0, 'three': 35, 'side': 90, 'back': 180, 'face': 0, 'face3': 30}[v]
    a = math.radians(ang)
    if face:
        cam_d.lens = 85; dist = 0.95; tgt = Vector((0, 0, eye_z - 0.03))
        sc.render.resolution_x, sc.render.resolution_y = 900, 1100
    else:
        cam_d.lens = 50; dist = 4.4; tgt = Vector((0, 0, H * 0.5))
        sc.render.resolution_x, sc.render.resolution_y = 700, 1400
    # the character faces −Y in Blender (MakeHuman's +Z front)
    cam.location = tgt + Vector((math.sin(a) * dist, -math.cos(a) * dist, 0.05 if face else 0.1))
    cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{out}_{v}.png'
    bpy.ops.render.render(write_still=True)
