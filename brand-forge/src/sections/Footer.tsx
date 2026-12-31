import { motion, useScroll, useSpring, useTransform, useMotionValue, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { Magnetic } from "../components/Magnetic";
import { useScrollTo } from "../lib/scroll";

/** A letter that sinks under the pointer, as if struck. */
function Key({ c, x, i }: { c: string; x: MotionValue<number>; i: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const push = useTransform(x, (v) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || v < 0) return 0;
    const d = Math.abs(v - (r.left + r.width / 2)) / (r.width * 1.7);
    return d < 1 ? (1 - d) ** 2 * 0.26 : 0;
  });
  const y = useSpring(push, { stiffness: 260, damping: 14 });
  const em = useTransform(y, (v) => `${v}em`);
  const color = useTransform(y, [0, 0.14], ["#ffffff", "#073bff"]);
  return (
    <motion.span className="inline-block" initial={{ y: "110%" }} whileInView={{ y: "0%" }} viewport={{ once: true }} transition={{ duration: 1.1, delay: i * 0.045, ease: [0.16, 1, 0.3, 1] }}>
      <motion.span ref={ref} className="inline-block" style={{ y: em, color }}>{c}</motion.span>
    </motion.span>
  );
}

export function Footer() {
  const { to } = useScrollTo();
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(-1);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const lift = useTransform(scrollYProgress, [0, 1], ["-18%", "0%"]);
  return (
    <footer ref={ref} className="relative overflow-hidden bg-ink">
      <motion.div className="gutter flex flex-col gap-[12vw] pb-6 pt-14 md:gap-[7vw] md:pt-20" style={{ y: lift }}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <p className="max-w-[15em] text-[clamp(24px,2.4vw,40px)] font-medium leading-[1.04] tracking-[-0.05em]">We don't just build brands. We forge identities that make an impact.</p>
          <Magnetic><button onClick={() => to("top")} className="min-h-11 border-b-2 border-volt text-[17px] font-medium tracking-[-0.02em]">Back to top</button></Magnetic>
        </div>
        <p aria-label="Brand Forge" onPointerMove={(e) => e.pointerType === "mouse" && x.set(e.clientX)} onPointerLeave={() => x.set(-1)}
          className="display -ml-[0.05em] cursor-default whitespace-nowrap text-[28vw] !leading-[0.8] md:text-[16.1vw]">
          {["Brand", "Forge"].map((w, k) => (
            <span key={w} aria-hidden className={`-mb-[0.12em] block overflow-hidden pb-[0.3em] pr-[0.07em] pt-[0.04em] md:inline-block ${k ? "-mt-[0.18em] md:ml-[0.09em] md:mt-0" : ""}`}>
              {[...w].map((c, i) => <Key key={i} c={c} x={x} i={i + k * 5} />)}
            </span>
          ))}
        </p>
        <div className="micro flex flex-wrap justify-between gap-3 text-ash"><span>© {new Date().getFullYear()} Brand Forge</span><span>Projects shown are concept placeholders</span></div>
      </motion.div>
    </footer>
  );
}
