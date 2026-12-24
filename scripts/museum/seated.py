"""The couple's seated pose and the dress's seated skirt, from the owner's portrait bench.

  <python with bpy> -I scripts/museum/seated.py <Bahjaaa_02_Portrait_Bench.blend> <seated.json>

Every joint against the one it hangs from, as glTF keeps them: place, turn, size. The skirt in its rig's own space.
"""
import json, sys
import bpy
from mathutils import Matrix

bpy.ops.wm.open_mainfile(filepath=sys.argv[-2], use_scripts=False, load_ui=False)
up = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
r = lambda v, n=5: [round(x, n) for x in v]
out = {}
for rig in bpy.data.objects:
    if rig.type != 'ARMATURE': continue
    who = 'woman' if 'Noor' in rig.name else 'man'
    bones = {}
    for b in rig.pose.bones:
        m = b.parent.matrix.inverted() @ b.matrix if b.parent else up @ b.matrix
        p, q, s = m.decompose()
        bones[b.name] = r(p) + r((q.x, q.y, q.z, q.w)) + r(s)
    out[who] = dict(at=r(up @ rig.location), turn=round(rig.rotation_euler.z, 5), bones=bones)
lap = next(o for o in bpy.data.objects if 'folded lap' in o.name)
me = lap.data
me.calc_loop_triangles()
out['lap'] = dict(
    position=[x for v in me.vertices for x in r(up @ v.co, 4)],
    parts={(me.materials[k].name if k < len(me.materials) else str(k)): [i for t in me.loop_triangles if t.material_index == k for i in t.vertices] for k in {t.material_index for t in me.loop_triangles}},
)
json.dump(out, open(sys.argv[-1], 'w'), separators=(',', ':'))
print({k: v.get('at') for k, v in out.items() if k != 'lap'}, list(out['lap']['parts']), len(out['lap']['position']) // 3)
