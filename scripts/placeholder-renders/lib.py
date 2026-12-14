"""Procedural helpers for Urban Mark placeholder architectural renders (Blender 5.3 bpy)."""
import bpy
import bmesh
import math
import random
from mathutils import Vector, Matrix, noise

# --------------------------------------------------------------------------- basics


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(7)


def lin(hexstr):
    """sRGB hex -> linear RGBA tuple."""
    h = hexstr.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def new_obj(name, mesh):
    obj = bpy.data.objects.new(name, mesh)
    return link(obj)


def set_smooth(obj, smooth=True):
    for p in obj.data.polygons:
        p.use_smooth = smooth


# --------------------------------------------------------------------------- materials

_MAT_CACHE = {}


def _mat(name):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt


def _principled(nt, **kw):
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    for k, v in kw.items():
        p.inputs[k].default_value = v
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(p.outputs[0], out.inputs[0])
    return p, out


def _objcoord(nt, scale=(1, 1, 1), rot=(0, 0, 0)):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    mp.inputs["Rotation"].default_value = rot
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    return mp.outputs[0]


def _bump(nt, height_socket, strength=0.1, distance=0.01):
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = distance
    nt.links.new(height_socket, b.inputs["Height"])
    return b.outputs[0]


def _ramp(nt, fac_socket, stops):
    r = nt.nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], lin(stops[0][1])
    els[1].position, els[1].color = stops[-1][0], lin(stops[-1][1])
    for pos, col in stops[1:-1]:
        e = els.new(pos)
        e.color = lin(col)
    nt.links.new(fac_socket, r.inputs[0])
    return r.outputs[0]


