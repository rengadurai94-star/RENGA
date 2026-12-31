import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";

type Api = { to: (target: string | number) => void; lock: (on: boolean) => void };
const Ctx = createContext<Api>({ to: () => {}, lock: () => {} });
export const useScrollTo = () => useContext(Ctx);

/** Lenis smooth scrolling; falls back to native scrolling when the visitor prefers reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const ref = useRef<Lenis | null>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11 });
    ref.current = lenis;
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis.destroy(); ref.current = null; };
  }, []);

  const to = useCallback((id: string | number) => {
    if (typeof id === "number") {
      if (ref.current) ref.current.scrollTo(id, { duration: 1.2 });
      else window.scrollTo(0, id);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    if (ref.current) ref.current.scrollTo(el, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView();
    el.focus({ preventScroll: true });
  }, []);

  const lock = useCallback((on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : "";
    if (on) ref.current?.stop(); else ref.current?.start();
  }, []);

  return <Ctx.Provider value={{ to, lock }}>{children}</Ctx.Provider>;
}
