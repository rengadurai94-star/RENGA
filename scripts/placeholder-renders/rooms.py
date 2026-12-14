import math
import random
import bpy
import bmesh
from mathutils import Vector
from lib import *  # noqa
from scenes import M, landscape, rug, sofa, lounge_chair, R90

# ----------------------------------------------------------------------------- extra helpers


def cutter(name, obj, cut_obj):
    mod = obj.modifiers.new(name, "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    mod.object = cut_obj
    cut_obj.hide_render = True
    cut_obj.hide_viewport = True
    # boolean should run before bevel
    while obj.modifiers[0].name != name:
        bpy.context.view_layer.objects.active = obj
        with bpy.context.temp_override(object=obj):
            bpy.ops.object.modifier_move_up(modifier=name)
    return mod


def arch_cut(name, cx, y, width, spring, depth=1.0):
    """Arch cutter: rectangle up to spring height + half cylinder on top. Opening faces Y."""
    r = width / 2
    b = box(name + "_r", (width, depth, spring), (cx, y, spring / 2), None, 0)
    c = cyl(name + "_c", r, depth, (cx, y, spring), None, 96, 0, rot=(R90, 0, 0))
    j = b.modifiers.new("u", "BOOLEAN")
    j.operation = "UNION"
    j.solver = "EXACT"
    j.object = c
    c.hide_render = True
    c.hide_viewport = True
    return b


def tub(name, loc, size=(1.75, 0.82, 0.56), mat=None, rot=0.0):
    sx, sy, sz = size
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    top = [f for f in bm.faces if f.normal.z > 0.9][0]
    res = bmesh.ops.inset_region(bm, faces=[top], thickness=0.07, depth=0)
    ext = bmesh.ops.extrude_face_region(bm, geom=[top])
    verts = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, -(sz - 0.09)), verts=verts)
    bmesh.ops.scale(bm, vec=(0.93, 0.88, 1), verts=verts)
    bmesh.ops.delete(bm, geom=[top], context="FACES_ONLY") if False else None
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    obj.location = loc
    obj.rotation_euler = (0, 0, rot)
    mesh.materials.append(mat)
    bv = obj.modifiers.new("bevel", "BEVEL")
    bv.width = 0.12
    bv.segments = 1
    bv.limit_method = "NONE"
    ss = obj.modifiers.new("sub", "SUBSURF")
    ss.levels = 3
    ss.render_levels = 3
    set_smooth(obj)
    return obj


def curtain(name, x0, x1, y, z0, z1, mat, folds=14, amp=0.05, axis="X", seed=1):
    """Sheer curtain hanging along X (or Y) with sinusoidal folds."""
    rnd = random.Random(seed)
    nx, nz = 160, 2
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    grid = []
    L = x1 - x0
    ph = rnd.uniform(0, 6)
    for i in range(nx + 1):
        t = i / nx
        u = x0 + L * t
        off = math.sin(t * folds * 2 * math.pi + ph) * amp + math.sin(t * folds * 5.1) * amp * 0.25
        row = []
        for k in range(nz + 1):
            z = z0 + (z1 - z0) * k / nz
            if axis == "X":
                row.append(bm.verts.new((u, y + off, z)))
            else:
                row.append(bm.verts.new((y + off, u, z)))
        grid.append(row)
    for i in range(nx):
        for k in range(nz):
            bm.faces.new((grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]))
    bm.to_mesh(mesh)
    bm.free()
    obj = new_obj(name, mesh)
    mesh.materials.append(mat)
    set_smooth(obj)
    return obj


def flutes_x(name, x0, x1, y, z0, z1, r, mat, facing=-1):
    """Vertical half-round flutes along X on a face at y (facing -Y by default)."""
    n = int((x1 - x0) / (2 * r))
    for i in range(n):
        x = x0 + r + i * 2 * r
        cyl(f"{name}{i}", r, z1 - z0, (x, y + facing * 0.0, (z0 + z1) / 2), mat, 16, 0)


def dining_chair(m, name, cx, cy, yaw, wood=None, fab=None):
    wood = wood or m["walnut"]
    fab = fab or m["linen"]
    c, s = math.cos(yaw), math.sin(yaw)

    def P(lx, ly, z):
        return (cx + lx * c - ly * s, cy + lx * s + ly * c, z)

    rz = (0, 0, yaw)
    for (lx, ly) in ((0.2, 0.2), (0.2, -0.2), (-0.2, 0.2), (-0.2, -0.2)):
        box(f"{name}_leg", (0.032, 0.032, 0.44), P(lx, ly, 0.22), wood, 0.004, 2, rot=rz)
    box(f"{name}_apron", (0.46, 0.46, 0.04), P(0, 0, 0.42), wood, 0.004, 2, rot=rz)
    cushion(f"{name}_seat", (0.5, 0.49, 0.07), P(0.01, 0, 0.475), fab, rz, soft=0.025)
    for ly in (0.2, -0.2):
        box(f"{name}_post", (0.03, 0.03, 0.36), P(-0.21, ly, 0.62), wood, 0.004, 2, rot=(0, -0.1, yaw))
    cushion(f"{name}_back", (0.06, 0.46, 0.26), P(-0.23, 0, 0.71), fab, (0, -0.1, yaw), soft=0.025)


def stool(m, name, cx, cy, h=0.66):
    cyl(f"{name}_seat", 0.19, 0.05, (cx, cy, h), m["walnut_v"], 48, 0.012)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        x, y = cx + math.cos(a) * 0.13, cy + math.sin(a) * 0.13
        cyl(f"{name}_leg{k}", 0.012, h - 0.02, (x, y, (h - 0.02) / 2), m["black"], 12, 0,
            rot=(math.sin(a) * -0.06, math.cos(a) * 0.06, 0))
    cyl(f"{name}_ring", 0.15, 0.012, (cx, cy, 0.24), m["black"], 48, 0, r2=0.15)


