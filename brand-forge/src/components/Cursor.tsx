import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { ease } from "./Reveal";

/** A label that follows the native cursor over anything marked with data-cursor="…". */
export function Cursor() {
  const [label, setLabel] = useState<string | null>(null);
  const x = useSpring(useMotionValue(-200), { stiffness: 380, damping: 32, mass: 0.5 });
  const y = useSpring(useMotionValue(-200), { stiffness: 380, damping: 32, mass: 0.5 });

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let px = -1, py = -1;
    const read = () => setLabel(px < 0 ? null : document.elementFromPoint(px, py)?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null);
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; x.set(px); y.set(py); read(); };
    const leave = () => { px = -1; setLabel(null); };
    addEventListener("pointermove", move, { passive: true });
    const click = () => setTimeout(read, 60); // a click may open or close something under the pointer
    addEventListener("click", click);
    addEventListener("scroll", read, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); removeEventListener("scroll", read); removeEventListener("click", click); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [x, y]);

  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ x, y }}>
      <AnimatePresence>
        {label && (
          <motion.span key={label} className="micro absolute left-4 top-4 whitespace-nowrap bg-white px-3 py-2 text-ink"
            initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} exit={{ clipPath: "inset(0 0 0 100%)" }} transition={{ duration: 0.35, ease }}>
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
