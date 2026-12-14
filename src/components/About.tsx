"use client";

import { useRef } from "react";
import ArtImage from "./ArtImage";
import { about, spaces } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildReveal, showRevealed } from "@/lib/reveal";

const garden = spaces.find((s) => s.id === "garden")!.image;

export default function About() {
  const root = useRef<HTMLElement>(null);
  const words = about.statement.split(" ");
  // an inline photograph sits inside the sentence, after "light —"
  const inlineAfter = words.findIndex((w) => w === "—");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const el = root.current!;
          if (!ctx.conditions?.motion) {
            showRevealed(el);
            return;
          }
          // statement: words brighten in reading order as you scroll
          gsap.fromTo(
            el.querySelectorAll(".about-word"),
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.12,
              ease: "none",
              scrollTrigger: { trigger: el.querySelector(".about-statement"), start: "top 78%", end: "bottom 42%", scrub: true },
            },
          );
          gsap.fromTo(
            el.querySelector(".about-inline"),
            { clipPath: "inset(0% 50% 0% 50%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: el.querySelector(".about-statement"), start: "top 70%", end: "top 30%", scrub: true },
            },
          );
          // large photograph: unveil, then drift inside its frame
          const frame = el.querySelector(".about-frame");
          gsap.fromTo(
            frame,
            { clipPath: "inset(14% 10% 14% 10%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: frame, start: "top 95%", end: "top 35%", scrub: true },
            },
          );
          gsap.fromTo(
            el.querySelector(".about-photo"),
            { yPercent: -9, scale: 1.18 },
            {
              yPercent: 9,
              scale: 1.06,
              ease: "none",
              scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
          el.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
            const tl = buildReveal(group);
            ScrollTrigger.create({ trigger: group, start: "top 82%", onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id={about.id}
      aria-label={about.title}
      data-theme="light"
      className="relative z-10 bg-bone text-charcoal"
    >
      <div className="pb-[14vh] pl-[var(--gutter)] pr-[var(--gutter)] lg:pr-[calc(var(--gutter)+4.25rem)] pt-[22vh] md:pt-[26vh]">
        <div data-reveal-group className="mb-10 flex items-center gap-4 md:mb-16">
          <span data-reveal="fade" className="eyebrow num">
            {about.index}
          </span>
          <span data-reveal="rule" className="block h-px w-16 bg-charcoal/50 md:w-24" />
          <span data-reveal="fade" className="eyebrow">
            {about.title}
          </span>
        </div>

        <p className="about-statement display max-w-[17ch] text-[clamp(2.5rem,6.6vw,7.6rem)] leading-[0.98] tracking-[-0.045em]">
          {words.map((w, i) => (
            <span key={i}>
              <span className="about-word">{w}</span>{" "}
              {i === inlineAfter && (
                <span
                  aria-hidden
                  className="about-inline relative mx-[0.08em] inline-block h-[0.72em] w-[1.9em] translate-y-[0.06em] overflow-hidden align-baseline"
                >
                  <ArtImage image={garden} sizes="(min-width: 768px) 16vw, 30vw" quality={75} decorative />
                </span>
              )}
              {i === inlineAfter && " "}
            </span>
          ))}
        </p>

        <div className="mt-[12vh] grid grid-cols-1 gap-12 md:mt-[18vh] md:grid-cols-12 md:gap-8">
          <div className="about-frame relative aspect-[4/5] overflow-hidden bg-sand md:col-span-7 md:aspect-[16/11]">
            <div className="about-photo absolute inset-0">
              <ArtImage image={about.image} sizes="(min-width: 768px) 58vw, 100vw" />
            </div>
          </div>

          <div data-reveal-group className="flex flex-col justify-end md:col-span-4 md:col-start-9">
            <p data-reveal="fade" className="max-w-[40ch] text-[1.05rem] leading-relaxed text-charcoal/80 md:text-[1.125rem]">
              {about.body}
            </p>
            <ol className="mt-12 flex flex-col">
              {about.pillars.map((p, i) => (
                <li key={p.title} className="relative py-6">
                  <span data-reveal="rule" className="absolute left-0 right-0 top-0 block h-px bg-charcoal/20" />
                  <div data-reveal="fade" className="flex gap-6">
                    <span className="micro num pt-1.5 text-charcoal/50">0{i + 1}</span>
                    <div>
                      <h3 className="text-[1.35rem] font-light tracking-[-0.02em]">{p.title}</h3>
                      <p className="mt-2 max-w-[38ch] text-[0.95rem] leading-relaxed text-charcoal/65">{p.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
