"""KOUP's Christmas tree and its gifts, modelled in Blender after the owner's scan (2026-12-08: "make something exactly
like this in blender first and make sure all assets are correct because my scan is a bit messy").

What the scan shows, built clean: a flocked fir (green branches, their tops white with snow) about 1.75 m to its tip,
full of warm fairy lights, red and gold baubles, a red glitter year sign with a gold one behind it on top and a red
bow; a red skirt with a white trim; ten wrapped gifts in two rows round the front (red with white prints, white with
red trees, sage with white sprigs, dark green with wreaths, one copper). Built at the scan's size, in metres, the trunk on
the origin, the gifts towards -Y (the front; +Z in the glTF).


    python3 tours/koupup/models/tree/make_textures.py     # the wrapping papers and the sprigs (once)
    blender -b --factory-startup -P tours/koupup/models/tree/make_tree.py
writes tours/koupup/models/tree/christmas_tree.blend (to open and change in Blender) and tours/koupup/models/tree_gifts.glb
(what the café's build loads). Everything is random from fixed seeds, so the same file comes out every time.
"""
import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
YEAR = '2027'  # the topper's year sign

# ---- the tree's shape (metres) ----
TIP = 1.74  # the leader's tip (the topper stands on it)
LOW = 0.30  # the lowest branches
R_LOW = 0.56  # their reach


def reach(z):
    """How far the branches reach at height z: a fir's slightly rounded cone."""
    t = (z - LOW) / (TIP - LOW)
    return R_LOW * (1 - t) ** 0.95


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
coll = scene.collection


# ---- materials ----
def material(name, colour=(1, 1, 1), metal=0.0, rough=0.6, emit=None, emit_strength=1.0, image=None, vcol=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*colour, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1)
        p.inputs['Emission Strength'].default_value = emit_strength
    if image:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(os.path.join(HERE, image))
        nt.links.new(tex.outputs['Color'], p.inputs['Base Color'])
    if vcol:  # the corners' colours multiply the picture (glTF: COLOR_0 x baseColorTexture)
        a = nt.nodes.new('ShaderNodeVertexColor')
        a.layer_name = 'Col'
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        nt.links.new(tex.outputs['Color'], mix.inputs['A'])
        nt.links.new(a.outputs['Color'], mix.inputs['B'])
        nt.links.new(mix.outputs['Result'], p.inputs['Base Color'])
        nt.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
        m.blend_method = 'CLIP'
        m.alpha_threshold = 0.5
        m.use_backface_culling = False
    return m


M = {
    'needles': material('tree_needles', rough=0.85, image='sprigs.png', vcol=True),
    'inside': material('tree_inside', (0.05, 0.09, 0.06), rough=0.95, emit=(0.9, 0.55, 0.2), emit_strength=0.12),
    'trunk': material('tree_trunk', (0.24, 0.15, 0.08), rough=0.9),
    'light': material('fairy_light', (1.0, 0.86, 0.55), emit=(1.0, 0.78, 0.42), emit_strength=2.5),
    'red': material('bauble_red', (0.62, 0.03, 0.04), metal=0.35, rough=0.22),
    'gold': material('bauble_gold', (0.86, 0.62, 0.22), metal=0.85, rough=0.3),
    'cap': material('bauble_cap', (0.78, 0.66, 0.4), metal=0.9, rough=0.35),
    'glitter_red': material('glitter_red', (0.7, 0.06, 0.07), metal=0.5, rough=0.45),
    'glitter_gold': material('glitter_gold', (0.93, 0.76, 0.3), metal=0.6, rough=0.4),
    'ribbon': material('ribbon_red', (0.6, 0.04, 0.05), metal=0.15, rough=0.35),
    'skirt': material('skirt_red', (0.5, 0.035, 0.045), rough=0.95),
    'fur': material('skirt_trim', (0.93, 0.92, 0.9), rough=1.0),
}
WRAPS = {k: material(f'wrap_{k}', rough=0.7, image=f'wrap_{k}.png') for k in ['red_print', 'white_trees', 'sage', 'dark_green', 'copper']}


def obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


# ---- the branches: flocked fir sprigs (pictures of needles on small cards) along drooping branches ----
random.seed(11)


