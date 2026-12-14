"use client";

import { useRef } from "react";
import ArtImage from "./ArtImage";
import { brand, hero, spaces, type Space } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScrollState } from "./ScrollProvider";

/*
 * 01–08 as one continuous film.
 *
 * A single full-screen stage is pinned while the visitor scrolls through a tall
 * track. Every photograph is layered inside that stage, and one GSAP timeline,
 * scrubbed by the scroll position, plays the walk through the house: each room
 * keeps moving forward slowly while the next one dissolves in over it, and the
 * titles rise in and step away. Nothing runs on a clock: stop scrolling and the
 * film holds on that frame, scroll back and it plays in reverse.
 */

/* Scroll budget, in screen heights. */
const MOVE = 0.9; // one room dissolving into the next
const HOLD = 0.55; // a room on stage, still drifting forward
const TAIL = 0.5; // the last room, before the page carries on
const N = spaces.length; // rooms after the entrance
/** When room k (1..N) starts to appear. */
const enter = (k: number) => (k - 1) * (MOVE + HOLD);
/** When room k is fully on stage, its title in place. */
const settled = (k: number) => (k === 0 ? 0 : enter(k) + MOVE);
const TOTAL = settled(N) + TAIL;
/** Height of the scroll track: the film plus the one screen the stage occupies. */
const TRACK_SCREENS = TOTAL + 1;

/**
 * How the camera moves in each scene: how far it pushes forward over the
 * scene's life (scale), which way it drifts (xPercent), and, for two rooms,
 * the opening they appear through instead of a plain dissolve.
 */
const CAMERA: { push: number; drift: number; opening?: "door" | "window" }[] = [
  { push: 0.3, drift: 0 }, // the entrance: walking in through the door
  { push: 0.14, drift: -2.5, opening: "door" }, // living
  { push: 0.14, drift: 2.5 }, // dining
  { push: 0.14, drift: -2.5 }, // kitchen
  { push: 0.14, drift: 2.5 }, // primary suite
  { push: 0.14, drift: -2.5 }, // garden room
  { push: 0.12, drift: 2 }, // bath
  { push: 0.08, drift: 0, opening: "window" }, // the grand view
];

/**
 * Clip-path a room is first seen through: a tall doorway that opens from a
 * hairline, or a wide window that opens from a line across the screen.
 */
function opening(kind: "door" | "window", state: "closed" | "open") {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (kind === "door") {
    const height = 0.64; // of the screen
    const width = Math.min(0.7, (height * h * 0.56) / w); // a door's proportion, whatever the screen
    const x = state === "closed" ? 50 : ((1 - width) / 2) * 100;
    const y = ((1 - height) / 2) * 100;
    return `inset(${y}% ${x}% ${y}% ${x}%)`;
  }
  const x = w > h ? 14 : 8;
  const y = state === "closed" ? 50 : w > h ? 33 : 36;
  return `inset(${y}% ${x}% ${y}% ${x}%)`;
}

const INK = "18,16,14";
const HERO_SCRIM = `linear-gradient(to bottom, rgba(${INK},.42) 0%, rgba(${INK},0) 26%), linear-gradient(to top, rgba(${INK},.55) 0%, rgba(${INK},.12) 38%, rgba(${INK},0) 60%)`;
const SCRIMS: Record<Space["align"], string> = {
  "bottom-left": `linear-gradient(to top, rgba(${INK},.66) 0%, rgba(${INK},.28) 34%, rgba(${INK},0) 60%), linear-gradient(to right, rgba(${INK},.34) 0%, rgba(${INK},0) 55%), linear-gradient(to bottom, rgba(${INK},.32) 0%, rgba(${INK},0) 16%)`,
  "bottom-right": `linear-gradient(to top, rgba(${INK},.66) 0%, rgba(${INK},.28) 34%, rgba(${INK},0) 60%), linear-gradient(to left, rgba(${INK},.34) 0%, rgba(${INK},0) 55%), linear-gradient(to bottom, rgba(${INK},.32) 0%, rgba(${INK},0) 16%)`,
  "top-left": `linear-gradient(to bottom, rgba(${INK},.62) 0%, rgba(${INK},.32) 42%, rgba(${INK},0) 70%), linear-gradient(to right, rgba(${INK},.34) 0%, rgba(${INK},0) 55%)`,
  "top-right": `linear-gradient(to bottom, rgba(${INK},.62) 0%, rgba(${INK},.32) 42%, rgba(${INK},0) 70%), linear-gradient(to left, rgba(${INK},.34) 0%, rgba(${INK},0) 55%)`,
  right: `linear-gradient(to left, rgba(${INK},.58) 0%, rgba(${INK},.24) 42%, rgba(${INK},0) 68%), linear-gradient(to bottom, rgba(${INK},.32) 0%, rgba(${INK},0) 16%)`,
  center: `radial-gradient(ellipse 70% 60% at 50% 52%, rgba(${INK},.5) 0%, rgba(${INK},.22) 55%, rgba(${INK},.08) 100%), linear-gradient(to bottom, rgba(${INK},.3) 0%, rgba(${INK},0) 16%)`,
};
/**
 * On portrait screens the copy covers more of the picture, where it is often
 * brightest: deepen the shade behind it.
 */
