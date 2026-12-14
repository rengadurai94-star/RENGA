import math
import random
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
from lib import *  # noqa

R90 = math.pi / 2

# shared palette -------------------------------------------------------------


def M():
    return dict(
        plaster=mat_plaster("#EEE8DE", "#E7E0D4"),
        plaster_warm=mat_plaster("#E9E1D4", "#E1D7C8"),
        ceiling=mat_plaster("#F1ECE4", "#EAE4DA", bump=0.01),
        oak_floor=mat_wood("#BFA17F", "#9A7D60", plank_w=0.24, plank_l=2.2, rough=0.4, scale=1.0),
        oak=mat_wood("#CDB091", "#A88B6C", planks=False, rough=0.5, scale=1.0),
        oak_v=mat_wood("#C9AA88", "#A28466", planks=False, rough=0.5, scale=1.0, axis="Z"),
        walnut=mat_wood("#6A4C38", "#4A3528", planks=False, rough=0.45, scale=1.0),
        walnut_v=mat_wood("#6A4C38", "#4A3528", planks=False, rough=0.45, scale=1.0, axis="Z"),
        trav=mat_stone("#DDD1BD", "#C7B79E", "#E9E0D0", rough=0.55),
        trav_tiles=mat_stone("#DDD1BD", "#C7B79E", "#E9E0D0", rough=0.48, tiles=(1.2, 0.6)),
        trav_wall=mat_stone("#D9CCB6", "#C2B196", "#E6DCCB", rough=0.6, tiles=(1.2, 0.6)),
        linen=mat_fabric("#D9CFBF"),
        linen_dark=mat_fabric("#8B7B68"),
        boucle=mat_fabric("#EAE4D8", boucle=True, sheen=0.8),
        rug=mat_fabric("#BFAF96", bump=0.5, scale=0.6),
        charcoal=mat_simple("#2A2927", 0.55),
        black=mat_steel_dark(),
        brass=mat_brass(),
        ceramic=mat_simple("#ECE6DA", 0.7),
        ceramic_dark=mat_simple("#3B3733", 0.6),
        ceramic_sand=mat_simple("#C9B69A", 0.8),
        leaf=mat_leaf("#55613F", "#87905F"),
        olive=mat_leaf("#6A735A", "#9BA283"),
        bark=mat_simple("#4F473E", 0.85),
        ground=mat_ground("#7E8656", "#9FA06C"),
        hill=mat_ground("#8E9575", "#A9AC8E", scale=0.02),
        hedge=mat_leaf("#4A5636", "#6B7548"),
    )


def landscape(m, y0=8, hills=True, trees=True, seed=1, ground_z=-0.03, hill_dist=260, x_span=40, hedge_y=None,
              near_trees=((-6, 6), (5, 9), (14, 5)), tree_scale=1.0):
    plane("ground", 900, 900, (0, y0 + 450 - 4, ground_z), m["ground"])
    rnd = random.Random(seed)
    if hills:
        terrain("hills", 1600, (0, y0 + hill_dist + 600, -12), res=120, amp=55, freq=0.0025, mat=m["hill"],
                seed=seed, falloff=lambda x, y: max(0.0, min(1.0, (y + 500) / 500)))
    if hedge_y is not None:
        cs = []
        x = -x_span
        while x < x_span:
            cs.append((x, y0 + hedge_y, 0.55, 0.9, 0.55, 0.6))
            x += 0.8
        foliage_mesh("hedge", cs, int(len(cs) * 900), (0.06, 0.03), m["hedge"], 0.15, seed)
        # dense, shadowed core so the clipped leaves read as a solid hedge
        box("hedge_core", (2 * x_span, 0.95, 1.0), (0, y0 + hedge_y, 0.5), mat_simple("#27301F", 0.95), 0.05, 2)
    if trees:
        for i, (tx, ty) in enumerate(near_trees):
            olive_tree(f"gt{i}", (tx, y0 + ty, 0), 6.5 * tree_scale * rnd.uniform(0.85, 1.2), 3.0 * tree_scale,
                       seed=seed + i * 3, leaf_mat=m["olive"], bark_mat=m["bark"], n_leaves=42000, trunk_r=0.16,
                       leaf=(0.15, 0.05))
        # far tree line
        cs = []
        for i in range(70):
            x = rnd.uniform(-160, 160)
            y = y0 + rnd.uniform(45, 110)
            r = rnd.uniform(4, 8)
            cs.append((x, y, r * 0.9, r, r, r * rnd.uniform(0.9, 1.4)))
        foliage_mesh("treeline", cs, 260000, (0.9, 0.45), m["hedge"], 0.12, seed + 9)


