"""python optimise.py <render dir> <public/img dir>   grades and compresses renders to WebP."""
import os, sys
from PIL import Image, ImageOps
src, dst = sys.argv[1:3]
W = {"hero": 2080, "st": 1300, "o_": 800, "w_": 1500, "i_": 1300}
for f in sorted(os.listdir(src)):
    if not f.endswith(".png") or f.endswith("_mask.png") or f == "hero_all.png": continue
    n = f[:-4]; im = Image.open(f"{src}/{f}")
    flat = n[:2] in ("w_", "i_")
    if flat:
        im = im.convert("RGBA"); bg = Image.new("RGBA", im.size, (5, 5, 5, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
    else: im = im.convert("RGBA")
    w = next(v for k, v in W.items() if n.startswith(k)); w = 1900 if n == "w_billboard" else w
    if im.width != w and (im.width > w or n.startswith("hero")): im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"{dst}/{n}.webp", quality=82, method=6, alpha_quality=90)
    print(n, im.size, os.path.getsize(f"{dst}/{n}.webp") // 1024, "KB")
