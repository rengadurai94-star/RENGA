"""Small Blender/Cycles toolkit. Every image on the site is modelled and rendered with it (no stock)."""
import math, os, random
import bpy, mathutils
import numpy as np

OUT = os.environ.get("OUT", "/tmp/dx")
ASSETS = os.environ.get("ASSETS", OUT)
QUICK = os.environ.get("QUICK") == "1"
os.makedirs(OUT, exist_ok=True)
CUT_BLUE = (0.0008, 0.044, 1.0)


# ---------------------------------------------------------------- materials
class Mats:
    def __init__(self):
        self.m = {}

    def _new(self, name):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        self.m[name] = m
        return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]

    def get(self, name):
        if name not in self.m:
            getattr(self, "mk_" + name)()
        return self.m[name]

    def flat(self, name, col, rough=.6, metal=0.):
        _, _, _, b = self._new(name)
        b.inputs["Base Color"].default_value = (*col, 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal

    def concrete(self, name, base, board=.0, joint=(2.4, 1.2)):
        """Cast concrete: cloudy tone, vertical streaking, panel joints and optional board marks."""
        _, n, l, b = self._new(name)
        geo = n.new("ShaderNodeNewGeometry")
        sep = n.new("ShaderNodeSeparateXYZ")
        l.new(geo.outputs["Position"], sep.inputs[0])

        def noise(scale, detail, stretch=(1, 1, 1)):
            mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch
            l.new(geo.outputs["Position"], mp.inputs[0])
            t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail
            l.new(mp.outputs[0], t.inputs["Vector"])
            return t.outputs[0]

        def math_(op, a, c=None, d=None):
            q = n.new("ShaderNodeMath"); q.operation = op
            for i, v in enumerate((a, c, d)):
                if v is None: continue
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: l.new(v, q.inputs[i])
            return q.outputs[0]

        cloud = noise(.55, 8)
        streak = noise(1.6, 5, (1, 1, .08))
        grain = noise(38, 4)
        tone = math_("ADD", math_("MULTIPLY", cloud, .55), math_("MULTIPLY", streak, .45))
        tone = math_("MULTIPLY_ADD", tone, 1.15, .42)
        tone = math_("MULTIPLY", tone, math_("MULTIPLY_ADD", grain, .22, .89))
        xy = math_("ADD", sep.outputs[0], sep.outputs[1])

        def groove(v, period, w):
            f = math_("FRACT", math_("DIVIDE", v, period))
            return math_("LESS_THAN", f, w / period)
        g = math_("MAXIMUM", groove(xy, joint[0], .02), groove(sep.outputs[2], joint[1], .02))
        if board:
            g = math_("MAXIMUM", g, math_("MULTIPLY", groove(sep.outputs[2], board, .012), .6))
        tone = math_("MULTIPLY", tone, math_("SUBTRACT", 1, math_("MULTIPLY", g, .55)))
        mix = n.new("ShaderNodeVectorMath"); mix.operation = "SCALE"
        mix.inputs[0].default_value = base
        l.new(tone, mix.inputs["Scale"])
        l.new(mix.outputs[0], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = .78
        h = math_("SUBTRACT", math_("MULTIPLY", grain, .25), g)
        bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .02
        l.new(h, bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])

    def mk_concrete(self): self.concrete("concrete", (.50, .50, .51), board=.15)
    def mk_concrete_l(self): self.concrete("concrete_l", (.66, .66, .67), joint=(3.6, 1.8))
    def mk_dark(self): self.flat("dark", (.018, .019, .022), .35, .6)
    def mk_white(self): self.flat("white", (.78, .78, .78), .7)
    def mk_clay(self): self.flat("clay", (.74, .74, .75), .85)

    def emit(self, name, col, strength):
        m, n, l, b = self._new(name)
        n.remove(b)
        e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = strength
        l.new(e.outputs[0], n["Material Output"].inputs[0])

    def mk_light(self): self.emit("light", (1, .95, .88), 26)
    def mk_glow(self): self.emit("glow", (.9, .94, 1), 1.0)
    def mk_matte(self): self.flat("matte", (.014, .015, .018), .55)


    # ---- studio
    def mk_blue(self):
        self.flat("blue", (.0, .05, .95), .26)
        b = self.m["blue"].node_tree.nodes["Principled BSDF"]
        b.inputs["Coat Weight"].default_value = .7; b.inputs["Coat Roughness"].default_value = .08
    def mk_hot(self):
        """The mark while it is being forged: blue, lit from within."""
        self.flat("hot", (.0, .05, .95), .2)
        b = self.m["hot"].node_tree.nodes["Principled BSDF"]
        b.inputs["Coat Weight"].default_value = .8; b.inputs["Coat Roughness"].default_value = .06
        b.inputs["Emission Color"].default_value = (.0, .045, 1, 1); b.inputs["Emission Strength"].default_value = .16
    def mk_chrome(self): self.flat("chrome", (.68, .70, .74), .09, 1)
    def mk_satin(self): self.flat("satin", (.42, .43, .46), .27, 1)
    def mk_rubber(self): self.flat("rubber", (.012, .013, .016), .5)
    def mk_black(self): self.flat("black", (.008, .008, .01), .22)
    def mk_paper(self): self.flat("paper", (.82, .82, .82), .8)
    def mk_red(self): self.flat("red", (.86, .045, .008), .55)
    def mk_wet(self): self.worn("wet", (.012, .013, .016), 0., .05, .3, .018)
    def mk_iron(self): self.worn("iron", (.21, .215, .235), 1., .26, .40, .16)
    def mk_glass(self): self.clear("glass", (1, 1, 1), 1.48)
    def mk_liquid(self): self.clear("liquid", (.02, .12, 1), 1.36)
    def mk_drop(self): self.clear("drop", (1, 1, 1), 1.33)

    def clear(self, name, col, ior):
        self.flat(name, col, .0)
        b = self.m[name].node_tree.nodes["Principled BSDF"]
        b.inputs["Transmission Weight"].default_value = 1; b.inputs["IOR"].default_value = ior

    def mk_film(self):
        """Iridescent thin film over satin."""
        self.flat("film", (.55, .62, .9), .16, .75)
        b = self.m["film"].node_tree.nodes["Principled BSDF"]
        b.inputs["Thin Film Thickness"].default_value = 430; b.inputs["Thin Film IOR"].default_value = 1.7
        b.inputs["Coat Weight"].default_value = .5

    def worn(self, name, col, metal, r0, r1, bump):
        """Hammered / wet surface: roughness and relief driven by noise."""
        _, n, l, b = self._new(name)
        b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Metallic"].default_value = metal
        g = n.new("ShaderNodeTexCoord")
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = .9; t.inputs["Detail"].default_value = 9
        f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 5; f.inputs["Detail"].default_value = 7
        r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = .35; r.inputs[2].default_value = .65; r.inputs[3].default_value = r0; r.inputs[4].default_value = r1
        p = n.new("ShaderNodeBump"); p.inputs["Strength"].default_value = bump; p.inputs["Distance"].default_value = .12
        for q in (t, f): l.new(g.outputs["Object"], q.inputs["Vector"])
        l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Roughness"])
        l.new(f.outputs[0], p.inputs["Height"]); l.new(p.outputs[0], b.inputs["Normal"])


# ---------------------------------------------------------------- scene
def mat4(loc=(0, 0, 0), rot=(0, 0, 0), scale=1.):
    sc = scale if isinstance(scale, tuple) else (scale,) * 3
    return mathutils.Matrix.LocRotScale(mathutils.Vector(loc), mathutils.Euler([math.radians(r) for r in rot]), mathutils.Vector(sc))


class Scene:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.mats, self.objs, self.s, self.fonts = Mats(), [], bpy.context.scene, {}
        self.parent = mathutils.Matrix()

    def _add(self, data, mat, M=None, name="o"):
        o = bpy.data.objects.new(name, data)
        m = self.mats.get(mat) if isinstance(mat, str) else mat
        data.materials.append(m)
        o["mat"], o["group"] = m.name, name
        self.s.collection.objects.link(o); self.objs.append(o); o.pass_index = len(self.objs)
        o.matrix_world = self.parent @ (M or mathutils.Matrix())
        return o

    def mesh(self, V, F, mat, M=None, smooth=None, uv=None, name="o"):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update()
        if uv:
            lay = me.uv_layers.new()
            for lp in me.loops: lay.data[lp.index].uv = uv[lp.index] if len(uv) == len(me.loops) else uv[lp.vertex_index]
        o = self._add(me, mat, M, name)
        if smooth is not None:
            me.shade_smooth(); e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = math.radians(smooth)
        return o

    def box(self, size, mat, M=None, r=.0, seg=4, name="o"):
        x, y, z = (v / 2 for v in size)
        V = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
        o = self.mesh(V, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, M, name=name)
        if r:
            b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = seg; o.data.shade_smooth()
            w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True
        return o

    def lathe(self, prof, mat, M=None, seg=96, smooth=30, knurl=0., name="o", caps=True):
        """Revolve [(radius, z)] around z. Open profiles are closed with caps."""
        V, F, uv = [], [], []
        L = [0.]
        for p, q in zip(prof, prof[1:]): L.append(L[-1] + math.dist(p, q))
        for i, (r, z) in enumerate(prof):
            for k in range(seg + 1):
                a = 2 * math.pi * k / seg; rr = r * (1 + (knurl if k % 2 else 0))
                V.append((rr * math.cos(a), rr * math.sin(a), z)); uv.append((k / seg, L[i] / L[-1]))
        w = seg + 1
        for i in range(len(prof) - 1):
            for k in range(seg): F.append((i * w + k, i * w + k + 1, (i + 1) * w + k + 1, (i + 1) * w + k))
        if caps and prof[0][0] > 1e-4: F.append(tuple(reversed(range(seg))))
        if caps and prof[-1][0] > 1e-4: F.append(tuple(len(V) - w + k for k in range(seg)))
        return self.mesh(V, F, mat, M, None if knurl else smooth, uv, name)

    def tube(self, pts, r, mat, M=None, closed=False, flat=None, name="o"):
        """Swept curve. `flat` = (half width, half thickness) sweeps a rounded bar instead of a circle."""
        c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"
        sp = c.splines.new("NURBS"); sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts): p.co = (*q, 1)
        sp.use_cyclic_u = closed; sp.use_endpoint_u = not closed; sp.order_u = 4; sp.resolution_u = 8
        c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True
        return self._add(c, mat, M, name)

    def extrude(self, pts, depth, mat, M=None, bevel=.0, seg=5, name="o"):
        """2D outline (x, z) -> solid of thickness `depth` in y, with a real rounded bevel."""
        c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"
        sp = c.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
        c.extrude = depth / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = seg; c.offset = -bevel
        return self._add(c, mat, (M or mathutils.Matrix()) @ mat4(rot=(90, 0, 0)), name)

    def text(self, s, size, mat, M=None, depth=.002, bevel=0., align="CENTER", weight=700, track=.92, name="t"):
        c = bpy.data.curves.new(name, "FONT"); c.body = s; c.size = size; c.align_x = align; c.align_y = "CENTER"
        if weight not in self.fonts: self.fonts[weight] = bpy.data.fonts.load(f"{ASSETS}/sg{weight}.ttf")
        c.font = self.fonts[weight]; c.space_character = track; c.space_line = .82
        c.extrude = depth; c.bevel_depth = bevel; c.offset = -bevel
        return self._add(c, mat, (M or mathutils.Matrix()) @ mat4(rot=(90, 0, 0)), name)

    def screen(self, w, h, img, M=None, emit=1., rough=.4, coat=0., name="img"):
        """Upright textured panel facing -y."""
        m, n, l, b = self.mats._new(name + str(len(self.objs)))
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(img if os.path.isabs(img) else f"{ASSETS}/{img}")
        l.new(t.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat
        if emit:
            l.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
        V = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)]
        return self.mesh(V, [(0, 1, 2, 3)], m, M, uv=[(0, 0), (1, 0), (1, 1), (0, 1)], name=name)

    # ---- light
    def world(self, col=(.05, .06, .08), strength=1., top=None):
        w = bpy.data.worlds.new("w"); self.s.world = w; w.use_nodes = True
        n, l = w.node_tree.nodes, w.node_tree.links
        bg = n["Background"]; bg.inputs[1].default_value = strength
        if top is None:
            bg.inputs[0].default_value = (*col, 1); return
        g = n.new("ShaderNodeTexCoord"); s = n.new("ShaderNodeSeparateXYZ"); r = n.new("ShaderNodeValToRGB")
        l.new(g.outputs["Generated"], s.inputs[0]); l.new(s.outputs[2], r.inputs[0]); l.new(r.outputs[0], bg.inputs[0])
        r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*top, 1)
        r.color_ramp.elements[1].position = .55

    def softboxes(self, strength=1., tint=(.75, .84, 1)):
        """Banded studio environment. Never seen directly, but it is what makes chrome read as chrome."""
        w = bpy.data.worlds.new("sb"); self.s.world = w; w.use_nodes = True
        n, l = w.node_tree.nodes, w.node_tree.links; bg = n["Background"]; bg.inputs[1].default_value = strength
        g = n.new("ShaderNodeTexCoord"); a = n.new("ShaderNodeTexNoise"); a.inputs["Scale"].default_value = 1.15; a.inputs["Detail"].default_value = 0; a.inputs["Distortion"].default_value = 1.1
        m = n.new("ShaderNodeMapping"); m.inputs["Scale"].default_value = (1, 1, 2.3); m.inputs["Location"].default_value = (3.1, 1.7, .4)
        r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
        e[0].position = .40; e[0].color = (.003, .005, .012, 1); e[1].position = .72; e[1].color = (*tint, 1)
        q = e.new(.52); q.color = (.02, .035, .09, 1); q = e.new(.60); q.color = (.32, .40, .56, 1)
        l.new(g.outputs["Generated"], m.inputs[0]); l.new(m.outputs[0], a.inputs["Vector"]); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], bg.inputs[0])

    def sun(self, direction, strength=3., angle=.6, col=(1, .97, .93)):
        d = bpy.data.lights.new("sun", "SUN"); d.energy = strength; d.angle = math.radians(angle); d.color = col
        o = bpy.data.objects.new("sun", d); self.s.collection.objects.link(o)
        o.rotation_euler = mathutils.Vector(direction).to_track_quat("-Z", "Y").to_euler()

    def area(self, loc, target, size, power, col=(1, 1, 1)):
        d = bpy.data.lights.new("a", "AREA"); d.energy = power; d.size = size; d.color = col
        o = bpy.data.objects.new("a", d); self.s.collection.objects.link(o); o.location = loc
        o.rotation_euler = (mathutils.Vector(target) - mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera = False

    # ---- camera
    def cam(self, loc, target, lens=50, ortho=None, shift=(0, 0), up="Y", fstop=None):
        c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); self.s.collection.objects.link(o)
        o.location = loc
        o.rotation_euler = (mathutils.Vector(target) - mathutils.Vector(loc)).to_track_quat("-Z", up).to_euler()
        c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 2000
        if ortho: c.type = "ORTHO"; c.ortho_scale = ortho
        if fstop:
            c.dof.use_dof = True; c.dof.focus_distance = (mathutils.Vector(target) - mathutils.Vector(loc)).length; c.dof.aperture_fstop = fstop
        self.s.camera = o
        return o

    # ---- output
    def _common(self, w, h):
        r = self.s.render
        r.engine = "CYCLES"; r.resolution_x, r.resolution_y, r.resolution_percentage = int(w), int(h), 100
        self.s.cycles.device = "CPU"

    def beauty(self, name, w, h, samples=160, transparent=True, exposure=0., bounces=6):
        samples = int(samples * float(os.environ.get("SAMPLES", .5)))
        k = float(os.environ.get("SCALE", 1)); w, h = w * k, h * k
        if QUICK: w, h, samples = w * .4, h * .4, 24
        self._common(w, h); c = self.s.cycles
        c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
        c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
        c.max_bounces = bounces; c.transparent_max_bounces = 24; c.filter_width = 1.3
        c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
        self.s.render.film_transparent = transparent
        vs = self.s.view_settings; vs.view_transform = "Khronos PBR Neutral"; vs.exposure = exposure   # keeps the brand blue saturated
        im = self.s.render.image_settings; im.media_type = "IMAGE"; im.file_format = "PNG"; im.color_mode = "RGBA"; im.color_depth = "16"
        self.s.render.filepath = f"{OUT}/{name}.png"
        bpy.ops.render.render(write_still=True)

    def lines(self, name, w, h, hide=(), hide_groups=(), ss=2, thin=1.0, heavy=2.0, jump=.35, fade=None, crease=.94):
        """Hidden-line drawing from position / normal / object-id buffers, with drafting line weights."""
        import OpenEXR
        from scipy import ndimage as nd
        if QUICK: w, h = w * .6, h * .6
        W, H = int(w) * ss, int(h) * ss
        self._common(W, H)
        c = self.s.cycles
        old = c.filter_width; c.samples = 1; c.use_adaptive_sampling = False; c.use_denoising = False
        c.pixel_filter_type = "BOX"; c.filter_width = .01; c.max_bounces = 0; c.transparent_max_bounces = 0
        self.s.render.film_transparent = True
        hidden, mods = [], []
        for o in self.objs:
            if (o["mat"] in hide or o["group"] in hide_groups) and not o.hide_render:
                o.hide_render = True; hidden.append(o)
            for m in o.modifiers:
                if m.show_render: m.show_render = False; mods.append(m)
        vl = self.s.view_layers[0]
        plain = bpy.data.materials.get("_plain") or bpy.data.materials.new("_plain")
        vl.material_override = plain
        vl.use_pass_position = vl.use_pass_normal = vl.use_pass_object_index = vl.use_pass_z = True
        im = self.s.render.image_settings; im.media_type = "MULTI_LAYER_IMAGE"; im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "32"
        path = f"{OUT}/_{name}.exr"; self.s.render.filepath = path
        bpy.ops.render.render(write_still=True)
        vl.material_override = None
        vl.use_pass_position = vl.use_pass_normal = vl.use_pass_object_index = False
        for o in hidden: o.hide_render = False
        for m in mods: m.show_render = True
        c.pixel_filter_type = "BLACKMAN_HARRIS"; c.filter_width = old

        ch = {}
        with OpenEXR.File(path, separate_channels=True) as f:
            for part in f.parts:
                for k, v in part.channels.items(): ch[k] = np.array(v.pixels)
        os.remove(path)
        pick = lambda *e: next(v for k, v in ch.items() if any(k.endswith(x) for x in e))
        P = np.stack([pick(f"Position.{a}") for a in "XYZ"], -1).astype(np.float32)
        N = np.stack([pick(f"Normal.{a}") for a in "XYZ"], -1).astype(np.float32)
        I = np.rint(pick("Index.X", "Index.V", "Object Index.X", "IndexOB.X")).astype(np.int32)
        Z = pick("Depth.Z", "Depth.V", "Depth.X", "Z.V")
        bg = (Z > 1e6) | (Z <= 0)
        th = np.zeros((H, W), bool); hv = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (1, 0)):
            A = (slice(0, H - dy), slice(0, W - dx)); B = (slice(dy, H), slice(dx, W))
            d = P[B] - P[A]
            off = np.minimum(np.abs((N[A] * d).sum(-1)), np.abs((N[B] * d).sum(-1)))
            both = ~bg[A] & ~bg[B]
            edge = bg[A] ^ bg[B]
            step = both & (off > .03)
            cr = both & ((N[A] * N[B]).sum(-1) < crease)
            ids = both & (I[A] != I[B])
            th[A] |= step | cr | ids | edge
            hv[A] |= edge | (step & (np.linalg.norm(d, axis=-1) > jump) & (off > jump))
        def draw(mask, width):
            px = max(1, int(round(width * ss)))
            return nd.binary_dilation(mask, np.ones((px, px))) if px > 1 else mask
        a = np.maximum(draw(th, thin) * .72, draw(hv, heavy) * 1.0).astype(np.float32)
        if fade:
            a *= np.where(bg, 1, np.clip(1 - (Z - fade[0]) / (fade[1] - fade[0]), fade[2], 1))
        a = a[:H // ss * ss, :W // ss * ss].reshape(H // ss, ss, W // ss, ss).mean((1, 3))
        solid = (~bg).astype(np.float32).reshape(H // ss, ss, W // ss, ss).mean((1, 3))
        from PIL import Image
        out = np.zeros((*a.shape, 4), np.uint8); out[..., :3] = 255; out[..., 3] = np.clip(a, 0, 1) * 255
        Image.fromarray(out).save(f"{OUT}/{name}.png")
        Image.fromarray((solid * 255).astype(np.uint8)).save(f"{OUT}/{name}_mask.png")