def lemons(bowl_loc, mat_bowl, n=6, seed=3):
    rnd = random.Random(seed)
    x, y, z = bowl_loc
    lathe("bowl", [(0.06, 0), (0.17, 0.03), (0.2, 0.09), (0.19, 0.095)], (x, y, z), mat_bowl, sub=1)
    lem = mat_simple("#D9B44A", 0.45)
    for i in range(n):
        a = rnd.uniform(0, 6.28)
        rr = rnd.uniform(0, 0.09)
        sphere(f"lemon{i}", 0.04, (x + math.cos(a) * rr, y + math.sin(a) * rr, z + 0.07 + (0.035 if i > 3 else 0)),
               lem, scale=(1.25, 1, 1), seg=24)


def sconce(m, x, y, z, facing_yaw):
    sphere("sconce", 0.09, (x, y, z), mat_paper_lamp(strength=5))
    point("sconce_l", (x, y, z), 18, radius=0.06)


def window_portal_x(name, a, b, y, sill, head, inward=-1):
    rot = (-R90, 0, 0) if inward < 0 else (R90, 0, 0)
    portal(name, ((a + b) / 2, y, (sill + head) / 2), (b - a, head - sill), rot)


def window_portal_y(name, a, b, x, sill, head, inward=-1):
    # area light local -Z -> -X when rotated +90 around Y
    rot = (0, R90, 0) if inward < 0 else (0, -R90, 0)
    portal(name, (x, (a + b) / 2, (sill + head) / 2), (head - sill, b - a), rot)


# ============================================================================= DINING


def scene_dining(cam="main"):
    m = M()
    W, D, H = 6.4, 7.6, 3.4
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["trav_tiles"], 0)
    box("ceiling", (W + 1, D + 1, 0.2), (W / 2, D / 2, H + 0.1), m["ceiling"], 0)
    # left wall: three tall windows
    ops = [(1.3, 2.9, 0.0, 2.9), (3.5, 5.1, 0.0, 2.9), (5.7, 7.0, 0.0, 2.9)]
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, m["plaster_warm"], ops)
    for i, o in enumerate(ops):
        mullions_y(f"ml{i}", o[0], o[1], -0.12, o[2], o[3], 1, m["black"])
        window_portal_y(f"pl{i}", o[0], o[1], -0.32, o[2], o[3], inward=+1)
    wall_y("wr", -0.3, D + 0.3, W + 0.15, H, 0.3, m["plaster_warm"])
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster_warm"])
    # far wall with arched opening to a kitchen beyond
    far = box("wf", (W + 0.6, 0.35, H), (W / 2, D + 0.175, H / 2), m["plaster_warm"], 0)
    cut = arch_cut("archcut", W / 2, D + 0.175, 1.8, 2.2)
    cutter("arch", far, cut)
    # space beyond the arch
    box("bfloor", (4, 3, 0.1), (W / 2, D + 1.8, -0.05), m["trav_tiles"], 0)
    box("bwall", (4, 0.2, H), (W / 2, D + 2.9, H / 2), m["plaster"], 0)
    box("bshelf", (1.6, 0.25, 0.05), (W / 2, D + 2.7, 1.5), m["oak"], 0.004)
    vase("bvase", (W / 2 - 0.3, D + 2.7, 1.525), 0.32, 0.09, m["ceramic_dark"], 1)
    vase("bvase2", (W / 2 + 0.25, D + 2.7, 1.525), 0.22, 0.08, m["ceramic"], 0)
    area("bfill", (W / 2, D + 1.8, H - 0.1), (2, 1.5), (0, 0, 0), 60, "#FFE7C9")
    # table
    TX, TY = W / 2, D / 2 + 0.2
    box("ttop", (1.1, 3.0, 0.06), (TX, TY, 0.75), m["oak"], 0.012, 4)
    for sgn in (-1, 1):
        box("tleg", (0.75, 0.08, 0.72), (TX, TY + sgn * 1.05, 0.36), m["oak"], 0.01, 3)
    for i, ly in enumerate((-0.95, 0.0, 0.95)):
        dining_chair(m, f"chL{i}", TX - 0.72, TY + ly, 0.0 + random.uniform(-0.05, 0.05))
        dining_chair(m, f"chR{i}", TX + 0.72, TY + ly, math.pi + random.uniform(-0.05, 0.05))
    dining_chair(m, "chE", TX, TY + 1.85, -R90)
    # centrepiece
    vase("tv1", (TX - 0.05, TY - 0.3, 0.78), 0.36, 0.11, m["ceramic_sand"], 0)
    vase("tv2", (TX + 0.08, TY + 0.15, 0.78), 0.22, 0.09, m["ceramic"], 2)
    blade_plant("branch", (TX - 0.05, TY - 0.3, 1.05), n=14, height=0.55, width=0.03, mat=m["olive"], seed=5,
                splay=0.6)
    # pendants
    for k, dx in enumerate((-0.32, 0.32)):
        cyl(f"cord{k}", 0.004, 1.3, (TX + dx, TY + 0.2, H - 0.65), m["black"], 8, 0)
        sphere(f"globe{k}", 0.2, (TX + dx, TY + 0.2, 1.95), mat_paper_lamp(strength=3.5))
        point(f"gl{k}", (TX + dx, TY + 0.2, 1.95), 30, radius=0.14)
    # right wall: walnut credenza + art
    box("cred", (0.48, 2.6, 0.7), (W - 0.24, TY, 0.37), m["walnut_v"], 0.006, 3)
    box("cred_plinth", (0.4, 2.5, 0.04), (W - 0.26, TY, 0.02), m["charcoal"], 0)
    art = mat_stone("#BBA68A", "#6E5E4C", "#D9CBB5", rough=0.9, scale=0.5, streak=False)
    box("art", (0.04, 1.6, 1.2), (W - 0.02, TY, 1.75), art, 0.003)
    vase("cv", (W - 0.24, TY - 0.8, 0.72), 0.45, 0.12, m["ceramic_dark"], 1)
    vase("cv2", (W - 0.24, TY + 0.85, 0.72), 0.3, 0.1, m["ceramic"], 2)
    rug(m, TX, TY, 2.8, 4.0)
    # garden outside left
    landscape(m, y0=0, seed=5, trees=False, hills=False)
    for i, (tx, ty) in enumerate(((-5, 2), (-7, 6.5), (-4.5, 9))):
        olive_tree(f"ot{i}", (tx, ty, 0), 5.5, 2.4, seed=11 + i, leaf_mat=m["olive"], bark_mat=m["bark"],
                   n_leaves=38000, trunk_r=0.14, leaf=(0.14, 0.045))
    cs = [(-2.4, y, 0.6, 0.7, 0.8, 0.6) for y in [k * 0.9 - 4 for k in range(20)]]
    foliage_mesh("lhedge", cs, 38000, (0.06, 0.03), m["hedge"], 0.15, 3)
    world_sky(22, 140, strength=0.45, sun_disc=False)
    sun(22, 172, strength=5.2, color="#FFDDB8", angle_deg=0.8)
    if cam == "main":
        camera((W / 2, 0.35, 1.35), (W / 2, D), lens=22, shift_y=-0.02)
    elif cam == "alt":
        camera((W - 0.6, 0.6, 1.25), (1.2, D - 1.5), lens=26, shift_y=-0.04)


