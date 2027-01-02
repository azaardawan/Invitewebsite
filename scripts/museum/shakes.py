"""The friends' three handshakes (owner's Handshake-Trio.glb, 2027-01-02) as the small file engine/shakes.ts plays.

  python3 -I scripts/museum/shakes.py <Handshake-Trio.glb> <hands.json> themes/museum-for-two/v7/engine/shakes.json

Each joint's turn against the one it hangs from, 30 a second, times 10000 (a joint that never moves once); how far they are
off the floor (mm); how far the hand between them is curled (0 to 100), and where the curl takes each point of an open hand
(the outer one's, in a mirror), for the hands in <hands.json> (`{AramhandR: [x, y, z, …], …}`, as our model has them).
"""
import base64, json, struct, sys

src, hands, to = sys.argv[-3:]
d = open(src, 'rb').read()
n = struct.unpack('<I', d[12:16])[0]
j, b = json.loads(d[20:20 + n]), d[28 + n:]
ours = {k.replace('_', ''): v for k, v in json.load(open(hands)).items()}


def read(i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    size = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    assert a['componentType'] == 5126 and not v.get('byteStride')
    at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    f = struct.unpack(f"<{a['count'] * size}f", b[at:at + 4 * size * a['count']])
    return [f[k:k + size] for k in range(0, len(f), size)]


clips = {}
for clip in j['animations']:
    out = clips[clip['name'].split('-')[1]] = {'man': {}, 'woman': {}, 'up': [], 'curl': []}
    for c in clip['channels']:
        name, path = j['nodes'][c['target']['node']]['name'], c['target']['path']
        keys = read(clip['samplers'][c['sampler']]['output'])
        assert len(keys) == 121
        if path == 'weights':
            if 'hand' in name: out['curl'] = [round(k[0] * 100) for k in keys]
        elif path == 'translation':
            assert all(abs(abs(k[0]) - 0.54) + abs(k[2]) < 1e-4 for k in keys)
            out['up'] = [round((k[1] - keys[0][1]) * 1000) for k in keys]
        else:
            keys = [[round(x * 10000) for x in k] for k in keys]
            if all(max(abs(x - y) for x, y in zip(k, keys[0])) < 3 for k in keys): keys = keys[:1]
            out['woman' if name.endswith('_B') else 'man'][name.replace('_B', '').replace('.', '')] = [x for k in keys for x in k]

nodes = {nd['name'].replace(' ', '').replace('/', '').replace('.', ''): j['meshes'][nd['mesh']]['primitives'][0] for nd in j['nodes'] if 'mesh' in nd}
STEP = 0.0008
curls = {}
for who, name, outer, inner in (('man', 'Aram', 'R', 'L'), ('woman', 'Noor', 'L', 'R')):
    curls[who] = {}
    for part in ('hand', 'nails'):
        rest = read(nodes[f'{name}{part}{outer}']['attributes']['POSITION'])
        bent = read(nodes[f'{name}{part}{inner}']['targets'][0]['POSITION'])
        cells = {}
        for i, p in enumerate(rest): cells.setdefault(tuple(int(x // 0.005) for x in p), []).append(i)
        mine = ours[f'{name}{part}{outer}']
        moves = bytearray()
        worst = 0
        for k in range(0, len(mine), 3):
            p = mine[k:k + 3]
            x, y, z = (int(v // 0.005) for v in p)
            near = [i for dx in (-1, 0, 1) for dy in (-1, 0, 1) for dz in (-1, 0, 1) for i in cells.get((x + dx, y + dy, z + dz), [])]
            far = lambda i: sum((u - v) ** 2 for u, v in zip(rest[i], p))
            i = min(near, key=far) if near else None
            if i is None:
                # The forearm, which the curl leaves alone.
                moves += bytes(3)
                continue
            worst = max(worst, far(i) ** 0.5)
            moves += bytes(round(v * s / STEP) & 255 for v, s in zip(bent[i], (-1, 1, 1)))
        print(who, part, len(mine) // 3, 'farthest match', round(worst * 1000, 2), 'mm')
        curls[who][part] = base64.b64encode(moves).decode()
json.dump({'clips': clips, 'curls': curls, 'step': STEP}, open(to, 'w'), separators=(',', ':'))
