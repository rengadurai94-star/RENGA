# Urban Mark Interiors

A single-page, scroll-told website for **Urban Mark Interiors**. The house is
walked room by room as one continuous film that the scroll controls: a
full-screen stage stays in place while each room drifts slowly forward and the
next one dissolves in over it, titles rising into place. Stop scrolling and the
film holds on that frame; scroll back and it plays in reverse. The studio, the
work, the services and the enquiry form follow as normal scrolling sections.

```
01 Hero        05 The Primary Suite   09 About Urban Mark
02 Living      06 The Garden Room     10 Featured Projects   (vertical gallery)
03 Dining      07 The Bath            11 Our Services        (scroll-driven index)
04 Kitchen     08 The Grand View      12 Contact / Start your project
└──────── 01–08: one pinned, scroll-scrubbed stage ────────┘
```

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm start   # production build
npm run lint
```

### Static prototype

```bash
node scripts/build-static-preview.mjs   # writes .next-preview/
```

Builds a self-contained copy that runs from any folder or sub-path, with no
server: open `.next-preview/index.html` through any static host. This is the
copy behind the shareable prototype link. It has no enquiry endpoint, so the
form validates but tells the visitor it was not sent. Any image that is
missing is filled with a stand-in in that copy only.

Requires Node 20+. Built on Next.js 16 (App Router), React 19, Tailwind CSS v4,
GSAP 3 with ScrollTrigger, Lenis and Framer Motion. The typeface is
Albert Sans, served through `next/font`.

## How it moves

| Piece | What it does |
| --- | --- |
| `Showcase` | Scenes 01–08. One full-screen stage is pinned with ScrollTrigger over a tall track, and a single timeline is scrubbed by the scroll position (`scrub: 1`). Every photograph is layered in the stage. Each keeps moving slowly forward while on screen; the next one dissolves in over it, the living room through an opening doorway and the grand view through a widening window (clip-path). Titles step back and rise in with the scroll. Nothing plays on a timer. The pacing lives in three constants at the top of the file: `MOVE` (one transition), `HOLD` (a room on stage) and `TAIL`, all in screen heights; the camera move per room is in `CAMERA`. Invisible anchors on the track keep the menu, the rail and `#living`-style links working. |
| `ScrollProvider` | Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. It also tracks the active section, the header theme (light or dark) and page progress. On touch devices the browser's native scrolling is left alone. |
| `SiteHeader` | Fixed minimal header: the wordmark, four anchors, "Start a project", a progress hairline, and a full-screen menu below 1024px. |
| `SectionIndicator` | The 01–12 rail on the right edge, with a rolling section counter at the bottom left while the house film is on screen. Every tick is a button that scrolls to its section. |
| `Projects` | A staggered vertical gallery. Each photograph opens from a slightly smaller frame and drifts within it, in step with the scroll. |
| `Services` | Holds on screen while you scroll through five services; the scroll dissolves the photographs, brightens each title and trades the notes. Section text everywhere reveals with the scroll (`scrubReveal`), not on a timer. |

With `prefers-reduced-motion: reduce`, smooth scrolling is off, the house
film becomes plain dissolves with no camera or text movement, and the other
sections show their content in its final state. If
JavaScript doesn't run, everything is still visible: the hidden start states
apply only once an inline script has added the `js` class.

## Replacing the images

**All photographs are placeholders.** They are 3D renders made for this build
(see below), not Urban Mark work. Replace them with real project renders before
launch.

All copy and image references live in one file, **`src/content/site.ts`**.

There are two ways to swap an image:

1. **Same file name.** Overwrite the file in `public/images/` with your render
   (e.g. `kitchen.jpg`). If the size or aspect ratio changes, update
   `width`/`height`.
2. **New file.** Add it to `public/images/` and point that entry's `src` at it.

Each image entry has these fields:

| Field | Purpose |
| --- | --- |
| `src`, `width`, `height` | The landscape image, used on desktop and on landscape screens. 1920×1080 or larger works well. |
| `mobile` (optional) | A portrait version (e.g. 1080×1920) shown on portrait screens: phones and upright tablets. If you leave it out, the landscape image is cropped instead. |
| `focus` | CSS `object-position`, which keeps the subject in frame when the image is cropped, e.g. `"35% 60%"`. |
| `tone` | Background colour shown while the image loads. Pick the image's dominant colour. |
| `alt` | Describe the room for screen readers. |

These are the files and where they appear:

| File | Used in |
| --- | --- |
| `hero(-mobile).jpg` | 01 Hero |
| `living`, `dining`, `kitchen`, `suite`, `garden`, `bath`, `grand-view` (`-mobile`) | 02–08, one per room |
| `about-detail.jpg` | 09 About, large frame |
| `project-01` … `project-06.jpg` | 10 Featured Projects |
| `contact.jpg` | 12 Contact background |

The About statement's small inline image and the Services backgrounds reuse
room images (set in `about` and `services` in `site.ts`).

Room titles sit over the photograph in one of five positions (`align`:
`bottom-left`, `bottom-right`, `top-left`, `top-right`, `center`), each with
its own soft scrim. When you swap in a new render, choose the position that
falls on the calmest part of the picture.

## Content to confirm before launch

These values are marked `PLACEHOLDER` in `src/content/site.ts`:

- **Project names and descriptions.** Courtyard Residence, Arch House, Oak
  Pavilion, Linen House, Pool House and Stone Retreat are invented.
- **Contact details.** `studio@urbanmark.example` and `+00 000 000 0000`.
- The studio copy in `about` and `services` is written in Urban Mark's voice,
  but it should be checked by the studio.

## The enquiry form

The form validates in the browser and posts JSON to `POST /api/enquiry`
(`src/app/api/enquiry/route.ts`). The server validates the same rules again,
using the shared `src/lib/enquiry.ts`. A hidden honeypot field filters out
simple bots.

To deliver enquiries, set one environment variable:

```bash
ENQUIRY_WEBHOOK_URL=https://hooks.example.com/your-endpoint
```

Every valid enquiry is forwarded to that URL as JSON. A Zapier, Make or Slack
webhook, a CRM intake endpoint or your own mail function will all work. If the
webhook fails, the visitor sees an error and is shown the studio email instead.

**Without the variable, enquiries are only written to the server log.** Set it
before going live.

Also set `SITE_URL` (e.g. `https://www.your-domain.com`) in production, so that
link previews point at the live domain.

## Placeholder renders

The imagery was rendered procedurally with Blender (Cycles) for this build:
modelled rooms, procedural oak, travertine, plaster and linen, and sky
lighting. The scripts are in `scripts/placeholder-renders/` so the set can be
regenerated or extended; see the README there. They are not needed to run
the site.

## Structure

```
src/
  app/
    layout.tsx            fonts, metadata, js-class bootstrap
    page.tsx              the single page: chrome + 12 sections
    globals.css           palette, type scale, reveal states
    api/enquiry/route.ts  enquiry endpoint
  components/
    ScrollProvider.tsx    Lenis + active-section state
    SiteHeader.tsx        header, progress line, mobile menu
    SectionIndicator.tsx  right rail + section counter
    Showcase.tsx          01–08: the pinned, scroll-scrubbed house film
    About.tsx  Projects.tsx  Services.tsx  Contact.tsx
    ArtImage.tsx          art-directed <picture> via next/image
  content/site.ts         all copy and image references
  lib/                    gsap setup, reveal timelines, enquiry validation
public/images/            photographs (placeholders)
```