# ============================================================================= KITCHEN


def scene_kitchen(cam="main"):
    m = M()
    W, D, H = 7.6, 6.2, 3.3
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["oak_floor"], 0)
    box("ceiling", (W + 1, D + 1, 0.2), (W / 2, D / 2, H + 0.1), m["ceiling"], 0)
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster"])
    wall_x("wf", -0.3, W + 0.3, D + 0.15, H, 0.3, m["plaster"])
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, m["plaster"])
    op = (0.6, 5.4, 0.0, 2.95)
    wall_y("wr", -0.3, D + 0.3, W + 0.15, H, 0.3, m["plaster"], [op])
    mullions_y("mr", op[0], op[1], W + 0.12, op[2], op[3], 3, m["black"])
    window_portal_y("pr", op[0], op[1], W + 0.32, op[2], op[3], inward=-1)
    # back wall cabinetry (oak) with central travertine niche
    cab_d = 0.65
    y = D - cab_d / 2
    niche = (2.2, 5.2)
    oakv = m["oak_v"]
    for (a, b) in ((0.0, niche[0]), (niche[1], W)):
        n = max(1, round((b - a) / 0.6))
        wdt = (b - a) / n
        for i in range(n):
            x = a + wdt * (i + 0.5)
            box("cab", (wdt - 0.006, cab_d, H - 0.02), (x, y, (H - 0.02) / 2), oakv, 0.003, 2)
    # niche: base run + stone backsplash + shelf
    for i in range(5):
        wdt = (niche[1] - niche[0]) / 5
        x = niche[0] + wdt * (i + 0.5)
        box("lcab", (wdt - 0.006, cab_d, 0.86), (x, y, 0.08 + 0.43), oakv, 0.003, 2)
    box("toe", (niche[1] - niche[0], cab_d - 0.08, 0.08), ((niche[0] + niche[1]) / 2, y + 0.04, 0.04), m["charcoal"], 0)
    box("ctop", (niche[1] - niche[0], cab_d + 0.02, 0.04), ((niche[0] + niche[1]) / 2, y - 0.01, 0.96),
        m["trav"], 0.004, 2)
    box("splash", (niche[1] - niche[0], 0.03, H - 0.96), ((niche[0] + niche[1]) / 2, D - 0.015, (H + 0.96) / 2),
        m["trav_wall"], 0)
    box("nshelf", (niche[1] - niche[0], 0.25, 0.05), ((niche[0] + niche[1]) / 2, D - 0.15, 1.75), m["trav"], 0.004, 2)
    box("ntop", (niche[1] - niche[0], cab_d, 0.5), ((niche[0] + niche[1]) / 2, y, H - 0.25), oakv, 0.003, 2)
    area("nled", ((niche[0] + niche[1]) / 2, D - 0.2, H - 0.52), (2.8, 0.05), (0, 0, 0), 40, "#FFD9A8")
    vase("nv1", (2.7, D - 0.15, 1.775), 0.3, 0.09, m["ceramic_dark"], 0)
    vase("nv2", (3.1, D - 0.15, 1.775), 0.2, 0.08, m["ceramic"], 2)
    box("board", (0.02, 0.4, 0.55), (4.6, D - 0.08, 1.26), m["walnut"], 0.006, 3, rot=(0.0, 0.12, 0))
    cyl("faucet", 0.012, 0.35, (3.7, D - 0.2, 1.15), m["brass"], 16, 0)
    cyl("faucet2", 0.012, 0.2, (3.7, D - 0.3, 1.32), m["brass"], 16, 0, rot=(R90, 0, 0))
    # island
    IX, IY = 3.7, 3.1
    L, Dp, Hh = 3.2, 1.15, 0.92
    box("i_top", (L, Dp, 0.05), (IX, IY, Hh - 0.025), m["trav"], 0.006, 3)
    for sgn in (-1, 1):
        box("i_end", (0.05, Dp, Hh - 0.05), (IX + sgn * (L / 2 - 0.025), IY, (Hh - 0.05) / 2), m["trav"], 0.004, 2)
    box("i_body", (L - 0.1, Dp - 0.1, Hh - 0.05), (IX, IY + 0.02, (Hh - 0.05) / 2), m["oak_v"], 0.002, 1)
    flutes_x("flute", IX - L / 2 + 0.05, IX + L / 2 - 0.05, IY - Dp / 2 + 0.06, 0.06, Hh - 0.05, 0.016, m["oak_v"])
    box("i_toe", (L - 0.1, Dp - 0.2, 0.06), (IX, IY, 0.03), m["charcoal"], 0)
    lemons((IX + 0.6, IY + 0.1, Hh), m["ceramic"])
    vase("iv", (IX - 0.9, IY + 0.15, Hh), 0.34, 0.1, m["ceramic_sand"], 0)
    blade_plant("ibr", (IX - 0.9, IY + 0.15, Hh + 0.3), n=12, height=0.5, width=0.03, mat=m["olive"], seed=8,
                splay=0.7)
    books("ibk", (IX - 0.2, IY + 0.2, Hh), 2, rot=0.4)
    for k, dx in enumerate((-0.9, 0.0, 0.9)):
        stool(m, f"st{k}", IX + dx, IY - Dp / 2 - 0.35)
    # pendants: two slim cylinders
    for k, dx in enumerate((-0.75, 0.75)):
        cyl(f"pc{k}", 0.004, 1.0, (IX + dx, IY, H - 0.5), m["black"], 8, 0)
        cyl(f"ps{k}", 0.11, 0.32, (IX + dx, IY, H - 1.16), m["black"], 48, 0.004)
        cyl(f"pe{k}", 0.1, 0.004, (IX + dx, IY, H - 1.322), mat_emit("#FFE2B8", 20), 48, 0)
        spot(f"psp{k}", (IX + dx, IY, H - 1.33), (0, 0, 0), 120, size_deg=70)
    # outside right
    box("terr", (8, 20, 0.1), (W + 4.3, D / 2, -0.06), m["trav_tiles"], 0)
    plane("ground", 600, 600, (W + 300, 0, -0.03), m["ground"])
    cs = [(W + 6.5, y, 0.7, 0.6, 0.9, 0.7) for y in [k * 0.9 - 6 for k in range(22)]]
    foliage_mesh("rhedge", cs, 42000, (0.06, 0.03), m["hedge"], 0.15, 4)
    for i, (tx, ty) in enumerate(((W + 9, 1.5), (W + 12, 6), (W + 10, -3.5))):
        olive_tree(f"kt{i}", (tx, ty, 0), 6.5, 3.0, seed=21 + i, leaf_mat=m["olive"], bark_mat=m["bark"],
                   n_leaves=42000, trunk_r=0.16, leaf=(0.15, 0.05))
    world_sky(28, 0, strength=0.45, sun_disc=False)
    sun(28, -18, strength=5.0, color="#FFE2C2", angle_deg=0.8)
    if cam == "main":
        camera((0.9, 0.35, 1.38), (4.3, D), lens=21, shift_y=-0.03)
    elif cam == "alt":
        camera((IX - 2.6, IY - 1.6, 1.15), (IX + 0.6, IY + 0.4), lens=38, shift_y=-0.05, dof=(3.2, 4.0))


