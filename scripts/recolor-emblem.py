"""
Recolor sahed-emblem to the 2026-12-17 palette and re-export the GLB.
Run headless on the PC:
  blender --background D:\\Sahed-Portfolio\\public\\models\\sahed-emblem.blend ^
      --python recolor-emblem.py --python-exit-code 1

Palette: ink navy #0a0f24, ivory #f4ede1, amber #f0a63c,
cobalt #2f5bff, ultraviolet #7c5cff.
  LimeCrystal (Gem2/4/6 + OrbitRing1)  -> AmberCrystal
  BlueCrystal (Gem1/3/5)                -> CobaltCrystal
  BlueCrystal on CrystalCore            -> UltravioletCrystal (split)
  Pearl (OrbitRing2 + SAHEDLetters)     -> Ivory
  DarkMetal (OrbitRing3)                -> InkMetal (lifted ink tint
                                           #1a2145, visible on ink bg)
Old lime/sky are gone. Geometry, roughness and metallic are untouched.
"""
import bpy
import os

OUT_DIR = r"D:\Sahed-Portfolio\public\models"
NAME = "sahed-emblem"


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hexstr):
    h = hexstr.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), 1.0)


def find_material(*names):
    for n in names:
        m = bpy.data.materials.get(n)
        if m:
            return m
    raise RuntimeError("material not found: %s" % (names,))


def recolor(mat, new_name, hexstr, emission_strength,
            metallic=None, roughness=None):
    mat.name = new_name
    col = hex_rgba(hexstr)
    bsdf = None
    for node in mat.node_tree.nodes:
        if node.type == "BSDF_PRINCIPLED":
            bsdf = node
            break
    if bsdf is None:
        raise RuntimeError("no Principled BSDF in %s" % new_name)
    bsdf.inputs["Base Color"].default_value = col
    if metallic is not None:
        bsdf.inputs["Metallic"].default_value = metallic
    if roughness is not None:
        bsdf.inputs["Roughness"].default_value = roughness
    for key in ("Emission Color", "Emission"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = col
            break
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    print("RECOLORED %s -> %s emission=%.2f" % (new_name, hexstr,
                                                emission_strength))
    return mat


amber = recolor(find_material("LimeCrystal", "AmberCrystal"),
                "AmberCrystal", "#f0a63c", 0.85)
cobalt = recolor(find_material("BlueCrystal", "CobaltCrystal"),
                 "CobaltCrystal", "#2f5bff", 0.75)
# Ivory was Pearl at metallic 0.7 (read grey on ink): soften it.
recolor(find_material("Pearl", "Ivory"), "Ivory", "#f4ede1", 0.0,
        metallic=0.25, roughness=0.3)
recolor(find_material("DarkMetal", "InkMetal"), "InkMetal", "#1a2145", 0.0,
        metallic=0.6, roughness=0.35)

# Split the core off cobalt into ultraviolet.
core = bpy.data.objects.get("CrystalCore")
if core is None:
    raise RuntimeError("CrystalCore object not found")
violet = bpy.data.materials.get("UltravioletCrystal")
if violet is None:
    violet = cobalt.copy()
recolor(violet, "UltravioletCrystal", "#7c5cff", 0.8)
core.data.materials.clear()
core.data.materials.append(violet)
print("CORE_MATERIAL UltravioletCrystal")

# Report final assignment, then save .blend + export .glb in place.
for obj in bpy.data.objects:
    if obj.type == "MESH":
        mats = [s.material.name if s.material else None
                for s in obj.material_slots]
        print("OBJ_MAT %s %s" % (obj.name, mats))

blend = os.path.join(OUT_DIR, NAME + ".blend")
glb = os.path.join(OUT_DIR, NAME + ".glb")
bpy.ops.wm.save_as_mainfile(filepath=blend)
try:
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB",
                              export_apply=True, export_texcoords=False,
                              export_tangents=False)
except TypeError:
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB",
                              export_apply=True)
print("MODEL_DONE %s glb_bytes=%d blend_bytes=%d" % (
    NAME, os.path.getsize(glb), os.path.getsize(blend)))
print("EMBLEM_RECOLOR_DONE")
