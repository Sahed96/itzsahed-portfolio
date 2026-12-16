"""
Procedural low-poly GLB icons for Sahed's portfolio (itzsahed.cv).
Run headless on the PC:
  blender --background --python make-course-models.py --python-exit-code 1

Builds 4 models from primitives only (no external assets), each centred
near the origin, roughly 2 units wide, Principled materials, named objects.
Front of each model faces -Y in Blender (becomes +Z in glTF).
Outputs .glb + .blend into D:\\Sahed-Portfolio\\public\\models\\
Palette (2026-12-17 recolor): ink navy #0a0f24, ivory #f4ede1,
amber #f0a63c, cobalt #2f5bff, ultraviolet #7c5cff. Large dark surfaces
use lifted ink tints (#1a2145 / #222b57) so they stay visible on the
ink-navy site background. Old lime #b8f34d and sky #7dd3fc are gone.
"""
import bpy
import math
import os
from mathutils import Vector

OUT_DIR = r"D:\Sahed-Portfolio\public\models"

# ---------------------------------------------------------------- helpers

def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def hex_rgba(hexstr):
    h = hexstr.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), 1.0)

def mat(name, hexstr, roughness=0.45, metallic=0.0, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    col = hex_rgba(hexstr)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission > 0:
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = col
                break
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission
    return m

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras,
                  bpy.data.lights, bpy.data.curves):
        for item in list(block):
            if item.users == 0:
                block.remove(item)

