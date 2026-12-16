"""
Sahed portfolio - Blender camera-path hero sequence.
Architectural corridor / portal rings + crystal emblem + floating blocks.
Camera dollies through the corridor toward the emblem over 48 frames.
Palette (Midnight Classroom): ink navy #0a0f24, ivory #f4ede1,
amber #f0a63c, cobalt #2f5bff, ultraviolet #7c5cff.

Usage:
  blender -b --python make-camera-path.py -- <frames_out_dir> <blend_out_path>
Frames render as frame_0001.jpg .. frame_0048.jpg (960x540, EEVEE, 16 samples).
"""
import bpy
import math
import os
import random
import sys

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if len(argv) > 0 else os.path.join(os.getcwd(), "frames", "hero")
BLEND_OUT = argv[1] if len(argv) > 1 else os.path.join(os.getcwd(), "camera-path.blend")
os.makedirs(OUT_DIR, exist_ok=True)

random.seed(1802)
D = math.radians

# ---------------------------------------------------------------- clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def srgb(hexstr):
    h = hexstr.lstrip("#")
    vals = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
                 for v in vals) + (1.0,)

def mat(name, hexcol, roughness=0.45, metallic=0.0, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    col = srgb(hexcol)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = col
                break
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission
    return m

INK      = mat("InkNavy",     "#0a0f24", roughness=0.6)
INK_LIFT = mat("InkLift",     "#1a2145", roughness=0.5, metallic=0.15)
INK_MID  = mat("InkMid",      "#222b57", roughness=0.45, metallic=0.2)
FLOOR    = mat("Floor",       "#111736", roughness=0.32, metallic=0.25)
IVORY    = mat("Ivory",       "#f4ede1", roughness=0.42)
AMBER    = mat("Amber",       "#f0a63c", roughness=0.35, emission=1.6)
AMBER_HI = mat("AmberHi",     "#f0a63c", roughness=0.3,  emission=3.2)
COBALT   = mat("Cobalt",      "#2f5bff", roughness=0.35, emission=1.6)
VIOLET   = mat("Ultraviolet", "#7c5cff", roughness=0.35, emission=1.6)
CRYSTAL  = mat("Crystal",     "#7c5cff", roughness=0.14, metallic=0.1, emission=0.85)
CORE     = mat("CrystalCore", "#f0a63c", roughness=0.2,  emission=3.6)

# ---------------------------------------------------------------- primitives
def finish(obj, material=None, bevel=0.0, smooth=False):
    if material:
        obj.data.materials.append(material)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj

def box(name, loc, dims, material, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, bevel=bevel)

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot,
                                     major_radius=major, minor_radius=minor,
                                     major_segments=64, minor_segments=12)
    o = bpy.context.active_object
    o.name = name
    return finish(o, material, smooth=True)

def sphere(name, loc, radius, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=radius,
                                         segments=20, ring_count=14)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    return finish(o, material, smooth=True)

# ---------------------------------------------------------------- world
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = srgb("#0a0f24")
bg.inputs[1].default_value = 0.55

# ---------------------------------------------------------------- floor / runway
box("Floor", (0, 2, -0.11), (30, 46, 0.22), FLOOR)
box("Runway", (0, 2, 0.012), (4.6, 34, 0.024), INK_MID)
for side in (-1, 1):
    box("RunwayEdge", (side * 2.42, 2, 0.035), (0.09, 34, 0.05), AMBER)
    box("RunwayEdgeOuter", (side * 3.6, 2, 0.03), (0.05, 34, 0.04), COBALT)
# runway cross ticks
for i, y in enumerate(range(-13, 15, 3)):
    box(f"Tick{i}", (0, y, 0.03), (4.6, 0.07, 0.03),
        COBALT if i % 2 else VIOLET)

# ---------------------------------------------------------------- portal corridor
ring_mats = [AMBER, COBALT, VIOLET, COBALT, AMBER]
portal_ys = [-7.5, -3.0, 1.5, 6.0, 10.5]
for i, y in enumerate(portal_ys):
    m = ring_mats[i]
    # glowing ring facing the camera (torus plane -> XZ)
    torus(f"PortalRing{i}", (0, y, 2.85), 3.05, 0.085, m, rot=(D(90), 0, 0))
    torus(f"PortalRingThin{i}", (0, y, 2.85), 3.42, 0.03, IVORY, rot=(D(90), 0, 0))
    # architectural rectangular frame around the ring
    fw, fh, t = 8.4, 6.6, 0.42
    box(f"FrameTop{i}",    (0, y, fh),        (fw, t, t), INK_LIFT, bevel=0.03)
    box(f"FrameLeft{i}",   (-fw / 2, y, fh / 2), (t, t, fh), INK_LIFT, bevel=0.03)
    box(f"FrameRight{i}",  (fw / 2, y, fh / 2),  (t, t, fh), INK_LIFT, bevel=0.03)
    # emissive inner edge strips on the frame
    box(f"FrameGlowTop{i}",   (0, y - 0.23, fh - 0.28), (fw - 0.5, 0.05, 0.07), m)
    box(f"FrameGlowLeft{i}",  (-fw / 2 + 0.28, y - 0.23, fh / 2), (0.07, 0.05, fh - 0.4), m)
    box(f"FrameGlowRight{i}", (fw / 2 - 0.28, y - 0.23, fh / 2),  (0.07, 0.05, fh - 0.4), m)
    # side pylons / blocks flanking each portal
    for side in (-1, 1):
        h = 1.6 + (i % 3) * 0.7
        box(f"Pylon{i}_{side}", (side * 5.6, y, h / 2), (0.9, 0.9, h),
            INK_MID, bevel=0.04)
        box(f"PylonCap{i}_{side}", (side * 5.6, y, h + 0.07), (1.0, 1.0, 0.12),
            m, bevel=0.02)

