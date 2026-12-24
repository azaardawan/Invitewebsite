"""A room of the museum for two (#35), from the owner's Blender file to the web.

  <python with bpy> -I scripts/museum/room.py <room.blend> <1|2|...> <out folder> [samples]
  ONLY=floor in front of it: the floor alone, first. ONLY=Door: only the doors again, into the baked folder.

The designer's light, materials and look (Cycles, AgX) are baked: small faces keep their colour at each corner, the floor is
one picture taken from above, big plain walls one atlas. What nobody walking in the room can see is left out. Writes
NN.npz and pictures; pack.py makes the .glb and .webp files of `themes/museum-for-two/v1/assets/models/rooms`.
Scripts inside the .blend are never run.
"""
import json, os, random, sys, time
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOMS = {
    1: dict(
        floor=dict(size=(12.2, 11.9), px=1536, top=.03),
        floor_only=['Orange petals', 'Peach petals', 'Subfloor', 'Apricot limestone', 'Shell limestone'],
        drop=['Names ', 'Ticket threshold'],
        atlas=['S01_Court_Shell'], atlas_px=2048,
        tiles=['Orange-blossom wainscot', 'Glazed edging'],
        parts={'DoorL': 'S01_Court_DoorL', 'DoorR': 'S01_Court_DoorR'},
        named={'Water': ['Water mirror'], 'Jets': ['Water jets', 'Light glints'], 'Glass': ['laminated glass'],
               'Fan': ['Blood orange', 'Milk glass', 'Coral glass', 'Clementine']},
        beyond=['Stair wall', 'One marble flight', 'Nosing and rails'],
        long={'': .45, 'Cove': .3, 'Water mirror': .16, 'One marble': .4, 'Inset': .3, 'laminated glass': 2},
        thin={'Foliage': .34, 'Light glints': .2, 'Water jets': .16, 'White petals': .25, 'Stamens': .2, 'Sweet orange': .55, 'Sour orange': .55, 'Branches': .4,
              'Palm relief': .36, 'Pistils': .25, 'Pearl trim': .25, 'Carved shafts': .45, 'Carved petals': .5, 'Sunburst': .7, 'brass': .7, 'Lines': .6, 'Cobalt urns': .5, 'rails': .5},
        eyes=[(x, y, z) for x in (-5.2, -3.3, -1.7, 0, 1.7, 3.3, 5.2) for y in (-5.2, -2.4, 0, 2.4, 4.8) for z in (1.1, 2.1, 3.1)]
        + [(0, y, z) for y in (6.6, 8, 9.2) for z in (1.6, 2.4)],
    ),
    2: dict(
        floor=dict(size=(8.4, 6.3), px=1536, top=.03),
        floor_only=['Joint shadow', 'Bookmatched', 'Ebony banding', 'Brass stringing', 'Walk to the painting'],
        drop=['Editable portrait title', 'Replace this canvas'],
        atlas=[], tiles=['Raised velvet irises'],
        parts={'DoorL': 'S02_West_L', 'DoorR': 'S02_West_R', 'InL': 'S02_East_L', 'InR': 'S02_East_R'},
        named={'Lamps': ['Frosted strips'], 'South': ['South   /']},
        beyond=['Plaster return', 'Connecting landing', 'Inlaid line', 'Wainscot', 'Return trim', 'Landing lanterns'],
        long={'': .4, 'Raised velvet': .17, 'Fig plaster': .4, 'Mulberry': .14},
        thin={'Pearls and slips': .5, 'Laurel frieze': .85, 'Tacks': .4, 'Rods': .6, 'Lip and': .5, 'Gilt ribs': .5, 'Sconce details': .5, 'Iris': .7},
        eyes=[(x, y, z) for x in (-3.8, -2, 0, 2, 3.8) for y in (-2.9, -1.4, .2, 1.6) for z in (1, 1.8, 2.8)]
        + [(x, y, 1.6) for x in (-5, -6, -7, -8, 5, 6) for y in (-.4, .4)],
    ),
    3: dict(
        # The octagon and its two passages; the stair goes down beside them.
        floor=dict(size=(13.8, 9.8), px=2048, top=.03, low=-.03,
                   shape=[[(4.9, -2.03), (4.9, 2.03), (2.03, 4.9), (-2.03, 4.9), (-4.9, 2.03), (-4.9, -2.03), (-2.03, -4.9), (2.03, -4.9)],
                          [(-6.881, -1.1), (-4.85, -1.1), (-4.85, 1.1), (-6.881, 1.1)], [(4.85, -1.1), (6.8, -1.1), (6.8, 1.1), (4.85, 1.1)]]),
        floor_only=['Stone bed', 'Glass green inlay', 'Midnight lines', 'Spokes of marble', 'Sea glass facets', 'Milky white', 'Fine bronze stringing'],
        gone=['The visitors', 'Match ', 'Carving 0', 'Carving 2', 'Passport demonstration', 'Plinth title', 'Optional date', 'Guided path'],
        # The statue is the customer's own couple: here only for its shadow. The silk moves: `silk` below.
        drop=['Carving 1', 'S03_Marble_Drape', 'Silk border', 'Sliders'],
        atlas=['S03_Marble_Shell', 'Carved recess', 'Landing and well', 'Twenty four treads', 'Onyx • shadow course'], atlas_px=3072,
        tiles=[],
        parts={'DoorL': 'S03_Marble_DoorL', 'DoorR': 'S03_Marble_DoorR', 'Tassel': '03   /   Pull tassel'},
        pivots={'Cord': (1.597, -.658, 3.8685)},
        named={'Cord': ['Braided cord'], 'Lamps': ['Passage lanterns']},
        beyond=['Metal • thresholds', 'Landing edges', 'Balusters', 'Stair vault', 'Threshold markers'],
        long={'': .4, 'Moonstone': .13, 'Dedicatory': .14, 'Limestone': .5, 'Stair vault': .4, 'Skylight': .5},
        thin={'Rings and astragal': .2, 'Limestone •': .6, 'Reed capitals': .5, 'Tracing in bronze': .4, 'Etching': .4, 'Reeded onyx': .8, 'Carved limestone': .7, 'Bronze sun': .4,
              'Leaded divisions': .3, 'Meridians': .4, 'Highlights': .25, 'Cranes': .3, 'Sun disc': .4, 'Unveiling rail': .5, 'Suspension': .4, 'Metal •': .5, 'Lit corner': .6, 'Passage lanterns': .5, 'Folded pinions': .8},
        eyes=[(x, y, z) for x in (-4, -2.6, -1.3, 0, 1.3, 2.6, 4) for y in (-4, -2.6, 0, 2.6, 4) for z in (1.1, 2, 3.1) if 2 < (x * x + y * y) ** .5 < 4.6]
        + [(x, y, 1.6) for x in (-5, -6, -6.8, 5, 6) for y in (-.5, .5)] + [(-7.6, -.3, 1.2), (-8.2, -1, .9), (-8.2, -1.8, .7), (-7.4, -2.6, .3), (-6.4, -2.7, -.3)],
        clip={'Stair vault': ((-4.98, 0, 0), (-1, 0, 0)), 'Recessed rails': ((-6.87, 0, 0), (1, 0, 0))},
        silk=dict(centre=.255, x=130, y=30),
    ),
    4: dict(
        # The hall between two tunnels: in by the stairs' (left), out by the footprint gate (right).
        floor=dict(size=(20.4, 10.7), px=2560, top=.03, shape=[[(-8.95, -5.35), (8.95, -5.35), (8.95, 5.35), (-8.95, 5.35)]]
                   + [[(a, -3.25), (b, -3.25), (b, -.65), (a, -.65)] for a, b in ((-10.2, -8.95), (8.95, 10.2))]),
        floor_only=['Honed basalt', 'Polished slate', 'Walk edge inlay'],
        # The prints come up as the two walk (`prints` in engine/baked.ts): shapes of their own, their light not in the floor.
        raised=['Track light', 'Inlaid cast', 'Vestibule   /   Trail'], unseen=['Door L', 'Door R'],
        gone=['Passport demonstration', '04    /    Collection', '04   /   Collection', 'S04_Fossil_Names', 'S04_Fossil_Origin', 'S04_Fossil_Caption'],
        set={'04   /   Footprint and gate': dict(follow=0., read=1., stamp=0., open_gate=0.)},
        drop=[],
        atlas=['backlit resin', 'Relief   /', 'Rex island • 04', 'Vestibule   /   Passage'], atlas_px=3072,
        tiles=[],
        parts={'DoorL': 'S04_Fossil_DoorL', 'DoorR': 'S04_Fossil_DoorR'},
        named={'Prints': ['Track light', 'Vestibule   /   Trail'], 'Casts': ['Inlaid cast'], 'Plaque': ['Plaque   /'], 'South': ['South wall', 'South backing']},
        beyond=['Vestibule', 'Handoff'] + [f'.00{i}' for i in range(3, 9)],
        long={'': .45, 'S04_Fossil_Shell': 1.2, 'South backing': 1.2, 'Crown': .5, 'Hub': .06, 'Masonry': .3, 'Rex island': .3, 'Panel': .25, 'Resin': .2, 'Track light': 9, 'Trail': 9, 'Inlaid cast': 9, 'Fossil': .3},
        fans=['Hub'],
        thin={'Skull   /': .13, 'Mandible': .17, 'crowns': .5, 'Pelvic': .22, 'forty-two': .24, 'dorsal vertebrae': .6, 'cervical': .65, 'ribs and gastralia': .5,
              'femur': .4, 'scapula': .4, 'phalanges': .5, 'Growth ribs.00': .08, 'Growth ribs': .15, 'Matrix.00': .1, 'Matrix': .3, 'Mouth': .3, 'Rays': .45,
              'fern silhouettes': .4, 'Amber aperture': .25, 'Recess lip': .5, 'edge light': .5, 'Vestibule   /   Ribs': .7, 'Lanterns': .7, 'Strips': .7, 'Pins and trim': .4,
              'mounts and pins': .6, 'Brass collars': .4},
        eye=(1, -3, 1.7),
        eyes=[(x, y, z) for x in (-8, -4.5, -1, 2.4, 5, 8) for y in (-4, -2) for z in (1.3, 2.8, 4.6)]
        + [(s * x, y, z) for s in (-1, 1) for x, y, z in ((5.4, -1.2, 1.6), (7.4, -2.7, .7), (7.4, -1.2, 3.1), (7.9, -3.3, 1.6))]
        + [(-7.6, 1.6, 1.8), (6.6, 1.8, 1.8), (-5, -3.4, .45), (-1.5, -3.8, .45), (2.1, -4.1, .45), (5.6, -2.4, .45)] + [(x, -1.95, 1.7) for x in (-12, -10, 9.8, 11.5, 14)],
    ),
}

