"""How the couple reclines under the dome (room 10) and hugs in the garden (room 11): their upper bodies, from the owner's films.

  <python with bpy> -I scripts/museum/moves.py <planetarium.blend> <garden.blend> <moves.json>

Every joint against the one it hangs from, as glTF keeps them: place, turn, size (like seated.json). Hips and legs are left
out: the feet stand where the walk left them (engine/couple.ts).
"""
import json, sys
import bpy

r = lambda v, n=5: [round(x, n) for x in v]


def upper(blend, frame):
    bpy.ops.wm.open_mainfile(filepath=blend, use_scripts=False, load_ui=False)
    bpy.context.scene.frame_set(frame)
    out = {}
    for rig in (o for o in bpy.context.scene.objects if o.type == 'ARMATURE'):
        bones = {}
        for b in rig.pose.bones:
            # The hand that holds the other's hangs from a joint of its own (Hold): kept against its forearm.
            over = rig.pose.bones['Forearm.R' if 'Noor' in rig.name else 'Forearm.L'] if b.name == 'Hold' else b.parent
            if not over or b.name.startswith(('Hips', 'Thigh', 'Calf', 'Foot', 'Pleat')): continue
            p, q, s = (over.matrix.inverted() @ b.matrix).decompose()
            bones[b.name] = r(p) + r((q.x, q.y, q.z, q.w)) + r(s)
        out['woman' if 'Noor' in rig.name else 'man'] = bones
    return out


sky, garden, to = sys.argv[-3:]
# The hug: arms half way round, then closed.
json.dump(dict(recline=upper(sky, 1), near=upper(garden, 115), hug=upper(garden, 140)), open(to, 'w'), separators=(',', ':'))
print({k: list(v['man']) for k, v in json.load(open(to)).items()})
