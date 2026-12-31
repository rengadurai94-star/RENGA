/** Everything a client would want to edit lives here. Items marked PLACEHOLDER need real values before launch. */
export const site = {
  name: "Brand Forge",
  philosophy: "We don't just build brands. We forge identities that make an impact.",
  email: "hello@brandforge.example", // PLACEHOLDER
  /** PLACEHOLDER: a URL that accepts a JSON POST (Formspree, your API…). Empty = the form runs in preview mode. */
  formEndpoint: "",
  socials: [ // PLACEHOLDER links
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "Behance", href: "https://www.behance.net/" },
    { label: "YouTube", href: "https://www.youtube.com/" },
  ],
};

export const nav = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "why", label: "Why us" },
  { id: "contact", label: "Contact" },
];

export const img = (name: string) => `./img/${name}.webp`;

export const services = [
  { title: "Brand Strategy", image: "o_pawn", fit: "contain", text: "Positioning, audience and naming. We find the one thing only you can say, then build the argument for it." },
  { title: "Branding & Identity", image: "w_cards", text: "Marks, type, colour and the rules that hold them together, from business card to building." },
  { title: "Creative Design", image: "w_ribbon", text: "Art direction, packaging, print and motion. Work made to be looked at twice." },
  { title: "Social Media Marketing", image: "w_phones", text: "Content systems, community and paid social, designed for the thumb and the first half second." },
  { title: "Performance Marketing", image: "w_billboard", text: "Search, social and display campaigns built to a number, tested weekly and reported plainly." },
  { title: "Content Production", image: "w_can", text: "Product stills, copy and campaign assets, shot and cut for every format you publish in." },
  { title: "Video Production", image: "w_speakers", text: "Brand films, launches and short form, from script and storyboard to grade and sound." },
  { title: "Digital Experiences", image: "w_web", text: "Websites, landing pages and interactive launches that feel like the brand and load fast." },
] as { title: string; image: string; text: string; fit?: "contain" }[];

export type Project = {
  id: string; title: string; category: string; year: string; image: string;
  ratio: string; text: string; scope: string[]; className: string; drift: number;
};

/** PLACEHOLDER portfolio: fictional brands with in-house 3D artwork. Swap in client work as it becomes available. */
export const projects: Project[] = [
  { id: "nocta", title: "Nocta", category: "Brand identity", year: "2026", image: "w_cards", ratio: "19/14", drift: 0,
    className: "md:col-span-8", scope: ["Naming", "Identity system", "Stationery"],
    text: "A late-night members club with one simple mark: a crescent that wanes from card to card. Black, white and a single loud blue." },
  { id: "volta", title: "Volta", category: "Commercial photography", year: "2026", image: "w_can", ratio: "5/6", drift: 90,
    className: "md:col-span-4 md:mt-[22vw]", scope: ["Packaging", "Product stills", "Retouching"],
    text: "Energy without apology. Hard light, wet aluminium and a set painted the exact red of the bolt on the can." },
  { id: "kanto", title: "Turn it up", category: "Digital marketing campaign", year: "2025", image: "w_billboard", ratio: "20/11", drift: 0,
    className: "md:col-span-12 md:-mx-[clamp(18px,2.8vw,56px)]", scope: ["Campaign idea", "Digital out-of-home", "Paid media"],
    text: "Three words on the largest screens we could find, for Kanto Audio. The same line ran from street to search." },
  { id: "feral", title: "Stay Feral", category: "Social media campaign", year: "2026", image: "w_phones", ratio: "17/15", drift: -40,
    className: "md:col-span-6 md:col-start-1", scope: ["Social strategy", "Content system", "Templates"],
    text: "An outdoor label with the volume of a punk zine. A modular kit lets a two-person team post daily without repeating itself." },
  { id: "noir", title: "Noir No. 07", category: "Commercial photography", year: "2025", image: "w_scent", ratio: "4/5", drift: 70,
    className: "md:col-span-4 md:col-start-9 md:mt-[9vw]", scope: ["Art direction", "Still life", "Launch assets"],
    text: "A fragrance that only shows itself after dark. One bottle, wet stone and light from behind." },
  { id: "orbital", title: "Orbital", category: "Website design", year: "2026", image: "w_web", ratio: "4/3", drift: -30,
    className: "md:col-span-7 md:col-start-2 md:mt-[4vw]", scope: ["UX", "Interface design", "Build"],
    text: "Booking a satellite launch, made as clear as booking a train. Big type, live schedules and very little else." },
  { id: "silke", title: "Silke", category: "Creative design", year: "2025", image: "w_ribbon", ratio: "1/1", drift: 60,
    className: "md:col-span-3 md:col-start-10 md:mt-[16vw]", scope: ["3D", "Motion identity"],
    text: "A textile brand that moves like its product. An endless ribbon generates every still, loop and lockup." },
  { id: "onrush", title: "Onrush", category: "Campaign creative", year: "2026", image: "w_posters", ratio: "19/12", drift: 0,
    className: "md:col-span-8 md:col-start-1 md:mt-[4vw]", scope: ["Campaign identity", "Posters", "Art direction"],
    text: "Three nights, one city, no quiet corners. Posters designed to be pasted in runs, so the wall becomes the artwork." },
  { id: "loudhouse", title: "Loudhouse", category: "Video production", year: "2025", image: "w_speakers", ratio: "4/5", drift: 80,
    className: "md:col-span-4 md:mt-[14vw]", scope: ["Concept", "Direction", "Sound design"],
    text: "A ninety-second film about one speaker that refuses to stay in line. No voiceover, turned all the way up." },
];

export const steps = [
  { title: "Discover", image: "st1", text: "We dig before we design. Interviews, audits and market reading until we find the raw material worth working with." },
  { title: "Strategise", image: "st2", text: "Structure comes before surface. Positioning, message and measures of success, agreed on a single page." },
  { title: "Create", image: "st3", text: "Ideas take shape in the open. You see the work early and often, while it is still easy to move." },
  { title: "Execute", image: "st4", text: "Polished, produced and shipped across every channel, with one team accountable from file to launch." },
  { title: "Optimise", image: "st5", text: "Launch is the first reading, not the last. We measure, learn and sharpen what is already working." },
];

/** `left` is where the object sits across the desktop layout, in percent. */
export const reasons = [
  { a: "Strategy meets", b: "creativity.", image: "o_pawn", left: 75, text: "Planners and makers sit at the same table from day one, so the idea and the reason for it arrive together." },
  { a: "Design with", b: "purpose.", image: "o_pointer", left: 21, text: "Every choice has a job. If we can't say what a detail is doing, it goes." },
  { a: "Content that", b: "connects.", image: "o_chain", left: 62, text: "Made for how people actually watch, read and share, in a voice they recognise as yours." },
  { a: "Marketing that", b: "performs.", image: "o_bolt", left: 2, text: "Creative is tested against real outcomes, and budgets follow what the results say." },
  { a: "Ideas that", b: "build brands.", image: "o_mark", left: 47, text: "Campaigns end. We look for ideas with enough in them to keep working years later." },
];