blend, number, out = sys.argv[-4:-1] if sys.argv[-1].isdigit() and sys.argv[-2].count('/') else sys.argv[-3:]
samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() and sys.argv[-2].count('/') else 256
number = int(number)
cfg = ROOMS[number]
os.makedirs(out, exist_ok=True)
started = time.time()
say = lambda *a: print(f'{time.time() - started:6.1f}s', *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=blend, use_scripts=False, load_ui=False)
sc = bpy.context.scene
random.seed(4)
hit = lambda name, keys: any(k in name for k in keys)

# The couple stands wherever the guest leads them: never baked in.
for o in list(sc.objects):
    if any(m.type == 'ARMATURE' for m in o.modifiers) or 'folded lap' in o.name or o.type == 'ARMATURE':
        bpy.data.objects.remove(o, do_unlink=True)
for o in list(sc.objects):
    if hit(o.name, cfg.get('gone', [])): bpy.data.objects.remove(o, do_unlink=True)
# The designer's own controls, and what they drive.
for name, values in cfg.get('set', {}).items():
    o = bpy.data.objects[name]
    o.animation_data_clear()
    for k, v in values.items(): o[k] = v
    o.update_tag()
bpy.context.view_layer.update()
sc.render.use_compositing = False
sc.render.use_simplify = False
cy = sc.cycles
cy.device = 'CPU'
cy.use_adaptive_sampling = False
cy.max_bounces = 5
cy.diffuse_bounces = 4
cy.glossy_bounces = 3
cy.sample_clamp_indirect = 3
say('open', len(sc.objects))

