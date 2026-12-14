"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { sectionIndex } from "@/content/site";

type ScrollState = {
  /** Index (into sectionIndex) of the section filling most of the viewport. */
  active: number;
  /** Theme of whatever currently sits under the fixed header. */
  headerTheme: "dark" | "light";
  /** Glide to a section id, or to an absolute scroll offset in px. */
  scrollTo: (target: string | number) => void;
};

const ScrollContext = createContext<ScrollState>({
  active: 0,
  headerTheme: "dark",
  scrollTo: () => {},
});

export const useScrollState = () => useContext(ScrollContext);

export default function ScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [active, setActive] = useState(0);
  const [headerTheme, setHeaderTheme] = useState<"dark" | "light">("dark");

  // Smooth scrolling (desktop wheel only — touch keeps native momentum scrolling).
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);

    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9, autoRaf: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Recalculate trigger positions once fonts and images have settled.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
  }, []);

  // Track which section is on screen.
  useEffect(() => {
    let raf = 0;
    const els = () => sectionIndex.map((s) => document.getElementById(s.id));
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const list = els();
      let a = 0;
      let h = 0;
      list.forEach((el, i) => {
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top <= vh * 0.5) a = i;
        if (top <= 40) h = i;
      });
      setActive(a);
      setHeaderTheme(sectionIndex[h].theme);
      const max = document.documentElement.scrollHeight - vh;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      // exposed as a CSS variable so progress bars update without re-rendering React
      document.documentElement.style.setProperty("--page-progress", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const scrollTo = useCallback((target: string | number) => {
    let top: number;
    if (typeof target === "number") {
      top = target;
    } else {
      const el = document.getElementById(target);
      if (!el) return;
      top = el.getBoundingClientRect().top + window.scrollY;
    }
    const lenis = lenisRef.current;
    if (lenis) {
      const distance = Math.abs(top - window.scrollY);
      const duration = Math.min(2.6, 1.1 + distance / window.innerHeight / 6);
      lenis.scrollTo(top, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else {
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, []);

  const value = useMemo(
    () => ({ active, headerTheme, scrollTo }),
    [active, headerTheme, scrollTo],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
