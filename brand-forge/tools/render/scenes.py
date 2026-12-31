"""python scenes.py <name> [...]   renders the named scenes into $OUT"""
import sys, math, random, time
from lib import *
import bpy, mathutils
V = mathutils.Vector
MARK = [(0, 10), (12, 10), (8.2, 6.9), (3.4, 6.9), (3.4, 5.6), (7.6, 5.6), (5.4, 3.0), (3.4, 3.0), (5.6, 0), (0, 0)]


def mark(S, h, depth, mat, M=None, bevel=.05):
    k = h / 10
    return S.extrude([((x - 6) * k, y * k) for x, y in MARK], depth, mat, M, bevel)


def studio(S, key=1., blue=1., back=1., s=1.):
    """Dark studio: big soft key, blue kicker, strip lights that draw the long highlights on metal."""
    S.softboxes(.9)
    P = lambda *p: tuple(v * s for v in p)
    k = s * s
    S.area(P(-16, -14, 26), P(0, 0, 6), 13 * s, 5200 * key * k)
    S.area(P(26, -10, 9), P(0, 0, 7), 11 * s, 5200 * blue * k, (.06, .2, 1))
    S.area(P(6, 26, 18), P(0, 0, 8), 14 * s, 9000 * back * k, (.3, .45, 1))
    S.area(P(-26, 4, 6), P(0, 0, 6), 6 * s, 2600 * back * k, (.8, .88, 1))
    S.area(P(3, -30, 2), P(0, 0, 5), 7 * s, 900 * key * k)


