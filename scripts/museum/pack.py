"""Packs a room baked by room.py for the web: NN.glb (gzip, small numbers, colours at the corners) and its pictures.

  python3 scripts/museum/pack.py <1|2|...|12-govend> <baked folder> <rooms folder> [<name>=<picture that repeats> ...]
"""
import gzip, json, os, struct, sys
import numpy as np
from PIL import Image

number, src, dst = int(sys.argv[1].split('-')[0]), sys.argv[2], sys.argv[3]
# Room 12 is one of three halls: 12-govend, 12-chobi, 12-waltz.
file = f'{number:02}' + sys.argv[1][len(sys.argv[1].split('-')[0]):]
# A room whose light takes the couple's two colours comes in three layers of light: its own, the left one, the right one.
tinted = os.path.exists(f'{src}/room-0.npz')
z = np.load(f'{src}/room-0.npz' if tinted else f'{src}/room.npz')
layers = [np.load(f'{src}/room-{i}.npz') for i in range(3)] if tinted else []
# A room whose lamps come on is lit twice: before, and with all of them burning.
lit = np.load(f'{src}/room-lit.npz') if os.path.exists(f'{src}/room-lit.npz') else None
# Light up to 12, small steps in the dark (engine/baked.ts reads it back).
packed = lambda c: np.clip(np.nan_to_num(c) / 12, 0, 1) ** (1 / 3)
I = json.loads(str(z['info']))
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
turned = lambda a: np.c_[a[:, 0], a[:, 2], -a[:, 1]]

def soften(P, N, C, flat=.62):
    """One colour where smooth faces meet; hard edges stay hard."""
    _, at = np.unique(np.round(P, 3), axis=0, return_inverse=True)
    at = at.reshape(-1)
    order = np.argsort(at, kind='stable')
    out = C.copy()
    cut = np.flatnonzero(np.diff(at[order])) + 1
    for g in np.split(order, cut):
        if len(g) < 2: continue
        same = N[g] @ N[g].T > flat
        np.fill_diagonal(same, True)
        w = same.astype('f4')
        out[g] = (w @ C[g]) / w.sum(1, keepdims=True)
    return out

