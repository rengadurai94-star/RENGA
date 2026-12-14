import StackChapter from "./StackChapter";
import ArtImage from "./ArtImage";
import type { Space } from "@/content/site";

const INK = "18,16,14";

const SCRIMS: Record<Space["align"], string> = {
  "bottom-left": `linear-gradient(to top, rgba(${INK},.66) 0%, rgba(${INK},.28) 34%, rgba(${INK},0) 60%), linear-gradient(to right, rgba(${INK},.34) 0%, rgba(${INK},0) 55%), linear-gradient(to bottom, rgba(${INK},.32) 0%, rgba(${INK},0) 16%)`,
  "bottom-right": `linear-gradient(to top, rgba(${INK},.66) 0%, rgba(${INK},.28) 34%, rgba(${INK},0) 60%), linear-gradient(to left, rgba(${INK},.34) 0%, rgba(${INK},0) 55%), linear-gradient(to bottom, rgba(${INK},.32) 0%, rgba(${INK},0) 16%)`,
  "top-left": `linear-gradient(to bottom, rgba(${INK},.62) 0%, rgba(${INK},.26) 36%, rgba(${INK},0) 62%), linear-gradient(to right, rgba(${INK},.34) 0%, rgba(${INK},0) 55%)`,
  "top-right": `linear-gradient(to bottom, rgba(${INK},.62) 0%, rgba(${INK},.26) 36%, rgba(${INK},0) 62%), linear-gradient(to left, rgba(${INK},.34) 0%, rgba(${INK},0) 55%)`,
  center: `radial-gradient(ellipse 70% 60% at 50% 52%, rgba(${INK},.5) 0%, rgba(${INK},.22) 55%, rgba(${INK},.08) 100%), linear-gradient(to bottom, rgba(${INK},.3) 0%, rgba(${INK},0) 16%)`,
};

const POSITION: Record<Space["align"], string> = {
  "bottom-left": "left-[var(--gutter)] bottom-[calc(var(--chrome)+9vh)] items-start text-left",
  "bottom-right": "right-[var(--gutter)] lg:right-[calc(var(--gutter)+4.5rem)] bottom-[calc(var(--chrome)+9vh)] items-end text-right",
  "top-left": "left-[var(--gutter)] top-[calc(4.5rem+8vh)] items-start text-left",
  "top-right": "right-[var(--gutter)] lg:right-[calc(var(--gutter)+4.5rem)] top-[calc(4.5rem+8vh)] items-end text-right",
  center: "inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 items-center text-center",
};

export default function SpaceChapter({ space }: { space: Space }) {
  const right = space.align.endsWith("right");
  const center = space.align === "center";
  return (
    <StackChapter
      id={space.id}
      label={space.title}
      media={<ArtImage image={space.image} />}
      scrim={SCRIMS[space.align]}
    >
      <div className={`absolute flex max-w-[calc(100vw-2*var(--gutter))] flex-col text-bone ${POSITION[space.align]}`}>
        <div className={`mb-5 flex items-center gap-4 md:mb-7 ${right ? "flex-row-reverse" : ""}`}>
          <span data-reveal="fade" className="eyebrow num">
            {space.index}
          </span>
          <span data-reveal="rule" className="block h-px w-12 bg-bone/70 md:w-20" style={right ? { transformOrigin: "right center" } : undefined} />
          <span data-reveal="fade" className="eyebrow text-bone/80">
            The House
          </span>
        </div>
        <h2
          data-reveal="lines"
          className="display text-[clamp(3.3rem,10.4vw,11.5rem)] [text-shadow:0_2px_40px_rgba(0,0,0,0.12)]"
        >
          {space.lines.map((line) => (
            <span key={line} className="line-mask">
              <span>{line}</span>
            </span>
          ))}
        </h2>
        <div
          className={`mt-6 flex flex-col gap-4 md:mt-9 md:gap-5 ${center ? "items-center" : right ? "items-end" : "items-start"}`}
        >
          <p data-reveal="fade" className="max-w-[34ch] text-[0.95rem] leading-relaxed text-bone/90 md:text-[1.05rem]">
            {space.caption}
          </p>
          <ul data-reveal="fade" className={`micro flex flex-wrap gap-x-3 gap-y-1 text-bone/70 ${right ? "justify-end" : center ? "justify-center" : ""}`}>
            {space.materials.map((m, i) => (
              <li key={m} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden className="block h-[3px] w-[3px] rounded-full bg-bone/50" />}
                {m}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </StackChapter>
  );
}
