# Lays the props out on a walnut table top and renders them: blender -b props.blend -P propsheet.py -- out
import bpy, sys, math
from mathutils import Vector, Euler
out = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 64; sc.eevee.use_gtao = True; sc.eevee.use_soft_shadows = True
sc.eevee.use_ssr = True; sc.eevee.shadow_cube_size = '2048'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.88, 0.85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.22
bpy.ops.mesh.primitive_plane_add(size=3); t = bpy.context.object
m = bpy.data.materials.new('walnut'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.5, 40, 2.5)
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 8; nz.inputs['Distortion'].default_value = 1.5
nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[1].position = 0.7
ramp.color_ramp.elements[0].color = (0.07, 0.035, 0.018, 1); ramp.color_ramp.elements[1].color = (0.2, 0.1, 0.05, 1)
nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.3
t.data.materials.append(m)
O = bpy.data.objects
def put(n, x, y, rz=0, z=0, rx=0, ry=0):
    o = O[n]; o.location = (x, y, z); o.rotation_euler = (rx, ry, math.radians(rz))
put('laptopA', -0.42, 0.15, 8); put('notebookA', -0.05, -0.05, -12); put('penA', 0.1, -0.12, 40, 0.0105, math.pi / 2)
put('laptopM', 0.38, 0.2, -6); put('mouseM', 0.6, -0.02, -10); put('notepadM', 0.3, -0.18, 6); put('penM', 0.42, -0.2, -30, 0.0145, math.pi / 2)
put('bookA', -0.68, -0.22, 15); put('bookC', -0.68, -0.22, 5, 0.04); put('bookB', 0.75, 0.42, -20)
for n in ('laptopB', 'notebookB', 'penB'): O[n].location.z = -5
def light(name, loc, e, s, col=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = e; d.size = s; d.color = col
    o = O.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-0.8, -0.6, 1.4), 90, 1.0, (1, 0.95, 0.88)); light('fill', (1.2, -0.8, 1.0), 50, 1.5, (0.9, 0.95, 1))
cd = bpy.data.cameras.new('c'); cam = O.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, loc, tgt, lens, rx=1600, ry=1000):
    cd.lens = lens; cam.location = loc
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.render.filepath = f'{out}_{name}.png'; bpy.ops.render.render(write_still=True)
shot('all', (0.0, -1.25, 0.85), (0.0, 0.05, 0.03), 38)
shot('doctor', (-0.3, -0.55, 0.38), (-0.3, 0.07, 0.06), 40)
shot('architect', (0.45, -0.5, 0.36), (0.45, 0.07, 0.06), 40)