# ============================================================================= PRIMARY SUITE


def scene_suite(cam="main"):
    m = M()
    W, D, H = 6.6, 6.4, 3.2
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["oak_floor"], 0)
    box("ceiling", (W + 1, D + 1, 0.2), (W / 2, D / 2, H + 0.1), m["ceiling"], 0)
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster_warm"])
    wall_x("wf", -0.3, W + 0.3, D + 0.15, H, 0.3, m["plaster_warm"])
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, m["plaster_warm"])
    op = (0.4, 6.0, 0.0, 3.0)
    wall_y("wr", -0.3, D + 0.3, W + 0.15, H, 0.3, m["plaster_warm"], [op])
    mullions_y("mr", op[0], op[1], W + 0.12, op[2], op[3], 3, m["black"])
    window_portal_y("pr", op[0], op[1], W + 0.32, op[2], op[3], inward=-1)
    curtain("sheer1", 0.3, 2.6, W - 0.12, 0.01, H - 0.05, mat_sheer(), folds=11, amp=0.045, axis="Y", seed=1)
    curtain("sheer2", 4.4, 6.1, W - 0.12, 0.01, H - 0.05, mat_sheer(), folds=8, amp=0.045, axis="Y", seed=2)
    box("track", (0.06, 6.0, 0.04), (W - 0.12, 3.2, H - 0.03), m["black"], 0)
    # headboard wall: oak panels behind bed
    BX = 3.0
    box("hwall", (3.8, 0.06, H), (BX, D - 0.03, H / 2), m["oak_v"], 0.0)
    for i in range(9):
        x = BX - 1.9 + 3.8 * i / 8
        box("hgroove", (0.008, 0.07, H), (x, D - 0.03, H / 2), m["charcoal"], 0)
    cushion("headboard", (2.4, 0.12, 1.0), (BX, D - 0.12, 0.95), m["linen"], soft=0.04)
    # bed
    BY = D - 1.25
    box("bedbase", (2.0, 2.1, 0.22), (BX, BY, 0.17), m["walnut"], 0.01, 3)
    box("bedplinth", (1.8, 1.9, 0.08), (BX, BY, 0.04), m["charcoal"], 0)
    cushion("mattress", (1.9, 2.0, 0.24), (BX, BY, 0.4), mat_fabric("#F2EEE7"), soft=0.04)
    cushion("duvet", (2.04, 1.5, 0.12), (BX, BY - 0.32, 0.55), mat_fabric("#EFE9DF", sheen=0.8, bump=0.4), soft=0.06)
    cushion("throw", (2.08, 0.55, 0.06), (BX, BY - 0.72, 0.62), m["linen_dark"], soft=0.03)
    for k, dx in enumerate((-0.48, 0.48)):
        cushion(f"pil{k}", (0.68, 0.18, 0.46), (BX + dx, D - 0.42, 0.75), mat_fabric("#F2EEE7"), (-0.25, 0, 0),
                soft=0.08)
        cushion(f"pilb{k}", (0.6, 0.16, 0.4), (BX + dx * 0.95, D - 0.55, 0.7), m["linen"], (-0.3, 0, 0), soft=0.08)
    cushion("pilc", (0.5, 0.14, 0.34), (BX, D - 0.62, 0.66), m["boucle"], (-0.3, 0, 0), soft=0.08)
    # nightstands + sconces
    for sgn in (-1, 1):
        x = BX + sgn * 1.45
        box(f"ns{sgn}", (0.6, 0.42, 0.32), (x, D - 0.27, 0.48), m["walnut"], 0.006, 3)
        sconce(m, x + sgn * 0.0, D - 0.12, 1.35, 0)
    vase("nsv", (BX - 1.5, D - 0.27, 0.64), 0.26, 0.09, m["ceramic_sand"], 2)
    books("nsb", (BX + 1.45, D - 0.27, 0.64), 2)
    rug(m, BX, BY - 0.6, 3.4, 2.6)
    # reading corner
    lounge_chair(m, "rc", 5.3, 1.6, math.pi - 0.6, fab=m["linen"])
    cyl("rlamp_b", 0.14, 0.02, (5.9, 2.5, 0.01), m["black"], 48, 0)
    cyl("rlamp_r", 0.01, 1.3, (5.9, 2.5, 0.66), m["black"], 12, 0)
    cyl("rlamp_s", 0.18, 0.28, (5.9, 2.5, 1.42), mat_paper_lamp(strength=2), 48, 0, r2=0.14)
    point("rlamp_l", (5.9, 2.5, 1.4), 25, radius=0.1)
    # left wall: bench + art
    box("lbench", (0.45, 1.8, 0.42), (0.24, 2.6, 0.21), m["oak"], 0.01, 3)
    art = mat_stone("#D2C3AB", "#95826B", "#E6DCCB", rough=0.9, scale=0.4, streak=False)
    box("lart", (0.04, 1.1, 1.4), (0.02, 2.6, 1.6), art, 0.003)
    # outside
    plane("ground", 600, 600, (W + 300, 0, -0.03), m["ground"])
    cs = [(W + 4.5, y, 0.7, 0.6, 0.9, 0.7) for y in [k * 0.9 - 4 for k in range(24)]]
    foliage_mesh("shedge", cs, 20000, (0.06, 0.03), m["hedge"], 0.15, 6)
    for i, (tx, ty) in enumerate(((W + 6, 3.5), (W + 8, 7.0), (W + 11, 1.5))):
        olive_tree(f"st{i}", (tx, ty, 0), 6.0, 2.8, seed=31 + i, leaf_mat=m["olive"], bark_mat=m["bark"],
                   n_leaves=30000, trunk_r=0.15, leaf=(0.14, 0.045))
    world_sky(20, 0, strength=0.5, sun_disc=False)
    sun(20, -25, strength=4.2, color="#FFDCB4", angle_deg=1.2)
    if cam == "main":
        camera((0.75, 0.4, 1.3), (3.6, D - 0.6), lens=22, shift_y=-0.05)
    elif cam == "alt":
        camera((BX - 0.2, 0.5, 1.15), (BX - 0.2, D), lens=30, shift_y=-0.06)


