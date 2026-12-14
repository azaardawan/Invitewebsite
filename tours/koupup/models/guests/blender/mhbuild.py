# My own builder for MakeHuman characters from MakeHuman's DATA files (base mesh, targets, proxies, rig, weights):
# reads them as data, never runs MakeHuman's or MPFB's code. Run inside Blender:
#   blender -b -P mhbuild.py -- <spec.json>
import bpy, bmesh, sys, json, gzip, os, math, re
import numpy as np
from mathutils import Vector, Matrix

spec = json.load(open(sys.argv[sys.argv.index('--') + 1]))
DATA = spec['data']          # mpfb data dir (3dobjs, targets, rigs)
ASSETS = spec['assets']      # folder with the asset packs

# ---------- OBJ ----------
def load_obj(path):
    V, VT, faces, fuv, fgroup, fmat = [], [], [], [], [], []
    g = None; mat = None
    with open(path, encoding='utf-8', errors='replace') as fh:
        for line in fh:
            if line.startswith('v '):
                V.append([float(x) for x in line.split()[1:4]])
            elif line.startswith('vt '):
                VT.append([float(x) for x in line.split()[1:3]])
            elif line.startswith('g '):
                g = line.split(None, 1)[1].strip()
            elif line.startswith('usemtl'):
                mat = line.split(None, 1)[1].strip() if len(line.split()) > 1 else None
            elif line.startswith('f '):
                vs, ts = [], []
                for p in line.split()[1:]:
                    q = p.split('/')
                    vs.append(int(q[0]) - 1)
                    ts.append(int(q[1]) - 1 if len(q) > 1 and q[1] else -1)
                faces.append(vs); fuv.append(ts); fgroup.append(g); fmat.append(mat)
    return np.array(V, dtype=np.float64), np.array(VT, dtype=np.float64) if VT else None, faces, fuv, fgroup, fmat

base_V, base_VT, base_F, base_FUV, base_G, _ = load_obj(os.path.join(DATA, '3dobjs', 'base.obj'))
N = len(base_V)

# ---------- targets ----------
_tcache = {}
def find_target(name):
    for root, _, files in os.walk(os.path.join(DATA, 'targets')):
        if name + '.target.gz' in files:
            return os.path.join(root, name + '.target.gz')
    raise FileNotFoundError(name)

def target(name):
    if name not in _tcache:
        idx, d = [], []
        with gzip.open(find_target(name), 'rt') as fh:
            for line in fh:
                p = line.split()
                if len(p) == 4 and not line.startswith('#'):
                    idx.append(int(p[0])); d.append([float(x) for x in p[1:]])
        _tcache[name] = (np.array(idx, dtype=np.int64), np.array(d, dtype=np.float64).reshape(-1, 3))
    return _tcache[name]

V = base_V.copy()
for name, w in spec['targets'].items():
    if abs(w) < 1e-6:
        continue
    i, d = target(name)
    V[i] += d * w

# ---------- MH space (Y up, decimetres) → Blender (Z up, metres), feet on the floor ----------
def to_bl(P):
    P = np.asarray(P)
    return np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1) * 0.1

body_faces = [i for i, g in enumerate(base_G) if g == 'body']
body_vs = sorted({v for i in body_faces for v in base_F[i]})
floor = to_bl(V[body_vs])[:, 2].min()
OFF = np.array([0, 0, -floor])
def place(P):
    return to_bl(P) + OFF

# ---------- skeleton ----------
rig = json.load(open(os.path.join(DATA, 'rigs', 'standard', 'rig.default.json')))
group_vs = {}
for i, g in enumerate(base_G):
    if g and g.startswith('joint-'):
        group_vs.setdefault(g, set()).update(base_F[i])
def joint(e):
    s = e['strategy']
    if s == 'CUBE':
        return V[sorted(group_vs[e['cube_name']])].mean(0)
    if s == 'VERTEX':
        return V[e['vertex_index']]
    if s == 'MEAN':
        return V[e['vertex_indices']].mean(0)
    raise ValueError(s)

def bname(n):
    return n.replace('.L', 'L').replace('.R', 'R')

# ---------- weights ----------
wj = json.load(open(os.path.join(DATA, 'rigs', 'standard', 'weights.default.json')))['weights']
W = {}  # base vertex → {bone: w}
for b, lst in wj.items():
    for vi, w in lst:
        W.setdefault(vi, {})[bname(b)] = W.get(vi, {}).get(bname(b), 0) + w

# ---------- materials ----------
def parse_mhmat(path):
    m = {'dir': os.path.dirname(path)}
    if not path or not os.path.exists(path):
        return m
    for line in open(path, encoding='utf-8', errors='replace'):
        p = line.split(None, 1)
        if len(p) == 2 and not line.startswith('#'):
            m[p[0]] = p[1].strip()
    return m

