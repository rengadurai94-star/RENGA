"use client";

import { useRef } from "react";
import StackChapter from "./StackChapter";
import ArtImage from "./ArtImage";
import { hero, brand } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScrollState } from "./ScrollProvider";

const WORDS = ["Urban", "Mark"];

export default function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(document.getElementById(hero.id));
        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        tl.fromTo(
          q(".hero-clip"),
          { clipPath: "inset(26% 34% 26% 34%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 2.1, ease: "expo.inOut" },
          0.15,
        )
          .fromTo(q(".hero-img"), { scale: 1.32 }, { scale: 1, duration: 2.6, ease: "expo.inOut" }, 0.15)
          .fromTo(q(".hero-char"), { yPercent: 108, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: 0.045 }, 1.25)
          .fromTo(q(".hero-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 1.4)
          .fromTo(q(".hero-fade"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "power3.out" }, 1.75);

        // As you begin to scroll, the oversized name lifts away faster than the photograph.
        gsap.to(q(".hero-title"), {
          yPercent: -38,
          ease: "none",
          scrollTrigger: { trigger: `#${hero.id}`, start: "top top", end: "+=90%", scrub: true },
        });
        gsap.to(q(".hero-cue"), {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: `#${hero.id}`, start: "top top", end: "+=25%", scrub: true },
        });

        // Open the frame once the photograph is ready (or after a short grace period),
        // so the reveal never unveils an empty tone on a slow connection.
        const img = q(".hero-img img")[0] as HTMLImageElement | undefined;
        if (!img || img.complete) {
          tl.play();
          return;
        }
        const start = () => tl.play();
        const timer = window.setTimeout(start, 1600);
        img.addEventListener("load", start, { once: true });
        img.addEventListener("error", start, { once: true });
        return () => {
          window.clearTimeout(timer);
          img.removeEventListener("load", start);
          img.removeEventListener("error", start);
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <StackChapter
        id={hero.id}
        label={hero.label}
        first
        autoReveal={false}
        dwell={45}
        scrim="linear-gradient(to bottom, rgba(18,16,14,.42) 0%, rgba(18,16,14,0) 26%), linear-gradient(to top, rgba(18,16,14,.55) 0%, rgba(18,16,14,.12) 38%, rgba(18,16,14,0) 60%)"
        media={
          <div className="hero-clip absolute inset-0 overflow-hidden">
            <div className="hero-img absolute inset-0">
              <ArtImage image={hero.image} eager />
            </div>
          </div>
        }
      >
        <div className="absolute inset-0 text-bone">
          {/* top line */}
          <div className="absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(4.5rem+5vh)] flex items-start justify-between gap-6 md:top-[calc(4.5rem+7vh)]">
            <p className="hero-fade eyebrow max-w-[18ch] text-bone/85">{hero.kicker}</p>
            <p className="hero-fade hidden max-w-[28ch] text-right text-[1.05rem] leading-snug text-bone/85 md:block">
              {hero.line}
            </p>
          </div>

          {/* the name */}
          <div className="hero-title absolute inset-x-[var(--gutter)] bottom-[calc(var(--chrome)+6.5vh)] md:bottom-[calc(var(--chrome)+5vh)]">
            <div className="mb-4 flex items-center gap-4 md:mb-2">
              <span className="hero-rule block h-px w-14 origin-left bg-bone/70 md:w-24" />
              <span className="hero-fade eyebrow">{brand.descriptor}</span>
              <span className="hero-fade eyebrow ml-auto hidden text-bone/70 md:inline">Interior architecture &amp; design</span>
            </div>
            <h1 className="display flex flex-col text-[25vw] uppercase leading-[0.84] tracking-[-0.03em] md:flex-row md:justify-between md:text-[15.6vw]">
              <span className="sr-only">Urban Mark Interiors</span>
              {WORDS.map((w) => (
                <span key={w} aria-hidden className="line-mask">
                  <span className="whitespace-nowrap">
                    {w.split("").map((c, i) => (
                      <span key={i} className="hero-char inline-block will-change-transform">
                        {c}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>
            <p className="hero-fade mt-5 max-w-[30ch] text-[0.95rem] leading-snug text-bone/85 md:hidden">{hero.line}</p>
          </div>

          {/* scroll cue */}
          <button
            type="button"
            onClick={() => scrollTo("living")}
            className="hero-cue absolute right-[var(--gutter)] lg:right-[calc(var(--gutter)+5.5rem)] top-1/2 hidden -translate-y-1/2 md:block"
            aria-label="Scroll to enter the house"
          >
            <span className="hero-fade flex flex-col items-center gap-4">
              <span className="micro [writing-mode:vertical-rl]">Scroll to enter</span>
              <span className="relative block h-16 w-px overflow-hidden bg-bone/25">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-bone" />
              </span>
            </span>
          </button>
        </div>
      </StackChapter>
    </div>
  );
}
