import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, useState, type ReactNode } from 'react'
import { BELIEFS } from '../data/site'

const point = <span className="ml-[0.055em] inline-block size-[0.17em] rounded-full bg-gold" />

/** The word demonstrates itself: plain, heaviest possible, and no two letters alike. */
const WORDS: ReactNode[] = [
  <span key="real" className="text-[min(31vw,43svh)] tracking-[-0.05em]" style={{ fontVariationSettings: "'wght' 680, 'wdth' 100" }}>
    Real{point}
  </span>,
  <span key="bold" className="text-[min(23.4vw,43svh)] tracking-[-0.055em]" style={{ fontVariationSettings: "'wght' 900, 'wdth' 125" }}>
    Bold{point}
  </span>,
  <span key="different" className="text-[min(16.4vw,43svh)] tracking-[-0.03em]">
    {[
      [900, 125, 0],
      [100, 100, 0],
      [900, 62, 0],
      [300, 125, 0],
      [900, 100, 180],
      [100, 62, 0],
      [900, 118, 0],
      [200, 90, 0],
      [900, 70, 0],
    ].map(([wght, wdth, turn], i) => (
      <span key={i} className={`inline-block ${turn ? 'origin-[50%_48.4%] text-gold' : ''}`} style={{ fontVariationSettings: `'wght' ${wght}, 'wdth' ${wdth}`, rotate: `${turn}deg` }}>
        {'different'[i]}
      </span>
    ))}
    {point}
  </span>,
]

function Panel({ index, progress, tone }: { index: number; progress: MotionValue<number>; tone: string }) {
  const belief = BELIEFS[index]
  const start = 0.04 + (index - 1) * 0.42
  const edge = useTransform(progress, [start, start + 0.3], index === 0 ? [0, 0] : [100, 0], { ease: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) })
  const clipPath = useMotionTemplate`inset(${edge}% 0% 0% 0%)`
  return (
    <motion.div className={`absolute inset-0 ${tone}`} style={{ clipPath }}>
      <div aria-hidden className="display absolute inset-x-gutter top-[19svh] leading-[0.76] lg:top-[13svh]">
        <span className="block text-[min(31vw,43svh)] tracking-[-0.05em]" style={{ fontVariationSettings: "'wght' 680, 'wdth' 100" }}>
          Be
        </span>
        <span className="block whitespace-nowrap lg:pt-[1svh]">{WORDS[index]}</span>
      </div>
      <div className="absolute right-gutter bottom-[7svh] left-gutter lg:top-[14svh] lg:bottom-auto lg:left-auto lg:w-[25rem]">
        <p className="barred font-bold">{belief.topic}</p>
        <p className="mt-4 text-[clamp(1.25rem,1.7vw,1.6rem)] leading-[1.24] font-medium tracking-[-0.015em]">{belief.text}</p>
      </div>
    </motion.div>
  )
}

/** One fixed BE; the ground underneath it changes. */
export function Philosophy() {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const [surface, setSurface] = useState<'black' | 'white'>('black')
  useMotionValueEvent(scrollYProgress, 'change', (p) => setSurface(p > 0.31 && p < 0.73 ? 'white' : 'black'))

  return (
    <section id="philosophy" ref={section} data-surface={surface} className="relative h-[380svh] bg-black" aria-labelledby="philosophy-title">
      <h2 id="philosophy-title" className="sr-only">
        Be real. Be bold. Be different.
      </h2>
      <div className="sticky top-0 h-svh overflow-hidden">
        <Panel index={0} progress={scrollYProgress} tone="bg-black text-white" />
        <Panel index={1} progress={scrollYProgress} tone="bg-white text-black" />
        <Panel index={2} progress={scrollYProgress} tone="bg-black text-white" />
      </div>
    </section>
  )
}