def picture(cam, w, h, path, n=160):
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    cy.samples, cy.use_denoising = n, True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

if number == 1:
    # The stair's own walls: the design ends at its rails.
    from math import cos, pi, sin
    for r in (5.12, 8.36):
        at = [(6.747 + r * cos(pi + .02 - i * .042), 6.285 + r * sin(pi + .02 - i * .042)) for i in range(15)]
        me = bpy.data.meshes.new('Stair wall')
        me.from_pydata([(x, y, z) for x, y in at for z in (-.05, 1.2, 2.5, 4.4)], [], [(i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k) for i in range(14) for k in range(3)])
        me.materials.append(bpy.data.materials['Seville plaster   /   recessed clay'])
        sc.collection.objects.link(bpy.data.objects.new('Stair wall', me))
    l = bpy.data.lights.new('Stair sky', 'AREA')
    l.energy, l.size, l.color = 130, 2.6, (1, .86, .68)
    o = bpy.data.objects.new('Stair sky', l)
    o.location = (1.2, 9, 5.5)
    sc.collection.objects.link(o)

# ---- the floor, from above, under everything that stands on it ----
f = cfg['floor']
cd = bpy.data.cameras.new('above')
cam = bpy.data.objects.new('above', cd)
sc.collection.objects.link(cam)
cd.type, cd.ortho_scale = 'ORTHO', max(f['size'])
cd.sensor_fit = 'HORIZONTAL' if f['size'][0] >= f['size'][1] else 'VERTICAL'
cam.location = (0, 0, 3)
cd.clip_start, cd.clip_end = 3 - f['top'] - .06, 9
draft = samples < 64
k = (512 if draft else f['px']) / max(f['size'])
if 'floor' in os.environ.get('ONLY', ''):
    for x in sc.objects:
        if hit(x.name, cfg.get('raised', [])): x.hide_render = True
        if hit(x.name, cfg.get('unseen', [])): x.hide_render = True
    picture(cam, round(f['size'][0] * k), round(f['size'][1] * k), f'{out}/floor.png', 12 if draft else 28)
    say('floor')
    # In a run of its own: after a picture, the first shape baked comes out black.
    sys.exit()

