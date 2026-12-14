"use client";

import { useRef, useState } from "react";
import ArtImage from "./ArtImage";
import { services, servicesSection } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrubReveal, showRevealed } from "@/lib/reveal";
import { useScrollState } from "./ScrollProvider";

const STEP_VH = 60; // scroll distance per service

/**
 * A full-screen index of services that holds while you scroll through it. The
 * scroll position drives everything: the photograph behind dissolves from one
 * service to the next, the titles brighten and dim, the notes trade places.
 * Titles are also buttons, so it works by click, keyboard and touch.
 */
export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const el = root.current!;
      const n = services.length;
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const calm = !ctx.conditions?.motion;
          const q = gsap.utils.selector(el);
          const photos = q(".service-photo");
          const titles = q(".service-title");
          const notes = q(".service-note");

          ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999))),
          });

          // resting state: the first service on stage
          photos.forEach((p, i) => gsap.set(p, { opacity: i ? 0 : 1, scale: calm ? 1 : 1.05 }));
          titles.forEach((t, i) => gsap.set(t, { opacity: i ? 0.3 : 1 }));
          notes.forEach((t, i) => gsap.set(t, { opacity: i ? 0 : 1, y: i && !calm ? 12 : 0 }));

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1 },
          });
          // one unit of timeline per service; each change is centred on its step
          const ir = { immediateRender: false };
          if (!calm) photos.forEach((p, i) => tl.fromTo(p, { scale: 1.05 }, { scale: 1, duration: i ? 1.25 : 1, ...ir }, i ? i - 0.25 : 0));
          for (let i = 1; i < n; i++) {
            const t = i - 0.25;
            tl.fromTo(photos[i], { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "sine.inOut", ...ir }, t);
            tl.fromTo(titles[i - 1], { opacity: 1 }, { opacity: 0.3, duration: 0.4, ...ir }, t);
            tl.fromTo(titles[i], { opacity: 0.3 }, { opacity: 1, duration: 0.4, ...ir }, t + 0.1);
            tl.fromTo(notes[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: calm ? 0 : -12, duration: 0.25, ...ir }, t);
            tl.fromTo(notes[i], { opacity: 0, y: calm ? 0 : 12 }, { opacity: 1, y: 0, duration: 0.3, ...ir }, t + 0.2);
          }
          tl.fromTo(q(".service-progress"), { scaleX: 1 / n }, { scaleX: 1, duration: n, ...ir }, 0);
          tl.set({}, {}, n);

          if (calm) {
            showRevealed(el);
            return;
          }
          scrubReveal(el.querySelector("[data-reveal-group]")!, { trigger: el, start: "top 70%", end: "top 15%" });
          gsap.fromTo(
            el.querySelector(".services-stage"),
            { clipPath: "inset(8% 8% 8% 8%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: 1 } },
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
              className="service-photo absolute inset-0 will-change-transform"
              style={{ opacity: i ? 0 : 1 }}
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

        <div className="relative flex h-full flex-col justify-between pb-[calc(var(--chrome)+6vh)] pl-[var(--gutter)] pr-[var(--gutter)] pt-[calc(4.5rem+6vh)] lg:pr-[calc(var(--gutter)+4.25rem)]">
          <div data-reveal-group className="flex items-center gap-4">
            <span data-reveal="fade" className="eyebrow num">
              {servicesSection.index}
            </span>
            <span data-reveal="rule" className="block h-px w-16 bg-bone/60 md:w-24" />
            <span data-reveal="fade" className="eyebrow">
              {servicesSection.title}
            </span>
          </div>

          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
            <ol className="lg:col-span-8">
              {services.map((s, i) => (
                <li key={s.title} className="border-t border-bone/15 first:border-t-0">
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === active ? "true" : undefined}
                    className="flex w-full items-baseline gap-4 py-2 text-left md:gap-8 md:py-3"
                  >
                    <span className="micro num w-6 shrink-0 opacity-60">0{i + 1}</span>
                    <span className="service-title display text-[clamp(2rem,5.4vw,6rem)] leading-[1.02]" style={{ opacity: i ? 0.3 : 1 }}>
                      {s.title}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-5 lg:col-span-3 lg:col-start-10 lg:gap-6">
              <div className="micro num flex items-center gap-3 text-bone/70">
                <span>0{active + 1}</span>
                <span className="relative block h-px w-16 bg-bone/20">
                  <span className="service-progress absolute inset-0 origin-left bg-bone" />
                </span>
                <span>0{services.length}</span>
              </div>
              <div className="relative min-h-[6.5rem] lg:min-h-[7.5rem]">
                {services.map((s, i) => (
                  <p
                    key={s.title}
                    aria-hidden={i !== active}
                    className="service-note absolute inset-x-0 top-0 text-[0.95rem] leading-relaxed text-bone/85 lg:text-[1.05rem]"
                    style={{ opacity: i ? 0 : 1 }}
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