def fill(P, N, C):
    """A corner buried in another shape is black: it takes the colour of the lit corners of its own shape nearest to it."""
    up = C.max(1)
    low = .45 * np.quantile(up, .75)
    dark, lit = np.flatnonzero(up < low), np.flatnonzero(up >= low)
    out = C.copy()
    if not len(dark) or not len(lit): return out
    for k in np.array_split(dark, len(dark) // 400 + 1):
        away = ((P[k][:, None] - P[lit][None]) ** 2).sum(2) + .3 * (N[k] @ N[lit].T < .5)
        near = lit[np.argpartition(away, min(30, len(lit) - 1), 1)[:, :31]]
        near_up = up[near]
        best = np.take_along_axis(near, np.argsort(near_up, 1)[:, near.shape[1] // 2][:, None], 1)[:, 0]
        # Only near by: a deep shadow stays.
        close = away.min(1) < 1
        out[k[close]] = C[best[close]]
    return out

nodes = {}
for i, p in enumerate(I['pieces']):
    P, N, U, C = (z[f'{k}{i}'].astype('f8') for k in 'pnuc')
    N, C = np.nan_to_num(N), np.nan_to_num(C)
    if tinted: C = np.concatenate([packed(l[f'l{i}'].astype('f8')) for l in layers], 1)
    if lit is not None: C = np.concatenate([C, np.nan_to_num(lit[f'c{i}'].astype('f8'))], 1)
    if p['kind'] == 'tile':
        C = srgb(lin(C) / np.array(p['mean']) / 2)
    if p['kind'] == 'plain' and any(k in p['name'] for k in ('Palm relief', 'Cove', 'Pistils', 'Pearl trim', 'Lift doors', 'world • Bluebird', 'world • Peony', 'Sea • Bluebird')): C = fill(P, N, C)
    if p['kind'] != 'atlas': C = soften(P, N, np.clip(C, 0, 1), .985 if any(k in p['name'] for k in ('Harness', 'Greaves')) else .62)
    pivot = np.array(I['pivots'].get(p['part'], (0, 0, 0)))
    nodes.setdefault((p['part'], p['kind']), []).append((turned(P - pivot), C, U if p['kind'] != 'plain' else None))

out, views, accs, meshes, gn, mats = bytearray(), [], [], [], [], []
def put(a, target, kind, comp, norm=False, stride=None, box=None):
    while len(out) % 4: out.append(0)
    v = dict(buffer=0, byteOffset=len(out), byteLength=a.nbytes, target=target)
    if stride: v['byteStride'] = stride
    views.append(v)
    out.extend(a.tobytes())
    d = dict(bufferView=len(views) - 1, componentType=comp, count=len(a) if kind != 'SCALAR' else a.size, type=kind)
    if norm: d['normalized'] = True
    if box: d['min'], d['max'] = box
    accs.append(d)
    return len(accs) - 1
total = 0
def add(name, material, P, C, U, move=(0, 0, 0)):
    global total
    lo, hi = P.min(0), P.max(0)
    mid, half = (lo + hi) / 2, float((hi - lo).max() / 2) or 1
    Q = np.zeros((len(P), 4), '<i2'); Q[:, :3] = np.round((P - mid) / half * 32767)
    K = np.full((len(P), 4 * (C.shape[1] // 3)), 255, 'u1')
    for j in range(C.shape[1]): K[:, j // 3 * 4 + j % 3] = np.round(np.clip(C[:, j], 0, 1) * 255)
    T = np.round(np.zeros((len(P), 2)) if U is None else U * 4096).astype('<i4')
    all_ = np.concatenate([Q[:, :3].astype('i4'), K.astype('i4'), T], 1)
    u, first, inv = np.unique(all_, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    tri = inv.reshape(-1, 3)
    tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    seen = np.unique(tri.ravel(), return_index=True)
    order = seen[0][np.argsort(seen[1])]
    back = np.zeros(len(u), int); back[order] = np.arange(len(order))
    f, i = first[order], back[tri].ravel()
    at = {'POSITION': put(Q[f], 34962, 'VEC3', 5122, True, 8, [Q[f][:, :3].min(0).tolist(), Q[f][:, :3].max(0).tolist()]), 'COLOR_0': put(K[f][:, :4], 34962, 'VEC4', 5121, True)}
    if K.shape[1] == 8: at['_LIT'] = put(K[f][:, 4:], 34962, 'VEC4', 5121, True)
    if K.shape[1] > 8: at |= {'_LEFT': put(K[f][:, 4:8], 34962, 'VEC4', 5121, True), '_RIGHT': put(K[f][:, 8:], 34962, 'VEC4', 5121, True)}
    if U is not None: at['TEXCOORD_0'] = put(U[f].astype('<f4'), 34962, 'VEC2', 5126)
    big = len(f) > 65535
    if material not in mats: mats.append(material)
    meshes.append(dict(name=name, primitives=[dict(attributes=at, indices=put(i.astype('<u4' if big else '<u2'), 34963, 'SCALAR', 5125 if big else 5123), material=mats.index(material))]))
    gn.append(dict(name=name, mesh=len(meshes) - 1, translation=(mid + np.array(move)).tolist(), scale=[half] * 3))
    total += len(i) // 3
    print(f'{name:28}{material:14}{len(i) // 3:7} triangles {len(f):7} corners')
    return len(gn) - 1

w, d = I['floor']
x, y = w / 2, d / 2
shape = I.get('shape') or [[(-x, -y), (x, -y), (x, y), (-x, y)]]
at = np.array([q for s in shape for i in range(1, len(s) - 1) for q in (s[0], s[i], s[i + 1])], 'f8')
add('Floor', 'floor', np.c_[at[:, 0], np.full(len(at), I.get('ground', 0)), -at[:, 1]], np.ones((len(at), 3)), np.c_[at[:, 0] / w + .5, .5 - at[:, 1] / d])
tops = [0]
groups = {}
for (part, kind), ps in nodes.items():
    P, C = np.concatenate([p[0] for p in ps]), np.concatenate([p[1] for p in ps])
    U = np.concatenate([p[2] for p in ps]) if kind != 'plain' else None
    if U is not None: U[:, 1] = 1 - U[:, 1]
    material = {'plain': part.lower() if part in ('Water', 'Jets', 'Glass', 'Fan', 'Lamps', 'Prints', 'Plaque') else 'colours', 'tile': 'tile', 'atlas': 'walls'}[kind]
    n = add(f'{part}_{kind}', material, P, C, U)
    if part in I['pivots']: groups.setdefault(part, []).append(n)
    else: tops.append(n)
for part, ns in groups.items():
    p = I['pivots'][part]
    gn.append(dict(name=f'R_{part}', children=ns, translation=[p[0], p[2], -p[1]]))
    tops.append(len(gn) - 1)
while len(out) % 4: out.append(0)
g = dict(asset=dict(version='2.0'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=tops)], nodes=gn, meshes=meshes,
         materials=[dict(name=m) for m in mats], accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(out))])
j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
raw = struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out)
gz = gzip.compress(raw, 9, mtime=0)
open(f'{dst}/{file}.glb', 'wb').write(gz)
save = lambda a, name, **k: Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype('u1')).save(f'{dst}/{file}-{name}.webp', method=6, **k)
if tinted:
    own, left, right = [np.load(f'{src}/floor-{i}.npy').astype('f8') for i in range(3)]
    save(packed(own), 'floor', quality=84)
    # How much of each light falls there (red: the left one, green: the right one).
    save(packed(np.stack([left.mean(2), right.mean(2), 0 * left[..., 0]], 2)), 'floor-lights', quality=88)
    # The designer's look: a table of 33 squares side by side.
    save(np.load(f'{src}/look.npy').transpose(1, 0, 2, 3).reshape(33, 33 * 33, 3), 'look', lossless=True)
else: Image.open(f'{src}/floor.png').convert('RGB').save(f'{dst}/{file}-floor.webp', quality=82, method=6)
if lit is not None: Image.open(f'{src}/floor-lit.png').convert('RGB').save(f'{dst}/{file}-floor-lit.webp', quality=82, method=6)
if any(k == 'atlas' for _, k in nodes):
    a = (np.load(f'{src}/atlas.npy') >> 8).astype('u1')[::-1]
    Image.fromarray(a).save(f'{dst}/{file}-walls.webp', quality=80, method=6)
if I['pieces'] and number == 3:
    # The silk's light, a dot for each knot of the cloth: closed, open, open from inside (left, right).
    Image.fromarray(np.round(np.load(f'{src}/silk.npy') * 255).astype('u1')).save(f'{dst}/{file}-silk.webp', lossless=True)
for a in sys.argv[4:]:
    name, path = a.split('=')
    im = Image.open(path).convert('RGB')
    im.resize((512, round(512 * im.height / im.width)) if im.width != im.height else (512, 512), Image.LANCZOS).save(f'{dst}/{file}-{name}.webp', quality=84, method=6)
# Then: node scripts/museum/squeeze.mjs <rooms folder>/NN.glb (about half as big to download, nothing lost).
print('triangles', total, 'packed', len(gz) // 1024, 'KB')
