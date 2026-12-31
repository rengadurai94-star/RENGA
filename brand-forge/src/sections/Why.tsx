import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { FadeUp } from "../components/Reveal";
import { img, reasons } from "../data/site";

function Reason({ r, i }: { r: (typeof reasons)[number]; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const flip = i % 2 === 1;
  const a = useTransform(p, [0, 0.5, 1], [flip ? "7%" : "-7%", "0%", flip ? "-5%" : "5%"]);
  const b = useTransform(p, [0, 0.5, 1], [flip ? "-7%" : "7%", "0%", flip ? "5%" : "-5%"]);
  const rot = useTransform(p, [0, 1], [flip ? 26 : -26, flip ? -18 : 18]);
  const oy = useTransform(p, [0, 1], ["22%", "-22%"]);
  return (
    <li ref={ref} className="relative py-[17vw] md:py-[4.6vw]">
      <motion.p className={`display text-[11vw] md:text-[10.4vw] ${flip ? "md:text-right" : ""}`} style={{ x: a }}>{r.a}</motion.p>
      <motion.img src={img(r.image)} alt="" loading="lazy" decoding="async" className={`pointer-events-none absolute -top-[17vw] z-10 w-[42vw] md:-top-[3.4vw] md:left-[var(--at)] md:w-[24vw] ${flip ? "left-0" : "right-0 md:right-auto"}`} style={{ rotate: rot, y: oy, ["--at" as string]: `${r.left}%` }} />
      <motion.p className={`display relative z-20 text-[11vw] md:text-[10.4vw] ${flip ? "" : "text-right"}`} style={{ x: b }}>{r.b}</motion.p>
      <FadeUp className={`relative z-20 mt-8 max-w-[25rem] md:mt-4 ${flip ? "md:ml-auto" : ""}`}><p className="body-lg text-[#b5b5b5]">{r.text}</p></FadeUp>
    </li>
  );
}

export function Why() {
  return (
    <section id="why" tabIndex={-1} className="gutter relative overflow-x-clip pb-[10vw] pt-[clamp(100px,11vw,190px)] outline-none">
      <FadeUp><h2 className="max-w-[17em] text-[clamp(26px,3vw,52px)] font-medium leading-[1.02] tracking-[-0.05em]">Why Brand Forge? Because loud without a reason is only volume. This is what we put behind it.</h2></FadeUp>
      <ul className="mt-[12vw] md:mt-[5vw]">{reasons.map((r, i) => <Reason key={r.b} r={r} i={i} />)}</ul>
    </section>
  );
}
