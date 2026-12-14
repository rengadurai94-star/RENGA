/**
 * Urban Mark Interiors — single source of truth for copy and imagery.
 *
 * IMAGES
 * Every image lives in /public/images. To swap a placeholder render for a real
 * Urban Mark project render, either overwrite the file with the same name, or
 * point `src` (desktop, landscape) / `mobile` (portrait, optional) at a new file.
 * Keep `width`/`height` in step with the new file's pixel size, and move
 * `focus` (CSS object-position) so the subject stays in frame when cropped.
 *
 * Values marked PLACEHOLDER must be confirmed before launch.
 */

export type Img = {
  src: string;
  width: number;
  height: number;
  /** Optional portrait render, served to portrait-shaped screens (phones, upright tablets). */
  mobile?: { src: string; width: number; height: number };
  alt: string;
  /** CSS object-position, e.g. "50% 50%". */
  focus?: string;
  /** Dominant tone shown while the image loads. */
  tone: string;
};

const L = { width: 1920, height: 1080 } as const;
const P = { width: 1080, height: 1920 } as const;

export const brand = {
  name: "Urban Mark",
  descriptor: "Interiors",
  tagline: "Architectural interiors, composed in light.",
};

export const hero = {
  id: "home",
  label: "Urban Mark Interiors",
  kicker: "Architectural interiors",
  line: "Residences composed in light, stone and timber.",
  image: {
    src: "/images/hero.jpg",
    ...L,
    mobile: { src: "/images/hero-mobile.jpg", ...P },
    alt: "A low limestone and glass residence glowing at dusk, reflected in a still pool",
    focus: "50% 60%",
    tone: "#6f6a73",
  } satisfies Img,
};

export type Space = {
  id: string;
  index: string;
  title: string;
  /** Lines of the oversized title (manual line breaks read better than auto-wrap). */
  lines: string[];
  caption: string;
  materials: string[];
  /** Where the title sits over the photograph (the positions alternate room by room). */
  align: "bottom-left" | "bottom-right" | "top-left" | "top-right" | "right" | "center";
  image: Img;
};

