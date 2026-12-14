"use client";

import { gsap, ScrollTrigger, EASE } from "./gsap";

/**
 * Builds a paused reveal timeline for everything inside `scope` that carries a
 * data-reveal attribute: "rule" (hairlines draw in), "lines" (masked lines rise)
 * and "fade" (supporting text settles in).
 */
export function buildReveal(scope: Element, opts: { delay?: number; stagger?: number } = {}) {
  const { delay = 0, stagger = 0.09 } = opts;
  const tl = gsap.timeline({ paused: true, delay });
  const rules = scope.querySelectorAll<HTMLElement>('[data-reveal="rule"]');
  const lines = scope.querySelectorAll<HTMLElement>('[data-reveal="lines"] .line-mask > span');
  const fades = scope.querySelectorAll<HTMLElement>('[data-reveal="fade"]');

  // (start states come from CSS; GSAP would otherwise read them back as px offsets)
  if (rules.length) tl.fromTo(rules, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0);
  if (lines.length)
    tl.fromTo(lines, { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.35, ease: EASE, stagger }, 0.1);
  // Opacity only (never visibility: hidden), so links and form fields stay reachable by keyboard.
  if (fades.length)
    tl.fromTo(
      fades,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.08 },
      0.45,
    );
  // Tabbing into content that has not been scrolled to yet shows it at once.
  scope.addEventListener("focusin", () => tl.progress(1), { once: true });
  return tl;
}

/**
 * Ties a reveal to the scroll position: it plays forward as `trigger` rises
 * through the lower part of the screen and runs back when scrolled away, with
 * no timing of its own. Tabbing into it reveals it fully and lets go of the scroll.
 */
export function scrubReveal(
  scope: Element,
  opts: { trigger?: Element; start?: string; end?: string } = {},
) {
  const tl = buildReveal(scope);
  const st = ScrollTrigger.create({
    trigger: opts.trigger ?? scope,
    start: opts.start ?? "top 90%",
    end: opts.end ?? "top 50%",
    scrub: 1,
    animation: tl,
  });
  scope.addEventListener(
    "focusin",
    () => {
      st.kill();
      tl.progress(1);
    },
    { once: true },
  );
  return tl;
}

/** Shows everything immediately (reduced motion / no animation). */
export function showRevealed(scope: Element) {
  gsap.set(scope.querySelectorAll('[data-reveal="rule"]'), { scaleX: 1 });
  gsap.set(scope.querySelectorAll('[data-reveal="lines"] .line-mask > span'), { yPercent: 0, y: 0 });
  gsap.set(scope.querySelectorAll('[data-reveal="fade"]'), { opacity: 1, y: 0 });
}