def mat_plaster(color="#ECE6DC", var="#E2DACD", scale=1.4, bump=0.04, name=None):
    key = ("plaster", color, var, scale, bump)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "plaster")
    p, _ = _principled(nt, Roughness=0.92)
    p.inputs["Specular IOR Level"].default_value = 0.25
    co = _objcoord(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 2.5
    n.inputs["Detail"].default_value = 6
    n.inputs["Roughness"].default_value = 0.6
    nt.links.new(co, n.inputs["Vector"])
    col = _ramp(nt, n.outputs["Fac"], [(0.35, var), (0.65, color)])
    nt.links.new(col, p.inputs["Base Color"])
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 40
    n2.inputs["Detail"].default_value = 8
    nt.links.new(co, n2.inputs["Vector"])
    nt.links.new(_bump(nt, n2.outputs["Fac"], bump, 0.02), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


def mat_wood(light="#B98F63", dark="#8A6342", scale=1.0, planks=True, plank_w=0.22, plank_l=2.4,
             rough=0.45, coat=0.0, axis="X", name=None):
    """Grain runs along `axis` (object space)."""
    key = ("wood", light, dark, scale, planks, plank_w, plank_l, rough, coat, axis)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "wood")
    p, _ = _principled(nt, Roughness=rough)
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.2
    rot = (0, 0, 0) if axis == "X" else ((0, 0, math.pi / 2) if axis == "Y" else (0, math.pi / 2, 0))
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = rot
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    co = mp.outputs[0]
    # grain: long streaks along X (noise stretched) + fine annual-ring bands
    sep = nt.nodes.new("ShaderNodeMapping")
    sep.inputs["Scale"].default_value = (0.25 * scale, 22 * scale, 22 * scale)
    nt.links.new(co, sep.inputs[0])
    wave = nt.nodes.new("ShaderNodeTexNoise")
    wave.inputs["Scale"].default_value = 1.0
    wave.inputs["Detail"].default_value = 6
    wave.inputs["Roughness"].default_value = 0.55
    nt.links.new(sep.outputs[0], wave.inputs["Vector"])
    rings = nt.nodes.new("ShaderNodeTexWave")
    rings.wave_type = "BANDS"
    # vertical-grain boards are mostly seen face-on (±Y faces): run the rings
    # across the face, not through the board's thickness
    rings.bands_direction = "Z" if axis == "Z" else "Y"
    rings.inputs["Scale"].default_value = 14 * scale
    rings.inputs["Distortion"].default_value = 1.6
    rings.inputs["Detail"].default_value = 2
    rings.inputs["Detail Scale"].default_value = 0.6
    nt.links.new(co, rings.inputs["Vector"])
    fine_map = nt.nodes.new("ShaderNodeMapping")
    fine_map.inputs["Scale"].default_value = (2 * scale, 160 * scale, 160 * scale)
    nt.links.new(co, fine_map.inputs[0])
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 1.0
    fine.inputs["Detail"].default_value = 2
    nt.links.new(fine_map.outputs[0], fine.inputs["Vector"])
    mix1 = nt.nodes.new("ShaderNodeMix")
    mix1.data_type = "FLOAT"
    mix1.inputs["Factor"].default_value = 0.35
    nt.links.new(wave.outputs["Fac"], mix1.inputs[2])
    nt.links.new(rings.outputs["Fac"], mix1.inputs[3])
    fac = mix1.outputs[0]
    if planks:
        br = nt.nodes.new("ShaderNodeTexBrick")
        br.offset = 0.37
        br.offset_frequency = 1
        br.squash = 1
        br.inputs["Scale"].default_value = 1.0
        br.inputs["Brick Width"].default_value = plank_l
        br.inputs["Row Height"].default_value = plank_w
        br.inputs["Mortar Size"].default_value = 0.0018
        br.inputs["Mortar Smooth"].default_value = 0.2
        br.inputs["Bias"].default_value = 0
        br.inputs["Color1"].default_value = (0.0, 0, 0, 1)
        br.inputs["Color2"].default_value = (1.0, 1, 1, 1)
        br.inputs["Mortar"].default_value = (0.5, 0.5, 0.5, 1)
        nt.links.new(co, br.inputs["Vector"])
        mix2 = nt.nodes.new("ShaderNodeMix")
        mix2.data_type = "FLOAT"
        mix2.inputs["Factor"].default_value = 0.28
        nt.links.new(fac, mix2.inputs[2])
        nt.links.new(br.outputs["Color"], mix2.inputs[3])
        fac = mix2.outputs[0]
        # mortar groove darkening
        inv = nt.nodes.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1.0
        nt.links.new(br.outputs["Fac"], inv.inputs[1])
        bump_src = inv.outputs[0]
    col = _ramp(nt, fac, [(0.3, dark), (0.55, light), (0.75, light)])
    if planks:
        mixc = nt.nodes.new("ShaderNodeMix")
        mixc.data_type = "RGBA"
        mixc.blend_type = "MULTIPLY"
        nt.links.new(br.outputs["Fac"], mixc.inputs["Factor"])
        nt.links.new(col, mixc.inputs[6])
        mixc.inputs[7].default_value = (0.35, 0.3, 0.27, 1)
        col = mixc.outputs[2]
    nt.links.new(col, p.inputs["Base Color"])
    h = nt.nodes.new("ShaderNodeMath")
    h.operation = "ADD"
    nt.links.new(fine.outputs["Fac"], h.inputs[0])
    if planks:
        hm = nt.nodes.new("ShaderNodeMath")
        hm.operation = "MULTIPLY"
        hm.inputs[1].default_value = -3.0
        nt.links.new(br.outputs["Fac"], hm.inputs[0])
        nt.links.new(hm.outputs[0], h.inputs[1])
    else:
        h.inputs[1].default_value = 0
    nt.links.new(_bump(nt, h.outputs[0], 0.08, 0.004), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


def mat_stone(base="#D9CDB9", vein="#C4B49B", light="#E6DCCB", rough=0.5, tiles=None, scale=1.0,
              streak=True, name=None, grout="#BFB3A0"):
    """Travertine / limestone. tiles=(w,h) in meters for big-format tiles (object XY)."""
    key = ("stone", base, vein, light, rough, tiles, scale, streak)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "stone")
    p, _ = _principled(nt, Roughness=rough)
    co = _objcoord(nt, (scale, scale, scale))
    st = nt.nodes.new("ShaderNodeMapping")
    st.inputs["Scale"].default_value = (0.8, 0.8, 6.0) if streak else (1, 1, 1)
    nt.links.new(co, st.inputs[0])
    st2 = nt.nodes.new("ShaderNodeMapping")
    st2.inputs["Scale"].default_value = (1.0, 7.0, 1.0) if streak else (1, 1, 1)
    nt.links.new(co, st2.inputs[0])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 3
    n.inputs["Detail"].default_value = 8
    n.inputs["Roughness"].default_value = 0.65
    nt.links.new(st2.outputs[0], n.inputs["Vector"])
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 1.2
    n2.inputs["Detail"].default_value = 3
    nt.links.new(co, n2.inputs["Vector"])
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type = "FLOAT"
    mx.inputs["Factor"].default_value = 0.5
    nt.links.new(n.outputs["Fac"], mx.inputs[2])
    nt.links.new(n2.outputs["Fac"], mx.inputs[3])
    col = _ramp(nt, mx.outputs[0], [(0.3, vein), (0.5, base), (0.72, light)])
    # pits
    v = nt.nodes.new("ShaderNodeTexVoronoi")
    v.inputs["Scale"].default_value = 28
    nt.links.new(st2.outputs[0], v.inputs["Vector"])
    pit = nt.nodes.new("ShaderNodeMath")
    pit.operation = "LESS_THAN"
    pit.inputs[1].default_value = 0.06
    nt.links.new(v.outputs["Distance"], pit.inputs[0])
    if tiles:
        br = nt.nodes.new("ShaderNodeTexBrick")
        br.offset = 0.5
        br.offset_frequency = 2
        br.inputs["Scale"].default_value = 1.0
        br.inputs["Brick Width"].default_value = tiles[0]
        br.inputs["Row Height"].default_value = tiles[1]
        br.inputs["Mortar Size"].default_value = 0.0025
        br.inputs["Mortar Smooth"].default_value = 0.1
        br.inputs["Bias"].default_value = 0
        br.inputs["Color1"].default_value = (1, 1, 1, 1)
        br.inputs["Color2"].default_value = (0.93, 0.93, 0.93, 1)
        nt.links.new(co, br.inputs["Vector"])
        mixc = nt.nodes.new("ShaderNodeMix")
        mixc.data_type = "RGBA"
        mixc.blend_type = "MULTIPLY"
        mixc.inputs["Factor"].default_value = 1.0
        nt.links.new(col, mixc.inputs[6])
        nt.links.new(br.outputs["Color"], mixc.inputs[7])
        mixg = nt.nodes.new("ShaderNodeMix")
        mixg.data_type = "RGBA"
        nt.links.new(br.outputs["Fac"], mixg.inputs["Factor"])
        nt.links.new(mixc.outputs[2], mixg.inputs[6])
        mixg.inputs[7].default_value = lin(grout)
        col = mixg.outputs[2]
    nt.links.new(col, p.inputs["Base Color"])
    hb = nt.nodes.new("ShaderNodeMath")
    hb.operation = "MULTIPLY_ADD"
    hb.inputs[1].default_value = -0.6
    nt.links.new(pit.outputs[0], hb.inputs[0])
    nt.links.new(n.outputs["Fac"], hb.inputs[2])
    if tiles:
        hb2 = nt.nodes.new("ShaderNodeMath")
        hb2.operation = "MULTIPLY_ADD"
        hb2.inputs[1].default_value = -1.0
        nt.links.new(br.outputs["Fac"], hb2.inputs[0])
        nt.links.new(hb.outputs[0], hb2.inputs[2])
        hsock = hb2.outputs[0]
    else:
        hsock = hb.outputs[0]
    nt.links.new(_bump(nt, hsock, 0.15, 0.004), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


def mat_marble(base="#EDE9E2", vein="#9C958C", rough=0.18, scale=1.0, name=None):
    key = ("marble", base, vein, rough, scale)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "marble")
    p, _ = _principled(nt, Roughness=rough)
    co = _objcoord(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.2
    n.inputs["Detail"].default_value = 10
    n.inputs["Roughness"].default_value = 0.7
    nt.links.new(co, n.inputs["Vector"])
    w = nt.nodes.new("ShaderNodeTexWave")
    w.inputs["Scale"].default_value = 1.4
    w.inputs["Distortion"].default_value = 12
    w.inputs["Detail"].default_value = 6
    w.wave_profile = "SIN"
    nt.links.new(co, w.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], w.inputs["Phase Offset"])
    col = _ramp(nt, w.outputs["Fac"], [(0.0, vein), (0.06, base), (0.95, base), (1.0, "#D7D1C7")])
    nt.links.new(col, p.inputs["Base Color"])
    _MAT_CACHE[key] = m
    return m


def mat_fabric(color="#D8CFC1", sheen=0.6, rough=1.0, bump=0.25, scale=1.0, boucle=False, name=None):
    key = ("fabric", color, sheen, rough, bump, scale, boucle)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "fabric")
    p, _ = _principled(nt, Roughness=rough)
    p.inputs["Sheen Weight"].default_value = sheen
    p.inputs["Sheen Roughness"].default_value = 0.5
    p.inputs["Specular IOR Level"].default_value = 0.2
    co = _objcoord(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 260 if boucle else 500
    n.inputs["Detail"].default_value = 4
    nt.links.new(co, n.inputs["Vector"])
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 4
    nt.links.new(co, n2.inputs["Vector"])
    c = lin(color)
    dk = tuple(x * 0.86 for x in c[:3]) + (1,)
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.35
    r.color_ramp.elements[0].color = dk
    r.color_ramp.elements[1].position = 0.7
    r.color_ramp.elements[1].color = c
    nt.links.new(n2.outputs["Fac"], r.inputs[0])
    nt.links.new(r.outputs[0], p.inputs["Base Color"])
    nt.links.new(_bump(nt, n.outputs["Fac"], bump * (2 if boucle else 1), 0.002), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


def mat_simple(color, rough=0.5, metal=0.0, name=None, coat=0.0, spec=0.5):
    key = ("simple", color, rough, metal, coat, spec)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name or "simple")
    p, _ = _principled(nt, Roughness=rough, Metallic=metal)
    p.inputs["Base Color"].default_value = lin(color)
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Specular IOR Level"].default_value = spec
    _MAT_CACHE[key] = m
    return m


def mat_brass():
    return mat_simple("#B8925A", rough=0.28, metal=1.0, name="brass")


def mat_steel_dark():
    return mat_simple("#2B2A28", rough=0.38, metal=0.7, name="blackened")


def mat_emit(color="#FFE7C4", strength=6.0, name="emit"):
    key = ("emit", color, strength)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat(name)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = lin(color)
    e.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], out.inputs[0])
    _MAT_CACHE[key] = m
    return m


