import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { img, projects } from "../data/site";
import { useScrollTo } from "../lib/scroll";
import { ease } from "./Reveal";

export function ProjectViewer({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const { lock } = useScrollTo();
  const box = useRef<HTMLDivElement>(null);
  const open = index !== null;
  const n = projects.length;

  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    lock(true);
    box.current?.focus();
    return () => { lock(false); from?.focus({ preventScroll: true }); };
  }, [open, lock]);

  useEffect(() => {
    if (index === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") onChange((index + 1) % n);
      if (e.key === "ArrowLeft") onChange((index - 1 + n) % n);
      if (e.key === "Tab" && box.current) { // keep focus inside the dialog
        const f = [...box.current.querySelectorAll<HTMLElement>("button")], a = document.activeElement;
        if (e.shiftKey && (a === f[0] || a === box.current)) { e.preventDefault(); f.at(-1)?.focus(); }
        else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [index, n, onChange]);

  const p = index === null ? null : projects[index];
  const btn = "grid h-14 w-14 place-items-center transition-colors hover:bg-white hover:text-ink";

  return createPortal(
    <AnimatePresence>
      {p && index !== null && (
        <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.title} data-lenis-prevent
          className="fixed inset-0 z-[70] grid overflow-y-auto bg-coal outline-none md:grid-cols-[1fr_minmax(340px,30vw)] md:overflow-hidden"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} exit={{ clipPath: "inset(0% 0% 100% 0%)" }} transition={{ duration: 0.85, ease }}>
          <div className="relative h-[56svh] overflow-hidden bg-ink md:h-full">
            <AnimatePresence initial={false}>
              <motion.img key={p.id} src={img(p.image)} alt={`${p.title}, ${p.category}`} className="absolute inset-0 h-full w-full object-cover"
                initial={{ clipPath: "inset(0% 0% 0% 100%)", scale: 1.15 }} animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }} transition={{ duration: 0.95, ease }} />
            </AnimatePresence>
          </div>
          <div className="flex flex-col justify-between gap-10 p-6 md:overflow-y-auto md:p-8">
            <div className="-mr-2 flex justify-end md:-mt-2"><button className={btn} onClick={() => onChange(null)} aria-label="Close project"><X /></button></div>
            <motion.div key={p.id} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.15 }}>
              <h3 className="display text-[clamp(52px,5.4vw,96px)]">{p.title}</h3>
              <p className="mt-4 flex justify-between text-[17px] tracking-[-0.02em]"><span>{p.category}</span><span>{p.year}</span></p>
              <p className="body-lg mt-8 text-[#c4c4c4]">{p.text}</p>
              <ul className="mt-8 border-t border-white/20">{p.scope.map((s) => <li key={s} className="border-b border-white/20 py-3 text-[17px] tracking-[-0.02em]">{s}</li>)}</ul>
              <p className="micro mt-6 text-ash">Concept project, shown as a placeholder until client work is added.</p>
            </motion.div>
            <div className="-ml-4 flex items-center justify-between">
              <div className="flex">
                <button className={btn} onClick={() => onChange((index - 1 + n) % n)} aria-label="Previous project"><ArrowLeft /></button>
                <button className={btn} onClick={() => onChange((index + 1) % n)} aria-label="Next project"><ArrowRight /></button>
              </div>
              <span className="micro tabular-nums text-ash">{index + 1} / {n}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
