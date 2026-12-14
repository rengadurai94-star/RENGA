"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildReveal, showRevealed } from "@/lib/reveal";

type Props = {
  id: string;
  label: string;
  theme?: "dark" | "light";
  /** Extra scroll (in vh) the chapter holds still before the next one slides over it. */
  dwell?: number;
  /** First chapter: no slide-in entrance. */
  first?: boolean;
  /** Reveal data-reveal children when the chapter arrives. */
  autoReveal?: boolean;
  media: React.ReactNode;
  scrim?: string;
  children?: React.ReactNode;
};

/**
 * A full-screen "space". Chapters are stacked with CSS sticky positioning: each
 * panel stays pinned while the next one slides up over it, so the house unfolds
 * room by room with natural (native on touch) scrolling. GSAP ScrollTrigger adds
 * the cinematic layer: parallax on the incoming photograph, a slow settle while
 * it holds, and a recede-and-darken as it is covered.
 */
export default function StackChapter({
  id,
  label,
  theme = "dark",
  dwell = 55,
  first = false,
  autoReveal = true,
  media,
  scrim,
  children,
}: Props) {
  const track = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const mediaOuter = useRef<HTMLDivElement>(null);
  const mediaInner = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          if (!ctx.conditions?.motion) {
            if (autoReveal && copy.current) showRevealed(copy.current);
            return;
          }
          const vh = () => window.innerHeight;
          const hold = () => (vh() * dwell) / 100;

          // 1 — entrance: the photograph trails its panel as it slides up (parallax).
          if (!first) {
            gsap.fromTo(
              mediaOuter.current,
              { yPercent: -24, scale: 1.14 },
              {
                yPercent: 0,
                scale: 1,
                ease: "none",
                scrollTrigger: { trigger: track.current, start: "top bottom", end: "top top", scrub: true },
              },
            );
          }

          // 2 — hold: a slow settle of the image while the room is on stage.
          gsap.fromTo(
            mediaInner.current,
            { scale: 1.07 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: track.current,
                start: "top top",
                end: () => `+=${hold() + vh()}`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );

          // 3 — exit: recede and darken as the next space covers it.
          gsap
            .timeline({
              scrollTrigger: {
                trigger: track.current,
                start: () => `top+=${hold()} top`,
                end: () => `top+=${hold() + vh()} top`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(inner.current, { scale: 0.9, ease: "none" }, 0)
            .to(shade.current, { opacity: 0.72, ease: "none" }, 0)
            .to(copy.current, { y: () => -vh() * 0.12, autoAlpha: 0, ease: "power1.in" }, 0);

          // 4 — copy reveal once the room has (mostly) arrived.
          if (autoReveal && copy.current) {
            const tl = buildReveal(copy.current);
            ScrollTrigger.create({
              trigger: track.current,
              start: first ? "top top" : "top 35%",
              onEnter: () => tl.play(),
              onLeaveBack: () => tl.reverse(),
            });
          }
        },
      );
    },
    { scope: track },
  );

  return (
    <section
      ref={track}
      id={id}
      aria-label={label}
      data-theme={theme}
      className="stack-track"
      style={{ height: `${200 + dwell}vh`, marginBottom: "-100vh" }}
    >
      <div className="stack-panel">
        <div ref={inner} className="absolute inset-0 overflow-hidden bg-ink" style={{ transformOrigin: "50% 35%" }}>
          <div ref={mediaOuter} className="absolute inset-0 will-change-transform">
            <div ref={mediaInner} className="grain absolute inset-0 overflow-hidden">
              {media}
            </div>
          </div>
          {scrim && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: scrim }} />}
          <div ref={copy} className="absolute inset-0">
            {children}
          </div>
          <div ref={shade} aria-hidden className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
        </div>
      </div>
    </section>
  );
}