def finish(obj, material, bevel=0.0, smooth=False):
    if material:
        obj.data.materials.append(material)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    if bevel > 0:
        mod = obj.modifiers.new("soft_edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

def box(name, loc, dims, material, rot=(0, 0, 0), bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = min(bevel, min(dims) * 0.32) if bevel else 0.0
    return finish(o, material, bevel=b)

def cyl(name, loc, radius, depth, material, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    return finish(o, material, smooth=True)

def cone(name, loc, r1, r2, depth, material, rot=(0, 0, 0), verts=32):
    bpy.ops.mesh.primitive_cone_add(
        vertices=verts, radius1=r1, radius2=r2, depth=depth,
        location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    return finish(o, material, smooth=True)

def sphere(name, loc, radius, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=20, ring_count=12, radius=radius, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, smooth=True)

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=36, minor_segments=10, major_radius=major,
        minor_radius=minor, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    return finish(o, material, smooth=True)

def arc_tube(name, center, radius, tube, start_deg, end_deg, material,
             arc_steps=28, tube_steps=8):
    """Tube swept along an arc in the XZ plane (angles from +X, CCW to +Z)."""
    verts, faces = [], []
    cx, cy, cz = center
    for i in range(arc_steps + 1):
        a = math.radians(start_deg + (end_deg - start_deg) * i / arc_steps)
        px, pz = cx + radius * math.cos(a), cz + radius * math.sin(a)
        # ring frame: radial dir in XZ, binormal = Y
        rx, rz = math.cos(a), math.sin(a)
        for j in range(tube_steps):
            t = 2 * math.pi * j / tube_steps
            off_r, off_y = tube * math.cos(t), tube * math.sin(t)
            verts.append((px + rx * off_r, cy + off_y, pz + rz * off_r))
    for i in range(arc_steps):
        for j in range(tube_steps):
            a = i * tube_steps + j
            b = i * tube_steps + (j + 1) % tube_steps
            c = (i + 1) * tube_steps + (j + 1) % tube_steps
            d = (i + 1) * tube_steps + j
            faces.append((a, b, c, d))
    # end caps (fans around arc endpoints)
    for end_i, flip in ((0, True), (arc_steps, False)):
        a = math.radians(start_deg if end_i == 0 else end_deg)
        ci = len(verts)
        verts.append((cx + radius * math.cos(a), cy, cz + radius * math.sin(a)))
        base = end_i * tube_steps
        for j in range(tube_steps):
            nxt = (j + 1) % tube_steps
            faces.append((ci, base + nxt, base + j) if flip
                         else (ci, base + j, base + nxt))
    mesh = bpy.data.meshes.new(name + "Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    return finish(o, material, smooth=True)

def export(name):
    os.makedirs(OUT_DIR, exist_ok=True)
    glb = os.path.join(OUT_DIR, name + ".glb")
    blend = os.path.join(OUT_DIR, name + ".blend")
    polys = sum(len(o.data.polygons) for o in bpy.data.objects
                if o.type == "MESH")
    verts = sum(len(o.data.vertices) for o in bpy.data.objects
                if o.type == "MESH")
    # world bbox size for a sanity print
    pts = []
    for o in bpy.data.objects:
        if o.type == "MESH":
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    size = tuple(round(max(p[i] for p in pts) - min(p[i] for p in pts), 3)
                 for i in range(3))
    center = tuple(round((max(p[i] for p in pts) + min(p[i] for p in pts)) / 2, 3)
                   for i in range(3))
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    try:
        # no textures in these models: skip UVs/tangents to keep GLBs small
        bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB",
                                  export_apply=True, export_texcoords=False,
                                  export_tangents=False)
    except TypeError:
        bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB",
                                  export_apply=True)
    print("MODEL_DONE %s glb_bytes=%d blend_bytes=%d objects=%d verts=%d "
          "polys=%d size_xyz=%s center_xyz=%s" % (
              name, os.path.getsize(glb), os.path.getsize(blend),
              len([o for o in bpy.data.objects if o.type == "MESH"]),
              verts, polys, size, center))

D = math.radians

# ---------------------------------------------------------------- 1. web </>
def build_course_web():
    clear_scene()
    amber = mat("Amber", "#f0a63c", roughness=0.35, emission=0.25)
    dark = mat("InkWindow", "#1a2145", roughness=0.5, metallic=0.15)
    ivory = mat("Ivory", "#f4ede1", roughness=0.4)
    cobalt = mat("Cobalt", "#2f5bff", roughness=0.35, emission=0.3)
    violet = mat("Ultraviolet", "#7c5cff", roughness=0.35, emission=0.3)
    # code-editor window plate
    box("CodeWindow", (0, 0.10, 0), (1.95, 0.14, 1.35), dark, bevel=0.06)
    box("WindowTopBar", (0, 0.015, 0.52), (1.95, 0.05, 0.30), dark, bevel=0.02)
    for i, m in enumerate((amber, violet, cobalt)):
        cyl("WindowDot%d" % (i + 1), (-0.78 + i * 0.20, -0.03, 0.52),
            0.055, 0.05, m, rot=(D(90), 0, 0), verts=20)
    # brackets: pairs of angled bars in the XZ plane (rotate about Y)
    arm = (0.17, 0.20, 0.66)   # thickness, depth, length
    # left "<"  (point at x=-0.82, open ends toward centre)
    box("BracketLeftTop", (-0.60, -0.06, 0.05), arm, amber, rot=(0, D(42), 0))
    box("BracketLeftBottom", (-0.60, -0.06, -0.35), arm, amber, rot=(0, D(-42), 0))
    # right ">"
    box("BracketRightTop", (0.60, -0.06, 0.05), arm, amber, rot=(0, D(-42), 0))
    box("BracketRightBottom", (0.60, -0.06, -0.35), arm, amber, rot=(0, D(42), 0))
    # slash "/"
    box("Slash", (0, -0.06, -0.15), (0.16, 0.20, 0.92), ivory, rot=(0, D(22), 0))
    export("course-web")

# ---------------------------------------------------------------- 2. IT router
def build_course_it():
    clear_scene()
    cobalt = mat("Cobalt", "#2f5bff", roughness=0.35, emission=0.35)
    violet = mat("Ultraviolet", "#7c5cff", roughness=0.35, emission=0.35)
    dark = mat("InkBody", "#1a2145", roughness=0.5, metallic=0.15)
    darker = mat("InkTrim", "#0a0f24", roughness=0.55)
    amber = mat("Amber", "#f0a63c", roughness=0.35, emission=0.5)
    ivory = mat("Ivory", "#f4ede1", roughness=0.4, emission=0.2)
    # body
    box("RouterBody", (0, 0, -0.55), (1.75, 0.58, 0.34), dark, bevel=0.09)
    box("RouterTopStripe", (0, 0, -0.365), (1.55, 0.44, 0.045), cobalt, bevel=0.02)
    box("RouterFrontPanel", (0, -0.285, -0.55), (1.45, 0.04, 0.18), darker, bevel=0.015)
    # front LEDs
    for i, m in enumerate((amber, cobalt, violet, ivory)):
        sphere("Led%d" % (i + 1), (-0.55 + i * 0.24, -0.31, -0.55), 0.045, m)
    # front ports (right side)
    for i in range(2):
        box("Port%d" % (i + 1), (0.48 + i * 0.24, -0.30, -0.55),
            (0.16, 0.05, 0.11), cobalt, bevel=0.01)
    # antennas (tilted outward), cobalt tips
    for side, sx in (("Left", -1), ("Right", 1)):
        tilt = D(13 * sx)  # top leans away from centre
        base = Vector((0.68 * sx, 0.17, -0.42))
        direction = Vector((math.sin(D(13)) * sx, 0, math.cos(D(13))))
        mid = base + direction * 0.48
        tip = base + direction * 1.00
        cyl("AntennaBase" + side, tuple(base), 0.085, 0.14, darker)
        cyl("Antenna" + side, tuple(mid), 0.045, 0.96, dark, rot=(0, tilt, 0))
        sphere("AntennaTip" + side, tuple(tip), 0.075, cobalt)
    # signal arcs above centre + source dot
    sphere("SignalDot", (0, 0.05, -0.12), 0.075, amber)
    for i, r in enumerate((0.30, 0.50, 0.70)):
        arc_tube("SignalArc%d" % (i + 1), (0, 0.05, -0.12), r, 0.038,
                 38, 142, violet)
    export("course-it")

# ---------------------------------------------------------------- 3. megaphone
def build_course_marketing():
    clear_scene()
    ivory = mat("Ivory", "#f4ede1", roughness=0.42)
    amber = mat("Amber", "#f0a63c", roughness=0.38, emission=0.12)
    violet = mat("Ultraviolet", "#7c5cff", roughness=0.38, emission=0.2)
    dark = mat("InkGrip", "#1a2145", roughness=0.55)
    ink = mat("InkNavy", "#0a0f24", roughness=0.6)
    # cone axis along X: mouth (radius1) toward +X, throat toward -X.
    # primitive_cone: radius1 at -Z, radius2 at +Z; rot Y -90 maps +Z -> -X.
    cone("MegaphoneBody", (-0.28, 0, 0.12), 0.58, 0.17, 1.15, ivory,
         rot=(0, D(-90), 0))
    # amber band near the mouth (short cone slice, slightly proud of body)
    cone("MegaphoneBand", (0.08, 0, 0.12), 0.57, 0.48, 0.26, amber,
         rot=(0, D(-90), 0))
    # mouth rim + dark inner disc
    torus("MegaphoneRim", (0.295, 0, 0.12), 0.58, 0.055, amber, rot=(0, D(90), 0))
    cyl("MegaphoneInner", (0.30, 0, 0.12), 0.48, 0.04, ink, rot=(0, D(90), 0))
    sphere("MegaphoneThroatCap", (-0.88, 0, 0.12), 0.17, amber, scale=(0.75, 1, 1))
    cyl("MegaphoneNeck", (-0.78, 0, 0.12), 0.13, 0.22, dark, rot=(0, D(90), 0))
    # handle grip under the throat, angled back; small trigger
    box("HandleGrip", (-0.62, 0, -0.38), (0.17, 0.20, 0.62), dark,
        rot=(0, D(14), 0), bevel=0.05)
    box("HandleTrigger", (-0.44, 0, -0.16), (0.09, 0.10, 0.24), amber,
        rot=(0, D(14), 0), bevel=0.03)
    box("HandleMount", (-0.66, 0, -0.06), (0.30, 0.22, 0.16), dark, bevel=0.04)
    # sound arcs to the right of the mouth  ) )
    for i, r in enumerate((0.34, 0.55)):
        arc_tube("SoundArc%d" % (i + 1), (0.30, 0, 0.12), r, 0.040,
                 -48, 48, amber if i == 0 else violet)
    export("course-marketing")

# ---------------------------------------------------------------- 4. cert folder
def build_cert_folder():
    clear_scene()
    slate = mat("FolderInk", "#1a2145", roughness=0.5, metallic=0.1)
    slate_front = mat("FolderFront", "#222b57", roughness=0.5, metallic=0.1)
    amber = mat("Amber", "#f0a63c", roughness=0.35, emission=0.25)
    violet = mat("Ultraviolet", "#7c5cff", roughness=0.35, emission=0.2)
    ivory = mat("Certificate", "#f4ede1", roughness=0.55)
    ink = mat("InkLines", "#0a0f24", roughness=0.6)
    seal = mat("SealAmber", "#f0a63c", roughness=0.35, metallic=0.35)
    # back panel + amber tab (top-left)
    box("FolderBack", (0, 0.13, -0.18), (1.75, 0.09, 1.18), slate, bevel=0.05)
    box("FolderTab", (-0.48, 0.13, 0.47), (0.68, 0.10, 0.24), amber, bevel=0.04)
    # certificate sheet emerging, tilted slightly back
    tilt = D(-7)
    box("CertificateSheet", (0.05, 0.0, 0.03), (1.38, 0.045, 1.48), ivory,
        rot=(tilt, 0, 0), bevel=0.015)
    # printed lines on the visible upper part of the sheet.
    # Sheet front face points -Y; offset lines along its tilted normal.
    # Local point (x, -0.035, z_local) rotated about X by tilt around sheet centre.
    def on_sheet(x, z_local):
        y0, z0 = -0.035, z_local
        y = y0 * math.cos(tilt) - z0 * math.sin(tilt)
        z = y0 * math.sin(tilt) + z0 * math.cos(tilt)
        return (0.05 + x, y, 0.03 + z)
    box("CertTitleLine", on_sheet(0, 0.54), (0.72, 0.02, 0.075), violet,
        rot=(tilt, 0, 0), bevel=0.008)
    for i, w in enumerate((0.95, 0.85)):
        box("CertLine%d" % (i + 1), on_sheet(-0.10, 0.37 - i * 0.12),
            (w, 0.02, 0.045), ink, rot=(tilt, 0, 0), bevel=0.008)
    box("CertSignatureLine", on_sheet(-0.32, 0.08), (0.45, 0.02, 0.04), ink,
        rot=(tilt, 0, 0), bevel=0.008)
    # seal + ribbons, lower-right of the visible sheet area
    sx, sy, sz = on_sheet(0.44, 0.08)
    cyl("CertSeal", (sx, sy - 0.01, sz), 0.13, 0.045, seal,
        rot=(D(90) + tilt, 0, 0), verts=24)
    # front panel (lower than back) + amber top stripe + bottom spine
    box("FolderFront", (0, -0.15, -0.44), (1.75, 0.09, 0.84), slate_front,
        bevel=0.05)
    box("FolderFrontStripe", (0, -0.20, -0.04), (1.75, 0.04, 0.07), amber,
        bevel=0.015)
    box("FolderSpine", (0, 0.0, -0.78), (1.75, 0.36, 0.10), slate, bevel=0.04)
    # small label plate on the front
    box("FolderLabel", (-0.38, -0.205, -0.48), (0.62, 0.03, 0.20), ivory,
        bevel=0.02)
    box("FolderLabelLine", (-0.38, -0.225, -0.48), (0.44, 0.02, 0.05), ink,
        bevel=0.008)
    export("cert-folder")

# ---------------------------------------------------------------- main
bpy.context.scene.unit_settings.system = "METRIC"
build_course_web()
build_course_it()
build_course_marketing()
build_cert_folder()
print("ALL_MODELS_DONE")
