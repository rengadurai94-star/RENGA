import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Label } from "../components/Label";
import { FadeUp, LitWord, MaskImage } from "../components/Reveal";
import { img } from "../data/site";

export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const w = useTransform(scrollYProgress, [0, 0.5], ["0em", "1.5em"]);
  const w2 = useTransform(scrollYProgress, [0.36, 0.7], ["0em", "1.05em"]);
  const at = (i: number): [number, number] => [i * 0.12, i * 0.12 + 0.16];

  return (
    <section id="intro" tabIndex={-1} className="gutter relative pb-[12vw] pt-[clamp(110px,15vw,240px)] outline-none">
      <h2 className="sr-only">Creativity is our tool. Impact is our craft.</h2>
      <div ref={ref} aria-hidden className="display whitespace-nowrap text-[11.2vw] md:text-[9.4vw]">
        <p><LitWord progress={scrollYProgress} at={at(0)}>Creativity</LitWord></p>
        <p className="flex items-center gap-x-[0.2em] md:justify-end">
          <LitWord progress={scrollYProgress} at={at(1)}>is our</LitWord>
          <motion.span className="inline-block h-[0.72em] overflow-hidden" style={{ width: w }}>
            <img src={img("i_anvil")} alt="" className="h-full w-[1.5em] max-w-none object-cover" />
          </motion.span>
          <LitWord progress={scrollYProgress} at={at(2)}>tool.</LitWord>
        </p>
        <p className="mt-[0.28em] flex items-center gap-x-[0.2em] md:pl-[1.32em]">
          <LitWord progress={scrollYProgress} at={at(3.4)}>Impact</LitWord>
          <motion.span className="inline-block h-[0.8em]" style={{ width: w2 }}>
            <img src={img("o_bolt")} alt="" className="-mt-[0.12em] h-[1.05em] w-[1.05em] max-w-none object-contain" />
          </motion.span>
          <LitWord progress={scrollYProgress} at={at(4.4)}>is our</LitWord>
        </p>
        <p className="md:pl-[1.32em]"><LitWord progress={scrollYProgress} at={at(5.4)}>craft.</LitWord></p>
      </div>

      <div className="mt-[14vw] grid grid-cols-12 gap-x-4 gap-y-12 md:mt-[9vw] md:gap-x-6">
        <MaskImage src={img("i_type")} alt="Rows of metal type sorts; one row, in blue, spells the word noise" ratio="15/17" drift={-30} className="col-span-10 md:col-span-5" />
        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <FadeUp className="grid gap-6 md:grid-cols-6">
            <Label className="md:col-span-2 md:pt-1.5">Who we are</Label>
            <div className="md:col-span-4">
              <p className="mb-6 text-[clamp(24px,2.3vw,38px)] font-medium leading-[1.06] tracking-[-0.045em]">Brand Forge is a creative agency for businesses that would rather be remembered than merely seen.</p>
              <p className="body-lg text-ash">We help you find a distinctive identity, then carry it through everything people touch: the name, the mark, the campaign, the feed, the site. Strategy and craft under one roof, so the connection you build with people is a real one.</p>
            </div>
          </FadeUp>
          <MaskImage src={img("i_anvil")} alt="Close view of a chrome hammer resting on an iron anvil" ratio="15/11" drift={50} className="mt-16 md:mt-[9vw] md:-mr-[clamp(18px,2.8vw,56px)]" />
        </div>
        <MaskImage src={img("i_marks")} alt="A receding row of white brand marks with a single blue one among them" ratio="1/1" drift={30} className="col-span-7 col-start-6 md:col-span-3 md:col-start-3 md:-mt-[13vw]" />
      </div>
    </section>
  );
}
