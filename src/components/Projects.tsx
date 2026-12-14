"use client";

import { useRef } from "react";
import ArtImage from "./ArtImage";
import { projects, projectsSection } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildReveal, showRevealed } from "@/lib/reveal";
import { useScrollState } from "./ScrollProvider";

/**
 * Desktop: the section pins (CSS sticky) and vertical scrolling carries a row of
 * large project photographs sideways. Tablet portrait / mobile: a vertical,
 * naturally scrolling sequence of the same images.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(
        {
          wide: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          narrow: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide, narrow } = ctx.conditions ?? {};
          const head = el.querySelector("[data-reveal-group]")!;
          if (!wide && !narrow) {
            showRevealed(el);
            return;
          }
          const headTl = buildReveal(head);
          ScrollTrigger.create({ trigger: el, start: "top 70%", onEnter: () => headTl.play(), onLeaveBack: () => headTl.reverse() });

          if (wide) {
            const track = rail.current!;
            const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
            // section height = one screen + the sideways travel
            const setHeight = () => {
              el.style.height = `${window.innerHeight + distance()}px`;
            };
            setHeight();
            ScrollTrigger.addEventListener("refreshInit", setHeight);
            gsap.to(track, {
              x: () => -distance(),
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: () => `+=${distance()}`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            });
            // photographs drift against the direction of travel
            el.querySelectorAll<HTMLElement>(".project-photo").forEach((photo) => {
              gsap.fromTo(
                photo,
                { xPercent: -6 },
                {
                  xPercent: 6,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top top",
                    end: () => `+=${distance()}`,
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                },
              );
            });
            gsap.to(el.querySelector(".project-progress"), {
              scaleX: 1,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
            });
            return () => {
              ScrollTrigger.removeEventListener("refreshInit", setHeight);
              el.style.height = "";
            };
          }

          // narrow: each card unveils as it enters
          el.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
            gsap.fromTo(
              card.querySelector(".project-frame"),
              { clipPath: "inset(10% 6% 10% 6%)" },
              { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: card, start: "top 95%", end: "top 45%", scrub: true } },
            );
            gsap.fromTo(
              card.querySelector(".project-photo"),
              { scale: 1.2 },
              { scale: 1.02, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } },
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
      className="relative z-10 bg-paper text-charcoal"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-hidden">
        <div
          data-reveal-group
          className="flex flex-col gap-6 pb-10 pl-[var(--gutter)] pr-[var(--gutter)] lg:pr-[calc(var(--gutter)+4.25rem)] pt-[16vh] md:flex-row md:items-end md:justify-between lg:pb-[3.5vh] lg:pt-[calc(4.5rem+3vh)]"
        >
          <div>
            <div className="mb-6 flex items-center gap-4 lg:mb-4">
              <span data-reveal="fade" className="eyebrow num">
                {projectsSection.index}
              </span>
              <span data-reveal="rule" className="block h-px w-16 bg-charcoal/50 md:w-24" />
              <span data-reveal="fade" className="eyebrow">
                Selected work
              </span>
            </div>
            <h2 data-reveal="lines" className="display text-[clamp(3rem,7.4vw,8.4rem)] lg:flex lg:gap-[0.25em] lg:text-[min(5.6vw,10vh)]">
              <span className="line-mask">
                <span>Featured</span>
              </span>
              <span className="line-mask">
                <span>Projects</span>
              </span>
            </h2>
          </div>
          <div className="flex flex-col gap-6 md:items-end">
            <p data-reveal="fade" className="max-w-[34ch] text-[1rem] leading-relaxed text-charcoal/70 md:text-right">
              {projectsSection.intro}
            </p>
            <div data-reveal="fade" className="hidden items-center gap-4 lg:flex">
              <span className="micro num">0{projects.length} works</span>
              <span className="relative block h-px w-40 bg-charcoal/15">
                <span className="project-progress absolute inset-0 origin-left scale-x-0 bg-charcoal" />
              </span>
              <span className="micro">Scroll</span>
            </div>
          </div>
        </div>

        <div className="lg:flex lg:flex-1 lg:items-center lg:pb-[3vh]">
          <div
            ref={rail}
            className="flex flex-col gap-16 px-[var(--gutter)] pb-[16vh] lg:flex-row lg:gap-[3vw] lg:pb-0 lg:pr-[12vw] lg:will-change-transform"
          >
            {projects.map((p, i) => (
              <article key={p.name} className="project-card shrink-0 lg:w-[min(56vw,calc(54vh*1.62))]">
                <div className="project-frame relative aspect-[4/5] overflow-hidden bg-sand sm:aspect-[16/11] lg:aspect-auto lg:h-[54vh]">
                  <div className="project-photo absolute inset-[-2%_-9%] will-change-transform">
                    <ArtImage image={p.image} sizes="(min-width: 1024px) 60vw, 100vw" />
                  </div>
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-6 border-t border-charcoal/15 pt-4">
                  <div className="flex items-baseline gap-5">
                    <span className="micro num text-charcoal/50">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="text-[clamp(1.4rem,2.1vw,2rem)] font-light tracking-[-0.025em]">{p.name}</h3>
                  </div>
                  <p className="micro text-right text-charcoal/60">
                    {p.type}
                    <span className="hidden sm:inline"> · {p.scope}</span>
                  </p>
                </div>
              </article>
            ))}
            <div className="flex shrink-0 flex-col justify-center lg:h-[54vh] lg:w-[24vw]">
              <p className="max-w-[18ch] text-[clamp(1.8rem,2.6vw,2.6rem)] font-extralight leading-tight tracking-[-0.03em]">
                Your home could be the next chapter.
              </p>
              <button
                type="button"
                onClick={() => scrollTo("contact")}
                className="eyebrow group mt-8 flex items-center gap-4 self-start"
              >
                Start a project
                <span className="relative block h-px w-10 overflow-hidden bg-charcoal/30">
                  <span className="absolute inset-0 -translate-x-full bg-charcoal transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-0" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
