import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'
import { Dot } from '../components/Dot'
import { Line } from '../components/Headline'
import { PROCESS } from '../data/site'
import { FORGE, useDesktop } from '../lib/motion'
import { scrollToY } from '../lib/scroll'

const R = 440
const STEP = 360 / PROCESS.length
const LAST = PROCESS.length - 1
const on = (deg: number, r: number) => [500 + r * Math.cos((deg * Math.PI) / 180), 500 + r * Math.sin((deg * Math.PI) / 180)]

/** Repeat, repeated: slices of the same word fading as it comes round again. */
function Repeat() {
  return (
    <motion.span className="relative block" initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
      <Line delay={0.24}>
        Repeat
        <Dot />
      </Line>
      {[0.5, 0.3, 0.16].map((slice, i) => (
        <span key={slice} aria-hidden className="block overflow-hidden" style={{ height: `${slice}em`, opacity: 0.55 - i * 0.16 }}>
          <motion.span className="block" style={{ marginTop: `${slice - 0.8}em` }} variants={{ hidden: { y: '-105%' }, shown: { y: '0%' } }} transition={{ duration: 1.1, ease: FORGE, delay: 0.7 + i * 0.12 }}>
            Repeat
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

/** The five stages sit on a wheel, because the fifth leads back to the first. */
export function Process() {
  const track = useRef<HTMLDivElement>(null)
  const desktop = useDesktop()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  const rest = desktop ? 0 : -90 // the marker sits at 3 o'clock on desktop, 12 on phones
  const turn = useTransform(smooth, (p) => rest - Math.min(p / 0.92, 1) * LAST * STEP)
  const travelled = useTransform(smooth, (p) => Math.min(p / 0.92, 1) * (LAST / PROCESS.length))
  const stage = PROCESS[active]

  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(Math.min(LAST, Math.round((p / 0.92) * LAST))))

  const visit = (i: number) => {
    const el = track.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + (i / LAST) * 0.92 * (el.offsetHeight - window.innerHeight))
  }

  return (
    <section id="process" data-surface="black" className="relative bg-coal" aria-labelledby="process-title">
      <h2 id="process-title" className="display overflow-hidden px-gutter pt-[18vh] text-[15.2vw] lg:text-[13.4vw]">
        <span className="sr-only">Think. Create. Execute. Repeat.</span>
        <span aria-hidden>
          <Line>
            Think
            <Dot />
          </Line>
          <Line delay={0.08} className="lg:ml-[13.5vw]">
            Create
            <Dot />
          </Line>
          <Line delay={0.16}>
            Execute
            <Dot />
          </Line>
          <Repeat />
        </span>
      </h2>

      <div ref={track} className="h-[440svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div className="absolute bottom-[-38%] left-1/2 aspect-square h-[88svh] -translate-x-1/2 lg:top-1/2 lg:bottom-auto lg:left-[-34svh] lg:h-[124svh] lg:translate-x-0 lg:-translate-y-1/2">
            <motion.svg viewBox="0 0 1000 1000" className="size-full overflow-visible" style={{ rotate: turn }} aria-hidden>
              <circle cx="500" cy="500" r={R} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="2" />
              {Array.from({ length: 120 }, (_, i) => {
                const [x1, y1] = on(i * 3, R - 10)
                const [x2, y2] = on(i * 3, R - (i % 24 === 0 ? 46 : 22))
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={i % 24 === 0 ? 1 : 0.28} strokeWidth={i % 24 === 0 ? 5 : 2} />
              })}
              <motion.circle cx="500" cy="500" r={R} fill="none" stroke="#ffc43d" strokeWidth="7" style={{ pathLength: travelled }} />
              {PROCESS.map((s, i) => {
                const [x, y] = on(i * STEP, R - 92)
                return (
                  <text key={s.name} x={x} y={y} transform={`rotate(${i * STEP - rest} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fontSize="66" fontWeight="800" className={`transition-[fill] duration-500 ${i === active ? 'fill-gold' : 'fill-white/25'}`}>
                    {i + 1}
                  </text>
                )
              })}
            </motion.svg>
            {/* the logo's dot rides the rim and never moves: the work comes to it */}
            <span aria-hidden className="absolute top-[6%] left-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold lg:top-1/2 lg:left-[94%] lg:size-14" />
          </div>

          <div className="absolute inset-x-gutter top-[13svh] lg:top-1/2 lg:right-gutter lg:left-[calc(82.5svh+5vw)] lg:-translate-y-1/2">
            <div className="relative h-[0.95em] overflow-hidden text-[min(14vw,6.5rem)] lg:text-[clamp(4rem,min(8.6vw,calc((100vw-82.5svh)/6.6)),11rem)]">
              <AnimatePresence initial={false}>
                <motion.h3 key={stage.name} className="display absolute inset-x-0 top-0 pt-[0.05em] whitespace-nowrap" initial={{ y: '105%', fontStretch: '62%' }} animate={{ y: '0%', fontStretch: '100%' }} exit={{ y: '-105%' }} transition={{ duration: 0.8, ease: FORGE }}>
                  {stage.name}
                </motion.h3>
              </AnimatePresence>
            </div>
            <motion.div key={stage.name} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: FORGE, delay: 0.08 }}>
              <p className="mt-4 max-w-[38ch] text-[clamp(1.15rem,1.6vw,1.5rem)] leading-[1.3] font-medium lg:mt-6">{stage.text}</p>
              <p className="mt-3 text-ash">{stage.output.join(', ')}</p>
            </motion.div>
            <ol className="mt-7 flex gap-2 lg:mt-12" aria-label="Process stages">
              {PROCESS.map((s, i) => (
                <li key={s.name} className="flex-1">
                  <button type="button" onClick={() => visit(i)} aria-current={i === active ? 'step' : undefined} className="group block min-h-11 w-full text-left">
                    <span className={`block h-[3px] origin-left transition-[background-color,transform] duration-500 ${i <= active ? 'bg-gold' : 'bg-white/25 group-hover:bg-white'}`} />
                    <span className={`mt-3 hidden text-[0.9375rem] font-semibold transition-colors lg:block ${i === active ? 'text-white' : 'text-ash group-hover:text-white'}`}>{s.name}</span>
                    <span className="sr-only lg:hidden">{s.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
