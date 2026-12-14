# The guests' things, modelled in Blender: a laptop (aluminium, real keys, a hinge, a lit screen), an open notebook
# (hard covers, a page block, an elastic band), a pen with a clip, a mouse and its pad, the architect's notepad and a
# stack of medical books. blender -b -P props.py -- <tex dir> <out.blend> [screen picture for each laptop...]
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
TEX, OUT = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col_props = sc.collection

def mat(name, col=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, img=None, emit=0.0, clear=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = clear
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img))
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if emit:
            nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m

def rounded_box(name, size, r, m, segs=4, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name
    o.scale = [s / 2 for s in size]; bpy.ops.object.transform_apply(scale=True)
    bv = o.modifiers.new('round', 'BEVEL'); bv.width = r; bv.segments = segs; bv.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier='round')
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    return o

def plane_uv(name, w, h, m, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (w / 2, h / 2, 1)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    return o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.object; o.name = name
    return o

def parent(children, p, local=False):
    # local: the children were placed in the parent's own space (the lid's parts, round its hinge)
    for c in children:
        c.parent = p
        c.matrix_parent_inverse = Matrix.Identity(4) if local else p.matrix_world.inverted()

# ---------------- laptop ----------------
def laptop(name, screen_img, shell=(0.75, 0.76, 0.78), open_deg=112):
    alu = mat(f'{name}_alu', shell, 0.42, 1.0)
    keym = mat('keycap', (0.035, 0.035, 0.04), 0.55)
    glassm = mat('screen_glass', (0.01, 0.01, 0.012), 0.08)
    bez = mat('bezel', (0.02, 0.02, 0.022), 0.3)
    scr = mat(f'{name}_screen', (1, 1, 1), 0.25, img=screen_img, emit=0.55)
    W, D, T = 0.304, 0.212, 0.011
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    base = rounded_box(f'{name}_base', (W, D, T), 0.006, alu, loc=(0, 0, T / 2))
    # the keyboard well and keys (a real layout's rows: 14, 14, 13, 12, then the space bar's row)
    well = rounded_box(f'{name}_well', (0.27, 0.105, 0.002), 0.003, keym, loc=(0, 0.035, T - 0.0006))
    keys = []
    kp = 0.0182
    rows = [(14, [1] * 13 + [1.5]), (14, [1.5] + [1] * 12 + [1]), (13, [1.75] + [1] * 11 + [1.75]), (12, [2.25] + [1] * 10 + [2.25])]
    y = 0.035 + 0.105 / 2 - 0.012
    for n, widths in rows:
        total = sum(widths) * kp
        x = -total / 2
        for wdt in widths:
            k = rounded_box('k', (wdt * kp - 0.0028, kp - 0.0028, 0.0012), 0.0008, keym, segs=2, loc=(x + wdt * kp / 2, y, T + 0.0004))
            keys.append(k); x += wdt * kp
        y -= kp
    for wdt, x in ((1, -0.105), (1, -0.087), (1.25, -0.066), (5.5, 0.0), (1.25, 0.066), (1, 0.087), (1, 0.105)):
        keys.append(rounded_box('k', (wdt * kp - 0.0028, kp - 0.0028, 0.0012), 0.0008, keym, segs=2, loc=(x, y, T + 0.0004)))
    kb = join(keys, f'{name}_keys')
    pad = rounded_box(f'{name}_trackpad', (0.12, 0.075, 0.0006), 0.004, mat('trackpad', (0.68, 0.69, 0.71), 0.45, 0.6), loc=(0, -0.058, T))
    # the lid: a shell, black glass, the bezel and the picture behind the glass
    lid = bpy.data.objects.new(f'{name}_lid', None); col_props.objects.link(lid)
    lid.location = (0, D / 2 - 0.004, T)
    back = rounded_box(f'{name}_lidshell', (W, 0.006, D - 0.004), 0.004, alu, loc=(0, 0.003, (D - 0.004) / 2))
    glass = rounded_box(f'{name}_glass', (W - 0.004, 0.0008, D - 0.008), 0.003, glassm, loc=(0, -0.0002, (D - 0.004) / 2))
    s = plane_uv(f'{name}_display', 0.278, 0.174, scr, (0, -0.0008, (D - 0.004) / 2 + 0.003), rot=(math.pi / 2, 0, 0))
    cam = rounded_box(f'{name}_cam', (0.003, 0.0004, 0.003), 0.0012, bez, loc=(0, -0.0008, D - 0.011))
    hinge = rounded_box(f'{name}_hinge', (0.24, 0.008, 0.008), 0.0035, mat('hinge', (0.05, 0.05, 0.05), 0.4), loc=(0, 0.001, 0.0))
    parent([back, glass, s, cam, hinge], lid, local=True)
    lid.rotation_euler.x = -math.radians(open_deg - 90)
    # feet
    feet = [rounded_box('f', (0.012, 0.012, 0.0012), 0.0005, bez, segs=2, loc=(sx * 0.13, sy * 0.09, -0.0003)) for sx in (1, -1) for sy in (1, -1)]
    ft = join(feet, f'{name}_feet')
    parent([base, well, kb, pad, ft, lid], root)
    return root

# ---------------- notebook (open, hard covers, page block, the elastic, the ribbon) ----------------
def notebook_open(name, cover_col, pages_img):
    cov = mat(f'{name}_cover', cover_col, 0.6)
    edge = mat('page_edge', (0.93, 0.91, 0.85), 0.9)
    pg = mat(f'{name}_pages', (1, 1, 1), 0.85, img=pages_img)
    w, h = 0.145, 0.21
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    parts = []
    for sx in (1, -1):
        parts.append(rounded_box(f'{name}_cov{sx}', (w + 0.004, h + 0.006, 0.0025), 0.0012, cov, loc=(sx * (w / 2 + 0.002), 0, 0.00125)))
        # the page block, a little curved towards the gutter
        blk = rounded_box(f'{name}_block{sx}', (w - 0.004, h - 0.002, 0.006), 0.001, edge, loc=(sx * (w / 2 + 0.001), 0, 0.0055))
        parts.append(blk)
    # the two visible pages as one picture over both blocks, bent down into the gutter
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=2, size=1)
    sh = bpy.context.object; sh.name = f'{name}_sheet'
    sh.scale = (2 * (w - 0.004) + 0.004, h - 0.002, 1); bpy.ops.object.transform_apply(scale=True)
    for v in sh.data.vertices:
        x = abs(v.co.x) / (w - 0.002)
        v.co.z = 0.0087 - 0.004 * math.exp(-(x / 0.08) ** 2) + 0.0012 * math.sin(min(x, 1) * math.pi)
    sh.data.materials.append(pg)
    # the grid's own UVs run 0..1 across the whole sheet: the spread's picture fits it
    bpy.ops.object.shade_smooth()
    parts.append(sh)
    band = rounded_box(f'{name}_band', (0.004, h + 0.012, 0.0012), 0.0005, mat('elastic', (0.05, 0.05, 0.06), 0.7), loc=(w + 0.0035, 0, 0.0016))
    ribbon = rounded_box(f'{name}_ribbon', (0.004, 0.06, 0.0006), 0.0002, mat('ribbon', (0.55, 0.08, 0.1), 0.6), loc=(0.004, -h / 2 - 0.02, 0.0005))
    parts += [band, ribbon]
    parent(parts, root)
    return root

