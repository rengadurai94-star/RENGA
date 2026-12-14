# Placeholder renders

These scripts produced every photograph in `public/images`. They are procedural
Blender scenes that stand in until real Urban Mark project renders are supplied.
The website does not need them; they are kept so the placeholder set can be
regenerated or extended.

- `lib.py`: materials (oak, walnut, travertine, marble, plaster, linen,
  bouclé, glass, water), simple geometry, lights, sky, camera and render
  settings (Cycles, AgX, denoised).
- `scenes.py`: the shared material palette, furniture and the living room.
- `rooms.py`: dining, kitchen, primary suite, garden room, bath, grand view
  and the exterior. Each scene has `main` and `alt` cameras, plus `detail` or
  `dusk` where those are used.
- `render-all.sh`: renders the full set and writes JPEGs into `public/images`.

To render one image:

```bash
python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.1 pillow
.venv/bin/python scenes.py kitchen 1920 1080 56 /tmp/kitchen.png main 0
#                          scene   width height samples output      camera exposure
```
