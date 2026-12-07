"""
KOUP café in Blender  (owner, 2026-12-07)

Builds the KOUP café in Blender from the café's own model (tours/koupup/koupup.glb, the one the live tour uses):
every wall, floor, stair, piece of furniture, sign, the barista and the cleaner, in their exact places.

The script:
  1. clears the scene and imports the café;
  2. sorts every part into collections:
       Building, Items (ITEM_<code>, the codes Admin's editor uses), People, Props, Decor,
       Tour helpers (invisible blocks, seats, walking paths: hidden, but kept for the tour);
  3. makes it render well: glass that lets light through, real lamps under every ceiling, a daylight sun and sky,
     the tour's painted-on shadows hidden (Blender casts real ones), filmic colour;
  4. puts a camera where tour visitors start, plus a wide camera over the café;
  5. (optional) exports a .glb back for Admin -> Tours, with every name and setting the tour needs.

How to run it (Blender 3.6, 4.x):
  - Open Blender -> the "Scripting" tab -> Open -> this file.
  - Set CAFE_GLB below to where koupup.glb is on your computer.
  - Press "Run Script" (or Alt+P). Importing takes up to a minute.
  - Press F12 to render from the visitor's camera.

Exporting for the tour: set EXPORT_GLB to a path and run again, or call export_for_tour("C:/path/koupup-blender.glb")
from Blender's Python console. Upload it to a TEST tour first (Admin -> Tours -> Add a tour, Private link), never
straight to KOUP's live tour. Blender stores the staff's skeletons its own way, so check that the barista and the
cleaner still move properly on the test tour.
"""

import math
import os

import bpy
from mathutils import Vector

# ------------------------------------------------------------------ settings

# Where koupup.glb is (the same file as tours/koupup/koupup.glb in the project).
CAFE_GLB = os.path.join(os.path.expanduser("~"), "Downloads", "koupup.glb")

# "CYCLES" = realistic light (slower); "EEVEE" = fast preview.
RENDER_ENGINE = "CYCLES"
RENDER_SAMPLES = 256
RESOLUTION = (1920, 1080)

# Time of day for the sun through the glass front: 0 = sunrise, 0.5 = noon, 1 = sunset.
DAYTIME = 0.35

# Interior lamps: warm white, like the café's LED coves.
LAMP_COLOUR = (1.0, 0.86, 0.70)
LAMP_POWER_W = 60.0  # per lamp (Blender watts)
LAMP_SPACING_M = 2.2

# Leave empty for no export; e.g. r"C:\Users\me\Desktop\koupup-blender.glb"
EXPORT_GLB = ""

# The café's measured levels (metres, Y up in the tour = Z up in Blender).
INSIDE_FLOOR = -1.24
INSIDE_CEILING = 1.90
EYE = 1.6


# ------------------------------------------------------------------ helpers

def log(*a):
    print("[KOUP]", *a)


def clear_scene():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.armatures):
        for d in list(block):
            if d.users == 0:
                block.remove(d)


def collection(name, parent=None):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    p = parent or bpy.context.scene.collection
    if c.name not in p.children:
        p.children.link(c)
    return c


def move_to(obj, coll):
    """Moves an object and all its children into a collection."""
    for o in [obj] + list(obj.children_recursive):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)


def chain_names(o):
    names = []
    while o:
        names.append(o.name)
        o = o.parent
    return names


def has_prefix(o, *prefixes):
    """Whether the object or one of its parents is named with one of the tour's prefixes."""
    return any(n.upper().startswith(p) for n in chain_names(o) for p in prefixes)


def principled(mat):
    if not mat or not mat.use_nodes:
        return None
    for n in mat.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n
    return None