def mat_paper_lamp(color="#F6EBD9", strength=3.0):
    """Translucent paper shade that glows."""
    key = ("paper", color, strength)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("paper")
    t = nt.nodes.new("ShaderNodeBsdfTranslucent")
    t.inputs["Color"].default_value = lin(color)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = lin("#FFD9A8")
    e.inputs["Strength"].default_value = strength
    add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(t.outputs[0], add.inputs[0])
    nt.links.new(e.outputs[0], add.inputs[1])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(add.outputs[0], out.inputs[0])
    _MAT_CACHE[key] = m
    return m


def mat_glass(tint="#F4F6F5", rough=0.0):
    key = ("glass", tint, rough)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("glass")
    p, _ = _principled(nt, Roughness=rough)
    p.inputs["Base Color"].default_value = lin(tint)
    p.inputs["Transmission Weight"].default_value = 1.0
    p.inputs["IOR"].default_value = 1.45
    p.inputs["Thin Wall"].default_value = True
    _MAT_CACHE[key] = m
    return m


def mat_sheer(color="#F3EEE6"):
    key = ("sheer", color)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("sheer")
    t = nt.nodes.new("ShaderNodeBsdfTranslucent")
    t.inputs["Color"].default_value = lin(color)
    d = nt.nodes.new("ShaderNodeBsdfDiffuse")
    d.inputs["Color"].default_value = lin(color)
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.45
    nt.links.new(t.outputs[0], mix.inputs[1])
    nt.links.new(d.outputs[0], mix.inputs[2])
    mix2 = nt.nodes.new("ShaderNodeMixShader")
    mix2.inputs[0].default_value = 0.35
    nt.links.new(mix.outputs[0], mix2.inputs[1])
    nt.links.new(tr.outputs[0], mix2.inputs[2])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(mix2.outputs[0], out.inputs[0])
    _MAT_CACHE[key] = m
    return m