# ============================================================================= GARDEN ROOM


def scene_garden(cam="main"):
    m = M()
    W, D, H = 7.0, 6.4, 3.4
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["trav_tiles"], 0)
    # walls: back (y=0) & left (x=0) solid plaster; right & far open to garden
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster_warm"])
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, m["plaster_warm"])
    # corner column
    box("col", (0.3, 0.3, H), (W + 0.15, D + 0.15, H / 2), m["plaster_warm"], 0.004)
    box("beam_r", (0.3, D + 0.6, 0.35), (W + 0.15, D / 2, H - 0.175), m["plaster_warm"], 0.004)
    box("beam_f", (W + 0.6, 0.3, 0.35), (W / 2, D + 0.15, H - 0.175), m["plaster_warm"], 0.004)
    # timber slat roof (open above)
    x = 0.1
    while x < W:
        box("rslat", (0.06, D, 0.2), (x, D / 2, H + 0.1), m["oak"], 0.004, 2)
        x += 0.22
    box("rbeam", (W + 0.6, 0.25, 0.25), (W / 2, D / 2, H - 0.05), m["oak"], 0.004)
    # built-in bench along back-left
    box("bench", (W - 1.2, 0.62, 0.42), ((W - 1.2) / 2 + 0.0, 0.31, 0.21), m["trav"], 0.01, 3)
    cushion("bcush", (3.0, 0.56, 0.1), (1.7, 0.33, 0.47), m["linen"], soft=0.04)
    cushion("bback", (2.9, 0.14, 0.42), (1.7, 0.08, 0.72), m["linen"], (0.12, 0, 0), soft=0.06)
    cushion("bpil", (0.45, 0.14, 0.42), (0.6, 0.2, 0.72), m["linen_dark"], (0.2, 0, 0.1), soft=0.08)
    # still life on the bench end
    vase("sl1", (4.35, 0.3, 0.42), 0.46, 0.13, m["ceramic_sand"], 0)
    vase("sl2", (4.72, 0.36, 0.42), 0.26, 0.1, m["ceramic_dark"], 2)
    books("slb", (5.15, 0.32, 0.42), 3, rot=0.15)
    sphere("slb_o", 0.05, (5.15, 0.32, 0.53), m["ceramic"], scale=(1, 1, 0.8))
    blade_plant("slbr", (4.35, 0.3, 0.84), n=9, height=0.55, width=0.025, mat=m["olive"], seed=44, splay=0.7)
    # lounge chairs + round table
    lounge_chair(m, "g1", 3.0, 2.8, -R90 + 0.4, fab=m["linen"])
    lounge_chair(m, "g2", 4.6, 2.5, -R90 - 0.35, fab=m["linen"])
    cyl("gtable", 0.42, 0.36, (3.9, 3.9, 0.18), m["trav"], 64, 0.02)
    vase("gtv", (3.8, 3.95, 0.36), 0.2, 0.09, m["ceramic_dark"], 0)
    books("gbk", (4.05, 3.75, 0.36), 2, rot=0.7)
    # planters with plants
    pl = mat_simple("#B59C7E", 0.85)
    for i, (px, py, r, h) in enumerate(((0.7, 5.4, 0.42, 0.6), (6.2, 0.9, 0.36, 0.5), (1.6, 5.7, 0.3, 0.42))):
        lathe(f"pot{i}", [(r * 0.7, 0), (r, h * 0.4), (r * 1.02, h), (r * 0.94, h)], (px, py, 0), pl, sub=1)
        if i == 0:
            olive_tree("gtree", (px, py, h), 2.6, 1.1, seed=41, leaf_mat=m["olive"], bark_mat=m["bark"],
                       n_leaves=8000)
        else:
            blade_plant(f"gp{i}", (px, py, h - 0.02), n=30, height=1.0 if i == 1 else 0.7, width=0.06,
                        mat=m["leaf"], seed=50 + i, splay=0.45)
    # garden outside
    landscape(m, y0=D, seed=7, hills=False, near_trees=((2, 6), (9, 4), (-3, 10), (14, 11)), hedge_y=12)
    for i in range(14):
        blade_plant(f"grass{i}", (W + 1.2 + random.uniform(0, 3), random.uniform(-1, D + 2), 0), n=40, height=0.7,
                    width=0.012, mat=m["olive"], seed=60 + i, splay=0.7, kind="arch")
    portal("pf", (W / 2, D + 0.2, (H - 0.35) / 2), (W, H - 0.35), (-R90, 0, 0))
    window_portal_y("pr", 0, D, W + 0.2, 0, H - 0.35, inward=-1)
    portal("ptop", (W / 2, D / 2, H + 0.25), (W, D), (0, 0, 0))
    world_sky(48, 0, strength=0.45, sun_disc=False)
    sun(52, 128, strength=5.5, color="#FFE6C8", angle_deg=0.6)
    if cam == "main":
        camera((0.45, 0.85, 1.35), (4.6, D + 1), lens=20, shift_y=0.02)
    elif cam == "detail":
        camera((3.55, 2.25, 0.9), (4.75, 0.2), lens=50, shift_y=-0.22, dof=(2.2, 2.4))


