import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { MaskLines, onEnter, unmask } from "../components/Reveal";
import { ProjectViewer } from "../components/ProjectViewer";
import { SliceImage } from "../components/SliceImage";
import { img, projects, type Project } from "../data/site";

function Tile({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [p.drift, -p.drift]);
  const full = p.className.includes("col-span-12");
  return (
    <motion.div ref={ref} style={{ y }} className={p.className} {...onEnter}>
      <button onClick={onOpen} data-cursor="View project" className="group block w-full text-left">
        <motion.span className="relative block overflow-hidden bg-coal" style={{ aspectRatio: p.ratio }} variants={unmask}>
          <SliceImage src={img(p.image)} alt={`${p.title}: ${p.category}`} />
        </motion.span>
        <span className={`flex items-start justify-between gap-4 pt-4 ${full ? "px-[clamp(18px,2.8vw,56px)]" : ""}`}>
          <span>
            <span className="block text-[clamp(26px,2.5vw,42px)] font-bold uppercase leading-[0.92] tracking-[-0.06em] transition-transform duration-700 ease-forge group-hover:translate-x-3">{p.title}</span>
            <span className="mt-1.5 block text-[16px] tracking-[-0.015em] text-ash">{p.category}</span>
          </span>
          <span className="pt-0.5 text-[16px] tabular-nums tracking-[-0.015em] text-ash">{p.year}</span>
        </span>
      </button>
    </motion.div>
  );
}

export function Work() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="work" tabIndex={-1} className="gutter relative overflow-x-clip pb-[14vw] pt-[clamp(110px,13vw,220px)] outline-none">
      <MaskLines className="display text-[17vw] md:text-[16.4vw]" lines={["Made to", "stand out."]} lineClass={(i) => (i ? "text-right" : "")} />
      <div className="mt-[14vw] grid gap-x-4 gap-y-16 md:mt-[8vw] md:grid-cols-12 md:gap-x-6 md:gap-y-[8vw]">
        {projects.map((p, i) => <Tile key={p.id} p={p} onOpen={() => setOpen(i)} />)}
      </div>
      <ProjectViewer index={open} onChange={setOpen} />
    </section>
  );
}
