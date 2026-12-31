import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { MaskLines, ease } from "../components/Reveal";
import { img, steps } from "../data/site";
import { useScrollTo } from "../lib/scroll";

const N = steps.length;

/** Each state of the mark is wiped in over the last by a travelling blue edge. */
function State({ i, p }: { i: number; p: MotionValue<number> }) {
  const a = i / N - 0.055, b = i / N + 0.055;
  const cut = useTransform(p, [a, b], [100, 0]);
  const clip = useTransform(cut, (v) => (i === 0 ? "inset(0 0 0 0)" : `inset(0 0 0 ${v}%)`));
  const gone = useTransform(p, [(i + 1) / N - 0.055, (i + 1) / N + 0.055], [0, 100]);
  const edge = useTransform(cut, (v) => `${v}%`);
  const edgeOn = useTransform(cut, (v): number => (i > 0 && v > 0.5 && v < 99.5 ? 1 : 0));
  // the outgoing state is cut away from the right as the incoming one arrives from the right
  const out = useTransform(gone, (v) => (i === N - 1 ? "inset(0 0 0 0)" : `inset(0 ${v}% 0 0)`));
  return (
    <>
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
        <motion.div className="absolute inset-0" style={{ clipPath: out }}>
          <img src={img(steps[i].image)} alt="" className="absolute inset-0 h-full w-full object-contain" />
        </motion.div>
      </motion.div>
      <motion.span className="absolute inset-y-0 w-[3px] bg-volt" style={{ left: edge, opacity: edgeOn }} />
    </>
  );
}

export function Approach() {
  const { to } = useScrollTo();
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const tilt = useTransform(p, [0, 1], [-5, 5]);
  useMotionValueEvent(p, "change", (v) => setOn(Math.max(0, Math.min(N - 1, Math.floor(v * N)))));

  const jump = (i: number) => {
    const el = ref.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    to(top + ((i + 0.5) / N) * (el.offsetHeight - innerHeight));
  };

  return (
    <section id="approach" tabIndex={-1} className="relative bg-coal outline-none">
      <div className="gutter pb-[4vw] pt-[clamp(100px,11vw,190px)]">
        <MaskLines className="display text-[9.6vw]" lines={["Think different.", "Create better.", "Perform stronger."]} lineClass={(i) => ["", "md:text-center", "md:text-right"][i]} />
      </div>
      <div ref={ref} style={{ height: `${N * 90 + 60}vh` }} className="relative">
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
          <div aria-hidden className="absolute left-1/2 top-[44%] h-[90svh] w-[90svh] -translate-x-1/2 -translate-y-1/2" style={{ background: "radial-gradient(closest-side, rgba(7,59,255,.36), rgba(7,59,255,.2) 35%, rgba(7,59,255,.06) 70%, rgba(7,59,255,0))" }} />
          <motion.div aria-hidden className="absolute left-1/2 top-[8svh] aspect-[15/14] w-[min(112vw,56svh)] -translate-x-1/2 md:top-[3svh] md:h-[82svh] md:w-auto" style={{ rotate: tilt }}>
            {steps.map((s, i) => <State key={s.title} i={i} p={p} />)}
          </motion.div>

          <div className="gutter relative mt-auto grid items-end gap-5 pb-8 md:grid-cols-12 md:pb-10">
            <h3 className="display relative overflow-hidden py-[0.08em] text-[15.5vw] md:col-span-8 md:text-[9.6vw]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={on} className="block whitespace-nowrap" initial={{ y: "115%" }} animate={{ y: "0%" }} exit={{ y: "-115%" }} transition={{ duration: 0.75, ease }}>{steps[on].title}</motion.span>
              </AnimatePresence>
            </h3>
            <div className="min-h-[7.5em] md:col-span-4 md:min-h-0 md:pb-[1.4vw]">
              <motion.p key={on} className="body-lg max-w-[26em]" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>{steps[on].text}</motion.p>
            </div>
            <div className="relative md:col-span-12 md:mt-3">
              <div className="h-[2px] w-full bg-white/20"><motion.div className="h-full bg-volt" style={{ width: bar }} /></div>
              <ol className="grid grid-cols-5">
                {steps.map((s, i) => (
                  <li key={s.title}>
                    <button onClick={() => jump(i)} aria-current={on === i ? "step" : undefined} className={`flex min-h-12 w-full items-center text-left text-[14px] tracking-[-0.02em] transition-colors duration-300 md:text-[17px] ${i <= on ? "text-white" : "text-ash hover:text-white"}`}>
                      <span className="tabular-nums">0{i + 1}</span><span className="hidden md:inline">&nbsp;– {s.title}</span><span className="sr-only md:hidden"> {s.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