def rug(m, cx, cy, sx, sy):
    return box("rug", (sx, sy, 0.012), (cx, cy, 0.006), m["rug"], 0.004, 2)


def sofa(m, cx, cy, length, depth=1.05, facing="+X", fabric=None):
    fab = fabric or m["linen"]
    # local frame: back on -dir side
    rot = {"+X": 0, "-X": math.pi, "+Y": R90, "-Y": -R90}[facing]
    c, s = math.cos(rot), math.sin(rot)

    def P(lx, ly, z):  # local x = facing direction, y = along length
        return (cx + lx * c - ly * s, cy + lx * s + ly * c, z)

    rz = (0, 0, rot)
    box("sofa_plinth", (depth - 0.12, length - 0.12, 0.08), P(0.02, 0, 0.04), m["charcoal"], 0.004, 2, rot=rz)
    base_h = 0.2
    cushion("sofa_base", (depth, length, base_h), P(0, 0, 0.08 + base_h / 2), fab, rz, soft=0.03)
    n = 2 if length < 2.6 else 3
    seg_len = (length - 0.32) / n
    for i in range(n):
        ly = -length / 2 + 0.16 + seg_len * (i + 0.5)
        cushion(f"sofa_seat{i}", (depth - 0.3, seg_len - 0.01, 0.16), P(0.12, ly, 0.28 + 0.08), fab, rz, soft=0.05)
        cushion(f"sofa_back{i}", (0.24, seg_len - 0.02, 0.44), P(-depth / 2 + 0.2, ly, 0.6), fab,
                (0, -0.16, rot) if facing in ("+X",) else (0, 0, rot), soft=0.07)
    for sgn in (-1, 1):
        cushion(f"sofa_arm{sgn}", (depth, 0.18, 0.36), P(0, sgn * (length / 2 - 0.09), 0.46), fab, rz, soft=0.05)
    # throw pillows
    cushion("pillow1", (0.14, 0.5, 0.44), P(-depth / 2 + 0.42, -length / 2 + 0.55, 0.62), m["linen_dark"],
            (0.15, -0.25, rot + 0.2), soft=0.09)
    cushion("pillow2", (0.14, 0.45, 0.4), P(-depth / 2 + 0.42, length / 2 - 0.6, 0.6), m["boucle"],
            (-0.12, -0.25, rot - 0.15), soft=0.09)


def lounge_chair(m, name, cx, cy, yaw, fab=None):
    """Sculpted boucle armchair: soft seat block wrapped by a low U of back + arms."""
    fab = fab or m["boucle"]
    c, s = math.cos(yaw), math.sin(yaw)

    def P(lx, ly, z):
        return (cx + lx * c - ly * s, cy + lx * s + ly * c, z)

    rz = (0, 0, yaw)
    box(f"{name}_plinth", (0.7, 0.7, 0.05), P(0, 0, 0.025), m["charcoal"], 0.004, 2, rot=rz)
    cushion(f"{name}_seat", (0.86, 0.86, 0.38), P(0.02, 0, 0.24), fab, rz, soft=0.1)
    cushion(f"{name}_back", (0.24, 0.92, 0.72), P(-0.36, 0, 0.42), fab, rz, soft=0.1)
    for sgn in (-1, 1):
        cushion(f"{name}_arm{sgn}", (0.84, 0.22, 0.56), P(0.0, sgn * 0.37, 0.34), fab, rz, soft=0.09)


def pendant_globe(m, x, y, z, r=0.3, strength=4.0):
    cyl("cord", 0.004, 3.2 - z - r, (x, y, (3.2 + z + r) / 2), m["black"], 8, 0)
    sphere("globe", r, (x, y, z), mat_paper_lamp(strength=strength))
    point("globe_l", (x, y, z), 60, radius=r * 0.6)


# ============================================================================ LIVING