def mat_leaf(color="#4C5B3A", color2="#6E7A4A"):
    key = ("leaf", color, color2)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("leaf")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Roughness"].default_value = 0.55
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    rnd = nt.nodes.new("ShaderNodeTexWhiteNoise")
    rnd.noise_dimensions = "3D"
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(geo.outputs["Position"], rnd.inputs["Vector"])
    vc = nt.nodes.new("ShaderNodeVertexColor")
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = lin(color)
    r.color_ramp.elements[1].color = lin(color2)
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "leafvar"
    nt.links.new(attr.outputs["Fac"], r.inputs[0])
    nt.links.new(r.outputs[0], p.inputs["Base Color"])
    t = nt.nodes.new("ShaderNodeBsdfTranslucent")
    t.inputs["Color"].default_value = lin(color2)
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.3
    nt.links.new(p.outputs[0], mix.inputs[1])
    nt.links.new(t.outputs[0], mix.inputs[2])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(mix.outputs[0], out.inputs[0])
    _MAT_CACHE[key] = m
    return m


def mat_ground(color="#7F8A5C", color2="#A3A273", scale=0.3, rough=0.9):
    key = ("ground", color, color2, scale)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("ground")
    p, _ = _principled(nt, Roughness=rough)
    p.inputs["Specular IOR Level"].default_value = 0.2
    co = _objcoord(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 2
    n.inputs["Detail"].default_value = 8
    nt.links.new(co, n.inputs["Vector"])
    col = _ramp(nt, n.outputs["Fac"], [(0.35, color), (0.7, color2)])
    nt.links.new(col, p.inputs["Base Color"])
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 200
    nt.links.new(co, n2.inputs["Vector"])
    nt.links.new(_bump(nt, n2.outputs["Fac"], 0.4, 0.05), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


def mat_water(color="#2F4A4A", rough=0.03, bump=0.08):
    key = ("water", color, rough, bump)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    m, nt = _mat("water")
    p, _ = _principled(nt, Roughness=rough)
    p.inputs["Base Color"].default_value = lin(color)
    p.inputs["IOR"].default_value = 1.33
    co = _objcoord(nt, (1, 1, 1))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 3
    n.inputs["Detail"].default_value = 3
    nt.links.new(co, n.inputs["Vector"])
    nt.links.new(_bump(nt, n.outputs["Fac"], bump, 0.05), p.inputs["Normal"])
    _MAT_CACHE[key] = m
    return m


# --------------------------------------------------------------------------- geometry


def box(name, size, loc, mat=None, bevel=0.006, seg=3, rot=(0, 0, 0), sub=0, bevel_mode="ANGLE"):
    sx, sy, sz = size
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        mesh.materials.append(mat)
    if bevel and bevel > 0:
        bv = obj.modifiers.new("bevel", "BEVEL")
        bv.width = bevel
        bv.segments = seg
        bv.limit_method = bevel_mode
        bv.harden_normals = False
    if sub:
        ss = obj.modifiers.new("sub", "SUBSURF")
        ss.levels = sub
        ss.render_levels = sub
        set_smooth(obj)
    elif bevel and seg > 1:
        set_smooth(obj)
        _smooth_by_angle(obj)
    return obj


def _smooth_by_angle(obj, angle=35):
    # Blender 4.1+: per-edge sharpness from angle; emulate auto-smooth by marking sharp edges
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    for e in bm.edges:
        if len(e.link_faces) == 2:
            a = e.link_faces[0].normal.angle(e.link_faces[1].normal)
            e.smooth = a < math.radians(angle)
    bm.to_mesh(me)
    bm.free()
    # bevel output edges are smooth; sharp originals become beveled segments
    for p in me.polygons:
        p.use_smooth = True


def cushion(name, size, loc, mat, rot=(0, 0, 0), soft=0.035, sub=2):
    sx, sy, sz = size
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    mesh.materials.append(mat)
    bv = obj.modifiers.new("bevel", "BEVEL")
    bv.width = soft
    bv.segments = 2
    bv.limit_method = "NONE"
    ss = obj.modifiers.new("sub", "SUBSURF")
    ss.levels = sub
    ss.render_levels = sub
    set_smooth(obj)
    # gentle puff
    d = obj.modifiers.new("puff", "CAST")
    d.factor = 0.12
    d.cast_type = "SPHERE"
    d.use_z = True
    return obj


def cyl(name, r, h, loc, mat=None, verts=64, bevel=0.004, rot=(0, 0, 0), r2=None, sub=0):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts, radius1=r,
                          radius2=r if r2 is None else r2, depth=h)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        mesh.materials.append(mat)
    set_smooth(obj)
    _smooth_by_angle(obj, 40)
    if bevel:
        bv = obj.modifiers.new("bevel", "BEVEL")
        bv.width = bevel
        bv.segments = 3
        bv.limit_method = "ANGLE"
    if sub:
        ss = obj.modifiers.new("sub", "SUBSURF")
        ss.levels = sub
        ss.render_levels = sub
    return obj


def sphere(name, r, loc, mat=None, scale=(1, 1, 1), seg=48):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.scale = scale
    if mat:
        mesh.materials.append(mat)
    set_smooth(obj)
    return obj


def lathe(name, profile, loc, mat=None, seg=64, sub=1, scale=(1, 1, 1)):
    """profile: list of (r, z) points from bottom to top; revolve around Z."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for (r, z) in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    if profile[0][0] > 0:
        bm.faces.new(list(reversed(rings[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.scale = scale
    if mat:
        mesh.materials.append(mat)
    set_smooth(obj)
    if sub:
        ss = obj.modifiers.new("sub", "SUBSURF")
        ss.levels = sub
        ss.render_levels = sub
    return obj


def plane(name, sx, sy, loc, mat=None, rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        mesh.materials.append(mat)
    return obj


def wall_x(name, x0, x1, y, h, t, mat, openings=(), z0=0.0, bevel=0.0):
    """Wall along X from x0..x1 at y (centered thickness t). openings: (a, b, sill, head)."""
    objs = []
    cuts = sorted(openings)
    cur = x0
    for (a, b, sill, head) in cuts:
        if a > cur:
            objs.append(box(f"{name}_s", (a - cur, t, h), ((cur + a) / 2, y, z0 + h / 2), mat, bevel))
        if sill > 0:
            objs.append(box(f"{name}_sill", (b - a, t, sill), ((a + b) / 2, y, z0 + sill / 2), mat, bevel))
        if head < h:
            objs.append(box(f"{name}_head", (b - a, t, h - head), ((a + b) / 2, y, z0 + (h + head) / 2), mat, bevel))
        cur = b
    if x1 > cur:
        objs.append(box(f"{name}_s", (x1 - cur, t, h), ((cur + x1) / 2, y, z0 + h / 2), mat, bevel))
    return objs


def wall_y(name, y0, y1, x, h, t, mat, openings=(), z0=0.0, bevel=0.0):
    objs = []
    cuts = sorted(openings)
    cur = y0
    for (a, b, sill, head) in cuts:
        if a > cur:
            objs.append(box(f"{name}_s", (t, a - cur, h), (x, (cur + a) / 2, z0 + h / 2), mat, bevel))
        if sill > 0:
            objs.append(box(f"{name}_sill", (t, b - a, sill), (x, (a + b) / 2, z0 + sill / 2), mat, bevel))
        if head < h:
            objs.append(box(f"{name}_head", (t, b - a, h - head), (x, (a + b) / 2, z0 + (h + head) / 2), mat, bevel))
        cur = b
    if y1 > cur:
        objs.append(box(f"{name}_s", (t, y1 - cur, h), (x, (cur + y1) / 2, z0 + h / 2), mat, bevel))
    return objs


def mullions_x(name, a, b, y, sill, head, count, mat, w=0.045, d=0.08):
    """Slim black window frames in an X-wall opening."""
    objs = [box(f"{name}_t", (b - a, d, w), ((a + b) / 2, y, head - w / 2), mat, 0.002, 1),
            box(f"{name}_b", (b - a, d, w), ((a + b) / 2, y, sill + w / 2), mat, 0.002, 1)]
    for i in range(count + 1):
        x = a + (b - a) * i / count
        x = min(max(x, a + w / 2), b - w / 2)
        objs.append(box(f"{name}_v{i}", (w, d, head - sill), (x, y, (sill + head) / 2), mat, 0.002, 1))
    return objs


def mullions_y(name, a, b, x, sill, head, count, mat, w=0.045, d=0.08):
    objs = [box(f"{name}_t", (d, b - a, w), (x, (a + b) / 2, head - w / 2), mat, 0.002, 1),
            box(f"{name}_b", (d, b - a, w), (x, (a + b) / 2, sill + w / 2), mat, 0.002, 1)]
    for i in range(count + 1):
        y = a + (b - a) * i / count
        y = min(max(y, a + w / 2), b - w / 2)
        objs.append(box(f"{name}_v{i}", (d, w, head - sill), (x, y, (sill + head) / 2), mat, 0.002, 1))
    return objs


def portal(name, loc, size, rot):
    ld = bpy.data.lights.new(name, "AREA")
    ld.shape = "RECTANGLE"
    ld.size = size[0]
    ld.size_y = size[1]
    ld.cycles.is_portal = True
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    o.rotation_euler = rot
    return link(o)


def area(name, loc, size, rot, energy, color="#FFE2BD", spread=180):
    ld = bpy.data.lights.new(name, "AREA")
    ld.shape = "RECTANGLE"
    ld.size = size[0]
    ld.size_y = size[1]
    ld.energy = energy
    ld.color = lin(color)[:3]
    ld.spread = math.radians(spread)
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    o.rotation_euler = rot
    return link(o)


def point(name, loc, energy, color="#FFD6A0", radius=0.05):
    ld = bpy.data.lights.new(name, "POINT")
    ld.energy = energy
    ld.color = lin(color)[:3]
    ld.shadow_soft_size = radius
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    return link(o)


def spot(name, loc, rot, energy, color="#FFD6A0", size_deg=50, blend=0.6, radius=0.02):
    ld = bpy.data.lights.new(name, "SPOT")
    ld.energy = energy
    ld.color = lin(color)[:3]
    ld.spot_size = math.radians(size_deg)
    ld.spot_blend = blend
    ld.shadow_soft_size = radius
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    o.rotation_euler = rot
    return link(o)


# --------------------------------------------------------------------------- world, sun, camera


def world_sky(sun_elev_deg, sun_rot_deg, strength=1.0, sun_strength=1.0, haze=1.0, sky_type="MULTIPLE_SCATTERING",
              sun_disc=True):
    w = bpy.data.worlds.new("world")
    bpy.context.scene.world = w
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = sky_type
    sky.sun_elevation = math.radians(sun_elev_deg)
    sky.sun_rotation = math.radians(sun_rot_deg)
    sky.sun_disc = sun_disc
    sky.sun_intensity = sun_strength
    sky.aerosol_density = haze
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(sky.outputs[0], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


def world_color(color="#DCE3E8", strength=1.0):
    w = bpy.data.worlds.new("world")
    bpy.context.scene.world = w
    nt = w.node_tree
    bg = nt.nodes.get("Background") or nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = lin(color)
    bg.inputs["Strength"].default_value = strength
    return w


def sun(elev_deg, azim_deg, strength=3.0, color="#FFF1DE", angle_deg=0.8):
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy = strength
    ld.color = lin(color)[:3]
    ld.angle = math.radians(angle_deg)
    o = bpy.data.objects.new("sun", ld)
    # light points along -Z; rotate so it comes from azimuth/elevation
    o.rotation_euler = (math.radians(90 - elev_deg), 0, math.radians(azim_deg + 90))
    return link(o)


def camera(loc, target_xy_or_yaw, lens=24, height=None, shift_x=0.0, shift_y=0.0, pitch=0.0, dof=None):
    """Two-point perspective camera: level, optional yaw from target. pitch in degrees (keep 0 for arch)."""
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.sensor_width = 36
    cd.shift_x = shift_x
    cd.shift_y = shift_y
    cd.clip_end = 2000
    o = bpy.data.objects.new("cam", cd)
    o.location = loc
    if isinstance(target_xy_or_yaw, (int, float)):
        yaw = math.radians(target_xy_or_yaw)
    else:
        dx = target_xy_or_yaw[0] - loc[0]
        dy = target_xy_or_yaw[1] - loc[1]
        yaw = math.atan2(dy, dx) - math.pi / 2
    o.rotation_euler = (math.radians(90 + pitch), 0, yaw)
    if dof:
        cd.dof.use_dof = True
        cd.dof.focus_distance = dof[0]
        cd.dof.aperture_fstop = dof[1]
    link(o)
    bpy.context.scene.camera = o
    return o


# --------------------------------------------------------------------------- organic


def foliage_mesh(name, centers, n_leaves=3000, leaf=(0.09, 0.035), mat=None, jitter=0.25, seed=1, droop=0.0):
    """Leaves scattered on a union of ellipsoids. centers: [(x,y,z, rx,ry,rz)]."""
    rnd = random.Random(seed)
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    var_layer = bm.verts.layers.float.new("leafvar")
    tot_vol = sum(c[3] * c[4] * c[5] for c in centers)
    for (cx, cy, cz, rx, ry, rz) in centers:
        cnt = int(n_leaves * (rx * ry * rz) / tot_vol)
        for _ in range(cnt):
            # random direction, biased to the shell
            d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
            rr = 1.0 - abs(rnd.gauss(0, jitter))
            nz = noise.noise(Vector((cx + d.x * 2, cy + d.y * 2, cz + d.z * 2))) * 0.25
            p = Vector((cx + d.x * rx * (rr + nz), cy + d.y * ry * (rr + nz), cz + d.z * rz * (rr + nz)))
            L, W = leaf[0] * rnd.uniform(0.7, 1.3), leaf[1] * rnd.uniform(0.7, 1.3)
            # orientation: random tangent with droop
            t = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1) - droop)).normalized()
            nrm = (d + Vector((0, 0, 0.6))).normalized()
            side = t.cross(nrm).normalized()
            if side.length < 0.1:
                continue
            tip = p + t * L
            mid = p + t * (L * 0.45)
            a = bm.verts.new(p)
            b = bm.verts.new(mid + side * W * 0.5 + nrm * 0.008)
            c = bm.verts.new(tip)
            e = bm.verts.new(mid - side * W * 0.5 + nrm * 0.008)
            v = rnd.random()
            for vv in (a, b, c, e):
                vv[var_layer] = v
            bm.faces.new((a, b, c, e))
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    if mat:
        mesh.materials.append(mat)
    set_smooth(obj)
    return obj


def branch(name, pts, r0, r1, mat, seg=10):
    """Tapered tube through points."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    n = len(pts)
    for i, p in enumerate(pts):
        p = Vector(p)
        if i < n - 1:
            d = (Vector(pts[i + 1]) - p).normalized()
        else:
            d = (p - Vector(pts[i - 1])).normalized()
        up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
        s1 = d.cross(up).normalized()
        s2 = d.cross(s1).normalized()
        r = r0 + (r1 - r0) * i / (n - 1)
        ring = [bm.verts.new(p + (s1 * math.cos(2 * math.pi * k / seg) + s2 * math.sin(2 * math.pi * k / seg)) * r)
                for k in range(seg)]
        rings.append(ring)
    for k in range(n - 1):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    mesh.materials.append(mat)
    set_smooth(obj)
    return obj


def olive_tree(name, base, height=3.2, spread=1.4, seed=3, leaf_mat=None, bark_mat=None, n_leaves=9000, trunk_r=0.09,
               leaf=(0.07, 0.016)):
    rnd = random.Random(seed)
    bx, by, bz = base
    bark = bark_mat or mat_simple("#6B6155", 0.85)
    leaf_mat = leaf_mat or mat_leaf("#5E6B4C", "#8C9670")
    # trunk: gentle S curve
    pts = []
    for i in range(6):
        t = i / 5
        pts.append((bx + math.sin(t * 2.2 + seed) * 0.12, by + math.cos(t * 1.7 + seed) * 0.08, bz + t * height * 0.55))
    branch(f"{name}_trunk", pts, trunk_r, trunk_r * 0.55, bark)
    top = Vector(pts[-1])
    centers = []
    for k in range(5):
        ang = 2 * math.pi * k / 5 + rnd.uniform(-0.3, 0.3)
        dist = spread * rnd.uniform(0.45, 0.8)
        end = top + Vector((math.cos(ang) * dist, math.sin(ang) * dist, height * rnd.uniform(0.25, 0.42)))
        mid = top.lerp(end, 0.5) + Vector((0, 0, 0.12))
        branch(f"{name}_br{k}", [top, mid, end], trunk_r * 0.5, trunk_r * 0.18, bark, seg=8)
        centers.append((end.x, end.y, end.z + 0.05, spread * 0.42, spread * 0.42, height * 0.17))
    centers.append((top.x, top.y, top.z + height * 0.38, spread * 0.55, spread * 0.55, height * 0.2))
    foliage_mesh(f"{name}_leaves", centers, n_leaves, leaf, leaf_mat, 0.3, seed, droop=0.3)


def blade_plant(name, base, n=26, height=0.9, width=0.05, mat=None, seed=2, splay=0.35, kind="upright"):
    """Upright sword leaves (sansevieria / bird of paradise-like) or arching grasses."""
    rnd = random.Random(seed)
    mat = mat or mat_leaf("#3E4A33", "#5F6B45")
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    var_layer = bm.verts.layers.float.new("leafvar")
    bx, by, bz = base
    for i in range(n):
        ang = rnd.uniform(0, 2 * math.pi)
        tilt = rnd.uniform(0.05, splay)
        H = height * rnd.uniform(0.6, 1.1)
        Wd = width * rnd.uniform(0.7, 1.2)
        segs = 8
        dirv = Vector((math.cos(ang), math.sin(ang), 0))
        side = Vector((-math.sin(ang + 0.6), math.cos(ang + 0.6), 0))
        v = rnd.random()
        prev = None
        for s in range(segs + 1):
            t = s / segs
            if kind == "upright":
                off = dirv * (math.sin(tilt) * H * t + 0.03 * t * t)
                z = H * t
                w = Wd * (math.sin(math.pi * min(1, t * 1.15)) ** 0.6) * (1 - t * 0.35)
            else:  # arching
                off = dirv * (H * 0.8 * t)
                z = H * (math.sin(t * math.pi * 0.75)) * 0.9
                w = Wd * (1 - t) ** 0.7
            c = Vector((bx, by, bz)) + off + Vector((0, 0, z))
            a = bm.verts.new(c + side * w / 2)
            b = bm.verts.new(c - side * w / 2)
            a[var_layer] = v
            b[var_layer] = v
            if prev:
                bm.faces.new((prev[0], prev[1], b, a))
            prev = (a, b)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    mesh.materials.append(mat)
    set_smooth(obj)
    so = obj.modifiers.new("sol", "SOLIDIFY")
    so.thickness = 0.003
    return obj


def terrain(name, size, loc, res=120, amp=20.0, freq=0.01, mat=None, seed=0, falloff=None, octaves=5, rough=0.5):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=res, size=size / 2)
    off = Vector((seed * 13.7, seed * 7.1, 0))
    for v in bm.verts:
        p = Vector((v.co.x * freq, v.co.y * freq, 0)) + off
        h = noise.fractal(p, rough, 2.0, octaves) * amp
        if falloff:
            h *= falloff(v.co.x, v.co.y)
        v.co.z = h
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    if mat:
        mesh.materials.append(mat)
    set_smooth(obj)
    return obj


