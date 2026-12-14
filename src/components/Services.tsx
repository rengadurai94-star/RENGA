"use client";

import { useRef, useState } from "react";
import ArtImage from "./ArtImage";
import { services, servicesSection } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildReveal, showRevealed } from "@/lib/reveal";
import { useScrollState } from "./ScrollProvider";

const STEP_VH = 60; // scroll distance per service

/**
 * A pinned, full-screen index of services. Scrolling steps through them: the
 * photograph behind crossfades, the active title brightens and its note opens.
 * Titles are also buttons, so it works by click, keyboard and touch.
 */
export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const head = el.querySelector("[data-reveal-group]")!;
          ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              const i = Math.min(services.length - 1, Math.floor(self.progress * services.length * 0.999));
              setActive(i);
            },
          });
          if (!ctx.conditions?.motion) {
            showRevealed(el);
            return;
          }
          const tl = buildReveal(head);
          ScrollTrigger.create({ trigger: el, start: "top 60%", onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
          gsap.fromTo(
            el.querySelector(".services-stage"),
            { clipPath: "inset(8% 8% 8% 8%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } },
          );
        },
      );
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollTo(top + (span * (i + 0.5)) / services.length);
  };

  return (
    <section
      ref={root}
      id={servicesSection.id}
      aria-label={servicesSection.title}
      data-theme="dark"
      className="relative z-10 bg-ink text-bone"
      style={{ height: `${100 + services.length * STEP_VH}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="services-stage absolute inset-0 overflow-hidden">
          {services.map((s, i) => (
            <div
              key={s.title}
              aria-hidden={i !== active}
              className="absolute inset-0 transition-[opacity,transform] duration-[1400ms] ease-[var(--ease-out)]"
              style={{ opacity: i === active ? 1 : 0, transform: `scale(${i === active ? 1 : 1.08})` }}
            >
              <ArtImage image={s.image} />
            </div>
          ))}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(18,16,14,.78) 0%, rgba(18,16,14,.52) 45%, rgba(18,16,14,.2) 100%), linear-gradient(to bottom, rgba(18,16,14,.35) 0%, rgba(18,16,14,0) 20%)",
            }}
          />
        </div>

        <div className="relative flex h-full flex-col justify-between pl-[var(--gutter)] pr-[var(--gutter)] lg:pr-[calc(var(--gutter)+4.25rem)] pb-[calc(var(--chrome)+6vh)] pt-[calc(4.5rem+6vh)]">
          <div data-reveal-group className="flex items-center gap-4">
            <span data-reveal="fade" className="eyebrow num">
              {servicesSection.index}
            </span>
            <span data-reveal="rule" className="block h-px w-16 bg-bone/60 md:w-24" />
            <span data-reveal="fade" className="eyebrow">
              {servicesSection.title}
            </span>
          </div>

          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <ol className="lg:col-span-8">
              {services.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.title} className="border-t border-bone/15 first:border-t-0">
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      aria-current={on ? "true" : undefined}
                      className="group flex w-full items-baseline gap-4 py-2 text-left md:gap-8 md:py-3"
                    >
                      <span className={`micro num w-6 shrink-0 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-40"}`}>
                        0{i + 1}
                      </span>
                      <span
                        className={`display text-[clamp(2rem,5.4vw,6rem)] leading-[1.02] transition-[opacity,transform] duration-700 ease-[var(--ease-out)] ${
                          on ? "translate-x-0 opacity-100" : "opacity-30 group-hover:opacity-60"
                        }`}
                      >
                        {s.title}
                      </span>
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out)] lg:hidden ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <p className="overflow-hidden pl-10 text-[0.95rem] leading-relaxed text-bone/80">
                        <span className="block pb-4">{s.text}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="hidden flex-col gap-6 lg:col-span-3 lg:col-start-10 lg:flex">
              <div className="micro num flex items-center gap-3 text-bone/70">
                <span>0{active + 1}</span>
                <span className="relative block h-px w-16 bg-bone/20">
                  <span
                    className="absolute inset-0 origin-left bg-bone transition-transform duration-700 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${(active + 1) / services.length})` }}
                  />
                </span>
                <span>0{services.length}</span>
              </div>
              <div className="relative min-h-[7.5rem]">
                {services.map((s, i) => (
                  <p
                    key={s.title}
                    className="absolute inset-x-0 top-0 text-[1.05rem] leading-relaxed text-bone/85 transition-[opacity,transform] duration-700 ease-[var(--ease-out)]"
                    style={{ opacity: i === active ? 1 : 0, transform: `translateY(${i === active ? 0 : i < active ? -12 : 12}px)` }}
                    aria-hidden={i !== active}
                  >
                    {s.text}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
