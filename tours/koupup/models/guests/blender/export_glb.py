# A built character as a GLB for the café (blender -b <char.blend> -P export_glb.py -- <out.glb> [maxTex]):
# each material's colour (its texture through my tint nodes) is baked into one picture, at most maxTex pixels a side,
# so glTF carries it plainly: a texture, and its alpha where the hair, brows and lashes need it.
import bpy, sys, os
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
out = a[0]
MAX = int(a[1]) if len(a) > 1 else 1024

def node(nt, kind):
    return next((n for n in nt.nodes if n.bl_idname == kind), None)

for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree
    tex = node(nt, 'ShaderNodeTexImage')
    bsdf = nt.nodes['Principled BSDF']
    if not tex: continue
    img = tex.image
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    rgb, al = np.clip(px[..., :3], 0, 1) ** 2.2, px[..., 3:4]  # the file's sRGB values → linear, as the shader saw them
    # what the nodes did, in linear light
    if node(nt, 'ShaderNodeRGBToBW'):
        g = (rgb * np.array([0.2126, 0.7152, 0.0722])).sum(-1, keepdims=True)
        mr = node(nt, 'ShaderNodeMapRange')
        if mr:
            fmax = mr.inputs['From Max'].default_value; tmin = mr.inputs['To Min'].default_value
            g = tmin + (1 - tmin) * np.clip(g / fmax, 0, 1)
        rgb = np.repeat(g, 3, -1)
    mix = node(nt, 'ShaderNodeMixRGB')
    if mix:
        rgb = rgb * np.array(mix.inputs['Color2'].default_value[:3], dtype=np.float32)
    rgb = np.clip(rgb, 0, 1) ** (1 / 2.2)
    cap = 1024 if 'skin' in m.name else 256 if ('eye' in m.name.lower() or 'shoe' in m.name) else 512
    cap = min(cap, MAX)
    k = max(1, int(np.ceil(max(w, h) / cap)))
    if k > 1:
        H, W = h // k * k, w // k * k
        rgb = rgb[:H, :W].reshape(H // k, k, W // k, k, 3).mean((1, 3))
        al = al[:H, :W].reshape(H // k, k, W // k, k, 1).mean((1, 3))
    nh, nw = rgb.shape[:2]
    uses_alpha = any(l.to_socket.name == 'Alpha' for l in nt.links)
    new = bpy.data.images.new(f'{m.name}_baked', nw, nh, alpha=uses_alpha)
    new.pixels[:] = np.concatenate([rgb, al if uses_alpha else np.ones_like(al)], -1).ravel()
    ext = 'png' if uses_alpha else 'jpg'
    path = os.path.join(os.path.dirname(out), '_tex', f'{m.name}.{ext}')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    new.filepath_raw = path
    new.file_format = 'PNG' if uses_alpha else 'JPEG'
    bpy.context.scene.render.image_settings.quality = 85
    new.save()
    new = bpy.data.images.load(path)
    for n in list(nt.nodes):
        if n.bl_idname in ('ShaderNodeMixRGB', 'ShaderNodeRGBToBW', 'ShaderNodeMapRange'): nt.nodes.remove(n)
    tex.image = new
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    if uses_alpha:
        nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
        m.blend_method = 'CLIP'; m.alpha_threshold = 0.4

# only the character: the armature and its meshes
for o in list(bpy.data.objects):
    if o.type not in ('ARMATURE', 'MESH') or (o.type == 'MESH' and not o.parent):
        bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_skins=True, export_animations=False,
                          export_image_format='AUTO', export_jpeg_quality=85, export_yup=True, export_apply=False,
                          export_def_bones=False, export_morph=False)
print('GLB', out, os.path.getsize(out) // 1024, 'KB')