const PORTRAIT_TOP = `linear-gradient(to bottom, rgba(${INK},.36) 0%, rgba(${INK},.36) 50%, rgba(${INK},0) 74%)`;
const SCRIMS_PORTRAIT: Partial<Record<Space["align"], string>> = {
  "top-left": PORTRAIT_TOP,
  "top-right": PORTRAIT_TOP,
  right: `linear-gradient(to bottom, rgba(${INK},0) 18%, rgba(${INK},.42) 38%, rgba(${INK},.42) 66%, rgba(${INK},0) 86%)`,
};

const POSITION: Record<Space["align"], string> = {
  "bottom-left": "left-[var(--gutter)] bottom-[calc(var(--chrome)+9vh)] items-start text-left",
  "bottom-right": "right-[var(--gutter)] lg:right-[calc(var(--gutter)+4.5rem)] bottom-[calc(var(--chrome)+9vh)] items-end text-right",
  "top-left": "left-[var(--gutter)] top-[calc(4.5rem+8vh)] items-start text-left",
  "top-right": "right-[var(--gutter)] lg:right-[calc(var(--gutter)+4.5rem)] top-[calc(4.5rem+8vh)] items-end text-right",
  right: "right-[var(--gutter)] lg:right-[calc(var(--gutter)+4.5rem)] top-1/2 -translate-y-1/2 items-end text-right",
  center: "inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 items-center text-center",
};

type Scene = { id: string; image: Space["image"]; scrim: string; portrait?: string };
const SCENES: Scene[] = [
  { id: hero.id, image: hero.image, scrim: HERO_SCRIM },
  ...spaces.map((s) => ({ id: s.id, image: s.image, scrim: SCRIMS[s.align], portrait: SCRIMS_PORTRAIT[s.align] })),
];

/** Where each scene's anchor sits on the track (for the menu, the rail and #links). */
const anchorAt = (k: number) => (k === 0 ? 0 : settled(k) + 0.04);

