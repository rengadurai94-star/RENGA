# Brand Forge

Website prototype for Brand Forge, a creative, branding and digital marketing agency.
React, Tailwind CSS 4, Framer Motion and Lucide React, built with Vite.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Before launch

Everything editable is in `src/data/site.ts`. These are placeholders:

- `email` and `socials`: the address uses the reserved `.example` domain, and the social links open each network's home page.
- `formEndpoint`: empty, so the form validates but sends nothing and says so. Set it to a URL that accepts a JSON POST.
- `projects`: fictional brands. Replace the image, text and year of each with client work.

## Structure

- `src/sections/`: Hero, Intro, Services, Work, Approach, Why, Contact, Footer
- `src/components/`: shared pieces (Button, Magnetic, Reveal, SliceImage, Cursor, Sparks, ProjectViewer, Logo)
- `src/lib/`: smooth scrolling and the synthesised anvil sound
- `public/img/`: the artwork, as WebP
- `tools/render/`: Blender/Cycles source for every image

Visitors who prefer reduced motion get native scrolling, no parallax and a static hammer.

## Re-rendering the artwork

`pip install bpy openexr scipy pillow fonttools brotli` (the Python version must match the `bpy` wheel). `$ASSETS` needs Space Grotesk as
`sg500.ttf` and `sg700.ttf`.

```bash
export ASSETS=/tmp/assets OUT=/tmp/renders
python tools/render/textures.py
python tools/render/scenes.py w_cards w_can      # QUICK=1 for fast previews
python tools/render/optimise.py $OUT public/img
```
