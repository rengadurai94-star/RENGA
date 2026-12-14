"use client";

import { AnimatePresence, motion } from "framer-motion";
import { sectionIndex, spaces } from "@/content/site";
import { useScrollState } from "./ScrollProvider";

/**
 * Right-hand rail of 12 ticks — one per section. The active tick extends and
 * shows its name; every tick is a button that glides to its section.
 * Hidden below 1024px, where the header's counter and progress line take over.
 */
export default function SectionIndicator() {
  const { active, scrollTo } = useScrollState();
  const light = sectionIndex[active]?.theme === "light";

  return (
    <nav
      aria-label="Sections"
      className={`fixed right-[calc(var(--gutter)*0.6)] top-1/2 z-40 hidden -translate-y-1/2 transition-colors duration-700 lg:block ${
        light ? "text-charcoal" : "text-bone"
      }`}
    >
      <ol className="flex flex-col items-end gap-[0.55rem]">
        {sectionIndex.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => scrollTo(s.id)}
                aria-label={`${s.index} ${s.label}`}
                aria-current={on ? "true" : undefined}
                className="group flex h-3 items-center gap-3"
              >
                <span
                  className="micro pointer-events-none translate-x-2 whitespace-nowrap opacity-0 transition-all duration-500 ease-[var(--ease-out)] group-hover:translate-x-0 group-hover:opacity-90 group-focus-visible:translate-x-0 group-focus-visible:opacity-90"
                >
                  {s.label}
                </span>
                <span className={`micro num w-4 text-right transition-opacity duration-500 ${on ? "opacity-100" : "opacity-40 group-hover:opacity-80"}`}>
                  {s.index}
                </span>
                <span
                  className={`block h-px bg-current transition-all duration-700 ease-[var(--ease-out)] ${
                    on ? "w-9 opacity-100" : "w-3 opacity-40 group-hover:w-6 group-hover:opacity-80"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Current-section counter, bottom-left on desktop. Shown only over the
 * full-bleed photographs (Hero to Grand View); from About onwards the text
 * runs to the bottom of the screen, so it steps aside and the rail carries on.
 */
export function SectionCounter() {
  const { active } = useScrollState();
  const s = sectionIndex[active];
  const light = s?.theme === "light";
  const overImage = active <= spaces.length;
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed bottom-[calc(var(--gutter)*0.6)] left-[var(--gutter)] z-40 hidden items-center gap-3 overflow-hidden transition-[color,opacity] duration-700 lg:flex ${
        light ? "text-charcoal" : "text-bone"
      } ${overImage ? "opacity-100" : "opacity-0"}`}
    >
      <span className="micro num relative block h-4 w-5 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={s.index}
            className="absolute inset-0"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {s.index}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="block h-px w-8 bg-current/50" />
      <span className="micro num opacity-60">{String(sectionIndex.length).padStart(2, "0")}</span>
    </div>
  );
}