def light_points():
    # spirals of lights round the tree, close under the branches' surface, like a string wound round it
    random.seed(5)
    pts = []
    turns, per_turn = 13, 32
    for k in range(turns * per_turn):
        t = k / (turns * per_turn)
        z = LOW - 0.05 + t * (TIP - LOW - 0.05)
        a = k * math.tau / per_turn + random.uniform(-0.08, 0.08)
        r = reach(z) * random.uniform(0.92, 1.04) + 0.02
        pts.append(Vector((r * math.cos(a), r * math.sin(a), z + random.uniform(-0.03, 0.03))))
    return pts


lights = light_points()
random.seed(11)
needles = bmesh.new()
col = needles.loops.layers.color.new('Col')
uvl = needles.loops.layers.uv.new('UVMap')


def shade(p, depth):
    """A card corner's colour (it multiplies the picture): darker deep inside the tree, warm near a light."""
    k = 0.55 + 0.45 * depth
    k *= 0.88 + 0.12 * random.random()
    near = min((p - q).length for q in lights[::2])
    warm = max(0.0, 1 - near / 0.13) * 0.6
    c = [k + (w - k) * warm for w in (1.25, 0.95, 0.55)]
    return (min(c[0], 1), min(c[1], 1), min(c[2], 1), 1)


def card(at, along, length, width, roll, depth):
    """One sprig: a card from `at` along `along`, turned `roll` round it (0 = lying flat, snow up)."""
    x = along.normalized()
    y = Vector((0, 0, 1)).cross(x)
    if y.length < 1e-4:
        y = Vector((0, 1, 0))
    y.normalize()
    z = x.cross(y)
    y = y * math.cos(roll) + z * math.sin(roll)
    row = random.randint(0, 1)
    v0, v1 = 0.5 * row, 0.5 * row + 0.5
    corners = [(at - y * width / 2, (0, v0)), (at + x * length - y * width / 2, (1, v0)),
               (at + x * length + y * width / 2, (1, v1)), (at + y * width / 2, (0, v1))]
    vs = [needles.verts.new(c) for c, _ in corners]
    f = needles.faces.new(vs)
    for loop, (c, uv) in zip(f.loops, corners):
        loop[uvl].uv = uv
        loop[col] = shade(c, depth)


# branches at every height (more low down, where the tree is wider), each a little different, drooping at the end
N_BRANCHES = 1000
heights = []
while len(heights) < N_BRANCHES:
    zz = random.uniform(LOW, TIP - 0.08)
    if random.random() < reach(zz) / R_LOW + 0.1:
        heights.append(zz)
for bi, z0 in enumerate(sorted(heights)):
    R = reach(z0)
    a = bi * 2.39996 + random.uniform(-0.3, 0.3)  # the golden angle: evenly round the trunk
    d = Vector((math.cos(a), math.sin(a), 0))
    length = R * random.uniform(0.82, 1.08) + 0.04
    rise, droop = random.uniform(0.03, 0.08), 0.05 + 0.09 * R
    steps = max(2, int(length / 0.06))
    for s_ in range(steps):
        t0 = 0.12 + 0.88 * s_ / steps
        p = d * (length * t0) + Vector((0, 0, z0 + rise * t0 - droop * t0 * t0))
        along = d + Vector((0, 0, rise - 2 * droop * t0))
        side = Vector((-d.y, d.x, 0))
        L = 0.15 + 0.06 * R + random.uniform(-0.02, 0.02)
        # the main sprig, lying nearly flat, and one each side angled forward
        card(p, along, L, L * 0.7, random.uniform(-0.25, 0.25), t0)
        if t0 > 0.3:
            for sd in (-1, 1):
                if random.random() < 0.85:
                    card(p, along + side * sd * random.uniform(0.6, 1.0) + Vector((0, 0, random.uniform(-0.1, 0.25))),
                         L * 0.85, L * 0.6, random.uniform(-0.4, 0.4), t0)
# the leader: sprigs standing up round the top
for k in range(7):
    a = k * math.tau / 7
    card(Vector((0, 0, TIP - 0.2)), Vector((0.25 * math.cos(a), 0.25 * math.sin(a), 1)), 0.2, 0.09, a, 1)
tree = obj('tree_branches', needles, M['needles'])
tree.data.color_attributes.active_color_index = 0
tree.data.color_attributes.render_color_index = 0

# inside: a dark cone that glows warm (the lights deep in the branches), so no gap shows through
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=R_LOW * 0.78, radius2=0.0, depth=TIP - LOW - 0.05,
                      matrix=Matrix.Translation((0, 0, (TIP + LOW - 0.05) / 2 - 0.02)))
