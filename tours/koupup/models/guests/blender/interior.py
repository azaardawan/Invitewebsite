# The architect's work on his screen: a living room, rendered (blender -b -P interior.py -- out.png)
import bpy, sys, math
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = 48
sc.eevee.use_gtao = True; sc.eevee.gtao_distance = 1.2
sc.eevee.use_soft_shadows = True
sc.eevee.use_ssr = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.8
sc.render.resolution_x, sc.render.resolution_y = 1280, 800
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.85, 1.0, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.2
def mat(name, col, rough=0.6, metal=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 6
    return m
def box(loc, size, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = [s / 2 for s in size]
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4
        bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
oak = mat('oak', (0.55, 0.36, 0.2), 0.45); wall = mat('wall', (0.92, 0.9, 0.86), 0.9)
linen = mat('linen', (0.78, 0.74, 0.66), 0.95); terr = mat('terra', (0.62, 0.3, 0.2), 0.9)
black = mat('black', (0.03, 0.03, 0.03), 0.4, 0.6); green = mat('leaf', (0.12, 0.3, 0.1), 0.6)
rug = mat('rug', (0.45, 0.42, 0.38), 1.0); glass = mat('glass', (0.9, 0.95, 1), 0.0)
concrete = mat('concrete', (0.5, 0.5, 0.48), 0.8)
# floor (oak planks), walls, a ceiling with a slot of light
for i in range(-10, 11):
    p = box((i * 0.22, 0, -0.01), (0.215, 10, 0.02), oak); p.rotation_euler.z = 0
box((0, 3.0, 1.5), (10, 0.1, 3.0), wall)                 # back wall
box((-3.2, 0, 1.5), (0.1, 10, 3.0), wall)                # left wall
box((0, 0, 3.0), (10, 10, 0.1), wall)                    # ceiling
# the window wall on the right: tall glazing with black mullions
for z in (0.0, 2.9):
    box((3.2, 0.5, z), (0.12, 5, 0.1), black)
for y in (-2, -0.75, 0.5, 1.75, 3.0):
    box((3.2, y, 1.45), (0.12, 0.07, 2.9), black)
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 7; sun.angle = 0.05; sun.color = (1, 0.93, 0.82)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(48), 0, math.radians(100))
area = bpy.data.lights.new('sky', 'AREA'); area.energy = 500; area.size = 4; area.color = (0.85, 0.92, 1)
ao = bpy.data.objects.new('sky', area); sc.collection.objects.link(ao); ao.location = (4.5, 0.5, 1.6); ao.rotation_euler = (0, math.radians(-90), 0)
# rug, sofa (linen, low, deep), armchair, coffee table, shelves, a plant, a pendant
box((0.2, 0.6, 0.005), (3.0, 2.2, 0.01), rug)
box((0.0, 2.3, 0.22), (2.6, 0.95, 0.34), linen, 0.06)
box((0.0, 2.68, 0.55), (2.6, 0.22, 0.55), linen, 0.08)
for x in (-1.2, 1.2): box((x, 2.3, 0.4), (0.22, 0.95, 0.4), linen, 0.07)
for x in (-0.6, 0.6): box((x, 2.25, 0.46), (1.15, 0.8, 0.14), linen, 0.06)
box((0.1, 0.9, 0.34), (1.2, 0.7, 0.05), oak, 0.01)
for x in (-0.4, 0.6):
    for y in (0.65, 1.15): box((x, y, 0.16), (0.04, 0.04, 0.32), black)
box((1.9, 0.3, 0.35), (0.85, 0.85, 0.3), terr, 0.08)
box((1.9, 0.62, 0.7), (0.85, 0.2, 0.5), terr, 0.08)
for k in range(4): box((-3.05, 0.8, 0.6 + k * 0.45), (0.3, 1.6, 0.03), oak)
for k, c in enumerate([(0.7, 0.2, 0.15), (0.2, 0.3, 0.5), (0.85, 0.8, 0.7), (0.3, 0.45, 0.3)]):
    box((-3.0, 0.2 + k * 0.12, 0.76), (0.2, 0.08, 0.28), mat(f'bk{k}', c, 0.8))
bpy.ops.mesh.primitive_cylinder_add(radius=0.2, depth=0.45, location=(2.5, 2.3, 0.225)); bpy.context.object.data.materials.append(concrete)
for k in range(14):
    a = k * 2.4
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, location=(2.5 + 0.18 * math.cos(a), 2.3 + 0.18 * math.sin(a), 0.75 + 0.05 * k))
    o = bpy.context.object; o.scale = (1, 0.35, 0.12); o.rotation_euler = (0.6, 0.3 * k, a); o.data.materials.append(green)
bpy.ops.mesh.primitive_cone_add(radius1=0.28, radius2=0.04, depth=0.25, location=(0.1, 0.9, 2.25)); bpy.context.object.data.materials.append(black)
box((0.1, 0.9, 2.65), (0.01, 0.01, 0.7), black)
lamp = bpy.data.lights.new('lamp', 'POINT'); lamp.energy = 60; lamp.color = (1, 0.8, 0.55)
lo = bpy.data.objects.new('lamp', lamp); sc.collection.objects.link(lo); lo.location = (0.1, 0.9, 2.05)
art = mat('art', (0.85, 0.55, 0.3), 0.8)
box((0.0, 2.94, 1.75), (1.3, 0.03, 0.85), black)
box((0.0, 2.92, 1.75), (1.2, 0.03, 0.75), mat('canvas', (0.93, 0.9, 0.84), 0.9))
box((-0.25, 2.9, 1.7), (0.45, 0.02, 0.45), art)
box((0.25, 2.9, 1.82), (0.3, 0.02, 0.3), mat('art2', (0.2, 0.3, 0.4), 0.8))
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 22
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (-1.6, -2.6, 1.45)
cam.rotation_euler = (Vector((0.5, 1.6, 0.8)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
