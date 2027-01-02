"""The friends' seven movements (owner's Friends-Motions.glb, 2027-01-02) as the small file engine/gestures.ts plays.

  python3 -I scripts/museum/gestures.py <Friends-Motions.glb> themes/museum-for-two/v7/engine/gestures.json

Each joint's turn against the one it hangs from, 15 a second, times 10000; a joint that never moves is kept once.
"""
import json, struct, sys

src, to = sys.argv[-2:]
d = open(src, 'rb').read()
n = struct.unpack('<I', d[12:16])[0]
j, b = json.loads(d[20:20 + n]), d[28 + n:]


def read(i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    size = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    assert a['componentType'] == 5126 and not v.get('byteStride')
    at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    f = struct.unpack(f"<{a['count'] * size}f", b[at:at + 4 * size * a['count']])
    return [f[k:k + size] for k in range(0, len(f), size)]


out = {}
for clip in j['animations']:
    who = {'man': {}, 'woman': {}}
    for c in clip['channels']:
        name = j['nodes'][c['target']['node']]['name']
        s = clip['samplers'][c['sampler']]
        keys = read(s['output'])[::2]
        if c['target']['path'] == 'translation':
            # Only ever up and down: they stand where the museum has them stand.
            assert name.startswith('Hips') and max(k[0] for k in keys) - min(k[0] for k in keys) < 1e-4
            base = keys[0][1]
            if max(abs(k[1] - base) + abs(k[2]) for k in keys) > 1e-4: raise SystemExit('the hips move')
            continue
        keys = [[round(x * 10000) for x in k] for k in keys]
        if all(max(abs(x - y) for x, y in zip(k, keys[0])) < 3 for k in keys): keys = keys[:1]
        who['woman' if name.endswith('_B') else 'man'][name.replace('_B', '').replace('.', '')] = [x for k in keys for x in k]
    out[clip['name']] = who
json.dump(out, open(to, 'w'), separators=(',', ':'))
print({k: sorted(v['man']) for k, v in out.items()})