export const spaces: Space[] = [
  {
    id: "living",
    index: "02",
    title: "The Living Space",
    lines: ["The Living", "Space"],
    caption: "Low, light and unhurried — a room arranged around the afternoon sun.",
    materials: ["White oak", "Limewash", "Travertine"],
    align: "top-left",
    image: {
      src: "/images/living.jpg",
      ...L,
      mobile: { src: "/images/living-mobile.jpg", ...P },
      alt: "Living room with a low linen sofa, boucle armchairs and floor-to-ceiling glazing onto a garden",
      focus: "45% 60%",
      tone: "#cdbca5",
    },
  },
  {
    id: "dining",
    index: "03",
    title: "The Dining Room",
    lines: ["The Dining", "Room"],
    caption: "A long oak table beneath an arched threshold, made for slow evenings.",
    materials: ["Solid oak", "Washed linen", "Hand-thrown ceramics"],
    align: "top-right",
    image: {
      src: "/images/dining.jpg",
      ...L,
      mobile: { src: "/images/dining-mobile.jpg", ...P },
      alt: "Dining room with a long oak table, linen chairs, paper globe pendants and an arched opening",
      focus: "50% 55%",
      tone: "#d3c3ab",
    },
  },
  {
    id: "kitchen",
    index: "04",
    title: "The Kitchen",
    lines: ["The", "Kitchen"],
    caption: "Quiet joinery, honed stone and a fluted island at the heart of the home.",
    materials: ["Rift oak", "Honed travertine", "Blackened steel"],
    align: "bottom-left",
    image: {
      src: "/images/kitchen.jpg",
      ...L,
      mobile: { src: "/images/kitchen-mobile.jpg", ...P },
      alt: "Kitchen with full-height oak joinery, a travertine niche and a fluted oak island with stools",
      focus: "55% 55%",
      tone: "#c9b294",
    },
  },
  {
    id: "suite",
    index: "05",
    title: "The Primary Suite",
    lines: ["The Primary", "Suite"],
    caption: "Softness layered in linen and oak, with daylight filtered through sheer.",
    materials: ["Oak panelling", "Washed linen", "Walnut"],
    align: "right",
    image: {
      src: "/images/suite.jpg",
      ...L,
      mobile: { src: "/images/suite-mobile.jpg", ...P },
      alt: "Bedroom with an oak-panelled wall, a low walnut bed, glowing sconces and sheer curtains",
      focus: "50% 55%",
      tone: "#bfa587",
    },
  },
  {
    id: "garden",
    index: "06",
    title: "The Garden Room",
    lines: ["The Garden", "Room"],
    caption: "Where the house loosens into the landscape beneath a slatted timber canopy.",
    materials: ["Travertine", "Oak pergola", "Olive & agave"],
    align: "top-left",
    image: {
      src: "/images/garden.jpg",
      ...L,
      mobile: { src: "/images/garden-mobile.jpg", ...P },
      alt: "Open garden room under timber slats, with boucle chairs, potted olive tree and a lawn beyond",
      focus: "40% 50%",
      tone: "#d6d2c4",
    },
  },
  {
    id: "bath",
    index: "07",
    title: "The Bath",
    lines: ["The", "Bath"],
    caption: "A stone sanctuary framed around a single tree and the sky above it.",
    materials: ["Travertine slab", "Brushed brass", "Cast stone"],
    align: "bottom-right",
    image: {
      src: "/images/bath.jpg",
      ...L,
      mobile: { src: "/images/bath-mobile.jpg", ...P },
      alt: "Travertine bathroom with a freestanding tub in front of a tall window onto a courtyard olive tree",
      focus: "50% 55%",
      tone: "#cdc1ad",
    },
  },
  {
    id: "grand-view",
    index: "08",
    title: "The Grand View",
    lines: ["The Grand", "View"],
    caption: "Double-height glazing that hands the horizon back to the room.",
    materials: ["Oak ceiling", "Steel glazing", "Infinity edge"],
    align: "center",
    image: {
      src: "/images/grand-view.jpg",
      ...L,
      mobile: { src: "/images/grand-view-mobile.jpg", ...P },
      alt: "Double-height living room facing a wall of glass, an infinity pool and the sea at sunset",
      focus: "50% 50%",
      tone: "#c4b9ac",
    },
  },
];

export const about = {
  id: "about",
  index: "09",
  title: "About Urban Mark",
  statement:
    "We design interiors the way architects think about light — as the first material, and the last word.",
  body: "Urban Mark Interiors is an interior architecture studio working on private residences, villas and considered hospitality spaces. Every project is drawn, detailed and delivered by one team — from the first plan to the last object on the shelf.",
  pillars: [
    { title: "Light first", text: "Rooms are planned around how daylight moves through them, hour by hour." },
    { title: "Material honesty", text: "Stone, timber, lime and linen — chosen to age well and feel calm to live with." },
    { title: "One team, start to finish", text: "Design, joinery and site execution held together under a single studio." },
  ],
  image: {
    src: "/images/about-detail.jpg",
    ...L,
    alt: "Ceramic vases on a travertine bench, striped with shadows from a timber pergola",
    focus: "60% 50%",
    tone: "#d9d6cf",
  } satisfies Img,
};

export type Project = {
  name: string;
  type: string;
  scope: string;
  image: Img;
};

/** PLACEHOLDER project names — replace with real Urban Mark projects. */
export const projects: Project[] = [
  {
    name: "Courtyard Residence",
    type: "Private residence",
    scope: "Full interior",
    image: {
      src: "/images/project-01.jpg",
      ...L,
      alt: "Living room seen across boucle armchairs towards a linen sofa and garden glazing",
      tone: "#cbb79c",
    },
  },
  {
    name: "Arch House",
    type: "Villa",
    scope: "Dining & entertaining",
    image: {
      src: "/images/project-02.jpg",
      ...L,
      alt: "Dining room with oak table and arched opening, seen from the corner",
      tone: "#d2c1a8",
    },
  },
  {
    name: "Oak Pavilion",
    type: "Residence",
    scope: "Kitchen & joinery",
    image: {
      src: "/images/project-03.jpg",
      ...L,
      alt: "Close view of a travertine-topped fluted oak island with walnut stools",
      tone: "#c7ae8f",
    },
  },
  {
    name: "Linen House",
    type: "Private residence",
    scope: "Primary suite",
    image: {
      src: "/images/project-04.jpg",
      ...L,
      alt: "Symmetrical bedroom with oak-panelled wall and walnut bed",
      tone: "#bea385",
    },
  },
  {
    name: "Pool House",
    type: "Villa",
    scope: "Architecture & interior",
    image: {
      src: "/images/project-05.jpg",
      ...L,
      alt: "Limestone and glass house at dusk seen across its pool",
      tone: "#6e6a72",
    },
  },
  {
    name: "Stone Retreat",
    type: "Residence",
    scope: "Bath & wellness",
    image: {
      src: "/images/project-06.jpg",
      ...L,
      alt: "Travertine bathroom vanity with round brass mirror and paper sconces",
      tone: "#b9a68d",
    },
  },
];

