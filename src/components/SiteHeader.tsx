"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { brand, navLinks, sectionIndex, contact } from "@/content/site";
import { useScrollState } from "./ScrollProvider";

const SPACE_IDS = new Set(sectionIndex.slice(1, 8).map((s) => s.id));

export default function SiteHeader() {
  const { active, headerTheme, scrollTo } = useScrollState();
  const [open, setOpen] = useState(false);
  const light = headerTheme === "light" && !open;
  const activeId = sectionIndex[active]?.id;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // wait for the overlay to start closing so the scroll is visible
    window.setTimeout(() => scrollTo(id), open ? 250 : 0);
  };

  const isActive = (target: string) =>
    target === "living" ? SPACE_IDS.has(activeId) : activeId === target;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-700 ${light ? "text-charcoal" : "text-bone"}`}
      >
        {/* Soft backdrop so text scrolling beneath never collides with the header. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[150%]">
          <div
            className={`absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/35 to-transparent transition-opacity duration-700 ${light ? "opacity-0" : "opacity-100"}`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-b from-bone from-35% via-bone/70 to-transparent transition-opacity duration-700 ${light ? "opacity-100" : "opacity-0"}`}
          />
        </div>
        <div className="relative flex h-16 items-center justify-between px-[var(--gutter)] md:h-[4.5rem]">
          <button
            type="button"
            onClick={() => go("home")}
            className="group flex items-baseline gap-2.5"
            aria-label={`${brand.name} ${brand.descriptor} — back to top`}
          >
            <span className="text-[0.8rem] font-medium uppercase tracking-[0.34em]">{brand.name}</span>
            <span className="text-[0.8rem] font-light tracking-[0.08em] opacity-70">{brand.descriptor}</span>
          </button>

          <nav aria-label="Primary" className="hidden items-center gap-10 lg:flex">
            {navLinks.map((l) => (
              <button
                key={l.target}
                type="button"
                onClick={() => go(l.target)}
                className="eyebrow group relative py-2"
                aria-current={isActive(l.target) ? "true" : undefined}
              >
                {l.label}
                <span
                  className={`absolute -bottom-0.5 left-0 block h-px w-full origin-left bg-current transition-transform duration-700 ease-[var(--ease-out)] ${
                    isActive(l.target) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-6">
            <span className="micro num hidden opacity-70 sm:inline lg:hidden">
              {sectionIndex[active]?.index} / {sectionIndex.length}
            </span>
            <button
              type="button"
              onClick={() => go(contact.id)}
              className="eyebrow group hidden items-center gap-3 lg:flex"
            >
              Start a project
              <span className="relative block h-px w-8 overflow-hidden bg-current/40">
                <span className="absolute inset-0 -translate-x-full bg-current transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-0" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="eyebrow flex items-center gap-3 lg:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span>{open ? "Close" : "Menu"}</span>
              <span className="relative block h-2.5 w-6">
                <span className={`absolute left-0 top-0 block h-px w-full bg-current transition-transform duration-500 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 block h-px w-full bg-current transition-transform duration-500 ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
        {/* page progress hairline */}
        <div aria-hidden className="relative h-px w-full bg-current/10">
          <div className="h-px w-full origin-left bg-current/60" style={{ transform: "scaleX(var(--page-progress, 0))" }} />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site sections"
            className="fixed inset-0 z-40 flex flex-col bg-ink text-bone"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          >
            <div className="no-scrollbar mt-20 flex-1 overflow-y-auto px-[var(--gutter)] pb-10">
              <p className="eyebrow mb-6 text-bone/50">The house, room by room</p>
              <ol className="flex flex-col">
                {sectionIndex.map((s, i) => (
                  <motion.li
                    key={s.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.035, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="border-t border-bone/10"
                  >
                    <button
                      type="button"
                      onClick={() => go(s.id)}
                      className={`flex w-full items-baseline gap-5 py-3 text-left ${i === active ? "text-bone" : "text-bone/60"}`}
                    >
                      <span className="micro num w-6 shrink-0 text-bone/50">{s.index}</span>
                      <span className="text-[clamp(1.6rem,6.4vw,2.6rem)] font-extralight leading-tight tracking-[-0.03em]">
                        {s.label}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ol>
              <div className="mt-10 flex flex-col gap-1 text-sm text-bone/60">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <span>{contact.studio}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
