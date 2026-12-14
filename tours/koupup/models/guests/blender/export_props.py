# The guests' things as one GLB (blender -b props.blend -P export_props.py -- out.glb): each thing a named node
import bpy, sys, os
out = sys.argv[sys.argv.index('--') + 1]
for o in bpy.data.objects:
    o.location = o.location if o.parent else (0, 0, 0)
# screens' pictures as JPEG, pages too (smaller)
for im in bpy.data.images:
    if im.size[0] > 1600:
        im.scale(im.size[0] // 2, im.size[1] // 2)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=85, export_yup=True, export_apply=True)
print('GLB', os.path.getsize(out) // 1024, 'KB')