# ---- thinner shapes ----
dg = bpy.context.evaluated_depsgraph_get()
class Piece: pass
pieces = []
for o in sc.objects:
    if o.type != 'MESH' or o.hide_render: continue
    for m in o.modifiers:
        if m.type == 'BEVEL': m.show_render = m.show_viewport = False
bpy.context.view_layer.update()
part_of = {v: k for k, v in cfg['parts'].items()}
for o in list(sc.objects):
    if o.type != 'MESH' or o.hide_render or hit(o.name, cfg['drop']) or hit(o.name, cfg['floor_only']): continue
    p = Piece()
    p.name, p.src = o.name, o
    p.part = part_of.get(o.parent.name) if o.parent else None
    p.part = p.part or next((k for k, v in cfg['named'].items() if hit(o.name, v)), None) or ('Beyond' if hit(o.name, cfg['beyond']) else 'Shell')
    p.kind = 'atlas' if hit(o.name, cfg['atlas']) else 'tile' if hit(o.name, cfg['tiles']) else 'plain'
    thin = next((v for k, v in cfg['thin'].items() if k in o.name), 1)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.transform(o.matrix_world)
    if thin < 1:
        me = bpy.data.meshes.new('t')
        bm.to_mesh(me)
        t = bpy.data.objects.new('t', me)
        sc.collection.objects.link(t)
        d = t.modifiers.new('d', 'DECIMATE')
        d.ratio = thin
        bm.free()
        bm = bmesh.new()
        bm.from_object(t, bpy.context.evaluated_depsgraph_get())
        bpy.data.objects.remove(t)
    # Nothing twice: what lies flat on the floor is in its picture.
    flat = [] if hit(o.name, cfg.get('raised', [])) else [q for q in bm.faces if all(f.get('low', -99) < v.co.z < f['top'] and abs(v.co.x) < f['size'][0] / 2 - .01 and abs(v.co.y) < f['size'][1] / 2 - .01 for v in q.verts)]
    bmesh.ops.delete(bm, geom=flat, context='FACES')
    # What reaches through a wall is cut off there: a point and the way to keep.
    for at, way in (v for k, v in cfg.get('clip', {}).items() if k in o.name):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=at, plane_no=way, clear_inner=True)
    most = .6 if p.kind == 'atlas' else next((v for k, v in cfg['long'].items() if k and k in o.name), cfg['long'][''])
    if hit(o.name, cfg.get('fans', [])): bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for _ in range(7):
        long = [e for e in bm.edges if e.calc_length() > most]
        if not long: break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    p.bm = bm
    pieces.append(p)