obj('tree_inside', bm, M['inside'])
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.03, radius2=0.02, depth=LOW + 0.1,
                      matrix=Matrix.Translation((0, 0, (LOW + 0.1) / 2)))
obj('tree_trunk', bm, M['trunk'])

# ---- fairy lights ----
bm = bmesh.new()
for p in lights:
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.011, matrix=Matrix.Translation(p))
obj('fairy_lights', bm, M['light'])

# ---- baubles: red and gold, hanging at the branches' ends ----
random.seed(23)
reds, golds, caps = bmesh.new(), bmesh.new(), bmesh.new()
placed = []
tries = 0
while len(placed) < 64 and tries < 8000:
    tries += 1
    zz = random.uniform(LOW + 0.05, TIP - 0.22)
    a = random.uniform(0, math.tau)
    r = reach(zz) * random.uniform(1.0, 1.07) + 0.03
    p = Vector((r * math.cos(a), r * math.sin(a), zz - 0.04))
    size = random.choice((0.03, 0.035, 0.04)) * (1 if zz < 1.2 else 0.8)
    if any((p - q).length < 0.15 for q in placed):
        continue
    placed.append(p)
    target = reds if random.random() < 0.5 else golds
    bmesh.ops.create_uvsphere(target, u_segments=14, v_segments=9, radius=size, matrix=Matrix.Translation(p))
    bmesh.ops.create_cone(caps, cap_ends=True, segments=8, radius1=size * 0.32, radius2=size * 0.32, depth=size * 0.35,
                          matrix=Matrix.Translation(p + Vector((0, 0, size * 1.05))))
for name, b, m in [('baubles_red', reds, 'red'), ('baubles_gold', golds, 'gold'), ('bauble_caps', caps, 'cap')]:
    o = obj(name, b, M[m])
    smooth(o)


# ---- the topper: the year in red glitter, a gold one behind and higher, a red bow and ribbon ----
def year_sign(name, mat, size, at, extrude):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = YEAR
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = extrude * 0.5
    cu.bevel_resolution = 1
    cu.resolution_u = 4
    o = bpy.data.objects.new(name, cu)
    coll.objects.link(o)
    o.location = at
    o.rotation_euler = (math.pi / 2, 0, 0)  # upright, read from the front (-Y)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o.select_set(False)
    o.data.materials.clear()
    o.data.materials.append(mat)
    return o


year_sign('topper_gold', M['glitter_gold'], 0.17, (0, 0.03, TIP + 0.16), 0.006)
year_sign('topper_red', M['glitter_red'], 0.15, (0, -0.02, TIP + 0.06), 0.008)



def tube(points, r, segs=6):
    """A ribbon as a flattened tube along points."""
    out = bmesh.new()
    rings = []
    for i, p in enumerate(points):
        a = points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]
        a.normalize()
        u = a.cross(Vector((0, 0, 1)))
        if u.length < 1e-3:
            u = Vector((1, 0, 0))
        u.normalize()
        w = a.cross(u)
        ring = []
        for k in range(segs):
            t = k * math.tau / segs
            ring.append(out.verts.new(p + u * math.cos(t) * r * 2.2 + w * math.sin(t) * r * 0.4))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(segs):
            out.faces.new([rings[i][k], rings[i][(k + 1) % segs], rings[i + 1][(k + 1) % segs], rings[i + 1][k]])
    return out


ribbon = bmesh.new()
bow_at = Vector((0, -0.045, TIP - 0.035))
for side in (-1, 1):
    loop = [bow_at + Vector((side * (0.04 - 0.04 * math.cos(t)), -0.008 * math.sin(t), 0.025 * math.sin(t))) for t in [k * math.tau / 12 for k in range(13)]]
    part = tube(loop, 0.008)
    part.to_mesh(tmp := bpy.data.meshes.new('tmp'))
    part.free()
    ribbon.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
o = obj('topper_ribbon', ribbon, M['ribbon'])
smooth(o)

# ---- the skirt: red, gently folded, with a white trim ----
bm = bmesh.new()
R_SKIRT = 0.58
rings, segs = 8, 48
centre = bm.verts.new((0, 0, 0.012))
prev = None
grid = []
for i in range(1, rings + 1):
    r = R_SKIRT * i / rings
    ring = []
    for k in range(segs):
        t = k * math.tau / segs
        fold = 0.012 * math.sin(t * 9) * (i / rings) ** 2
        ring.append(bm.verts.new((r * math.cos(t), r * math.sin(t), 0.004 + 0.008 * (1 - i / rings) + max(0, fold))))
    grid.append(ring)