export const projectsSection = {
  id: "projects",
  index: "10",
  title: "Featured Projects",
  intro: "A selection of recent residences, each drawn from the way its owners live.",
};

export type Service = { title: string; text: string; image: Img };

export const servicesSection = {
  id: "services",
  index: "11",
  title: "Our Services",
};

export const services: Service[] = [
  {
    title: "Interior Architecture",
    text: "Spatial planning, ceilings, lighting and the architectural shell — drawn before anything is chosen.",
    image: { src: "/images/dining.jpg", ...L, alt: "Dining room with arched opening", tone: "#d3c3ab" },
  },
  {
    title: "Turnkey Execution",
    text: "One accountable team on site: civil, services, finishes and handover, on programme.",
    image: { src: "/images/project-05.jpg", ...L, alt: "Residence at dusk", tone: "#6e6a72" },
  },
  {
    title: "Bespoke Joinery",
    text: "Kitchens, wardrobes, panelling and furniture designed in-house and built to the millimetre.",
    image: { src: "/images/project-03.jpg", ...L, alt: "Fluted oak kitchen island", tone: "#c7ae8f" },
  },
  {
    title: "Material & Lighting",
    text: "Stone, timber, textiles and light schemes composed as a single, quiet palette.",
    image: { src: "/images/about-detail.jpg", ...L, alt: "Shadows across a travertine bench", tone: "#d9d6cf" },
  },
  {
    title: "Styling & Art",
    text: "Furniture, art and objects curated so the house feels finished on the day you arrive.",
    image: { src: "/images/project-01.jpg", ...L, alt: "Styled living room", tone: "#cbb79c" },
  },
];

export const contact = {
  id: "contact",
  index: "12",
  title: "Start Your Project",
  lines: ["Start your", "project"],
  intro: "Tell us about the space, the way you live, and when you hope to move in. We reply to every enquiry within two working days.",
  /** PLACEHOLDER contact details. */
  email: "studio@urbanmark.example",
  phone: "+00 000 000 0000",
  studio: "Studio visits by appointment",
  projectTypes: ["Residence", "Apartment", "Villa", "Hospitality", "Workplace"],
  timelines: ["Within 3 months", "3 – 6 months", "6 – 12 months", "Flexible"],
  image: {
    src: "/images/contact.jpg",
    ...L,
    alt: "Double-height living room at dusk looking over the sea",
    focus: "50% 50%",
    tone: "#5b5a6a",
  } satisfies Img,
};

/** Order of the 12 sections used by the navigation indicator. */
export const sectionIndex: { id: string; index: string; label: string; theme: "dark" | "light" }[] = [
  { id: hero.id, index: "01", label: "Urban Mark", theme: "dark" },
  ...spaces.map((s) => ({ id: s.id, index: s.index, label: s.title, theme: "dark" as const })),
  { id: about.id, index: about.index, label: about.title, theme: "light" },
  { id: projectsSection.id, index: projectsSection.index, label: projectsSection.title, theme: "light" },
  { id: servicesSection.id, index: servicesSection.index, label: servicesSection.title, theme: "dark" },
  { id: contact.id, index: contact.index, label: contact.title, theme: "dark" },
];

export const navLinks = [
  { label: "Spaces", target: "living" },
  { label: "Studio", target: "about" },
  { label: "Projects", target: "projects" },
  { label: "Services", target: "services" },
];
