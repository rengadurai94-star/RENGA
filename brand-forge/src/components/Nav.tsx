import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { nav, site } from "../data/site";
import { useScrollTo } from "../lib/scroll";
import { Logo } from "./Logo";
import { ease } from "./Reveal";

function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-500 ease-forge group-hover:-translate-y-full">{children}</span>
      <span aria-hidden className="absolute inset-0 translate-y-full transition-transform duration-500 ease-forge group-hover:translate-y-0">{children}</span>
    </span>
  );
}

export function Nav() {
  const { to, lock } = useScrollTo();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(v > 80);
    if (Math.abs(v - prev) > 2) setHidden(v > prev && v > 200);
  });

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    ["top", ...nav.map((n) => n.id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    lock(open);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open, lock]);

  const go = (id: string) => { setOpen(false); lock(false); requestAnimationFrame(() => to(id)); };

  return (
    <>
      <motion.header className="fixed inset-x-0 top-0 z-50" animate={{ y: hidden && !open ? "-100%" : "0%" }} transition={{ duration: 0.6, ease }}
        onFocusCapture={() => setHidden(false)}>
        <div className={`absolute inset-0 bg-ink transition-opacity duration-300 ${solid && !open ? "opacity-100" : "opacity-0"}`} />
        <div className="gutter relative flex h-[76px] items-center justify-between">
          <button onClick={() => go("top")} aria-label="Brand Forge, back to top" className="py-2"><Logo /></button>
          <nav aria-label="Main" className="hidden gap-7 md:flex">
            {nav.map((n) => (
              <button key={n.id} onClick={() => go(n.id)} aria-current={active === n.id ? "true" : undefined} className="group relative py-3 text-[15px] font-medium tracking-[-0.02em]">
                <Roll>{n.label}</Roll>
                {active === n.id && <motion.span layoutId="nav-tick" className="absolute inset-x-0 bottom-1.5 h-[2px] bg-volt" transition={{ duration: 0.6, ease }} />}
              </button>
            ))}
          </nav>
          <button className="-mr-3 grid h-12 w-12 place-items-center md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div className="gutter fixed inset-0 z-40 flex flex-col justify-between bg-volt pb-8 pt-28"
            initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.7, ease }}>
            <nav aria-label="Mobile" className="flex flex-col items-start">
              {nav.map((n, i) => (
                <span key={n.id} className="overflow-hidden">
                  <motion.button onClick={() => go(n.id)} className="display py-1.5 text-[15vw]" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 0.15 + i * 0.05 }}>{n.label}</motion.button>
                </span>
              ))}
            </nav>
            <a href={`mailto:${site.email}`} className="body-lg">{site.email}</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