# ceiling beams between portals
for i, y in enumerate([-5.2, -0.7, 3.8, 8.3]):
    box(f"Beam{i}", (0, y, 6.6), (8.4, 0.35, 0.35), INK_LIFT, bevel=0.03)
    box(f"BeamGlow{i}", (0, y, 6.38), (5.5, 0.06, 0.06),
        COBALT if i % 2 else AMBER)

# ---------------------------------------------------------------- floating blocks
block_mats = [INK_MID, INK_LIFT, IVORY, COBALT, AMBER, VIOLET]
blocks = []
for i in range(30):
    side = -1 if i % 2 == 0 else 1
    x = side * random.uniform(3.9, 7.2)
    y = random.uniform(-11, 13)
    z = random.uniform(0.7, 5.6)
    s = random.uniform(0.28, 0.95)
    m = block_mats[i % len(block_mats)] if i % 3 else random.choice(block_mats)
    b = box(f"FloatBlock{i}", (x, y, z),
            (s, s * random.uniform(0.6, 1.4), s), m,
            rot=(D(random.uniform(0, 40)), D(random.uniform(0, 40)),
                 D(random.uniform(0, 40))), bevel=0.03)
    blocks.append(b)

# dust / star particles
for i in range(70):
    sphere(f"Dust{i}",
           (random.uniform(-7, 7), random.uniform(-12, 15),
            random.uniform(0.4, 6.2)),
           random.uniform(0.02, 0.055),
           random.choice([AMBER, COBALT, IVORY, VIOLET]))

# ---------------------------------------------------------------- crystal emblem
EMBLEM = (0, 14.5, 2.9)
# faceted crystal: ico sphere stretched vertically, flat shaded
bpy.ops.mesh.primitive_ico_sphere_add(location=EMBLEM, radius=1.05, subdivisions=1)
crystal = bpy.context.active_object
crystal.name = "Crystal"
crystal.scale = (0.82, 0.82, 1.55)
finish(crystal, CRYSTAL)
bpy.ops.mesh.primitive_ico_sphere_add(location=EMBLEM, radius=0.52, subdivisions=1)
core = bpy.context.active_object
core.name = "CrystalCore"
core.scale = (0.8, 0.8, 1.5)
finish(core, CORE)

# pedestal + halo disc behind emblem
box("Pedestal", (0, 14.5, 0.45), (2.6, 2.6, 0.9), INK_LIFT, bevel=0.06)
box("PedestalGlow", (0, 14.5, 0.95), (2.75, 2.75, 0.1), AMBER, bevel=0.02)
torus("HaloRing", (0, 16.2, 2.9), 2.75, 0.06, AMBER_HI, rot=(D(90), 0, 0))
torus("HaloRing2", (0, 16.35, 2.9), 3.25, 0.035, COBALT, rot=(D(90), 0, 0))

# orbit rings around the crystal (animated)
orbit_rings = []
for i, (r, m, tilt) in enumerate([(1.75, AMBER, (D(68), D(12), 0)),
                                  (2.15, COBALT, (D(105), D(-18), D(20))),
                                  (2.5, IVORY, (D(84), D(28), D(-14)))]):
    ring = torus(f"OrbitRing{i}", EMBLEM, r, 0.045, m, rot=tilt)
    # small satellite sphere riding each ring
    sat = sphere(f"Satellite{i}", (r, 0, 0), 0.13, m)
    sat.parent = ring
    orbit_rings.append(ring)

# letter S in front of the crystal
bpy.ops.object.text_add(location=(0, 13.15, 2.9), rotation=(D(90), 0, 0))
txt = bpy.context.active_object
txt.name = "LetterS"
txt.data.body = "S"
txt.data.align_x = "CENTER"
txt.data.align_y = "CENTER"
txt.data.size = 1.9
txt.data.extrude = 0.09
txt.data.bevel_depth = 0.015
txt.data.materials.append(IVORY)