_imgs = {}
def image(path):
    if path not in _imgs:
        _imgs[path] = bpy.data.images.load(path)
    return _imgs[path]

def material(name, mh=None, tint=None, alpha=False, rough=0.6, sss=0.0, colour=None, gray=False, spec_=0.3, gmap=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Specular IOR Level'].default_value = spec_
    tex = None
    if mh is not None and 'diffuseTexture' in mh:
        tp = os.path.join(mh['dir'], mh['diffuseTexture'])
        if os.path.exists(tp):
            tex = nt.nodes.new('ShaderNodeTexImage')
            tex.image = image(tp)
    col_out = None
    if tex is not None:
        col_out = tex.outputs['Color']
        if gray:
            bw = nt.nodes.new('ShaderNodeRGBToBW')
            nt.links.new(tex.outputs['Color'], bw.inputs['Color'])
            col_out = bw.outputs['Val']
            if gmap:
                mr = nt.nodes.new('ShaderNodeMapRange')
                mr.inputs['From Max'].default_value = gmap[0]
                mr.inputs['To Min'].default_value = gmap[1]
                nt.links.new(col_out, mr.inputs['Value'])
                col_out = mr.outputs['Result']
        if tint is not None:
            mix = nt.nodes.new('ShaderNodeMixRGB')
            mix.blend_type = 'MULTIPLY'
            mix.inputs['Fac'].default_value = 1.0
            nt.links.new(col_out, mix.inputs['Color1'])
            mix.inputs['Color2'].default_value = (*tint, 1)
            col_out = mix.outputs['Color']
        nt.links.new(col_out, bsdf.inputs['Base Color'])
        if alpha:
            nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
    elif colour is not None:
        bsdf.inputs['Base Color'].default_value = (*colour, 1)
    if sss:
        bsdf.inputs['Subsurface Weight'].default_value = sss
        bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
        bsdf.inputs['Subsurface Scale'].default_value = 0.01
    if alpha:
        mat.blend_method = 'HASHED'
        mat.shadow_method = 'HASHED'
        mat.use_backface_culling = False
    return mat

# ---------- scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

arm_data = bpy.data.armatures.new('MakeHuman default skeleton')
arm = bpy.data.objects.new(spec['name'], arm_data)
scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
for n, b in rig.items():
    eb = arm_data.edit_bones.new(bname(n))
    eb.head = Vector(place(joint(b['head'])))
    eb.tail = Vector(place(joint(b['tail'])))
    if (eb.tail - eb.head).length < 1e-4:
        eb.tail = eb.head + Vector((0, 0, 0.01))
    eb.roll = b.get('roll', 0)
for n, b in rig.items():
    if b.get('parent'):
        arm_data.edit_bones[bname(n)].parent = arm_data.edit_bones[bname(b['parent'])]
        arm_data.edit_bones[bname(n)].use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')

def make_mesh(name, verts, faces, fuv, uvs, weights, mats):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    if uvs is not None:
        uvl = me.uv_layers.new(name='UVMap')
        k = 0
        for fi, f in enumerate(faces):
            for c in range(len(f)):
                t = fuv[fi][c]
                uvl.data[k].uv = uvs[t] if t >= 0 else (0, 0)
                k += 1
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    for vi, ws in enumerate(weights):
        tot = sum(ws.values())
        for b, w in ws.items():
            if w <= 0:
                continue
            vg = ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)
            vg.add([vi], w / tot if tot > 0 else 0, 'REPLACE')
    ob.parent = arm
    mod = ob.modifiers.new('Armature', 'ARMATURE')
    mod.object = arm
    return ob

# body
remap = {v: i for i, v in enumerate(body_vs)}
skin_mh = parse_mhmat(os.path.join(ASSETS, spec['skin']))
skin_mat = material('skin', skin_mh, tint=spec.get('skinTint'), rough=0.5, sss=0.15)
bf = [[remap[v] for v in base_F[i]] for i in body_faces]
buv = [base_FUV[i] for i in body_faces]
body = make_mesh(spec['bodyName'], place(V[body_vs]), bf, buv, base_VT, [W.get(v, {}) for v in body_vs], [skin_mat])

