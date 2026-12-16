import bpy, math, os
from mathutils import Vector
MODELS = ["course-web", "course-it", "course-marketing", "cert-folder"]
SRC = r"D:\Sahed-Portfolio\public\models"
OUT = os.path.join(os.environ.get("TEMP", r"C:\Windows\Temp"), "model-previews")
os.makedirs(OUT, exist_ok=True)
for name in MODELS:
    bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, name + ".blend"))
    scene = bpy.context.scene
    # world: dark site background, soft ambient
    world = bpy.data.worlds.new("PreviewWorld") if not scene.world else scene.world
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.004, 0.006, 0.01, 1.0)
    bg.inputs[1].default_value = 1.0
    # camera 3/4 front view (front faces -Y)
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (1.9, -4.6, 1.5)
    direction = Vector((0, 0, 0)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam_data.lens = 55
    scene.camera = cam
    # key light
    sun_data = bpy.data.lights.new("PreviewSun", "SUN")
    sun_data.energy = 3.0
    sun = bpy.data.objects.new("PreviewSun", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-35))
    # fill point light front-left
    pt_data = bpy.data.lights.new("PreviewFill", "POINT")
    pt_data.energy = 18.0
    pt = bpy.data.objects.new("PreviewFill", pt_data)
    scene.collection.objects.link(pt)
    pt.location = (-2.5, -3.0, 1.2)
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        try:
            scene.render.engine = eng
            break
        except Exception:
            continue
    scene.render.resolution_x = 640
    scene.render.resolution_y = 640
    scene.render.filepath = os.path.join(OUT, name + "-preview.png")
    bpy.ops.render.render(write_still=True)
    print("RENDER_DONE", name, scene.render.engine, scene.render.filepath)
print("ALL_RENDERS_DONE", OUT)