# ---------------------------------------------------------------- lights
def light(name, kind, loc, energy, hexcol, size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = srgb(hexcol)[:3]
    if kind == "AREA":
        ld.shape = "RECTANGLE"
        ld.size = size
        ld.size_y = size * 0.5
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    o.rotation_euler = rot
    scene.collection.objects.link(o)
    return o

light("KeyOverhead", "AREA", (0, -2, 9), 900, "#f4ede1", size=10)
light("EmblemGlow", "POINT", (0, 12.6, 3.2), 260, "#f0a63c")
light("CorridorCobalt", "POINT", (0, 0, 4.6), 150, "#2f5bff")
light("CorridorViolet", "POINT", (0, -9, 4.2), 110, "#7c5cff")
light("FillFront", "POINT", (0, -14, 4.5), 90, "#f4ede1")

# ---------------------------------------------------------------- camera + path
cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = 31
cam_data.clip_start = 0.1
cam_data.clip_end = 120
cam = bpy.data.objects.new("Camera", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

target = bpy.data.objects.new("CamTarget", None)
target.location = EMBLEM
scene.collection.objects.link(target)
con = cam.constraints.new("TRACK_TO")
con.target = target
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"

# dolly path: gentle S-sway while pushing through the portals to the emblem
cam_keys = [
    (1,  (0.0, -14.2, 2.5)),
    (12, (-1.7, -8.6, 3.15)),
    (24, (1.55, -2.6, 2.25)),
    (36, (-1.15, 2.6, 3.0)),
    (48, (0.0, 7.6, 2.75)),
]
for frame, loc in cam_keys:
    cam.location = loc
    cam.keyframe_insert("location", frame=frame)

target_keys = [
    (1,  (0, 14.5, 2.9)),
    (24, (0.4, 14.5, 2.75)),
    (48, (0, 14.5, 2.9)),
]
for frame, loc in target_keys:
    target.location = loc
    target.keyframe_insert("location", frame=frame)

# emblem / rings / blocks animation over the same 48 frames
for obj, zrot in [(crystal, D(55)), (core, D(-80))]:
    obj.rotation_euler = (0, 0, 0)
    obj.keyframe_insert("rotation_euler", frame=1)
    obj.rotation_euler = (0, 0, zrot)
    obj.keyframe_insert("rotation_euler", frame=48)

for i, ring in enumerate(orbit_rings):
    start = tuple(ring.rotation_euler)
    ring.keyframe_insert("rotation_euler", frame=1)
    ring.rotation_euler = (start[0] + D(28 + i * 14),
                           start[1] + D(46 - i * 10),
                           start[2] + D(70 + i * 22))
    ring.keyframe_insert("rotation_euler", frame=48)

for i, b in enumerate(blocks):
    z0 = b.location.z
    amp = 0.16 + (i % 4) * 0.06
    phase = 1 if i % 2 else -1
    b.keyframe_insert("location", frame=1)
    b.keyframe_insert("rotation_euler", frame=1)
    b.location.z = z0 + amp * phase
    b.rotation_euler.z += D(24 * phase)
    b.rotation_euler.x += D(12)
    b.keyframe_insert("location", frame=24)
    b.keyframe_insert("rotation_euler", frame=24)
    b.location.z = z0
    b.keyframe_insert("location", frame=48)

# smooth (bezier) interpolation everywhere - Blender default, stated for clarity
for obj in bpy.data.objects:
    ad = obj.animation_data
    if ad and ad.action:
        try:
            fcurves = list(ad.action.fcurves)
        except Exception:  # Blender 4.4+ layered actions
            fcurves = []
            try:
                for layer in ad.action.layers:
                    for strip in layer.strips:
                        bag = getattr(strip, "channelbag", None)
                        if callable(bag):
                            bag = bag()
                        if bag is not None and hasattr(bag, "fcurves"):
                            fcurves.extend(bag.fcurves)
            except Exception:
                fcurves = []  # bezier is the default interpolation anyway
        for fc in fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"

# ---------------------------------------------------------------- render setup
scene.frame_start = 1
scene.frame_end = 48
scene.render.fps = 24
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"  # Blender 4.2 - 5.2
except TypeError:
    scene.render.engine = "BLENDER_EEVEE"       # Blender 5.3+
scene.eevee.taa_render_samples = 16
scene.render.resolution_x = 960
scene.render.resolution_y = 540
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 74
scene.render.filepath = os.path.join(OUT_DIR, "frame_")
scene.render.use_file_extension = True
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "Medium Contrast"
except Exception:
    pass

bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
print("SAVED_BLEND", BLEND_OUT)
bpy.ops.render.render(animation=True)
print("RENDER_DONE", OUT_DIR)