# ------------------------------------------------------------------ hero
def anvil(S, mat="iron", M=None):
    from scipy.interpolate import PchipInterpolator as Pc
    M = M or mathutils.Matrix()
    z = [0, .55, 1.0, 1.5, 2.3, 3.1, 3.7, 4.2, 4.5, 6.2]
    fx = Pc(z, [4.9, 4.9, 4.6, 3.5, 2.75, 2.7, 3.2, 4.2, 4.6, 4.7]); fy = Pc(z, [2.9, 2.9, 2.75, 2.1, 1.55, 1.5, 1.6, 1.75, 1.8, 1.85])
    def ring(cx, zz, hx, hy, p, n=120):
        o = []
        for k in range(n):
            t = 2 * math.pi * k / n; c, s = math.cos(t), math.sin(t)
            o.append((cx + hx * math.copysign(abs(c) ** p, c), hy * math.copysign(abs(s) ** p, s), zz))
        return o
    zs = [0] + [i * 6.05 / 60 for i in range(1, 61)] + [6.14, 6.2]
    V_, F = [], []; n = 120
    for i, zz in enumerate(zs):
        e = .06 if i in (0, len(zs) - 1) else 0
        V_ += ring(0, zz, float(fx(zz)) - e, float(fy(zz)) - e, .22)
    for i in range(len(zs) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    F += [tuple(reversed(range(n))), tuple(range(len(V_) - n, len(V_)))]
    S.mesh(V_, F, mat, M, 40, name="anvil")
    # polished face plate
    S.box((9.36, 3.66, .32), "chrome", M @ mat4((0, 0, 6.3)), r=.09, name="plate")
    # step + horn (left)
    S.box((2.2, 2.9, 1.5), mat, M @ mat4((-5.3, 0, 5.05)), r=.14, name="step")
    V_, F = [], []; m = 70
    for i in range(m + 1):
        t = i / m; x = -6.3 - 6.2 * t; q = math.sqrt(max(0, 1 - t ** 1.7))
        ry, rz = 1.42 * q + .02, .95 * q + .02; cz = 5.75 - rz + .75 * t ** 2
        for k in range(64):
            a = 2 * math.pi * k / 64; V_.append((x, ry * math.cos(a), cz + rz * math.sin(a) * (1.15 if math.sin(a) < 0 else 1)))
    for i in range(m):
        for k in range(64): F.append((i * 64 + k, (i + 1) * 64 + k, (i + 1) * 64 + (k + 1) % 64, i * 64 + (k + 1) % 64))
    F += [tuple(range(64)), tuple(reversed(range(m * 64, m * 64 + 64)))]
    S.mesh(V_, F, "chrome", M, 40, name="horn")


def hammer(S, M):
    """Head axis = local z, striking face at z=0, handle along +x."""
    oct_ = 22.5
    S.lathe([(0, 0), (1.25, 0), (1.52, .1), (1.62, .3), (1.62, 1.0), (1.5, 1.18), (1.2, 1.5), (1.14, 1.75)], "chrome", M, 128, name="face")
    S.lathe([(1.2, 1.7), (1.95, 2.35), (1.95, 4.3), (1.2, 4.95)], "iron", M @ mat4(rot=(0, 0, oct_)), 8, 5, name="body")
    S.lathe([(1.14, 4.9), (1.2, 5.1), (1.62, 5.45), (1.62, 6.0), (1.5, 6.15), (0, 6.15)], "chrome", M, 128, name="poll")
    H = M @ mat4((0, 0, 3.32), (0, 90, 0))
    S.box((1.5, 1.34, 4.0), "satin", H, r=.12, name="eye")
    S.lathe([(.5, 1.6), (.56, 3), (.5, 6), (.56, 8.2)], "satin", H, 64, name="shaft")
    S.lathe([(.62, 7.7), (.8, 8.0), (.86, 10), (.8, 13), (.98, 16.4), (.9, 16.9), (.6, 17)], "blue", H, 64, name="grip")
    for k in range(11): S.lathe([(.86, 0), (.95, .08), (.95, .3), (.86, .38)], "blue", H @ mat4((0, 0, 8.5 + k * .72)), 64, name="rib")
    S.lathe([(.72, 0), (.98, .06), (.98, .3), (.72, .36)], "chrome", H @ mat4((0, 0, 7.6)), 64, name="collar")


def hero_scene(which):
    S = Scene(); S.parent = mat4(rot=(0, 6, 0)) @ mat4(rot=(0, 0, -20))
    if which != "hammer":
        anvil(S)
        mark(S, 5.2, 1.7, "hot", mat4((.5, 0, 6.47)), .1)
    if which != "anvil":
        hammer(S, mat4((.2, 0, 11.72), (0, -9, 0)))
    studio(S)
    S.area((-3, -22, 20), (1, 0, 13), 5, 1500)
    S.cam((-3, -40, 12), (3.4, 0, 8.7), 41)
    S.beauty("hero_" + which, 2600, 2000, 220)


def hero_anvil(): hero_scene("anvil")
def hero_hammer(): hero_scene("hammer")
def hero_all(): hero_scene("all")


# ------------------------------------------------------------------ approach: one mark, five states
def stage(name, light=True):
    S = Scene(); S.parent = mat4(rot=(0, 0, -24))
    if light: studio(S)
    S.cam((-4, -34, 9), (.3, 0, 5.2), 64)
    return S
SW, SH = 1500, 1400


def st1():
    S = stage("st1")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1); o = bpy.context.object
    rnd = random.Random(4); planes = []
    for _ in range(26):
        d = V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); planes.append((d, rnd.uniform(.66, .92)))
    for v in o.data.vertices:
        d = v.co.normalized(); r = min([1.] + [q / max(.05, d.dot(p)) for p, q in planes])
        n = mathutils.noise.fractal(d * 3.1, 1, 2, 6) * .045
        v.co = V((d.x * 5.2, d.y * 4.2, d.z * 4.6)) * (r + n)
    m, n, l, b = S.mats._new("ore")
    b.inputs["Base Color"].default_value = (.035, .037, .044, 1); b.inputs["Roughness"].default_value = .38; b.inputs["Metallic"].default_value = .55
    t = n.new("ShaderNodeTexVoronoi"); t.feature = "DISTANCE_TO_EDGE"; t.inputs["Scale"].default_value = .34
    g = n.new("ShaderNodeTexCoord"); w = n.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = .5; w.inputs["Detail"].default_value = 6
    mx = n.new("ShaderNodeMix"); mx.data_type = "VECTOR"; mx.inputs[0].default_value = .8
    l.new(g.outputs["Object"], w.inputs["Vector"]); ad = n.new("ShaderNodeVectorMath"); ad.operation = "ADD"
    l.new(g.outputs["Object"], ad.inputs[0]); l.new(w.outputs["Color"], ad.inputs[1]); l.new(ad.outputs[0], t.inputs["Vector"])
    r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = 0; r.inputs[2].default_value = .022; r.inputs[3].default_value = 5; r.inputs[4].default_value = 0
    l.new(t.outputs["Distance"], r.inputs[0]); l.new(r.outputs[0], b.inputs["Emission Strength"]); b.inputs["Emission Color"].default_value = (0, .05, 1, 1)
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .5; bp.inputs["Distance"].default_value = .15
    f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 2.4; f.inputs["Detail"].default_value = 10; l.new(g.outputs["Object"], f.inputs["Vector"])
    l.new(f.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    o.data.materials.append(m); o.matrix_world = mat4((0, 0, 5)); o["mat"], o["group"] = "ore", "ore"
    S.beauty("st1", SW, SH, 200)


def st2():
    S = stage("st2", False); mark(S, 10, 3.4, "white", None, 0)
    for x in (-6, -2.6, .9, 6): S.box((.02, .02, 12), "white", mat4((x, -2.7, 5)))
    for z in (0, 5.6, 6.9, 10): S.box((14, .02, .02), "white", mat4((0, -2.7, z)))
    S.lines("st2", SW, SH, thin=1.3, heavy=2.6, jump=1.2)


def inside(x, z):
    c = False
    for (a, b), (p, q) in zip(MARK, MARK[1:] + MARK[:1]):
        if (b > z) != (q > z) and x < (p - a) * (z - b) / (q - b) + a: c = not c
    return c


def st3():
    S = stage("st3"); rnd = random.Random(2); s = .62
    for i in range(20):
        for j in range(17):
            for k in range(5):
                x, z = (i + .5) * s, (j + .5) * s
                if not inside(x, z): continue
                loose = max(0, (x / 12) * 1.15 + (z / 10) * .35 - .62 + rnd.uniform(-.1, .1))
                if loose > 0 and rnd.random() < loose * 1.1: 
                    if rnd.random() < .45: continue
                d = loose ** 1.5 * 6.6
                p = V((x - 6 + d * rnd.uniform(.1, 1), (k - 2) * s + d * rnd.uniform(-.7, .7), z + d * rnd.uniform(-.25, .8)))
                a = min(90, loose * 170)
                S.box((s * .95,) * 3, "blue" if rnd.random() < .82 else "chrome", mat4(p, [rnd.uniform(-a, a) for _ in range(3)]), r=.035, seg=2)
    S.beauty("st3", SW, SH, 160)


def st4():
    S = stage("st4"); S.area((-21, -20, 9), (0, 0, 5), 9, 2600); S.area((-17, -27, 1), (0, 0, 5), 4, 900, (.1, .28, 1)); mark(S, 10, 3.4, "chrome", None, .16); S.beauty("st4", SW, SH, 200)


def st5():
    S = stage("st5"); mark(S, 10, 3.4, "hot", None, .16)
    for i, (r, t) in enumerate(((6.9, 14), (7.6, -9), (8.3, 22))):
        P = [(r * math.cos(a * math.pi / 16), r * math.sin(a * math.pi / 16), 0) for a in range(32)]
        S.tube(P, .13 - i * .03, "chrome", mat4((0, 0, 5), (t, -16 + 11 * i, 0)), closed=True)
    S.beauty("st5", SW, SH, 200)


# ------------------------------------------------------------------ small objects
def small(name, w=900, h=900):
    S = Scene(); studio(S, s=.5); return S


def pawn():
    S = small("pawn")
    S.lathe([(0, 0), (2.1, 0), (2.2, .15), (2.2, .5), (2.05, .7), (1.75, .85), (1.8, 1.05), (1.45, 1.35), (1.0, 2.0), (.78, 2.8), (.72, 3.5), (.8, 3.8), (1.35, 3.95), (1.35, 4.15), (.85, 4.3), (.7, 4.45)], "chrome", mat4(rot=(9, -12, 0)), 128, 28)
    M = mat4(rot=(9, -12, 0)); S.lathe([(1.22 * math.sin(a * math.pi / 40), 5.45 - 1.22 * math.cos(a * math.pi / 40)) for a in range(41)], "blue", M, 128, 60)
    S.cam((0, -20, 6), (.55, 0, 3.2), 85); S.beauty("o_pawn", 900, 900, 160)


def pointer():
    S = small("pointer")
    P = [(0, 0), (0, 8), (1.9, 6.2), (3.2, 9.0), (4.7, 8.3), (3.4, 5.6), (5.9, 5.4)]
    S.extrude([(x - 2.4, 9 - y - 4) for x, y in [(0, 0), (0, 8.4), (2.0, 6.5), (3.3, 9.3), (4.9, 8.6), (3.6, 5.8), (6.2, 5.6)]], 1.7, "blue", mat4((0, 0, 3.6), (8, 0, -34)), .16)
    S.cam((-1, -20, 6), (.1, 0, 3.9), 56); S.beauty("o_pointer", 900, 900, 160)


def chain():
    S = small("chain")
    def link(M, mat):
        a, b = 1.15, 1.35; P = [(a * math.cos(t * math.pi / 12), a * math.sin(t * math.pi / 12) + (b if 0 < t < 12 else -b if 12 < t else 0), 0) for t in range(24)]
        S.tube(P, .42, mat, M, closed=True)
    R = mat4((0, 0, 3.2), (0, 42, 0))
    for i, m in enumerate(("chrome", "blue", "chrome")): link(R @ mat4((0, 0, (i - 1) * 3.0), (90, 0, 90 * (i % 2) + 18)), m)
    S.cam((0, -20, 6), (0, 0, 3.2), 62); S.beauty("o_chain", 900, 900, 160)


def bolt():
    S = small("bolt"); S.area((10, -14, 7), (0, 0, 3), 5, 900)
    S.extrude([(.9, 4.2), (-2.3, -.5), (-.2, -.5), (-1.5, -4.4), (2.5, .9), (.35, .9), (2.6, 4.2)], 1.5, "chrome", mat4((0, 0, 3.3), (6, 6, 26)), .15)
    S.cam((0, -20, 6), (0, 0, 3.2), 72); S.beauty("o_bolt", 900, 900, 160)


def markobj():
    S = small("mark"); mark(S, 7, 2.2, "blue", mat4((0, 0, 0), (4, 5, -28)), .13)
    S.cam((-2, -20, 7), (.2, 0, 3.6), 60); S.beauty("o_mark", 900, 900, 160)


# ------------------------------------------------------------------ work
def backdrop(S, col, size=60, y=14, rough=.9):
    """Seamless paper sweep."""
    n = "paper_%d" % len(S.mats.m); S.mats.flat(n, col, rough)
    P = [(-30, 0)] + [(y - 6 + 6 * math.sin(a * math.pi / 24), 6 - 6 * math.cos(a * math.pi / 24)) for a in range(13)] + [(y, 40)]
    V_ = [(s * size, p, z) for p, z in P for s in (-1, 1)]
    S.mesh(V_, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(P) - 1)], n, None, 60)


