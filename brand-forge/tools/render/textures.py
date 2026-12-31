"""2D artwork for the fictional brands: poster, screen and label art mapped onto the 3D scenes."""
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
A = os.environ["ASSETS"]
F = lambda s, w=700: ImageFont.truetype(f"{A}/sg{w}.ttf", int(s))
K, W, B, R, G = "#050505", "#ffffff", "#073bff", "#ff3b12", "#c9ccd2"


def tight(d, xy, s, font, fill, tr=-.055, anchor="ls"):
    """Draw text with real tight tracking; returns width."""
    step = [d.textlength(c, font=font) + tr * font.size for c in s]
    w = sum(step) - tr * font.size
    x, y = xy
    if anchor[0] == "m": x -= w / 2
    if anchor[0] == "r": x -= w
    for c, st in zip(s, step): d.text((x, y), c, font=font, fill=fill, anchor="l" + anchor[1]); x += st
    return w


def fit(d, x, y, s, w, fill, weight=700, tr=-.055):
    f = F(100, weight); q = sum(d.textlength(c, font=f) + tr * 100 for c in s) - tr * 100
    f = F(100 * w / q, weight); tight(d, (x, y + f.size * .7), s, f, fill, tr); return f.size * .7


def can():
    w, h = 2048, 1500; im = Image.new("RGB", (w, h), "#0a0a0c"); d = ImageDraw.Draw(im)
    for k in range(2):
        ox = k * w // 2
        d.rectangle((ox + 40, 0, ox + 512, h), fill=W)
        t = Image.new("L", (h, 472), 0); q = ImageDraw.Draw(t); fit(q, 70, 62, "VOLTA", h - 140, 255)
        t = t.rotate(90, expand=True); im.paste(K, (ox + 40, 0), t)
        d.text((ox + 600, 1290), "ENERGY\nWITHOUT\nAPOLOGY", font=F(52), fill=W, anchor="ls", spacing=2)
        d.polygon([(ox + 790, 180), (ox + 600, 520), (ox + 730, 520), (ox + 650, 820), (ox + 900, 430), (ox + 760, 430), (ox + 870, 180)], fill=R)
        d.text((ox + 600, 1400), "250 ML", font=F(40, 500), fill="#999", anchor="ls")
    im.save(f"{A}/can.png")