# ============================================================================= BATH


def scene_bath(cam="main"):
    m = M()
    W, D, H = 4.8, 4.6, 3.3
    stone = m["trav_wall"]
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["trav_tiles"], 0)
    box("ceiling", (W + 1, D + 1, 0.2), (W / 2, D / 2, H + 0.1), m["ceiling"], 0)
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, stone)
    op = (1.2, 3.6, 0.0, 2.9)
    wall_x("wf", -0.3, W + 0.3, D + 0.15, H, 0.3, stone, [op])
    mullions_x("mf", op[0], op[1], D + 0.12, op[2], op[3], 1, m["black"])
    window_portal_x("pf", op[0], op[1], D + 0.32, op[2], op[3], inward=-1)
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, stone)
    wall_y("wr", -0.3, D + 0.3, W + 0.15, H, 0.3, stone)
    # skylight slot above tub
    tub("tub", (W / 2, D - 1.15, 0.28), mat=mat_simple("#F1EDE6", 0.25, coat=0.3))
    box("water", (1.55, 0.62, 0.01), (W / 2, D - 1.15, 0.43), mat_water("#C9D3CF", 0.02, 0.02), 0)
    # brass floor spout
    cyl("spout", 0.018, 0.95, (W / 2 + 1.05, D - 1.15, 0.475), m["brass"], 24, 0)
    cyl("spout2", 0.016, 0.22, (W / 2 + 0.96, D - 1.15, 0.94), m["brass"], 24, 0, rot=(0, -R90, 0))
    # vanity on left wall
    box("vanity", (0.55, 1.8, 0.14), (0.3, 1.9, 0.86), m["trav"], 0.006, 3)
    box("vdrawer", (0.5, 1.7, 0.26), (0.28, 1.9, 0.66), m["walnut_v"], 0.004, 2)
    lathe("basin", [(0.12, 0), (0.2, 0.04), (0.22, 0.14), (0.21, 0.145), (0.18, 0.04), (0.0, 0.03)],
          (0.32, 1.9, 0.93), mat_simple("#ECE7DE", 0.35), sub=1)
    cyl("vtap", 0.012, 0.25, (0.08, 1.9, 1.15), m["brass"], 16, 0, rot=(0, R90, 0))
    cyl("mirror", 0.45, 0.02, (0.02, 1.9, 1.7), mat_simple("#C9CCCB", 0.02, metal=1.0), 96, 0.004,
        rot=(0, R90, 0))
    cyl("mirrorf", 0.47, 0.015, (0.012, 1.9, 1.7), m["brass"], 96, 0.003, rot=(0, R90, 0))
    sconce(m, 0.1, 1.15, 1.75, 0)
    sconce(m, 0.1, 2.65, 1.75, 0)
    # stool with towels, plant
    cyl("stool", 0.2, 0.45, (W / 2 - 1.3, D - 0.9, 0.225), m["oak_v"], 48, 0.01)
    cushion("towel", (0.36, 0.26, 0.08), (W / 2 - 1.3, D - 0.9, 0.49), mat_fabric("#E9E1D3", bump=0.8), soft=0.03)
    lathe("bpot", [(0.18, 0), (0.24, 0.3), (0.25, 0.5), (0.24, 0.5)], (W - 0.5, D - 0.5, 0), m["ceramic_sand"], sub=1)
    blade_plant("bplant", (W - 0.5, D - 0.5, 0.48), n=26, height=1.1, width=0.06, mat=m["leaf"], seed=71, splay=0.4)
    # walled courtyard outside
    box("cfloor", (8, 6, 0.1), (W / 2, D + 3.2, -0.08), m["trav_tiles"], 0)
    box("cwall", (10, 0.3, 3.6), (W / 2, D + 4.8, 1.8), m["plaster_warm"], 0.0)
    olive_tree("ctree", (W / 2 + 0.6, D + 2.8, 0), 3.6, 1.7, seed=73, leaf_mat=m["olive"], bark_mat=m["bark"],
               n_leaves=26000, trunk_r=0.1, leaf=(0.09, 0.03))
    cs = [(W / 2 + x, D + 4.4, 0.5, 0.6, 0.4, 0.6) for x in [k * 0.8 - 4 for k in range(11)]]
    foliage_mesh("chedge", cs, 18000, (0.06, 0.03), m["hedge"], 0.15, 5)
    box("chedge_core", (8.4, 0.62, 0.95), (W / 2, D + 4.4, 0.47), mat_simple("#27301F", 0.95), 0.05, 2)
    plane("ground", 300, 300, (0, 160, -0.1), m["ground"])
    world_sky(55, 0, strength=0.6, sun_disc=False)
    sun(55, 75, strength=5.0, color="#FFE8CC", angle_deg=0.7)
    if cam == "main":
        camera((W / 2, 0.3, 1.3), (W / 2, D), lens=20, shift_y=-0.04)
    elif cam == "alt":
        camera((W - 0.5, 0.5, 1.4), (0.5, 2.5), lens=30, shift_y=-0.06)


# ============================================================================= GRAND VIEW