def vase(name, loc, h=0.4, r=0.12, mat=None, style=0):
    profiles = [
        [(0.55, 0), (0.85, 0.08), (1.0, 0.35), (0.85, 0.7), (0.45, 0.88), (0.42, 1.0), (0.38, 1.0)],
        [(0.6, 0), (0.95, 0.15), (0.9, 0.6), (0.6, 0.92), (0.55, 1.0), (0.5, 1.0)],
        [(0.7, 0), (1.0, 0.25), (1.0, 0.55), (0.7, 0.85), (0.3, 1.0), (0.26, 1.0)],
    ]
    prof = [(a * r, b * h) for (a, b) in profiles[style % 3]]
    return lathe(name, prof, loc, mat or mat_simple("#E9E2D6", 0.75), sub=1)


def books(name, loc, n=4, mat_list=None, rot=0.0):
    mats = mat_list or [mat_simple(c, 0.8) for c in ("#D8CDBB", "#3A3632", "#B9A68A", "#EAE3D6")]
    z = loc[2]
    for i in range(n):
        th = random.uniform(0.02, 0.04)
        w = random.uniform(0.2, 0.28)
        d = random.uniform(0.26, 0.32)
        box(f"{name}{i}", (d, w, th), (loc[0] + random.uniform(-0.01, 0.01), loc[1], z + th / 2),
            mats[i % len(mats)], 0.002, 2, rot=(0, 0, rot + random.uniform(-0.08, 0.08)))
        z += th


# --------------------------------------------------------------------------- render


def setup_render(w, h, samples=128, exposure=0.0, look="AgX - Medium High Contrast", wb=None, clamp=8.0):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.denoising_quality = "HIGH"
    s.cycles.denoising_prefilter = "ACCURATE"
    s.cycles.max_bounces = 8
    s.cycles.diffuse_bounces = 5
    s.cycles.glossy_bounces = 4
    s.cycles.transmission_bounces = 8
    s.cycles.transparent_max_bounces = 8
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = clamp
    s.cycles.blur_glossy = 1.0
    s.cycles.use_light_tree = True
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.render.film_transparent = False
    s.render.threads_mode = "AUTO"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = look
    s.view_settings.exposure = exposure
    if wb:
        s.view_settings.use_white_balance = True
        s.view_settings.white_balance_temperature = wb
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"


def render(path):
    s = bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