def w_can():
    S = Scene(); backdrop(S, (.86, .05, .012))
    m, n, l, b = S.mats._new("label")
    t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{ASSETS}/can.png"); l.new(t.outputs[0], b.inputs["Base Color"])
    b.inputs["Metallic"].default_value = .55; b.inputs["Roughness"].default_value = .27
    rnd = random.Random(3)
    def can(M):
        S.lathe([(1.3, .35), (1.3, 5.75)], "label" if False else m, M, 128)
        S.lathe([(0, .16), (.85, .16), (1.0, 0), (1.06, 0), (1.3, .36)], "satin", M, 128)
        S.lathe([(1.3, 5.74), (1.06, 6.18), (1.08, 6.24), (1.14, 6.28), (1.12, 6.36), (1.04, 6.36), (1.0, 6.2), (0, 6.2)], "satin", M, 128, 24)
        S.box((.5, .95, .05), "satin", M @ mat4((0, -.3, 6.26)), r=.02)
        for _ in range(420):
            a, z, r = rnd.uniform(-2.2, 1.6) - .9, rnd.uniform(.5, 5.6), rnd.uniform(.012, .055) ** 1
            if rnd.random() < .12: r *= 1.8
            S.lathe([(r * math.cos(q * math.pi / 12), r * .55 * math.sin(q * math.pi / 12)) for q in range(7)], "drop", M @ mat4((1.3 * math.cos(a), 1.3 * math.sin(a), z)) @ mathutils.Vector((math.cos(a), math.sin(a), 0)).to_track_quat("Z", "Y").to_matrix().to_4x4(), 14, 80)
    can(mat4((-1.7, 0, 0), (0, 0, -50))); can(mat4((1.55, 1.3, 0), (0, 0, 120)))
    can(mat4((2.2, -2.7, 1.3), (90, 0, 62)))
    S.world((.25, .1, .08), .5); S.area((-9, -7, 11), (0, 0, 3), 5, 1500); S.area((9, -3, 7), (0, 0, 3), 3, 420, (1, .8, .7)); S.sun((.55, .5, -.62), 3.2, 1.2)
    S.cam((-2.2, -17, 5.2), (.3, 0, 3), 58); S.beauty("w_can", 1500, 1800, 200, False)