for k in range(segs):
    bm.faces.new([centre, grid[0][k], grid[0][(k + 1) % segs]])
for i in range(rings - 1):
    for k in range(segs):
        bm.faces.new([grid[i][k], grid[i + 1][k], grid[i + 1][(k + 1) % segs], grid[i][(k + 1) % segs]])
o = obj('tree_skirt', bm, M['skirt'])
smooth(o)
bpy.ops.mesh.primitive_torus_add(major_radius=R_SKIRT, minor_radius=0.022, major_segments=64, minor_segments=8,
                                 location=(0, 0, 0.018))
trim = bpy.context.active_object
trim.name = 'tree_skirt_trim'
trim.scale = (1, 1, 0.7)
trim.data.materials.append(M['fur'])
smooth(trim)


# ---- the gifts ----
def gift(name, wrap, w, d, h, angle_deg, r, z=0.0, yaw_jitter=0.0, tilt=0.0):
    """A wrapped box (its edges slightly rounded), its paper's pattern at its real size (a tile per 35 cm)."""
    a = math.radians(angle_deg)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.006, segments=2, affect='EDGES')
    uv = bm.loops.layers.uv.new('UVMap')
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            p = loop.vert.co
            u, v = [(p.y, p.z), (p.x, p.z), (p.x, p.y)][ax]
            loop[uv].uv = (u / 0.35 + 0.37 * ax, v / 0.35 + 0.21 * ax)
    o = obj(name, bm, WRAPS[wrap])
    o.location = (r * math.cos(a), r * math.sin(a), z + h / 2)
    o.rotation_euler = (tilt, 0, a + math.pi / 2 + math.radians(yaw_jitter))
    return o


# front is -Y (angle -90). Front row on the floor, a taller row behind it, one box lying on top, one at the back.
GIFTS = [
    ('gift_01', 'dark_green', 0.30, 0.28, 0.24, -38, 0.50, 0, 8),
    ('gift_02', 'white_trees', 0.38, 0.27, 0.23, -84, 0.50, 0, -6),
    ('gift_03', 'dark_green', 0.25, 0.25, 0.22, -130, 0.49, 0, 12),
    ('gift_04', 'red_print', 0.30, 0.24, 0.26, -172, 0.50, 0, -10),
    ('gift_05', 'white_trees', 0.30, 0.25, 0.21, 2, 0.45, 0, 15),
    ('gift_06', 'red_print', 0.26, 0.22, 0.36, -40, 0.24, 0, 5),
    ('gift_07', 'sage', 0.24, 0.23, 0.33, -100, 0.24, 0, -8),
    ('gift_08', 'red_print', 0.25, 0.22, 0.31, -160, 0.24, 0, 10),
    ('gift_09', 'white_trees', 0.30, 0.22, 0.11, -86, 0.47, 0.23, 14),
    ('gift_10', 'copper', 0.24, 0.20, 0.20, 140, 0.36, 0, 0),
]
for g in GIFTS:
    gift(*g)

# a check that no two boxes stand in each other (their footprints as circles inside the boxes)
foot = [(Vector((g[6] * math.cos(math.radians(g[5])), g[6] * math.sin(math.radians(g[5])))), min(g[2], g[3]) / 2, g[7]) for g in GIFTS]
for i in range(len(foot)):
    for j in range(i + 1, len(foot)):
        (p, r1, z1), (q, r2, z2) = foot[i], foot[j]
        if z1 == z2 and (p - q).length < r1 + r2 - 0.005:
            print(f'gifts overlap: {GIFTS[i][0]} and {GIFTS[j][0]} ({(p - q).length:.3f} < {r1 + r2:.3f})')

# ---- save the Blender file and the model for the café ----
bpy.context.preferences.filepaths.save_version = 0  # no .blend1 backup next to it
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'christmas_tree.blend'), compress=True)
for o in coll.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=os.path.join(os.path.dirname(HERE), 'tree_gifts.glb'),
    export_format='GLB',
    export_image_format='JPEG',
    export_yup=True,
    export_apply=True,
    export_colors=True,
)
tris = sum(len(p.vertices) - 2 for o in coll.objects if o.type == 'MESH' for p in o.data.polygons)
print(f'tree_gifts: {len(coll.objects)} parts, {tris} triangles')
for o in coll.objects:
    if o.type == 'MESH':
        print(f'  {o.name}: {sum(len(p.vertices) - 2 for p in o.data.polygons)}')
