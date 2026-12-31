import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "../components/Button";
import { ease } from "../components/Reveal";
import { Sparks, type SparksHandle } from "../components/Sparks";
import { img, site } from "../data/site";
import { clang } from "../lib/clang";
import { useScrollTo } from "../lib/scroll";

const REST = 11; // hammer angle when raised, in degrees
/** Where the hammer meets the mark, as a fraction of the 2600x2000 render. */
const HIT = { x: 0.446, y: 0.387 };

/** A headline line whose letters rattle when `hit` changes, nearest the anvil first. */
function Line({ text, hit, delay, className = "" }: { text: string; hit: number; delay: number; className?: string }) {
  const still = useReducedMotion();
  return (
    <span className={`-my-[0.1em] block overflow-hidden whitespace-nowrap py-[0.1em] pr-[0.07em] ${className}`}>
      <motion.span className="inline-block" initial={{ y: "115%", rotate: 3 }} animate={{ y: "0%", rotate: 0 }} transition={{ duration: 1.2, ease, delay }}>
        {[...text].map((c, i) => (
          <motion.span key={`${i}-${hit}`} className="inline-block whitespace-pre" aria-hidden
            animate={hit && !still ? { y: [0, -0.11, 0.07, -0.04, 0.02, 0].map((v) => `${v * (i % 2 ? -1 : 1)}em`), rotate: [0, i % 2 ? 4 : -4, i % 2 ? -2 : 2, 0] } : undefined}
            transition={{ duration: 0.65, delay: Math.abs(i - 3) * 0.022, ease: "easeOut" }}>
            {c}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const { to } = useScrollTo();
  const still = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const anvil = useRef<HTMLImageElement>(null);
  const sparks = useRef<SparksHandle>(null);
  const busy = useRef(false);
  const [hit, setHit] = useState(0);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const swing = useMotionValue(REST);
  const shake = useMotionValue(0);
  const heat = useMotionValue(0);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  const { scrollYProgress: p } = useScroll({ target: root, offset: ["start start", "end start"] });
  const objY = useTransform(p, [0, 1], ["0%", "16%"]);
  const backY = useTransform(p, [0, 1], ["0%", "45%"]);
  const frontY = useTransform(p, [0, 1], ["0%", "-30%"]);
  const glowX = useTransform(mx, (v) => v * -46), glowY = useTransform(my, (v) => v * -30);
  const ax = useTransform(mx, (v) => v * 16), ay = useTransform(my, (v) => v * 10);
  const hx = useTransform(mx, (v) => v * 30), hy = useTransform(my, (v) => v * 20);
  const tiltX = useTransform(my, (v) => v * -3), tiltY = useTransform(mx, (v) => v * 5);
  const textX = useTransform(mx, (v) => v * -10);

  const strike = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    if (!still) {
      await animate(swing, REST + 9, { duration: 0.22, ease: "easeOut" });
      await animate(swing, 0, { duration: 0.1, ease: "easeIn" });
    }
    const a = anvil.current?.getBoundingClientRect(), r = root.current?.getBoundingClientRect();
    if (a && r && !still) sparks.current?.burst(a.left - r.left + a.width * HIT.x, a.top - r.top + a.height * HIT.y);
    if (soundRef.current) clang();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(30);
    setHit((h) => h + 1);
    animate(heat, [1, 0], { duration: 0.9, ease: "easeOut" });
    if (!still) {
      animate(shake, [0, 9, -6, 3, 0], { duration: 0.32 });
      await animate(swing, REST, { type: "spring", stiffness: 90, damping: 11 });
    }
    busy.current = false;
  }, [heat, shake, still, swing]);

  useEffect(() => { const t = setTimeout(strike, 1500); return () => clearTimeout(t); }, [strike]);

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    mx.set(e.clientX / innerWidth - 0.5);
    my.set(e.clientY / innerHeight - 0.5);
  };

  // The render is 1.3:1 and hangs off this frame; its anvil sits 42% from the left edge.
  const frame = "absolute aspect-[1.3] h-[66svh] top-[23svh] left-[56vw] -translate-x-[41%] md:h-[62svh] md:top-[30svh] wide:h-[112svh] wide:top-[-3svh] wide:left-[63vw] wide:-translate-x-[42%]";

  return (
    <section ref={root} id="top" tabIndex={-1} onPointerMove={move} className="relative h-[100svh] min-h-[620px] overflow-hidden outline-none wide:min-h-[680px]">
      <motion.div aria-hidden className="absolute inset-0" style={{ x: glowX, y: glowY }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8, delay: 0.2 }}>
        <div className="absolute left-[-10%] top-[-6%] h-[112%] w-[92%] wide:left-[14%] wide:w-[72%]" style={{ background: "radial-gradient(50% 50% at 50% 50%, #073bff 0%, #0631d6 26%, rgba(6,36,150,.62) 52%, rgba(5,14,54,.3) 76%, transparent 100%)" }} />
      </motion.div>

      <h1 className="sr-only">We forge brands that make noise.</h1>

      <motion.div aria-hidden className="gutter absolute inset-x-0 top-[13svh] z-10 wide:top-[12svh]" style={{ y: backY }}>
        <motion.p className="display text-[14.6vw] wide:text-[min(10.6vw,20svh)]" style={{ x: textX }}>
          <Line text="We forge" hit={hit} delay={0.15} />
          <Line text="brands that" hit={hit} delay={0.24} />
        </motion.p>
      </motion.div>

      <motion.div className="pointer-events-none absolute inset-0 z-20 [perspective:1400px]" style={{ y: objY }}>
        <motion.div className={frame} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.35 }}>
          <motion.div className="absolute inset-0" style={{ rotateX: tiltX, rotateY: tiltY }} initial={{ y: "14%" }} animate={{ y: 0 }} transition={{ duration: 1.3, ease, delay: 0.35 }}>
            <motion.div className="absolute inset-0" style={{ y: shake }}>
              <motion.div className="absolute inset-0" style={{ x: ax, y: ay }}>
                <img ref={anvil} src={img("hero_anvil")} alt="The Brand Forge mark in glowing blue, standing on a chrome and iron anvil" width={2080} height={1600} fetchPriority="high" className="absolute inset-0 h-full w-full max-w-none" />
                <motion.div aria-hidden className="absolute aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${HIT.x * 100}%`, top: `${HIT.y * 100}%`, opacity: heat, background: "radial-gradient(closest-side, #fff 0%, rgba(120,150,255,.75) 18%, rgba(7,59,255,.45) 46%, transparent 100%)" }} />
              </motion.div>
              <motion.div className="absolute inset-0" style={{ x: hx, y: hy }}>
                <motion.img src={img("hero_hammer")} alt="" width={2080} height={1600} fetchPriority="high" className="absolute inset-0 h-full w-full max-w-none" style={{ rotate: swing, transformOrigin: "93% 22%" }} />
              </motion.div>
            </motion.div>
          </motion.div>
          <button onClick={strike} data-cursor="Strike" aria-label="Strike the anvil" className="pointer-events-auto absolute left-[24%] top-[14%] h-[70%] w-[36%] cursor-pointer focus-visible:outline-offset-[-8px]" />
          {hit > 0 && !still && [0, 1, 2].map((k) => (
            <motion.span key={`${hit}-${k}`} aria-hidden className="absolute aspect-square w-[120%] rounded-full border-2 border-white" style={{ left: `${HIT.x * 100}%`, top: `${HIT.y * 100}%`, x: "-50%", y: "-50%" }}
              initial={{ scale: 0.05, opacity: 0.9 }} animate={{ scale: 1 + k * 0.25, opacity: 0 }} transition={{ duration: 1.1, delay: k * 0.09, ease: "easeOut" }} />
          ))}
        </motion.div>
      </motion.div>

      <Sparks ref={sparks} className="pointer-events-none absolute inset-0 z-30 h-full w-full" />

      <motion.div className="gutter pointer-events-none absolute inset-x-0 bottom-0 z-40 pb-5 wide:pb-6" style={{ y: frontY }}>
        <div className="flex flex-col gap-6 wide:gap-0">
          <motion.div className="pointer-events-auto order-2 max-w-[19rem] wide:order-1 wide:mb-[4svh] wide:max-w-[22rem]" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.8 }}>
            <p className="body-lg mb-6 hidden font-medium !leading-[1.22] sm:block">{site.philosophy}</p>
            <Button onClick={() => to("work")}>Explore our work</Button>
          </motion.div>
          <motion.p aria-hidden className="display order-1 -mr-[0.07em] self-end text-[14.6vw] wide:order-2 wide:text-[min(10.6vw,20svh)]" style={{ x: textX }}>
            <Line text="make noise." hit={hit} delay={0.45} />
          </motion.p>
        </div>
        <motion.div className="pointer-events-auto mt-5 flex items-center justify-between wide:mt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }}>
          <button onClick={() => to("intro")} className="micro group flex items-center gap-2 py-2">
            <span className="h-4 w-4 overflow-hidden"><motion.span className="block" animate={still ? undefined : { y: ["-110%", "0%", "0%", "110%"] }} transition={{ duration: 2.2, repeat: Infinity, times: [0, 0.3, 0.7, 1] }}><ArrowDown className="h-4 w-4" /></motion.span></span>
            Scroll
          </button>
          <button onClick={() => { const on = !sound; setSound(on); soundRef.current = on; if (on) strike(); }} aria-pressed={sound} className="micro flex items-center gap-2 py-2">
            {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />} {sound ? "Noise on" : "Noise off"}
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