# proxies
def load_mhclo(path):
    info = {'refs': [], 'scale': {}, 'delete': [], 'dir': os.path.dirname(path)}
    mode = None
    for line in open(path, encoding='utf-8', errors='replace'):
        s = line.strip()
        if not s or s.startswith('#'):
            continue
        p = s.split()
        if p[0] in ('x_scale', 'y_scale', 'z_scale'):
            info['scale'][p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == 'obj_file':
            info['obj'] = p[1]
        elif p[0] == 'material':
            info['material'] = p[1]
        elif p[0] == 'verts':
            mode = 'verts'
        elif p[0] == 'delete_verts':
            mode = 'delete'
        elif re.match(r'^-?\d', p[0]):
            if mode == 'verts':
                if len(p) >= 9:
                    info['refs'].append(([int(x) for x in p[:3]], [float(x) for x in p[3:6]], [float(x) for x in p[6:9]]))
                elif len(p) == 1:
                    info['refs'].append(([int(p[0])] * 3, [1, 0, 0], [0, 0, 0]))
            elif mode == 'delete':
                i = 0
                while i < len(p):
                    if i + 2 < len(p) and p[i + 1] == '-':
                        info['delete'].extend(range(int(p[i]), int(p[i + 2]) + 1)); i += 3
                    else:
                        info['delete'].append(int(p[i])); i += 1
        elif p[0] in ('weights', 'offsets', 'ref_vertices'):
            mode = None
    return info

def fit(clo):
    refs = np.array([r[0] for r in clo['refs']])
    ws = np.array([r[1] for r in clo['refs']])
    offs = np.array([r[2] for r in clo['refs']])
    sc = np.ones(3)
    for k, ax in (('x', 0), ('y', 1), ('z', 2)):
        if k in clo['scale']:
            a, b, den = clo['scale'][k]
            sc[ax] = abs(V[a][ax] - V[b][ax]) / den
    P = (V[refs] * ws[..., None]).sum(1) + offs * sc
    wts = []
    for r, w in zip(refs, ws):
        d = {}
        for vi, ww in zip(r, w):
            for b, x in W.get(vi, {}).items():
                d[b] = d.get(b, 0) + x * ww
        wts.append(d)
    return P, wts

hidden = set()
objs = {}
for item in spec['proxies']:
    path = os.path.join(ASSETS, item['mhclo'])
    clo = load_mhclo(path)
    pv, pvt, pf, pfuv, _, _ = load_obj(os.path.join(clo['dir'], clo['obj']))
    P, wts = fit(clo)
    assert len(P) == len(pv), (path, len(P), len(pv))
    mh = parse_mhmat(os.path.join(clo['dir'], item.get('mhmat') or clo.get('material', '')))
    mat = material(item['name'], mh, tint=item.get('tint'), alpha=item.get('alpha', False), rough=item.get('rough', 0.7),
                   colour=item.get('colour'), gray=item.get('gray', False), spec_=item.get('spec', 0.3), gmap=item.get('gmap'))
    ob = make_mesh(item['name'], place(P) + np.array(item.get('push', [0, 0, 0])), pf, pfuv, pvt, wts, [mat])
    if item.get('solidify'):
        m = ob.modifiers.new('thick', 'SOLIDIFY'); m.thickness = item['solidify']; m.offset = 1
    objs[item['name']] = ob
    if item.get('vneck'):
        neck = Vector(place(joint(rig['neck01']['head'])))
        depth, half = item['vneck']
        me = ob.data
        bm = bmesh.new(); bm.from_mesh(me)
        apex = Vector((0, 0, neck.z - depth))
        for sx in (1, -1):
            top = Vector((sx * half, 0, neck.z + 0.02))
            along = (top - apex).normalized()
            normal = along.cross(Vector((0, 1, 0))).normalized()
            front = [e for e in bm.edges if all(v.co.y < neck.y - 0.01 for v in e.verts)]
            fr = list({v for e in front for v in e.verts}) + front + list({f for e in front for f in e.link_faces})
            bmesh.ops.bisect_plane(bm, geom=fr, plane_co=apex, plane_no=normal)
        cut = []
        for f in bm.faces:
            c = f.calc_center_median()
            dz = c.z - apex.z
            if c.y < neck.y - 0.01 and dz > 0 and abs(c.x) < half * dz / (top.z - apex.z):
                cut.append(f)
        bmesh.ops.delete(bm, geom=cut, context='FACES')
        bm.to_mesh(me); bm.free()
    hidden.update(clo['delete'])

# body verts deleted by clothes
if hidden and spec.get('deleteHidden', True):
    me = body.data
    bm = bmesh.new(); bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    kill = [bm.verts[remap[v]] for v in hidden if v in remap]
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.to_mesh(me); bm.free()

json.dump({'joints': {bname(n): list(place(joint(b['head']))) for n, b in rig.items()}}, open(spec['out'] + '.joints.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=spec['out'] + '.blend')
print('BUILT', spec['name'], 'height', float(place(V[body_vs])[:, 2].max()))
