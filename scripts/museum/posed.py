"""The marble couple's three poses (hands, foreheads, hug) on the couple's own bones, from the owner's room 3 (`figures.py`).

  <python with bpy> -I scripts/museum/posed.py <Bahjaaa_03_Marble_Couple.blend> <posed.json>

Every joint against the one it hangs from, as glTF keeps them: place, turn, size (like seated.json).
"""
import json, sys
from math import pi, sqrt
import bpy
from mathutils import Matrix, Vector as V

bpy.ops.wm.open_mainfile(filepath=sys.argv[-2], use_scripts=False, load_ui=False)
up = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
r = lambda v, n=5: [round(x, n) for x in v]
turn = lambda axis: lambda a: Matrix.Rotation(a, 3, axis)
rx, ry, rz = turn('X'), turn('Y'), turn('Z')
relation = lambda a, p, R: Matrix.Translation(p) @ R.to_4x4() @ Matrix.Translation(-a)


def posed(rig, k):
    f = 'Noor' in rig.name
    s = 1 if f else -1
    bones, D = rig.data.bones, {}
    start = lambda b: bones[b].head_local.copy()

    def place(b, p, q):
        a = start(b)
        v, w = bones[b].tail_local - a, q - p
        D[b] = relation(a, p, v.rotation_difference(w).to_matrix() @ Matrix.Diagonal((1, 1, w.length / v.length)))

    base = start('Hips')
    if k == 0: angle, xc, yc, tilt, look, pitch = -s * .142, s * .264, .025 * s, .022, -s * .684, -.156 if f else .176
    elif k == 1: angle, xc, yc, tilt, look, pitch = s * (1.05 if f else 1.07), -s * .24, 0, .153 if f else .339, s * 1.461, -.344 if f else .613
    else: angle, xc, yc, tilt, look, pitch = s * (1.25 if f else .974), -s * .177, -s * .051, .078 if f else .181, s * (.797 if f else 1.65), -.042 if f else .523
    new = V((xc, yc, base.z))
    D['Hips'] = relation(base, new, rz(angle))
    D['Chest'] = relation(base, new, rz(angle) @ rx(tilt))
    neck = start('Head')
    D['Head'] = relation(neck, D['Chest'] @ neck, rz(look) @ rx(pitch) @ ry(-s * .041))
    for j in (-1, 1):
        z = '.R' if j < 0 else '.L'
        leg, shin, shoe = 'Thigh' + z, 'Calf' + z, 'Foot' + z
        ankle = D['Hips'] @ start(shoe) + rz(angle) @ V((j * .017, j * s * .056, 0))
        knee = D['Hips'] @ start(shin) + rz(angle) @ V((j * .011, j * s * .025 - .014, -.001))
        place(leg, D['Hips'] @ start(leg), knee)
        place(shin, knee, ankle)
        D[shoe] = relation(start(shoe), ankle, rz(angle + .12 * j))
        if f: D['Pleat' + z] = D['Hips']
        upper, lower, hand = 'Sleeve' + z, 'Forearm' + z, 'Hand' + z
        shoulder = D['Chest'] @ start(upper)
        u = (bones[upper].tail_local - start(upper)).length
        l = (bones[lower].tail_local - start(lower)).length
        if k == 2:
            if f and j < 0: wrist, W, hint = V((.102, -.2, 1.498)), rz(1.58) @ rx(-1.893) @ rz(-.893), V((-.63, -1, -.42))
            elif f: wrist, W, hint = V((.224, .197, 1.286)), rz(2.83) @ rx(-1.453) @ rz(.4), V((.04, 1, -.735))
            elif j > 0: wrist, W, hint = V((-.181, -.211, 1.122)), rz(-2.113) @ rx(-1.775) @ rz(-1.36), V((.37, -1, -.992))
            else: wrist, W, hint = V((-.211, .143, 1.342)), rz(-.71) @ rx(-1.154), V((.09, 1, -.61))
        elif j == -s:
            ref = V((.0479, -.0163, .0566) if f else (-.0502, .0166, .0598))
            if k == 0: W, c = rx(-.177), V((0, -.153, .953))
            else: W, c = rz(pi) @ ry(-.345) @ rx(.034), V((-.006, -.319, 1.122))
            wrist = c + W @ ref
            hint = V((s * .9, 1, -.2)) if k == 0 else V((-s, -.57, -1))
        else:
            wrist = D['Hips'] @ start(hand) + rz(angle) @ V((j * (.077 if f else .051), -.056, -.009))
            W = rz(angle) @ rx(-.153) @ ry(-j * .018)
            hint = rz(angle) @ V((j * .56, 1, -.24))
        axis = wrist - shoulder
        L, n = axis.length, axis.normalized()
        bend = (hint - hint.dot(n) * n).normalized()
        near = max(.01, min(u, (u * u - l * l + L * L) / (2 * L)))
        elbow = shoulder + n * near + bend * sqrt(max(.00016, u * u - near * near))
        if L > u + l: elbow = shoulder + axis * (u / (u + l)) + bend * .018
        place(upper, shoulder, elbow)
        place(lower, elbow, wrist)
        D[hand] = relation(start(hand), wrist, W)
    D['Hold'] = D['Hand.R' if f else 'Hand.L']
    # Where each joint is in the rig, then against the joint above it.
    at = {b.name: up @ D[b.name] @ b.matrix_local for b in bones}
    out = {}
    for b in bones:
        p, q, size = (at[b.parent.name].inverted() @ at[b.name] if b.parent else at[b.name]).decompose()
        out[b.name] = r(p) + r((q.x, q.y, q.z, q.w)) + r(size)
    return out


rigs = {'woman' if 'Noor' in o.name else 'man': o for o in bpy.data.objects if o.type == 'ARMATURE'}
json.dump({name: {who: posed(rig, k) for who, rig in rigs.items()} for k, name in enumerate(('hands', 'foreheads', 'hug'))}, open(sys.argv[-1], 'w'), separators=(',', ':'))
print(open(sys.argv[-1]).read()[:300])
