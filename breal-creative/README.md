# B.REAL CREATIVE

Website for B.REAL CREATIVE, a creative and digital marketing agency.
React 19, TypeScript, Tailwind CSS 4, Framer Motion, three.js and Lenis, built with Vite.

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/, deployable to any static host
```

## The design system in one line

The logo is a **bar** and a **dot**. The dot ends every headline, marks the current page, is the
pointer, opens the gold section, rides the process wheel and becomes the send button. The bar marks labels.

- Colours are `black`, `coal` (#111111), `white`, `ash` (#A0A0A0) and `gold` (#FFC43D). Tailwind's
  default palette is switched off in `src/index.css`, so nothing else can creep in.
- Type is Archivo Variable, chosen to match the lettering of the logo. Its width and weight axes do the animation.
- `src/brand/logo-paths.ts` is traced from the official artwork by `tools/trace-logo.mjs`.

## Where things are

| Path | What |
| --- | --- |
| `src/data/site.ts` | All copy, services, projects, contact details and links |
| `src/sections/` | One file per page section, in page order in `App.tsx` |
| `src/components/` | Headline lines, masked pictures, magnetic wrapper, pointer, nav, case view, service visuals |
| `src/three/` | The forge press in the hero. Click it to strike |
| `src/assets/` | Images. `node tools/optimise-images.mjs <png folder>` regenerates both WebP sizes |

## Before launch

1. Replace the placeholder email, phone, address and social links in `src/data/site.ts`.
2. Set `VITE_FORM_ENDPOINT` (see `.env.example`). Until then the form validates but sends nothing, and says so.
   It posts `name`, `email`, `company`, `services`, `project`, `_subject` and `_gotcha` (a hidden spam trap: a real person leaves it empty).
3. Swap the eight studio concepts for client case studies in `PROJECTS`. All imagery was made for this site.

Reduced-motion preferences are respected, and the hero falls back to a still image without WebGL.