def w_cards():
    """Flat lay on brand blue: cards stepping up off the table, one hard light."""
    S = Scene(); S.world((.16, .22, .42), .55); S.mats.flat("table", (.0, .045, .95), .75); S.box((90, 90, .2), "table", mat4((0, 0, -.1)))
    D = mat4(rot=(-90, 0, 0))
    for i in range(-3, 4):
        for j in range(-3, 4):
            u = (i * 2 + j * 3) % 5; lift = (.1, 1.5, .1, .75, .1)[u]; c = ("black", "paper", "black", "black", "paper")[u]; ink = "paper" if c == "black" else "black"
            M = mat4((i * 6.1 + (j % 2) * 3.05, j * 3.9, lift)); S.box((5.4, 3.2, .1), c, M, r=.012); T = M @ mat4((0, 0, .055)) @ D
            k = (i + 2 * j) % 3
            if k == 0: S.text("nocta", 1.45, ink, T @ mat4((0, 0, .06)), .001)
            elif k == 1:
                S.lathe([(.95, 0), (.95, .003), (0, .003)], ink, M @ mat4((0, 0, .052)), 128); S.lathe([(.8, 0), (.8, .006), (0, .006)], c, M @ mat4((.34, .14, .052)), 128)
            else:
                S.text("Mira Osei\nCreative lead", .36, ink, T @ mat4((-2.3, 0, .95)), .001, align="LEFT", weight=500, track=.97)
                S.text("nocta", .5, ink, T @ mat4((-2.3, 0, -1.15)), .001, align="LEFT")
    S.sun((.62, -.42, -.66), 4.2, .7)
    S.cam((-9, -17, 26), (.2, 0, 0), 62); S.beauty("w_cards", 1900, 1400, 200, False)