export default function Showcase() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          // Reduced motion: the same sequence as gentle dissolves, with no camera or text movement.
          const calm = !ctx.conditions?.motion;
          const q = gsap.utils.selector(root);
          const layers = q(".sc-layer");
          const imgs = q(".sc-img");
          const shades = q(".sc-shade");
          const copies = q(".sc-copy");
          const parts = (copy: Element) => ({
            rule: copy.querySelectorAll(".sc-rule"),
            lines: copy.querySelectorAll(".sc-line > span"),
            fades: copy.querySelectorAll(".sc-fade"),
          });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              pin: stage.current,
              pinSpacing: false, // the track's own height is the scroll distance
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Resting states (the stylesheet already hides later scenes until this runs).
          layers.forEach((layer, k) => {
            if (!k) return;
            const shape = !calm && CAMERA[k].opening;
            gsap.set(layer, shape ? { visibility: "hidden", opacity: 1, clipPath: opening(shape, "closed") } : { visibility: "hidden", opacity: 0 });
          });
          copies.forEach((copy, k) => {
            if (!k) return;
            if (calm) {
              gsap.set(copy, { opacity: 0 });
              return;
            }
            const p = parts(copy);
            gsap.set(copy, { opacity: 1 });
            gsap.set(p.rule, { scaleX: 0 });
            gsap.set(p.lines, { yPercent: 105 });
            gsap.set(p.fades, { opacity: 0, y: 18 });
          });

          // The camera: every photograph keeps moving forward for as long as it is on screen.
          if (!calm) {
            imgs.forEach((img, k) => {
              const from = k === 0 ? 0 : enter(k);
              const to = k < N ? settled(k + 1) : TOTAL;
              tl.fromTo(
                img,
                { scale: 1, xPercent: 0 },
                { scale: 1 + CAMERA[k].push, xPercent: CAMERA[k].drift, duration: to - from, ease: k === 0 ? "power1.in" : "none" },
                from,
              );
            });
          }

          for (let k = 1; k <= N; k++) {
            const at = enter(k);
            const shape = !calm && CAMERA[k].opening;

            // the words of the room you are leaving step back first
            tl.fromTo(
              copies[k - 1],
              { opacity: 1, yPercent: 0 },
              { opacity: 0, yPercent: calm ? 0 : -4, duration: MOVE * 0.35, ease: "power1.in", immediateRender: false },
              at,
            );

            // the next room arrives: through an opening, or as a dissolve
            // (a hair after the move starts, so a closed opening never draws as a line at rest)
            tl.set(layers[k], { visibility: "visible" }, at + MOVE * 0.02);
            if (shape) {
              // the opening parts, then widens until the room fills the screen
              tl.fromTo(
                layers[k],
                { clipPath: () => opening(shape, "closed") },
                { clipPath: () => opening(shape, "open"), duration: MOVE * 0.35, ease: "power2.out", immediateRender: false },
                at,
              );
              tl.fromTo(
                layers[k],
                { clipPath: () => opening(shape, "open") },
                { clipPath: "inset(0% 0% 0% 0%)", duration: MOVE * 0.6, ease: "power2.inOut", immediateRender: false },
                at + MOVE * 0.35,
              );
              tl.fromTo(shades[k - 1], { opacity: 0 }, { opacity: 0.5, duration: MOVE * 0.9, immediateRender: false }, at);
            } else {
              tl.fromTo(
                layers[k],
                { opacity: 0 },
                { opacity: 1, duration: MOVE * 0.85, ease: "sine.inOut", immediateRender: false },
                at + MOVE * 0.05,
              );
            }
            // once covered, the room behind stops being drawn
            tl.set(layers[k - 1], { visibility: "hidden" }, settled(k));

            // and its title settles into place
            if (calm) {
              tl.fromTo(copies[k], { opacity: 0 }, { opacity: 1, duration: MOVE * 0.4, immediateRender: false }, at + MOVE * 0.5);
            } else {
              const p = parts(copies[k]);
              const t = at + MOVE * 0.5;
              tl.fromTo(p.rule, { scaleX: 0 }, { scaleX: 1, duration: MOVE * 0.4, ease: "power2.inOut", immediateRender: false }, t);
              tl.fromTo(
                p.lines,
                { yPercent: 105 },
                { yPercent: 0, duration: MOVE * 0.38, stagger: MOVE * 0.06, ease: "power3.out", immediateRender: false },
                t,
              );
              tl.fromTo(
                p.fades,
                { opacity: 0, y: 18 },
                { opacity: 1, y: 0, duration: MOVE * 0.3, stagger: MOVE * 0.05, ease: "power2.out", immediateRender: false },
                t + MOVE * 0.18,
              );
            }
          }
          // the timeline spans exactly the track, so scroll position and film position agree
          tl.set({}, {}, TOTAL);
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="The house, room by room"
      className="relative bg-ink"
      style={{ height: `${TRACK_SCREENS * 100}vh` }}
    >
      {/* anchors on the track, one per scene: the menu, the rail and #links glide to these */}
      {SCENES.map((s, k) => (
        <span
          key={s.id}
          id={s.id}
          data-theme="dark"
          aria-hidden
          className="pointer-events-none absolute left-0 h-px w-px"
          style={{ top: `${anchorAt(k) * 100}vh` }}
        />
      ))}

      <div ref={stage} className="relative h-screen w-full overflow-hidden bg-ink">
        {SCENES.map((s, k) => (
          <div
            key={s.id}
            data-later={k ? "" : undefined}
            className="sc-layer grain absolute inset-0 overflow-hidden"
            style={{ zIndex: k }}
          >
            {/* oversized, so the camera can drift without showing an edge */}
            <div className="sc-img absolute inset-[-4%] will-change-transform">
              <ArtImage image={s.image} eager={k === 0} />
            </div>
            <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: s.scrim }} />
            {s.portrait && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 hidden [@media(max-aspect-ratio:4/5)]:block"
                style={{ background: s.portrait }}
              />
            )}
            <div aria-hidden className="sc-shade pointer-events-none absolute inset-0 bg-ink opacity-0" />
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0 z-20 text-bone">
          <EntranceCopy onEnter={() => scrollTo("living")} />
          {spaces.map((space) => (
            <RoomCopy key={space.id} space={space} />
          ))}
        </div>
      </div>
    </section>
  );
}