say('pieces', len(pieces), sum(len(p.bm.faces) for p in pieces))

# ---- what can be seen from somewhere in the room ----
def tree(ps):
    vs, fs = [], []
    for p in ps:
        n = len(vs)
        p.bm.verts.index_update()
        vs.extend(v.co.copy() for v in p.bm.verts)
        fs.extend([n + v.index for v in q.verts] for q in p.bm.faces)
    return BVHTree.FromPolygons(vs, fs, epsilon=0)
clear = ('Water', 'Jets', 'Glass')
shut = tree([p for p in pieces if p.part not in clear and not p.part.startswith('Door')])
eyes = [Vector(e) for e in cfg['eyes']]
# A door hides itself only: it stands open or closed.
leaf = {k: tree([p for p in pieces if p.part == k]) for k in {p.part for p in pieces} if k.startswith('Door')}
def sees(s, n, first=0, shut=shut):
    """Which of the eyes sees a point on that side of its face (or -1)."""
    for i in range(len(eyes)):
        i = (i + first) % len(eyes)
        way = eyes[i] - s
        if way.dot(n) <= 0: continue
        far = way.length
        way.normalize()
        if shut.ray_cast(s + n * .002 + way * .004, way, far)[0] is None: return i
    return -1
some = os.environ.get('ONLY', '')
pieces = [p for p in pieces if p.part.startswith(some)]
for p in pieces:
    if p.part in clear: continue
    gone, back = [], []
    last = 0
    for q in p.bm.faces:
        c = q.calc_center_median()
        spots = [c] + [v.co.lerp(c, .12) for v in q.verts]
        for side in (1, -1):
            i = next((i for i in (sees(s, q.normal * side, last, leaf.get(p.part, shut)) for s in spots) if i >= 0), -1)
            if i >= 0: break
        if i < 0: gone.append(q)
        else:
            last = i
            if side < 0: back.append(q)
    # A flat face is whole: the other half of one that is seen stays.
    hidden = set(gone)
    for q in list(gone):
        if any(r is not q and r not in hidden and r.normal.dot(q.normal) > .999 for e in q.edges for r in e.link_faces): gone.remove(q)
    # Some shapes were drawn inside out: turned to the room.
    if back: bmesh.ops.reverse_faces(p.bm, faces=back)
    if back: p.bm.normal_update()
    bmesh.ops.delete(p.bm, geom=gone, context='FACES')
say('seen', sum(len(p.bm.faces) for p in pieces))