def set_input(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return True
    return False


# ------------------------------------------------------------------ 1. import

def import_cafe():
    if not os.path.exists(CAFE_GLB):
        raise FileNotFoundError(f"koupup.glb not found at {CAFE_GLB} - set CAFE_GLB at the top of the script")
    before = set(bpy.data.objects)
    kw = dict(filepath=CAFE_GLB, import_shading="NORMALS", merge_vertices=False)
    try:
        # keeps the staff's bones as the tour made them (best for exporting back)
        bpy.ops.import_scene.gltf(**kw, bone_heuristic="TEMPERANCE", guess_original_bind_pose=True)
    except TypeError:
        bpy.ops.import_scene.gltf(**kw)
    new = [o for o in bpy.data.objects if o not in before]
    log(f"imported {len(new)} objects")
    return new


# ------------------------------------------------------------------ 2. sort

def organise(objs):
    root = collection("KOUP cafe")
    cols = {
        "building": collection("Building", root),
        "items": collection("Items (Admin codes)", root),
        "people": collection("People", root),
        "props": collection("Props", root),
        "decor": collection("Decor", root),
        "helpers": collection("Tour helpers (hidden)", root),
    }
    tops = [o for o in objs if o.parent is None or o.parent not in objs]
    # the café's top node holds everything: sort its children instead
    queue = []
    for t in tops:
        if t.type == "EMPTY" and t.name.upper().startswith("KOUPUP"):
            move_to(t, cols["building"])
            queue += list(t.children)
        else:
            queue.append(t)
    for o in queue:
        n = o.name.upper()
        if n.startswith(("BARISTA", "CLEANER")):
            move_to(o, cols["people"])
        elif n.startswith("ITEM"):  # ITEMS (the group) and each ITEM_<code>
            move_to(o, cols["items"])
        elif n.startswith("PROP"):
            move_to(o, cols["props"])
        elif n.startswith(("COLLIDER", "NAV", "SEAT_", "HOTSPOT_", "START", "SPAWN", "MENU_", "TOUR_FEATURES")):
            move_to(o, cols["helpers"])
        elif n.startswith("NOCOLLIDE"):
            move_to(o, cols["decor"])
        else:
            move_to(o, cols["building"])

    # invisible blocks and walking paths: hidden in the picture, kept for the tour
    for o in bpy.data.objects:
        if has_prefix(o, "COLLIDER", "NAV"):
            o.hide_render = True
            o.hide_set(True)
            o.display_type = "WIRE"
    for o in cols["helpers"].all_objects:
        if o.type == "EMPTY":
            o.empty_display_size = 0.15
    # every item shows its Admin code in the outliner's custom properties ("label" = what it is)
    count = sum(1 for o in cols["items"].all_objects if o.name.upper().startswith("ITEM_"))
    log(f"{count} items with Admin codes; collections made")
    return cols


# ------------------------------------------------------------------ 3. look

def improve_materials():
    seen = set()
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        name = o.name.lower()
        for slot in o.material_slots:
            m = slot.material
            if not m or m.name in seen:
                continue
            seen.add(m.name)
            node = principled(m)
            if not node:
                continue
            alpha = node.inputs["Alpha"].default_value if "Alpha" in node.inputs else 1.0
            if alpha < 0.5:
                # see-through panes (the glass front, the clear cups): real glass
                set_input(node, ["Transmission Weight", "Transmission"], 1.0)
                set_input(node, ["Alpha"], 1.0)
                set_input(node, ["Roughness"], 0.05)
                set_input(node, ["IOR"], 1.45)
                if hasattr(m, "blend_method"):
                    m.blend_method = "HASHED"
            # a little sheen so wood, tiles and paint catch the light
            set_input(node, ["Specular IOR Level", "Specular"], 0.4)
    # the tour's painted-on shadows under furniture: Blender casts real ones
    for o in bpy.data.objects:
        n = o.name.lower()
        if o.type == "MESH" and ("shadow" in n or "decal" in n):
            o.hide_render = True
    log(f"{len(seen)} materials adjusted")


def cafe_bounds():
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in bpy.data.objects:
        if o.type != "MESH" or o.hide_render or "sky" in o.name.lower() or "ground" in o.name.lower():
            continue
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    return lo, hi


def add_lights():
    scene = bpy.context.scene
    coll = collection("Lights")
    deps = bpy.context.evaluated_depsgraph_get()
    lo, hi = cafe_bounds()
    # a lamp under every ceiling: a grid over the plan, looking up from 1 m above each floor found
    placed = 0
    x = lo.x + LAMP_SPACING_M / 2
    while x < hi.x:
        y = lo.y + LAMP_SPACING_M / 2
        while y < hi.y:
            hit, floor, *_ = scene.ray_cast(deps, Vector((x, y, hi.z + 1)), Vector((0, 0, -1)))
            # walk down through the levels (a table top and the floor under it share one ceiling: one lamp)
            ceilings = set()
            while hit:
                up_hit, ceil, *_ = scene.ray_cast(deps, floor + Vector((0, 0, 1.0)), Vector((0, 0, 1)))
                if up_hit and 1.9 < ceil.z - floor.z < 4.5 and round(ceil.z, 1) not in ceilings:
                    ceilings.add(round(ceil.z, 1))
                    d = bpy.data.lights.new("Lamp", "AREA")
                    d.energy = LAMP_POWER_W
                    d.color = LAMP_COLOUR
                    d.size = 0.6
                    lamp = bpy.data.objects.new("Lamp", d)
                    lamp.location = (x, y, ceil.z - 0.05)
                    coll.objects.link(lamp)
                    placed += 1
                top = floor.z - 0.05
                hit, floor, *_ = scene.ray_cast(deps, Vector((x, y, top)), Vector((0, 0, -1)))
            y += LAMP_SPACING_M
        x += LAMP_SPACING_M
    # the sun through the glass front
    sd = bpy.data.lights.new("Sun", "SUN")
    sd.energy = 3.5
    sd.color = (1.0, 0.95, 0.88)
    sd.angle = math.radians(1.5)
    sun = bpy.data.objects.new("Sun", sd)
    elev = math.radians(10 + 60 * math.sin(math.pi * DAYTIME))
    azim = math.radians(90 + 180 * DAYTIME)
    sun.rotation_euler = (math.pi / 2 - elev, 0, azim)
    coll.objects.link(sun)
    log(f"{placed} ceiling lamps and a sun")


def set_world():
    w = bpy.context.scene.world or bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    try:
        sky = nt.nodes.new("ShaderNodeTexSky")
        sky.sky_type = "NISHITA"
        sky.sun_elevation = math.radians(10 + 60 * math.sin(math.pi * DAYTIME))
        sky.sun_rotation = math.radians(90 + 180 * DAYTIME)
    except Exception:
        sky = None
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.35
    if sky:
        nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (0.85, 0.9, 1.0, 1)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    # the tour's painted sky dome would block Blender's sky
    for o in bpy.data.objects:
        if o.type == "MESH" and "sky" in o.name.lower():
            o.hide_render = True


def set_render():
    s = bpy.context.scene
    if RENDER_ENGINE == "CYCLES":
        s.render.engine = "CYCLES"
        s.cycles.samples = RENDER_SAMPLES
        s.cycles.use_denoising = True
        try:
            prefs = bpy.context.preferences.addons["cycles"].preferences
            for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
                try:
                    prefs.compute_device_type = kind
                    break
                except TypeError:
                    continue
            prefs.get_devices()
            for d in prefs.devices:
                d.use = True
            s.cycles.device = "GPU"
        except Exception:
            s.cycles.device = "CPU"
    else:
        for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
            try:
                s.render.engine = eng
                break
            except TypeError:
                continue
    s.render.resolution_x, s.render.resolution_y = RESOLUTION
    for vt in ("AgX", "Filmic"):
        try:
            s.view_settings.view_transform = vt
            break
        except TypeError:
            continue
    try:
        s.view_settings.look = "AgX - Medium High Contrast" if s.view_settings.view_transform == "AgX" else "Medium High Contrast"
    except TypeError:
        pass


# ------------------------------------------------------------------ 4. cameras

def add_cameras():
    coll = collection("Cameras")
    start = next((o for o in bpy.data.objects if o.name.upper().startswith(("START", "SPAWN"))), None)
    cd = bpy.data.cameras.new("Visitor")
    cd.lens = 18
    cam = bpy.data.objects.new("Visitor camera", cd)
    if start:
        p = start.matrix_world.translation
        cam.location = (p.x, p.y, p.z + EYE)
        yaw = start.matrix_world.to_euler().z
    else:
        cam.location = (0, 0, INSIDE_FLOOR + EYE)
        yaw = 0
    cam.rotation_euler = (math.radians(88), 0, yaw)
    coll.objects.link(cam)
    bpy.context.scene.camera = cam

    lo, hi = cafe_bounds()
    mid = (lo + hi) / 2
    od = bpy.data.cameras.new("Overview")
    od.lens = 24
    over = bpy.data.objects.new("Overview camera", od)
    over.location = (hi.x + 6, lo.y - 6, hi.z + 6)
    direction = mid - over.location
    over.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    coll.objects.link(over)
    log("cameras: 'Visitor camera' (active) and 'Overview camera'")


# ------------------------------------------------------------------ 5. export for the tour

def export_for_tour(path):
    """Writes a .glb the tour can use: every name (ITEM_, COLLIDER, SEAT_ ...) and setting kept; lamps and cameras left
    out (the tour lights the café itself)."""
    bpy.ops.object.select_all(action="DESELECT")
    kw = dict(
        filepath=path,
        export_format="GLB",
        export_extras=True,
        export_yup=True,
        export_apply=False,
        export_cameras=False,
        export_lights=False,
        export_skins=True,
        export_animations=False,
    )
    # hidden parts (the invisible blocks) must go out too
    for k, v in (("use_visible", False), ("use_renderable", False), ("use_selection", False)):
        kw[k] = v
    try:
        bpy.ops.export_scene.gltf(**kw)
    except TypeError:
        for k in ("use_visible", "use_renderable", "export_skins"):
            kw.pop(k, None)
        bpy.ops.export_scene.gltf(**kw)
    log(f"exported {path} ({os.path.getsize(path) / 1048576:.1f} MB)")


# ------------------------------------------------------------------ run

def main():
    clear_scene()
    objs = import_cafe()
    organise(objs)
    improve_materials()
    set_world()
    add_lights()
    set_render()
    add_cameras()
    if EXPORT_GLB:
        export_for_tour(EXPORT_GLB)
    log("done - press F12 to render from the visitor's camera")


if __name__ == "__main__":
    main()