# ---------------- pen ----------------
def pen(name, body_col):
    bm_ = mat(f'{name}_barrel', body_col, 0.25, clear=0.6)
    chrome = mat('chrome', (0.9, 0.9, 0.92), 0.12, 1.0)
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    L = 0.14
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0047, depth=L * 0.78, vertices=24, location=(0, 0, 0))
    barrel = bpy.context.object; barrel.data.materials.append(bm_); barrel.name = f'{name}_barrel'
    bpy.ops.mesh.primitive_cone_add(radius1=0.0047, radius2=0.0012, depth=0.022, vertices=24, location=(0, 0, -L * 0.39 - 0.011), rotation=(math.pi, 0, 0))
    tip = bpy.context.object; tip.data.materials.append(chrome)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0007, location=(0, 0, -L * 0.39 - 0.0225))
    ball = bpy.context.object; ball.data.materials.append(chrome)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0049, depth=0.006, vertices=24, location=(0, 0, L * 0.39 + 0.003))
    ring = bpy.context.object; ring.data.materials.append(chrome)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0047, location=(0, 0, L * 0.39 + 0.007)); cap = bpy.context.object
    cap.scale.z = 0.6; cap.data.materials.append(chrome)
    clip = rounded_box(f'{name}_clip', (0.0022, 0.0012, 0.045), 0.0005, chrome, segs=2, loc=(0, 0.0058, L * 0.39 - 0.02))
    for o in (barrel, tip, ball, ring, cap): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()
    p = join([barrel, tip, ball, ring, cap, clip], f'{name}_body')
    parent([p], root)
    return root

# ---------------- mouse and pad ----------------
def mouse(name):
    shell = mat('mouse_shell', (0.06, 0.06, 0.065), 0.35)
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1)
    m = bpy.context.object; m.name = f'{name}_shell'
    for v in m.data.vertices:
        x, y, z = v.co
        z = max(z, -0.15)
        y = y * (1.0 + 0.12 * y)  # broader at the back
        v.co = Vector((x * 0.031 * (1 - 0.15 * max(0, -y)), y * 0.058, (z + 0.15) * 0.019))
    bpy.ops.object.shade_smooth(); m.data.materials.append(shell)
    # the two buttons' split and the wheel
    split = rounded_box(f'{name}_split', (0.0008, 0.03, 0.002), 0.0003, mat('split', (0.01, 0.01, 0.01), 0.6), segs=1, loc=(0, 0.035, 0.0175))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0042, depth=0.006, vertices=24, location=(0, 0.03, 0.0165), rotation=(0, math.pi / 2, 0))
    wheel = bpy.context.object; wheel.data.materials.append(mat('wheel', (0.25, 0.25, 0.27), 0.7)); bpy.ops.object.shade_smooth()
    padm = mat('mousepad', (0.12, 0.13, 0.15), 0.9)
    pad = rounded_box(f'{name}_pad', (0.24, 0.2, 0.003), 0.012, padm, loc=(0, 0.01, 0.0015))
    for o in (m, split, wheel): o.location.z += 0.003
    parent([m, split, wheel, pad], root)
    return root