def w_speakers():
    S = Scene(); S.world((.02, .025, .04), 1)
    for i in range(7):
        for j in range(5):
            x, z = (i - 3) * 3.3, j * 3.3 + 1.6; hot = (i, j) in ((3, 2),)
            S.box((3.22, 3, 3.22), "rubber", mat4((x, 2.2 + (.35 * ((i * 5 + j * 3) % 4 == 0)), z)), r=.08)
            y = (.35 * ((i * 5 + j * 3) % 4 == 0)); M = mat4((x, y, z), (90, 0, 0)); c = "blue" if hot else "satin"
            S.lathe([(1.48, -.8), (1.48, .1), (1.36, .16), (1.3, .12), (1.24, .1)], "chrome" if not hot else "blue", M, 96, caps=False)
            S.lathe([(1.26, .1), (1.18, .24), (1.06, .24), (.98, .08)], "rubber" if not hot else "blue", M, 96, 80, caps=False)
            S.lathe([(.99, .09), (.42, -.42)], "hot" if hot else "matte", M, 96, caps=False)
            S.lathe([(.46, -.4), (.42, -.22), (.3, -.1), (.16, -.04), (0, -.02)], c, M, 96, 80, caps=False)
            for q in range(8): S.lathe([(.06, .1), (.06, .16), (0, .17)], "dark", M @ mat4((1.4 * math.cos(q * math.pi / 4 + .39), 1.4 * math.sin(q * math.pi / 4 + .39), 0)), 12)
    S.area((-12, -13, 18), (0, 0, 8), 6, 5200); S.area((14, -8, 3), (0, 0, 7), 5, 900, (.1, .25, 1)); S.area((0, -4, 8.2), (0, 0, 8.2), 1.5, 60, (.05, .2, 1))
    S.cam((-7.5, -15, 5.2), (-.5, 0, 8.2), 36); S.beauty("w_speakers", 1900, 1250, 180, False)