def scene_grandview(cam="main"):
    m = M()
    W, D, H = 12.0, 9.0, 6.2
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["trav_tiles"], 0)
    box("ceiling", (W + 1, D + 1, 0.3), (W / 2, D / 2, H + 0.15), m["oak"], 0)
    for i in range(int(W / 0.4)):
        box("cbeam", (0.08, D, 0.22), (0.2 + i * 0.4, D / 2, H - 0.11), m["oak"], 0.003, 2)
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster"])
    wall_y("wl", -0.3, D + 0.3, -0.15, H, 0.3, m["plaster"])
    wall_y("wr", -0.3, D + 0.3, W + 0.15, H, 0.3, m["plaster"])
    op = (0.6, W - 0.6, 0.0, H - 0.4)
    wall_x("wf", -0.3, W + 0.3, D + 0.2, H, 0.4, m["plaster"], [op])
    mullions_x("mf", op[0], op[1], D + 0.2, op[2], op[3], 3, m["black"], w=0.06, d=0.12)
    window_portal_x("pf", op[0], op[1], D + 0.45, op[2], op[3], inward=-1)
    # furniture silhouettes
    sofa(m, W / 2, D - 3.0, 3.4, facing="+Y", fabric=m["boucle"])
    box("ctable", (1.4, 0.8, 0.3), (W / 2, D - 1.75, 0.15), m["trav"], 0.02, 4)
    lounge_chair(m, "gv1", W / 2 - 2.6, D - 1.8, 0.5)
    lounge_chair(m, "gv2", W / 2 + 2.6, D - 1.8, math.pi - 0.5)
    rug(m, W / 2, D - 2.3, 5.2, 3.6)
    cyl("lamp", 0.35, 1.6, (1.2, D - 1.0, 0.8), mat_paper_lamp(strength=2.5), 48, 0, r2=0.28)
    point("lampl", (1.2, D - 1.0, 0.9), 70, radius=0.25)
    olive_tree("in_olive", (W - 1.2, D - 1.0, 0.55), 3.2, 1.3, seed=81, leaf_mat=m["olive"], bark_mat=m["bark"],
               n_leaves=9000)
    cyl("planter", 0.5, 0.55, (W - 1.2, D - 1.0, 0.275), m["trav"], 64, 0.01)
    # terrace + infinity pool
    box("terrace", (W + 30, 7.0, 0.1), (W / 2, D + 3.9, -0.06), m["trav_tiles"], 0)
    box("pool", (W - 1, 4.0, 0.05), (W / 2, D + 4.4, -0.03), mat_water("#3E5E62", 0.06, 0.03), 0)
    box("poolrim", (W + 30, 0.4, 0.4), (W / 2, D + 7.5, -0.2), m["trav"], 0)
    # sea + coastline
    plane("sea", 8000, 8000, (0, 4000 + D + 10, -45), mat_water("#3D5A66", 0.03, 0.12))
    # distant headlands: smooth, low and hazed toward the sky colour
    hz = mat_ground("#76837C", "#8E9A92", scale=0.01)
    terrain("headlandL", 1400, (-560, D + 700, -60), res=220, amp=175, freq=0.0022, mat=hz, seed=3,
            falloff=lambda x, y: max(0.0, min(1.0, (-x + 380) / 420)), octaves=3, rough=0.35)
    terrain("headlandR", 1600, (760, D + 1300, -60), res=220, amp=195, freq=0.002, mat=hz, seed=9,
            falloff=lambda x, y: max(0.0, min(1.0, (x + 420) / 420)), octaves=3, rough=0.35)
    for i, (tx, ty) in enumerate(((-6, D + 4), (W + 5, D + 3.5))):
        olive_tree(f"tt{i}", (tx, ty, 0), 6.0, 2.8, seed=91 + i, leaf_mat=m["olive"], bark_mat=m["bark"],
                   n_leaves=20000, trunk_r=0.16, leaf=(0.13, 0.04))
    if cam == "dusk":
        world_sky(-1.2, 180, strength=1.5, sun_disc=False, haze=2.0)
        area("dfill", (W / 2, D + 40, 30), (60, 60), (-1.2, 0, 0), 2500, "#A9B7D8")
        for k, dx in enumerate((-2.2, 2.2)):
            sphere(f"dpend{k}", 0.32, (W / 2 + dx, D - 2.6, 3.4), mat_paper_lamp(strength=2.2))
            point(f"dpl{k}", (W / 2 + dx, D - 2.6, 3.4), 180, radius=0.25)
            cyl(f"dcord{k}", 0.004, H - 3.7, (W / 2 + dx, D - 2.6, (H + 3.7) / 2), m["black"], 8, 0)
        area("dcove", (W / 2, 0.4, H - 0.3), (W - 1, 0.3), (0, 0, 0), 300, "#FFC88A")
    else:
        world_sky(7, 180, strength=0.45, sun_strength=0.12, sun_disc=True, haze=2.2)
        sun(7, 62, strength=5.0, color="#FFB97A", angle_deg=0.6)
    if cam == "main":
        camera((W / 2, 0.6, 1.55), (W / 2, D + 10), lens=20, shift_y=0.05)
    elif cam == "dusk":
        camera((W / 2 - 2.5, 0.8, 1.45), (W / 2 + 1.5, D + 10), lens=22, shift_y=0.04)


# ============================================================================= EXTERIOR (HERO)