def halftone(w, h, fn, cell, fg, bg):
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im)
    for j in range(h // cell + 1):
        for i in range(w // cell + 1):
            x, y = i * cell + (cell / 2 if j % 2 else 0), j * cell
            r = cell * .72 * max(0, min(1, fn(x / w, y / h)))
            if r > .6: d.ellipse((x - r, y - r, x + r, y + r), fill=fg)
    return im


def ball(cx, cy, r, lx=-.5, ly=-.6):
    def f(u, v):
        a, b = (u - cx) / r, (v - cy) / r; q = a * a + b * b
        if q > 1: return 0
        return max(.03, (a * lx + b * ly + math.sqrt(1 - q) * .62)) ** .8
    return f


def posters():
    w, h = 1000, 1400
    def p1():
        im = halftone(w, h, ball(.5, .44, .5), 20, W, B); d = ImageDraw.Draw(im)
        fit(d, 50, 1010, "LOUDER", 900, W); d.text((54, 1345), "ONRUSH FESTIVAL", font=F(44), fill=W, anchor="ls"); d.text((946, 1345), "12.09", font=F(44), fill=W, anchor="rs"); return im
    def p2():
        im = Image.new("RGB", (w, h), W); d = ImageDraw.Draw(im); y = 50
        for i in range(7): y += fit(d, 50, y, "ONRUSH", 900, K if i != 3 else B) + 22 if i < 5 else 0
        d.text((54, 1345), "THREE NIGHTS", font=F(44), fill=K, anchor="ls"); d.text((946, 1345), "ONE CITY", font=F(44), fill=K, anchor="rs"); return im
    def p3():
        im = Image.new("RGB", (w, h), K); d = ImageDraw.Draw(im)
        for i in range(26):
            r = 40 + i * 34; d.ellipse((500 - r, 560 - r, 500 + r, 560 + r), outline=W, width=max(2, 20 - i // 2))
        d.rectangle((0, 1040, w, h), fill=K); fit(d, 50, 1080, "FEEL IT", 900, W); return im
    for i, p in enumerate((p1, p2, p3)): p().save(f"{A}/poster{i}.png")


def billboard():
    w, h = 2400, 1100; im = Image.new("RGB", (w, h), B); d = ImageDraw.Draw(im)
    b = halftone(1100, 1100, ball(.5, .52, .47), 24, W, B); im.paste(b, (1330, 0))
    f = F(430); tight(d, (90, 480), "TURN", f, W, -.07); tight(d, (90, 850), "IT UP.", f, W, -.07)
    d.text((104, 1010), "KANTO AUDIO", font=F(64), fill=W, anchor="ls"); im.save(f"{A}/billboard.png")


def phones():
    w, h = 900, 1900
    def chrome(d, ink):
        d.text((70, 78), "9:41", font=F(38), fill=ink, anchor="lm"); d.rounded_rectangle((780, 62, 840, 92), 8, outline=ink, width=4)
        d.rectangle((785, 67, 822, 87), fill=ink)
    a = halftone(w, h, ball(.5, .4, .62, .5, -.5), 26, "#ffd9cf", R); d = ImageDraw.Draw(a); chrome(d, W)
    f = F(250)
    for i, t in enumerate(("STAY", "FERAL")): tight(d, (50, 1390 + i * 215), t, f, W, -.07)
    d.text((56, 1740), "@feral.supply", font=F(44, 500), fill=W, anchor="ls"); d.rectangle((56, 1800, 844, 1806), fill="#ff9b86"); d.rectangle((56, 1800, 400, 1806), fill=W); a.save(f"{A}/phone0.png")
    b = Image.new("RGB", (w, h), K); d = ImageDraw.Draw(b); chrome(d, W)
    d.ellipse((60, 170, 220, 330), fill=R); d.text((260, 225), "feral.supply", font=F(48), fill=W, anchor="lm"); d.text((260, 285), "Gear for loud people", font=F(36, 500), fill="#999", anchor="lm")
    d.rectangle((60, 390, 840, 480), fill=W); d.text((450, 435), "Follow", font=F(42), fill=K, anchor="mm")
    s = 292
    for k in range(15):
        x, y = 6 + (k % 3) * (s + 6), 540 + (k // 3) * (s + 6); c = [R, "#191919", W, "#2b2b2b", G][(k * 3 + k // 3) % 5]
        ink = K if c in (W, G) else W
        t = Image.new("RGB", (s, s), c); q = ImageDraw.Draw(t); z = k % 5
        if z == 0: q.ellipse((50, 50, 242, 242), fill=ink)
        elif z == 1: fit(q, 18, 100, "FERAL", 256, ink)
        elif z == 2:
            for r in range(20, 200, 34): q.ellipse((146 - r, 146 - r, 146 + r, 146 + r), outline=ink, width=9)
        elif z == 3: q.polygon([(60, 230), (146, 50), (232, 230)], fill=ink)
        else: t = halftone(s, s, ball(.5, .5, .46), 12, ink, c)
        b.paste(t, (x, y))
    b.save(f"{A}/phone1.png")
    c = Image.new("RGB", (w, h), W); d = ImageDraw.Draw(c); chrome(d, K); y = 170
    for i in range(6): y += fit(d, 40, y, "RUN WILD"[: 3 if i % 2 == 0 else 8].strip() if i % 2 == 0 else "WILD", 820, R if i == 3 else K) + 26 if y < 1350 else 0
    d.rectangle((40, 1660, 860, 1790), fill=K); d.text((450, 1725), "Shop the drop", font=F(50), fill=W, anchor="mm"); c.save(f"{A}/phone2.png")


def web():
    w, h = 2000, 1250
    im = Image.new("RGB", (w, h), "#0b0b0d"); g = halftone(1000, 1250, ball(.5, .5, .46, -.6, -.4), 14, "#e9ecf5", "#0b0b0d"); im.paste(g, (1000, 0)); d = ImageDraw.Draw(im)
    d.text((70, 80), "ORBITAL", font=F(38), fill=W, anchor="lm")
    for i, t in enumerate(("Missions", "Fleet", "Journal")): d.text((1500 + i * 160, 80), t, font=F(28, 500), fill=W, anchor="lm")
    f = F(250); tight(d, (60, 720), "SPACE,", f, W, -.07); tight(d, (60, 940), "ON TIME.", f, W, -.07)
    d.rectangle((70, 1050, 380, 1140), fill=B); d.text((225, 1095), "Book a payload", font=F(32), fill=W, anchor="mm"); im.save(f"{A}/web0.png")
    im = Image.new("RGB", (w, h), W); d = ImageDraw.Draw(im); d.rectangle((0, 0, 900, h), fill=B)
    f = F(330); tight(d, (60, 400), "Next", f, W, -.07); tight(d, (60, 700), "flight", f, W, -.07); d.text((70, 1140), "ORBITAL", font=F(38), fill=W, anchor="lm")
    for i, (a, b) in enumerate((("LEO-04", "Boarding"), ("SSO-11", "Scheduled"), ("GTO-02", "Scheduled"), ("LEO-05", "Planning"), ("TLI-01", "Planning"))):
        y = 140 + i * 215; d.text((980, y + 70), a, font=F(80), fill=K, anchor="lm"); d.text((1920, y + 70), b, font=F(40, 500), fill=B if i == 0 else "#777", anchor="rm"); d.rectangle((980, y + 160, 1920, y + 163), fill="#d5d7dc")
    im.save(f"{A}/web1.png")
    im = Image.new("RGB", (w, h), "#16171b"); d = ImageDraw.Draw(im); im.paste(halftone(w, 820, ball(.72, .62, .6), 18, B, "#16171b"), (0, 0))
    f = F(200); tight(d, (60, 1130), "FLEET / 07", f, W, -.07); im.save(f"{A}/web2.png")


if __name__ == "__main__":
    for f in (can, posters, billboard, phones, web): f()