def w_phones():
    S = Scene(); backdrop(S, (.58, .60, .64), y=20)
    for (x, y, z, r, i) in ((-3.9, 1.2, 3.9, (0, 10, 26), 1), (.2, -1.0, 4.4, (0, -7, 8), 0), (4.1, 1.6, 3.7, (0, 13, -20), 2)):
        M = mat4((x, y, z), r)
        S.box((3.36, .36, 6.96), "satin", M, r=.17, seg=6)
        S.box((3.24, .1, 6.84), "black", M @ mat4((0, -.155, 0)), r=.045)
        S.screen(3.06, 6.66, f"phone{i}.png", M @ mat4((0, -.21, 0)), .75, .12)
        S.box((.86, .02, .22), "black", M @ mat4((0, -.215, 3.05)), r=.009)
        for z2, l in ((1.4, .7), (.4, .5)): S.box((.05, .1, l), "satin", M @ mat4((1.7, 0, z2)), r=.02)
    S.world((.7, .74, .8), .45); S.area((-10, -9, 15), (0, 0, 3), 6, 1500); S.sun((.5, .55, -.67), 2.2, 3)
    S.cam((-1.5, -21, 5.4), (.1, 0, 4.0), 52); S.beauty("w_phones", 1700, 1500, 160, False)


def w_billboard():
    S = Scene(); S.world((.012, .016, .032), 1, (.002, .003, .008))
    S.box((200, 200, .2), "wet", mat4((0, 0, -.1)))
    S.screen(24, 11, "billboard.png", mat4((0, 0, 10.5)), 1.0, .6)
    S.box((24.5, .8, 11.5), "dark", mat4((0, .5, 10.5)), r=.05)
    for x in (-7, 0, 7):
        S.box((.7, .7, 5), "dark", mat4((x, .8, 2.5)))
    S.box((25, 1.6, .15), "dark", mat4((0, -.6, 4.45)))
    for k in range(26): S.box((.05, .05, .9), "dark", mat4((-12.5 + k, -1.35, 4.9)))
    S.box((25, .06, .06), "dark", mat4((0, -1.35, 5.35)))
    rnd = random.Random(8)
    for k in range(26):
        x = -70 + k * 5.6 + rnd.uniform(-1, 1); h = rnd.uniform(14, 44); w = rnd.uniform(4, 8); y = rnd.uniform(26, 60)
        S.box((w, 8, h), "dark", mat4((x, y, h / 2)))
        for a in range(int(w / 1.1)):
            for b in range(int(h / 2)):
                if rnd.random() < .22: S.box((.6, .05, .9), "glow" if rnd.random() < .7 else "clay", mat4((x - w / 2 + .8 + a * 1.1, y - 4.05, 1.5 + b * 2)))
    S.area((-20, -16, 24), (0, 0, 8), 8, 900, (.3, .45, 1)); S.area((0, 14, 26), (0, 0, 12), 10, 5000, (.3, .4, .8))
    S.cam((-13, -27, 1.5), (.5, 0, 8.3), 31); S.beauty("w_billboard", 2000, 1300, 200, False)