def scene_exterior(cam="main"):
    m = M()
    lime = mat_stone("#DDD3C3", "#CABDA8", "#E8E0D3", rough=0.7, tiles=(1.2, 0.4), scale=0.8)
    lit_wall = mat_plaster("#EFE6D8", "#E3D8C6")
    glass = mat_glass("#DDE3E2", 0.0)
    # ground floor glass pavilion 18 x 7, h 3.3
    GX0, GX1, GY0, GY1, H1 = -9, 9, 0, 7, 3.3
    box("slab0", (GX1 - GX0 + 1, GY1 - GY0 + 1, 0.3), (0, 3.5, -0.15), m["trav_tiles"], 0)
    box("int_floor", (GX1 - GX0, GY1 - GY0, 0.02), (0, 3.5, 0.01), m["oak_floor"], 0)
    box("int_back", (GX1 - GX0, 0.2, H1), (0, GY1 - 0.1, H1 / 2), lit_wall, 0)
    box("int_ceil", (GX1 - GX0, GY1 - GY0, 0.05), (0, 3.5, H1 - 0.03), lit_wall, 0)
    box("roof1", (GX1 - GX0 + 4, GY1 - GY0 + 3.0, 0.35), (0, 3.2, H1 + 0.175), lime, 0.01, 2)
    # mullions + glass on front (y=0)
    for i in range(10):
        x = GX0 + (GX1 - GX0) * i / 9
        box(f"gm{i}", (0.06, 0.1, H1), (x, -0.05, H1 / 2), m["black"], 0.002, 1)
    box("glass_f", (GX1 - GX0, 0.02, H1), (0, -0.05, H1 / 2), glass, 0)
    box("side_l", (0.4, GY1 - GY0, H1), (GX0 - 0.2, 3.5, H1 / 2), lime, 0.004)
    box("side_r", (0.4, GY1 - GY0, H1), (GX1 + 0.2, 3.5, H1 / 2), lime, 0.004)
    # interior furnishing silhouettes + warm lights
    sofa(m, -3.5, 4.5, 3.0, facing="-Y")
    box("ctable", (1.2, 0.7, 0.3), (-3.5, 3.4, 0.15), m["trav"], 0.02, 3)
    box("dtable", (2.6, 1.0, 0.05), (3.8, 4.2, 0.75), m["oak"], 0.01)
    box("dleg", (0.08, 0.7, 0.72), (3.8, 4.2, 0.36), m["oak"], 0.01)
    sphere("dglobe", 0.3, (3.0, 4.2, 2.3), mat_paper_lamp(strength=6))
    sphere("dglobe2", 0.3, (4.6, 4.2, 2.3), mat_paper_lamp(strength=6))
    point("dg1", (3.0, 4.2, 2.3), 80, radius=0.2)
    point("dg2", (4.6, 4.2, 2.3), 80, radius=0.2)
    cyl("flamp", 0.2, 1.0, (-6.5, 5.8, 1.1), mat_paper_lamp(strength=4), 48, 0)
    point("fl", (-6.5, 5.8, 1.1), 60, radius=0.15)
    art = mat_stone("#BBA68A", "#6E5E4C", "#D9CBB5", rough=0.9, scale=0.5, streak=False)
    box("art", (1.6, 0.04, 1.1), (-3.5, GY1 - 0.22, 1.7), art, 0.003)
    olive_tree("iolive", (7.4, 5.6, 0.4), 2.4, 1.0, seed=101, leaf_mat=m["olive"], bark_mat=m["bark"], n_leaves=6000)
    for k in range(6):
        area(f"cove{k}", (-7.5 + k * 3, GY1 - 0.4, H1 - 0.1), (2.6, 0.2), (0, 0, 0), 120, "#FFC98A")
    # upper floor: limestone volume offset
    UX0, UX1 = -4, 10
    box("upper", (UX1 - UX0, 6.2, 3.1), ((UX0 + UX1) / 2, 4.2, H1 + 0.35 + 1.55), lime, 0.01, 2)
    # upper slot window with warm light
    box("uslot_glass", (9.0, 0.05, 2.1), (4.0, 1.08, H1 + 0.35 + 1.4), mat_emit("#FFC98A", 1.6), 0)
    for i in range(7):
        box("uslm", (0.05, 0.08, 2.1), (-0.5 + i * 1.5, 1.06, H1 + 0.35 + 1.4), m["black"], 0)
    box("uroof", (UX1 - UX0 + 0.8, 6.8, 0.25), ((UX0 + UX1) / 2, 4.2, H1 + 0.35 + 3.1 + 0.125), lime, 0.01, 2)
    # garden wall to the left
    box("gwall", (0.4, 14, 2.4), (-13, 2, 1.2), lime, 0.004)
    # pool in front
    box("pool_rim", (24, 5.6, 0.12), (0, -6.2, -0.06), m["trav_tiles"], 0)
    box("pool", (20, 3.4, 0.05), (0, -6.2, -0.02), mat_water("#26393F", 0.005, 0.01), 0)
    area("poollight", (0, -6.2, -0.3), (19, 3.0), (math.pi, 0, 0), 0, "#A8D4E0")
    box("lawn_terrace", (40, 6, 0.1), (0, -1.5, -0.08), m["trav_tiles"], 0)
    plane("lawn", 400, 400, (0, 0, -0.1), m["ground"])
    for i, (tx, ty, hh) in enumerate(((-15, 3, 7), (13.5, 2, 6.5), (-11, -9, 5.5), (17, 9, 8))):
        olive_tree(f"et{i}", (tx, ty, 0), hh, 3.0, seed=111 + i, leaf_mat=m["olive"], bark_mat=m["bark"],
                   n_leaves=22000, trunk_r=0.17, leaf=(0.13, 0.04))
    terrain("ridge", 1400, (0, 700, -40), res=120, amp=90, freq=0.003, mat=mat_ground("#4A5246", "#5B6153", 0.01),
            seed=21, falloff=lambda x, y: max(0.0, min(1.0, (y + 300) / 400)))
    for i in range(10):
        blade_plant(f"eg{i}", (-8 + i * 1.8 + random.uniform(-0.3, 0.3), -3.4, 0), n=40, height=0.8, width=0.012,
                    mat=m["olive"], seed=120 + i, splay=0.7, kind="arch")
    world_sky(-1.5, 200, strength=1.6, sun_disc=False, haze=1.2)
    area("skyfill", (0, -30, 40), (80, 80), (0.6, 0, 0), 800, "#9DB3D6")
    if cam == "main":
        camera((0.0, -15.5, 1.35), (0.0, 10), lens=26, shift_y=0.12)
    elif cam == "alt":
        camera((-11, -12.5, 1.6), (2, 3), lens=30, shift_y=0.08)


ROOMS = {
    "dining": scene_dining,
    "kitchen": scene_kitchen,
    "suite": scene_suite,
    "garden": scene_garden,
    "bath": scene_bath,
    "grandview": scene_grandview,
    "exterior": scene_exterior,
}