def scene_living(cam="main"):
    m = M()
    W, D, H = 8.4, 6.6, 3.3
    # shell
    box("floor", (W + 1, D + 1, 0.1), (W / 2, D / 2, -0.05), m["oak_floor"], 0)
    box("ceiling", (W + 1, D + 1, 0.2), (W / 2, D / 2, H + 0.1), m["ceiling"], 0)
    wall_y("wl", 0, D, -0.15, H, 0.3, m["plaster"])
    wall_x("wb", -0.3, W + 0.3, -0.15, H, 0.3, m["plaster"])
    ow = (0.7, W - 0.7, 0.0, 2.95)
    wall_x("wf", -0.3, W + 0.3, D + 0.15, H, 0.3, m["plaster"], [ow])
    mullions_x("mf", ow[0], ow[1], D + 0.12, ow[2], ow[3], 4, m["black"])
    wall_y("wr", 0, D, W + 0.15, H, 0.3, m["plaster"])
    # oak slat wall on the right
    x = W - 0.03
    y = 0.2
    while y < D - 0.2:
        box("slat", (0.04, 0.045, H - 0.02), (x - 0.02, y, H / 2), m["oak_v"], 0.003, 2)
        y += 0.075
    box("slat_back", (0.02, D, H), (W - 0.005, D / 2, H / 2), m["charcoal"], 0)
    # travertine bench along left wall + art
    box("bench", (0.55, 4.6, 0.38), (0.275, 3.0, 0.19), m["trav"], 0.01, 3)
    box("art_frame", (0.04, 1.9, 1.3), (0.02, 3.1, 1.65), m["oak"], 0.004, 2)
    art = mat_stone("#CDBEA6", "#8A7A66", "#E3D8C6", rough=0.9, scale=0.6, streak=False)
    box("art", (0.045, 1.84, 1.24), (0.025, 3.1, 1.65), art, 0.0)
    vase("bv1", (0.27, 1.25, 0.38), 0.55, 0.13, m["ceramic_dark"], 0)
    vase("bv2", (0.27, 1.6, 0.38), 0.32, 0.11, m["ceramic_sand"], 2)
    books("bk", (0.27, 4.7, 0.38), 3)
    # rug, sofa, table, chairs
    rug(m, 3.9, 3.3, 3.8, 2.9)
    sofa(m, 2.25, 3.3, 3.0, facing="+X")
    box("ctable", (1.3, 0.8, 0.3), (3.85, 3.3, 0.15), m["trav"], 0.02, 4)
    vase("cv", (3.6, 3.1, 0.3), 0.28, 0.1, m["ceramic"], 1)
    books("cbk", (4.05, 3.5, 0.3), 3, rot=0.3)
    sphere("cbowl", 0.09, (4.2, 3.05, 0.33), m["ceramic_dark"], scale=(1, 1, 0.4))
    lounge_chair(m, "lc1", 5.45, 2.55, math.pi + 0.35)
    lounge_chair(m, "lc2", 5.45, 4.15, math.pi - 0.35)
    cyl("side", 0.25, 0.48, (2.25, 1.5, 0.24), m["walnut_v"], 64, 0.008)
    vase("sv", (2.25, 1.5, 0.48), 0.22, 0.08, m["ceramic"], 2)
    # floor lamp (paper column)
    cyl("lamp_base", 0.14, 0.03, (0.6, 5.7, 0.015), m["black"], 48, 0.003)
    cyl("lamp_rod", 0.01, 0.7, (0.6, 5.7, 0.35), m["black"], 12, 0)
    cyl("lamp_shade", 0.2, 1.0, (0.6, 5.7, 1.2), mat_paper_lamp(strength=2.5), 48, 0.0)
    point("lamp_l", (0.6, 5.7, 1.2), 50, radius=0.15)
    # olive tree in planter
    cyl("planter", 0.42, 0.55, (7.2, 5.55, 0.275), m["trav"], 64, 0.01)
    olive_tree("olive", (7.2, 5.55, 0.5), 2.5, 1.1, seed=4, leaf_mat=m["olive"], bark_mat=m["bark"], n_leaves=7000)
    # outside: terrace + landscape
    box("terrace", (W + 12, 7, 0.1), (W / 2, D + 3.8, -0.06), m["trav_tiles"], 0)
    landscape(m, y0=D + 0.5, seed=2, hedge_y=7.0, near_trees=((-4, 11), (9.5, 14), (17, 9)))
    portal("portal", (W / 2, D + 0.3, ow[3] / 2), (ow[1] - ow[0], ow[3]), (-R90, 0, 0))
    world_sky(16, 200, strength=0.5, sun_disc=False)
    sun(16, 112, strength=5.5, color="#FFDDB5", angle_deg=0.8)
    if cam == "main":
        camera((5.4, 0.45, 1.3), (3.4, D), lens=21, shift_y=-0.06)
    elif cam == "alt":
        camera((7.4, 1.0, 1.2), (1.5, 4.5), lens=26, shift_y=-0.04)


SCENES = {
    "living": scene_living,
}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    name, w, h, spp, out = argv[0], int(argv[1]), int(argv[2]), int(argv[3]), argv[4]
    cam = argv[5] if len(argv) > 5 else "main"
    expo = float(argv[6]) if len(argv) > 6 else 0.0
    from rooms import ROOMS
    SCENES.update(ROOMS)
    reset()
    SCENES[name](cam)
    setup_render(w, h, spp, exposure=expo, wb=6800)
    render(out)