def w_web():
    S = Scene(); S.world((.02, .025, .04), 1)
    for (x, y, z, i, r) in ((-1.9, 0, 4.6, 0, 0), (3.5, -2.8, 2.6, 1, 0), (4.4, 3.2, 8.0, 2, 0)):
        M = mat4((x, y, z), (0, 0, 0)); S.box((9.2, .22, 5.8), "satin", M, r=.08); S.screen(9.06, 5.66, f"web{i}.png", M @ mat4((0, -.115, 0)), .85, .1)
    S.area((-8, -12, 14), (0, 0, 4), 6, 900); S.area((12, 5, 12), (2, 0, 5), 8, 2600, (.1, .25, 1)); S.area((-10, 8, 3), (0, 0, 4), 6, 1600, (.1, .25, 1))
    S.cam((-15, -23, 13), (1.3, 0, 5.1), 58); S.beauty("w_web", 1800, 1350, 160, False)


def w_ribbon():
    S = Scene()
    for q, (ph, amp, zo) in enumerate(((0, 2.6, 4.4), (1.7, 2.1, 4.9), (3.3, 2.4, 3.8))):
        V_, F = [], []; n, m = 420, 24
        for i in range(n + 1):
            t = i / n; x = -14 + 28 * t; a = t * 9 + ph
            c = V((x + 1.6 * math.sin(a * 1.3), 2.2 * math.cos(a * .9) + q, zo + amp * math.sin(a)))
            tw = a * 1.15 + ph; w = 1.25
            u = V((.25 * math.sin(tw), math.cos(tw), math.sin(tw))).normalized()
            for j in range(m + 1): V_.append(c + u * w * (2 * j / m - 1))
        for i in range(n):
            for j in range(m): F.append((i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j))
        o = S.mesh(V_, F, "film", None, 180); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .07
    backdrop(S, (.30, .40, .86), y=22); S.world((.55, .65, 1), .55, (.9, .92, 1))
    S.area((-8, -8, 14), (0, 0, 4), 5, 1700); S.area((9, -9, 2), (0, 0, 4), 4, 900, (1, .5, .8)); S.area((3, 9, 12), (0, 0, 4), 7, 1800, (.4, .5, 1))
    S.cam((0, -19, 5), (0, 0, 4.4), 50); S.beauty("w_ribbon", 1500, 1500, 200, False)


def w_scent():
    S = Scene(); S.world((.004, .006, .012), 1)
    S.box((80, 80, .2), "wet", mat4((0, 0, -.1)))
    S.box((3.8, 1.9, 4.9), "glass", mat4((0, 0, 2.5)), r=.18, seg=6)
    S.box((3.2, 1.3, 4.0), "liquid", mat4((0, 0, 2.5)), r=.1)
    S.lathe([(.62, 4.95), (.62, 5.25)], "satin", None, 96)
    S.box((1.7, 1.5, 1.9), "chrome", mat4((0, 0, 6.2)), r=.1)
    S.text("NOIR", 1.25, "glow", mat4((0, -.965, 2.9))); S.text("No. 07   Eau de parfum", .24, "glow", mat4((0, -.965, 2.05)), weight=500, track=1.02)
    rnd = random.Random(5)
    for k in range(9):
        a = rnd.uniform(0, 6.28); d = rnd.uniform(3, 6.2); s = rnd.uniform(.5, 1.7)
        if math.sin(a) < -.2 and abs(math.cos(a)) < .7: continue
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=s); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .35 * mathutils.noise.fractal(v.co * 1.1 + V((k, 0, 0)), 1, 2, 4)
        o.data.materials.append(S.mats.get("wet")); o.location = (d * math.cos(a), d * math.sin(a) + 1, s * .3); o.data.shade_smooth()
    S.area((-7, 4, 7), (0, 0, 3), 3, 700, (.7, .82, 1)); S.area((6.5, 3, 5), (0, 0, 3), 3, 1200, (.05, .2, 1)); S.area((0, 8, 2), (0, 0, 2.2), 6, 200, (.12, .3, 1)); S.area((-7, -12, 8), (0, 0, 6), 3, 700); S.area((-5, -8, 9), (0, 0, 3.5), 2.5, 300)
    S.cam((-1.6, -17, 2.7), (0, 0, 3.4), 62); S.beauty("w_scent", 1400, 1750, 320, False, bounces=14)


