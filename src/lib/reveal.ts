"use client";

import { gsap, EASE } from "./gsap";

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
  if (fades.length)
    tl.fromTo(
      fades,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.08 },
      0.45,
    );
  return tl;
}

/** Shows everything immediately (reduced motion / no animation). */
export function showRevealed(scope: Element) {
  gsap.set(scope.querySelectorAll('[data-reveal="rule"]'), { scaleX: 1 });
  gsap.set(scope.querySelectorAll('[data-reveal="lines"] .line-mask > span'), { yPercent: 0, y: 0 });
  gsap.set(scope.querySelectorAll('[data-reveal="fade"]'), { autoAlpha: 1, y: 0 });
}
