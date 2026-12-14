"use client";

import { useRef } from "react";
import ArtImage from "./ArtImage";
import { projects, projectsSection } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrubReveal, showRevealed } from "@/lib/reveal";
import { useScrollState } from "./ScrollProvider";

/**
 * A vertical, staggered gallery that scrolls naturally. Each photograph opens
 * out of a slightly smaller frame and drifts within it, both in step with the
 * scroll position (no sideways rail, no carousel).
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          if (!ctx.conditions?.motion) {
            showRevealed(el);
            return;
          }
          el.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((g) => scrubReveal(g));
          el.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
            const frame = card.querySelector(".project-frame");
            gsap.fromTo(
              frame,
              { clipPath: "inset(9% 7% 9% 7%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                ease: "none",
                scrollTrigger: { trigger: frame, start: "top 96%", end: "top 40%", scrub: 1 },
              },
            );
            gsap.fromTo(
              card.querySelector(".project-photo"),
              { scale: 1.14, yPercent: -6 },
              {
                scale: 1,
                yPercent: 6,
                ease: "none",
                scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 1 },
              },
            );
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id={projectsSection.id}
      aria-label={projectsSection.title}
      data-theme="light"
      className="relative z-10 bg-paper pb-[14vh] text-charcoal"
    >
      <div
        data-reveal-group
        className="flex flex-col gap-6 pb-[10vh] pl-[var(--gutter)] pr-[var(--gutter)] pt-[16vh] md:flex-row md:items-end md:justify-between lg:pr-[calc(var(--gutter)+4.25rem)]"
      >
        <div>
          <div className="mb-6 flex items-center gap-4">
            <span data-reveal="fade" className="eyebrow num">
              {projectsSection.index}
            </span>
            <span data-reveal="rule" className="block h-px w-16 bg-charcoal/50 md:w-24" />
            <span data-reveal="fade" className="eyebrow">
              Selected work
            </span>
          </div>
          <h2 data-reveal="lines" className="display text-[clamp(3rem,7.4vw,8.4rem)]">
            <span className="line-mask">
              <span>Featured</span>
            </span>
            <span className="line-mask">
              <span>Projects</span>
            </span>
          </h2>
        </div>
        <p data-reveal="fade" className="max-w-[34ch] text-[1rem] leading-relaxed text-charcoal/70 md:text-right">
          {projectsSection.intro}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-y-20 pl-[var(--gutter)] pr-[var(--gutter)] lg:grid-cols-12 lg:gap-x-[3vw] lg:gap-y-[10vh] lg:pr-[calc(var(--gutter)+4.25rem)]">
        {projects.map((p, i) => {
          const wide = i % 2 === 0;
          return (
            <article
              key={p.name}
              className={`project-card ${wide ? "lg:col-span-7" : "lg:col-span-5 lg:col-start-8 lg:mt-[26vh]"}`}
            >
              <div
                className={`project-frame relative overflow-hidden bg-sand ${
                  wide ? "aspect-[4/5] sm:aspect-[16/11]" : "aspect-[4/5] sm:aspect-[16/11] lg:aspect-[4/5]"
                }`}
              >
                <div className="project-photo absolute inset-x-0 inset-y-[-8%] will-change-transform">
                  <ArtImage image={p.image} sizes={wide ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, 100vw"} />
                </div>
              </div>
              <div data-reveal-group className="mt-5 flex items-baseline justify-between gap-6 border-t border-charcoal/15 pt-4">
                <div className="flex items-baseline gap-5">
                  <span data-reveal="fade" className="micro num text-charcoal/50">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 data-reveal="fade" className="text-[clamp(1.4rem,2.1vw,2rem)] font-light tracking-[-0.025em]">
                    {p.name}
                  </h3>
                </div>
                <p data-reveal="fade" className="micro text-right text-charcoal/60">
                  {p.type}
                  <span className="hidden sm:inline"> · {p.scope}</span>
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div
        data-reveal-group
        className="mt-[16vh] flex flex-col gap-8 pl-[var(--gutter)] pr-[var(--gutter)] md:flex-row md:items-end md:justify-between lg:pr-[calc(var(--gutter)+4.25rem)]"
      >
        <p
          data-reveal="fade"
          className="max-w-[18ch] text-[clamp(1.8rem,3.2vw,3.2rem)] font-extralight leading-tight tracking-[-0.03em]"
        >
          Your home could be the next chapter.
        </p>
        <button
          data-reveal="fade"
          type="button"
          onClick={() => scrollTo("contact")}
          className="eyebrow group flex items-center gap-4 self-start md:self-auto"
        >
          Start a project
          <span className="relative block h-px w-10 overflow-hidden bg-charcoal/30">
            <span className="absolute inset-0 -translate-x-full bg-charcoal transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-0" />
          </span>
        </button>
      </div>
    </section>
  );
}