function EntranceCopy({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="sc-copy absolute inset-0">
      <div className="absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(4.5rem+5vh)] flex items-start justify-between gap-6 md:top-[calc(4.5rem+7vh)]">
        <p className="eyebrow max-w-[18ch] text-bone/85">{hero.kicker}</p>
        <p className="hidden max-w-[28ch] text-right text-[1.05rem] leading-snug text-bone/85 md:block">{hero.line}</p>
      </div>

      <div className="absolute inset-x-[var(--gutter)] bottom-[calc(var(--chrome)+6.5vh)] md:bottom-[calc(var(--chrome)+5vh)]">
        <div className="mb-4 flex items-center gap-4 md:mb-2">
          <span className="block h-px w-14 bg-bone/70 md:w-24" />
          <span className="eyebrow">{brand.descriptor}</span>
          <span className="eyebrow ml-auto hidden text-bone/70 md:inline">Interior architecture &amp; design</span>
        </div>
        <h1 className="display flex flex-col text-[25vw] uppercase leading-[0.84] tracking-[-0.03em] md:flex-row md:justify-between md:text-[15.6vw]">
          <span className="sr-only">Urban Mark Interiors</span>
          <span aria-hidden className="whitespace-nowrap">
            Urban
          </span>
          <span aria-hidden className="whitespace-nowrap">
            Mark
          </span>
        </h1>
        <p className="mt-5 max-w-[30ch] text-[0.95rem] leading-snug text-bone/85 md:hidden">{hero.line}</p>
      </div>

      <button
        type="button"
        onClick={onEnter}
        className="pointer-events-auto absolute right-[var(--gutter)] top-1/2 hidden -translate-y-1/2 md:block lg:right-[calc(var(--gutter)+5.5rem)]"
        aria-label="Scroll to enter the house"
      >
        <span className="flex flex-col items-center gap-4">
          <span className="micro [writing-mode:vertical-rl]">Scroll to enter</span>
          <span className="block h-16 w-px bg-bone/40" />
        </span>
      </button>
    </div>
  );
}

function RoomCopy({ space }: { space: Space }) {
  const right = space.align === "right" || space.align.endsWith("-right");
  const center = space.align === "center";
  return (
    <div data-later="" className="sc-copy absolute inset-0">
      <div className={`absolute flex max-w-[calc(100vw-2*var(--gutter))] flex-col ${POSITION[space.align]}`}>
        <div className={`mb-5 flex items-center gap-4 md:mb-7 ${right ? "flex-row-reverse" : ""}`}>
          <span className="sc-fade eyebrow num">{space.index}</span>
          <span
            className="sc-rule block h-px w-12 bg-bone/70 md:w-20"
            style={{ transformOrigin: right ? "right center" : "left center" }}
          />
          <span className="sc-fade eyebrow text-bone/80">The House</span>
        </div>
        <h2 className="display text-[clamp(3.3rem,10.4vw,11.5rem)] [text-shadow:0_2px_40px_rgba(0,0,0,0.12)]">
          {space.lines.map((line) => (
            <span key={line} className="sc-line line-mask">
              <span>{line}</span>
            </span>
          ))}
        </h2>
        <div
          className={`mt-6 flex flex-col gap-4 md:mt-9 md:gap-5 ${center ? "items-center" : right ? "items-end" : "items-start"}`}
        >
          <p className="sc-fade max-w-[34ch] text-[0.95rem] leading-relaxed text-bone/90 [text-shadow:0_1px_14px_rgba(0,0,0,0.35)] md:text-[1.05rem]">
            {space.caption}
          </p>
          <ul
            className={`sc-fade micro flex flex-wrap gap-x-3 gap-y-1 text-bone/70 [text-shadow:0_1px_10px_rgba(0,0,0,0.4)] ${
              right ? "justify-end" : center ? "justify-center" : ""
            }`}
          >
            {space.materials.map((m, i) => (
              <li key={m} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden className="block h-[3px] w-[3px] rounded-full bg-bone/50" />}
                {m}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