# ---- the light, at every corner ----
def grade(px):
    """Scene light to the designer's look (AgX, exposure), as shown on a screen."""
    n = len(px)
    w = 1024
    h = -(-n // w)
    im = bpy.data.images.new('g', w, h, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    a = np.ones((w * h, 4), 'f4')
    a[:n, :3] = np.clip(px[:, :3], 0, None)
    im.pixels.foreach_set(a.ravel())
    keep = sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth = 'PNG', 'RGB', '16'
    im.save_render(f'{out}/g.png', scene=sc)
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth = keep
    bpy.data.images.remove(im)
    im = bpy.data.images.load(f'{out}/g.png', check_existing=False)
    im.colorspace_settings.name = 'Non-Color'
    a = np.empty(w * h * 4, 'f4')
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    os.remove(f'{out}/g.png')
    return a.reshape(-1, 4)[:n, :3]

eye = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
sc.collection.objects.link(eye)
eye.location = cfg.get('eye', (0, -1.2, 1.7))
sc.camera = eye
b = sc.render.bake
b.view_from = 'ACTIVE_CAMERA' if os.environ.get('VIEW') == 'camera' else 'ABOVE_SURFACE'
cy.use_denoising = False
mean = {}
def plain(m):
    """A patterned material with its pattern's middle colour in place of the picture; the picture is laid on again in the browser."""
    t = m.node_tree
    im = next(n for n in t.nodes if n.type == 'TEX_IMAGE')
    a = np.array(im.image.pixels[:], 'f4').reshape(-1, 4)
    c = np.where(a[:, :3] <= .04045, a[:, :3] / 12.92, ((a[:, :3] + .055) / 1.055) ** 2.4).mean(0)
    for l in list(im.outputs[0].links):
        s = l.to_socket
        t.links.remove(l)
        if s.type == 'RGBA': s.default_value = (*c, 1)
    mean[m.name] = c.tolist()
for p in pieces:
    if p.kind == 'tile' and p.src.data.materials[0].name not in mean: plain(p.src.data.materials[0])

def probe(p):
    """The piece's faces apart, a hair above it, so that corners in other shapes still see the room."""
    bm = p.bm
    bm.verts.index_update()
    uv = bm.loops.layers.uv.active
    P, N, F, U, M, B = [], [], [], [], [], []
    last = 0
    for q in bm.faces:
        c = q.calc_center_median()
        for l in q.loops:
            P.append(l.vert.co)
            n = l.vert.normal if q.smooth else q.normal
            N.append(n if n.dot(q.normal) > .2 else q.normal)
            F.append(l.vert.co.lerp(c, .1) + q.normal * .0025)
            U.append(l[uv].uv if uv else (0, 0))
            i = 0 if p.part in clear else sees(F[-1], q.normal, last, leaf.get(p.part, shut))
            B.append(i < 0)
            last = max(i, 0)
        M.append(q.material_index)
    p.pos, p.nor, p.uv = np.array(P, 'f4').reshape(-1, 3), np.array(N, 'f4').reshape(-1, 3), np.array(U, 'f4').reshape(-1, 2)
    p.buried = np.array(B)
    n = len(P)
    me = bpy.data.meshes.new('probe')
    me.from_pydata(F, [], [(i, i + 1, i + 2) for i in range(0, n, 3)])
    for m in p.src.data.materials: me.materials.append(m)
    me.polygons.foreach_set('material_index', M)
    me.polygons.foreach_set('use_smooth', [True] * (n // 3))
    me.normals_split_custom_set([tuple(x) for x in p.nor])
    c = me.color_attributes.new('bake', 'FLOAT_COLOR', 'CORNER')
    me.color_attributes.active_color = c
    o = bpy.data.objects.new('probe ' + p.name, me)
    sc.collection.objects.link(o)
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(o, k, False)
    return o

def bake(ps):
    os_ = [probe(p) for p in ps if len(p.bm.faces)]
    ps = [p for p in ps if len(p.bm.faces)]
    if not ps: return
    for o in sc.objects: o.select_set(False)
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active = os_[0]
    cy.samples = samples
    bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
    for p, o in zip(ps, os_):
        a = np.empty(len(o.data.loops) * 4, 'f4')
        o.data.color_attributes['bake'].data.foreach_get('color', a)
        a = a.reshape(-1, 3, 4)[:, :, :3]
        # A corner inside another shape is in the dark: it takes the colour of the face's corners in the open.
        w = (~p.buried).reshape(-1, 3, 1).astype('f4')
        n = w.sum(1, keepdims=True)
        mid = np.where(n > 0, (a * w).sum(1, keepdims=True) / np.maximum(n, 1), a.max(1, keepdims=True))
        p.light = np.where(w > 0, a, mid).reshape(-1, 3)
        bpy.data.objects.remove(o)

doors = [o for o in sc.objects if o.parent and o.parent.name in part_of]
bake([p for p in pieces if p.kind != 'atlas' and p.part != 'Beyond'])
say('corners')
for o in doors: o.hide_render = True
bake([p for p in pieces if p.kind != 'atlas' and p.part == 'Beyond'])
for o in doors: o.hide_render = False
say('beyond')

# ---- the walls' own picture ----
walls = [p for p in pieces if p.kind == 'atlas']
if walls:
    p = walls[0]
    px = 512 if draft else cfg['atlas_px']
    for x in sc.objects: x.select_set(False)
    for q in walls:
        me = bpy.data.meshes.new('walls')
        for l in list(q.bm.loops.layers.uv.values()): q.bm.loops.layers.uv.remove(l)
        q.bm.to_mesh(me)
        for m in q.src.data.materials: me.materials.append(m)
        o = bpy.data.objects.new('walls', me)
        sc.collection.objects.link(o)
        o.select_set(True)
        q.src.hide_render = True
    bpy.context.view_layer.objects.active = o
    if len(walls) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    me = o.data
    for d in doors: d.hide_render = True
    me.uv_layers.new(name='atlas')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.dissolve_limited(angle_limit=.01)
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=.004, area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('atlas', px, px, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    for m in me.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = im
        m.node_tree.nodes.active = n
    b.margin = 6
    cy.samples = max(8, samples // 4)
    bpy.ops.object.bake(type='COMBINED', target='IMAGE_TEXTURES')
    a = np.empty(px * px * 4, 'f4')
    im.pixels.foreach_get(a)
    g = grade(a.reshape(-1, 4)).reshape(px, px, 3)
    np.save(f'{out}/atlas.npy', (g * 65535).astype('u2'))
    me.calc_loop_triangles()
    li = [l for t in me.loop_triangles for l in t.loops]
    p.pos = np.array([me.vertices[me.loops[i].vertex_index].co for i in li], 'f4')
    p.nor = np.repeat(np.array([t.normal for t in me.loop_triangles], 'f4'), 3, 0)
    p.uv = np.array([me.uv_layers['atlas'].data[i].uv for i in li], 'f4')
    p.light = np.ones_like(p.pos)
    for q in walls: q.src.hide_render = False
    for d in doors: d.hide_render = False
    bpy.data.objects.remove(o)
    say('walls', len(li) // 3)

# ---- the silk on its round rail: its light closed and open (engine/silk.ts moves it) ----
if cfg.get('silk') and not some:
    from math import cos, exp, pi, sin
    nx, ny, at = cfg['silk']['x'], cfg['silk']['y'], cfg['silk']['centre']
    def fabric(j, u, t, f):
        # The designer's own cloth (silk.py), closed all the way round behind too.
        z = 4.015 - 3.899 * t
        a0 = -.009 + 1.377 * f + (.22 * exp(-((t - .637) / .256) ** 2) - .122 * t * t) * f
        a = a0 + (pi + (2.152 - pi) * f - a0) * u - .119 * t * (1 - u) * sin(f * pi)
        ph = 26 * pi * u + .128 * sin(t * 6) * sin(10 * u) + .18 * sin(t * 4 + u * 3) * f
        r = 1.481 + (.059 + .016 * t - .016 * f) * sin(ph) + .015 * cos(ph * 2) + .011 * sin(39 * u + 10 * t)
        return (j * r * sin(a), at - r * cos(a), z + t ** 8 * (.022 * cos(ph) + .031 * sin(u * 11 + .36)))
    for o in sc.objects:
        if hit(o.name, ['Silk border', 'Sliders', 'S03_Marble_Drape']): o.hide_render = True
    out_ = []
    for f, inside in ((0, False), (1, False), (1, True)):
        cloth, probes = [], []
        for j in (-1, 1):
            vs = [fabric(j, x / nx, y / ny, f) for x in range(nx + 1) for y in range(ny + 1)]
            fs = [(x * (ny + 1) + y, x * (ny + 1) + y + 1, (x + 1) * (ny + 1) + y + 1, (x + 1) * (ny + 1) + y) for x in range(nx) for y in range(ny)]
            if (j < 0) != inside: fs = [q[::-1] for q in fs]
            me = bpy.data.meshes.new('cloth')
            me.from_pydata(vs, [], fs)
            me.materials.append(bpy.data.materials['Moire   /   juniper'])
            me.polygons.foreach_set('use_smooth', [True] * len(fs))
            me.update()
            o = bpy.data.objects.new('cloth', me)
            sc.collection.objects.link(o)
            cloth.append(o)
            pm = me.copy()
            n = np.empty(len(vs) * 3, 'f4'); pm.vertices.foreach_get('normal', n)
            co = np.array(vs, 'f4').ravel() + n * .004
            pm.vertices.foreach_set('co', co)
            pm.color_attributes.active_color = pm.color_attributes.new('bake', 'FLOAT_COLOR', 'CORNER')
            q = bpy.data.objects.new('cloth probe', pm)
            sc.collection.objects.link(q)
            for k_ in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(q, k_, False)
            probes.append(q)
        for o in sc.objects: o.select_set(False)
        for o in probes: o.select_set(True)
        bpy.context.view_layer.objects.active = probes[0]
        cy.samples = samples
        bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
        for q in probes:
            a = np.empty(len(q.data.loops) * 4, 'f4')
            q.data.color_attributes['bake'].data.foreach_get('color', a)
            at_ = np.empty(len(q.data.loops), 'i4'); q.data.loops.foreach_get('vertex_index', at_)
            m = np.zeros((len(q.data.vertices), 3)); c = np.zeros(len(m))
            np.add.at(m, at_, a.reshape(-1, 4)[:, :3]); np.add.at(c, at_, 1)
            out_.append(grade((m / c[:, None]).astype('f4')).reshape(nx + 1, ny + 1, 3).transpose(1, 0, 2))
        for o in cloth + probes: bpy.data.objects.remove(o)
    np.save(f'{out}/silk.npy', np.concatenate(out_))
    say('silk')

data, info = {}, []
for i, p in enumerate(q for q in pieces if hasattr(q, 'light')):
    m = p.src.data.materials[0].name if p.src.data.materials else ''
    data[f'p{i}'], data[f'n{i}'], data[f'u{i}'], data[f'l{i}'] = p.pos, p.nor, p.uv, p.light
    data[f'c{i}'] = p.light if p.kind == 'atlas' else grade(p.light)
    info.append(dict(name=p.name, part=p.part, kind=p.kind, material=m, mean=mean.get(m), tris=len(p.pos) // 3))
pivots = {k: list(bpy.data.objects[v].matrix_world.translation) for k, v in cfg['parts'].items()} | {k: list(v) for k, v in cfg.get('pivots', {}).items()}
if some:
    old = np.load(f'{out}/room.npz')
    new = {d['name']: i for i, d in enumerate(info)}
    was, fresh, data = json.loads(str(old['info']))['pieces'], data, {}
    for i, d in enumerate(was):
        j = new.get(d['name'])
        for k in 'pnulc': data[f'{k}{i}'] = old[f'{k}{i}'] if j is None else fresh[f'{k}{j}']
    info = [info[new[d['name']]] if d['name'] in new else d for d in was]
np.savez_compressed(f'{out}/room.npz', info=json.dumps(dict(pieces=info, pivots=pivots, floor=cfg['floor']['size'], shape=cfg['floor'].get('shape'))), **data)
say('done', sum(i['tris'] for i in info))