# ---------------- notepad (the architect's: squared paper, a black board back, a glued top) ----------------
def notepad(name):
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    w, h = 0.152, 0.21
    back = rounded_box(f'{name}_back', (w, h, 0.0015), 0.0004, mat('board', (0.08, 0.08, 0.09), 0.8), loc=(0, 0, 0.00075))
    block = rounded_box(f'{name}_block', (w - 0.001, h - 0.002, 0.008), 0.0006, mat('page_edge', (0.93, 0.91, 0.85), 0.9), loc=(0, -0.001, 0.0055))
    top = plane_uv(f'{name}_page', w - 0.002, h - 0.012, mat(f'{name}_paper', (1, 1, 1), 0.85, img='notepad.png'), (0, -0.007, 0.0096))
    glue = rounded_box(f'{name}_glue', (w, 0.01, 0.0095), 0.0008, mat('glue', (0.15, 0.15, 0.17), 0.6), loc=(0, h / 2 - 0.005, 0.0055))
    parent([back, block, top, glue], root)
    return root

# ---------------- books (hard covers over a page block, the spine rounded, a title on cover and spine) ----------------
def book(name, cover_img, spine_img, w=0.19, h=0.255, t=0.038):
    root = bpy.data.objects.new(name, None); col_props.objects.link(root)
    cm = mat(f'{name}_cover', (1, 1, 1), 0.55, img=cover_img)
    sm = mat(f'{name}_spine', (1, 1, 1), 0.55, img=spine_img)
    edge = mat('page_edge', (0.93, 0.91, 0.85), 0.9)
    # the pages: a slightly smaller block showing on three sides
    block = rounded_box(f'{name}_pages', (w - 0.006, h - 0.008, t - 0.005), 0.0005, edge, loc=(0.003, 0, t / 2))
    top = rounded_box(f'{name}_top', (w, h, 0.0025), 0.0008, cm, segs=2, loc=(0, 0, t - 0.00125))
    bot = rounded_box(f'{name}_bot', (w, h, 0.0025), 0.0008, cm, segs=2, loc=(0, 0, 0.00125))
    # the spine, a quarter-rounded strip with its title
    bpy.ops.mesh.primitive_cylinder_add(radius=t / 2, depth=h, vertices=32, location=(-w / 2 + 0.004, 0, t / 2), rotation=(math.pi / 2, 0, 0))
    sp = bpy.context.object; sp.name = f'{name}_spine'; sp.scale.x = 0.35; bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth(); sp.data.materials.append(sm)
    # cover UVs: the top board's top face shows the whole picture
    for o in (top, bot):
        uvl = o.data.uv_layers.active or o.data.uv_layers.new(name='UVMap')
        for f in o.data.polygons:
            for li in f.loop_indices:
                co = o.data.vertices[o.data.loops[li].vertex_index].co
                uvl.data[li].uv = ((co.x + w / 2) / w, (co.y + h / 2) / h)
    uvl = sp.data.uv_layers.active
    for f in sp.data.polygons:
        for li in f.loop_indices:
            co = sp.data.vertices[sp.data.loops[li].vertex_index].co
            uvl.data[li].uv = (0.5 + math.atan2(co.z - t / 2, -(co.x - (-w / 2 + 0.004))) / math.pi, (co.y + h / 2) / h)
    parent([top, bot, block, sp], root)
    return root

made = {}
made['laptopA'] = laptop('laptopA', 'screenA.png', shell=(0.78, 0.79, 0.81))
made['laptopB'] = laptop('laptopB', 'screenB.png', shell=(0.36, 0.37, 0.4))
made['laptopM'] = laptop('laptopM', 'screenM.png', shell=(0.62, 0.63, 0.66))
made['notebookA'] = notebook_open('notebookA', (0.08, 0.12, 0.25), 'notebookA.png')
made['notebookB'] = notebook_open('notebookB', (0.42, 0.18, 0.12), 'notebookB.png')
made['penA'] = pen('penA', (0.06, 0.09, 0.22))
made['penB'] = pen('penB', (0.75, 0.75, 0.77))
made['penM'] = pen('penM', (0.02, 0.02, 0.02))
made['mouseM'] = mouse('mouseM')
made['notepadM'] = notepad('notepadM')
made['bookA'] = book('bookA', 'bookA.png', 'spineA.png')
made['bookB'] = book('bookB', 'bookB.png', 'spineB.png', w=0.21, h=0.275, t=0.045)
made['bookC'] = book('bookC', 'bookC.png', 'spineC.png', w=0.17, h=0.24, t=0.03)
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('PROPS', len(made))