def w_posters():
    S = Scene(); S.box((80, .4, 24), "concrete", mat4((0, .25, 8))); S.box((80, 40, .2), "wet", mat4((0, -20, -.1)))
    S.box((80, .5, .35), "concrete_l", mat4((0, -.1, .17)))
    order = (1, 0, 2, 0, 1, 2, 1, 0)
    for k, i in enumerate(order): S.screen(3.3, 4.62, f"poster{i}.png", mat4(((k - 3.5) * 3.36, -.02 - .004 * (k % 2), 4.2 + .03 * (k % 3)), (0, (k * 37 % 5 - 2) * .22, 0)), 0, .55)
    S.world((.05, .07, .13), .8); S.sun((.62, .5, -.6), 4.2, .5)
    S.area((10, -8, 8), (0, 0, 4), 4, 500, (.2, .35, 1))
    S.cam((-9.5, -11.5, 1.9), (.6, 0, 4.05), 33); S.beauty("w_posters", 1900, 1250, 160, False)


# ------------------------------------------------------------------ intro stills
def i_type():
    """Metal type sorts in a composing tray, spelling the thing we make."""
    S = Scene(); S.world((.02, .024, .035), 1); rnd = random.Random(6); rows = ("STRANGE", "IDEAS SEL", "BRANDS MA", "KE NOISE!", "FORGE NOW")
    rows = ("XIDEASXR", "MBRANDSK", "ANOISE&Q", "TFORGEDW", "ESOUNDZH")
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            h = rnd.uniform(-.25, .25); hot = j == 2 and 1 <= i <= 5
            if hot: h = .45
            M = mat4(((i - 3.5) * 1.72, (2 - j) * 1.95, h), (rnd.uniform(-1.4, 1.4), rnd.uniform(-1.4, 1.4), 0))
            S.box((1.66, 1.88, 3), "satin" if not hot else "blue", M, r=.05)
            S.text(c, 1.75, "paper", M @ mat4((0, -.05, 1.56), (-90, 0, 0)), .07, .02)
    S.area((-8, 6, 5), (0, 0, 1.5), 3, 520); S.area((8, 7, 4), (0, 0, 1.5), 3, 380); S.area((0, -9, 9), (0, 0, 1), 5, 200)
    S.cam((-4.6, -8.8, 8.6), (-.75, .1, 1.6), 44, fstop=1.4); S.beauty("i_type", 1500, 1700, 200, False)


def i_anvil():
    S = Scene(); S.parent = mat4(rot=(0, 0, -34)); anvil(S); hammer(S, mat4((1.2, 0, 6.5), (90, 0, 12)) @ mat4((0, 1.9, -3)))
    studio(S, .3, 1, .8); S.cam((-13, -15, 12), (-2.6, 0, 5.6), 62, fstop=.9); S.beauty("i_anvil", 1500, 1200, 200, False)


def i_marks():
    S = Scene(); S.world((.02, .024, .035), 1); S.box((90, 90, .2), "black", mat4((0, 0, -.1)))
    for k in range(9): mark(S, 5, .7, "blue" if k == 4 else "clay", mat4(((4 - k) * -2.6, (k - 4) * 2.6, 0)), .06)
    S.area((-6, -20, 10), (0, 0, 2), 5, 900)
    S.area((-12, -6, 12), (0, 0, 2), 6, 1500); S.area((12, 8, 7), (0, 0, 2), 6, 1300, (.4, .55, 1)); S.area((0, 22, 9), (0, 0, 2), 9, 2200)
    S.cam((3, -21, 8.5), (.3, 0, 2.3), 52, fstop=2.2); S.beauty("i_marks", 1500, 1700, 200, False)


if __name__ == "__main__":
    for n in sys.argv[1:]:
        t = time.time()
        try: globals()[n]()
        except Exception as e:
            import traceback; traceback.print_exc()
        print("DONE", n, round(time.time() - t), "s", flush=True)
