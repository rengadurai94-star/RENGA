import { AnimatePresence, motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import { ServiceName } from '../components/ServiceName'
import { ServiceStage } from '../components/ServiceStage'
import { SERVICES } from '../data/site'
import { FORGE, PRESS, useDesktop, usePageScroll } from '../lib/motion'

/** The headline finishes changing weight just before its full stop starts to open. */
const SETTLE = [0.14, 0.52]

/** The headline exists twice, white on black and black on gold. The full stop opens to swap them. */
function Title({ idea, impact, dotRef, dot }: { idea: MotionValue<string>; impact: MotionValue<string>; dotRef?: React.Ref<HTMLSpanElement>; dot: string }) {
  return (
    <span className="display absolute inset-x-gutter top-1/2 block -translate-y-1/2 text-[15.4vw] leading-[0.86] lg:text-[min(15.2vw,29svh)]">
      <motion.span className="block whitespace-nowrap" style={{ fontVariationSettings: idea }}>
        Ideas
      </motion.span>
      <motion.span className="flex items-baseline justify-end whitespace-nowrap lg:justify-start" style={{ fontVariationSettings: impact }}>
        <span className="mr-[0.3em] text-[0.3em] tracking-[-0.03em]">into</span>
        impact
        <span ref={dotRef} className={`ml-[0.055em] inline-block size-[0.17em] rounded-full ${dot}`} />
      </motion.span>
    </span>
  )
}

function Opening() {
  const section = useRef<HTMLDivElement>(null)
  const point = useRef<HTMLSpanElement>(null)
  const [surface, setSurface] = useState<'black' | 'gold'>('black')
  const [origin, setOrigin] = useState({ x: 50, y: 60, r: 1 })
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const { scrollYProgress: arriving } = useScroll({ target: section, offset: ['start end', 'end end'] })

  // measure the full stop so the gold always grows out of it
  const measure = useCallback(() => {
    const box = point.current?.getBoundingClientRect()
    const frame = point.current?.closest('[data-frame]')?.getBoundingClientRect()
    if (!box || !frame) return
    const next = { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2, r: box.width / 2 }
    setOrigin((now) => (Math.abs(now.x - next.x) + Math.abs(now.y - next.y) + Math.abs(now.r - next.r) < 0.5 ? now : next))
  }, [])

  const thin = useTransform(arriving, SETTLE, [800, 120])
  const heavy = useTransform(arriving, SETTLE, [120, 900])
  const narrow = useTransform(arriving, SETTLE, [112, 70])
  const wide = useTransform(arriving, SETTLE, [62, 112])
  const idea = useMotionTemplate`'wght' ${thin}, 'wdth' ${narrow}`
  const impact = useMotionTemplate`'wght' ${heavy}, 'wdth' ${wide}`
  const grow = useTransform(scrollYProgress, [0.12, 0.85], [0, 1], { ease: (t) => t * t * t })
  const radius = useTransform(grow, (g) => (g === 0 ? 0 : origin.r + g * Math.hypot(window.innerWidth, window.innerHeight) * 1.05))
  const clipPath = useMotionTemplate`circle(${radius}px at ${origin.x}px ${origin.y}px)`

  useMotionValueEvent(arriving, 'change', () => requestAnimationFrame(measure))
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setSurface(p > 0.78 ? 'gold' : 'black')
  })

  return (
    <div ref={section} data-surface={surface} className="h-[210svh]">
      <div data-frame className="sticky top-0 h-svh overflow-hidden bg-black">
        <h2 id="services-title" className="sr-only">
          Ideas into impact.
        </h2>
        <div aria-hidden className="absolute inset-0 text-white">
          <Title idea={idea} impact={impact} dotRef={point} dot="bg-gold" />
        </div>
        <motion.div aria-hidden className="absolute inset-0 bg-gold text-black" style={{ clipPath }}>
          <Title idea={idea} impact={impact} dot="bg-gold" />
        </motion.div>
      </div>
    </div>
  )
}

export function Services() {
  const desktop = useDesktop()
  const [active, setActive] = useState(0)
  const rows = useRef<(HTMLLIElement | null)[]>([])
  const service = SERVICES[active]

  // whichever name crosses the middle of the screen takes the stage
  usePageScroll(() => {
    const middle = window.innerHeight * 0.5
    let best = -1
    let nearest = Infinity
    rows.current.forEach((row, i) => {
      if (!row) return
      const box = row.getBoundingClientRect()
      const distance = Math.abs((box.top + Math.min(box.height, 220) / 2) - middle)
      if (distance < nearest) [best, nearest] = [i, distance]
    })
    if (desktop && best >= 0 && nearest < window.innerHeight * 0.6) setActive(best)
  })

  return (
    <section id="services" aria-labelledby="services-title" className="relative">
      <Opening />
      <div data-surface="gold" className="relative bg-gold px-gutter pt-[4vh] pb-[16vh] text-black lg:grid lg:grid-cols-12 lg:gap-x-6 lg:pt-[12vh] lg:pb-[8vh]">
        <ul className="lg:col-span-8 lg:pb-[24vh]">
          {SERVICES.map((item, i) => {
            const on = i === active
            return (
              <li key={item.id} ref={(el) => void (rows.current[i] = el)} className="border-black/20 max-lg:border-t-2 lg:mb-[2.6vw]">
                <button type="button" aria-expanded={on} onClick={() => setActive(on && !desktop ? -1 : i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)} onFocus={() => desktop && setActive(i)} className={`display block w-full py-4 text-left text-[clamp(2.35rem,10.6vw,5rem)] leading-[0.88] tracking-[-0.04em] transition-colors duration-500 lg:py-0 lg:text-[6.7vw] ${on ? 'text-black' : 'text-black/80 lg:text-black/22'}`}>
                  <span className="sr-only">{item.lines.join(' ')}</span>
                  <ServiceName id={item.id} lines={item.lines} active={on} />
                </button>
                {!desktop && (
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.7, ease: FORGE }} className="overflow-hidden">
                        <div data-surface="black" data-ignore-nav className="relative aspect-[4/5] max-h-[70svh] w-full overflow-hidden bg-black text-white">
                          <ServiceStage id={item.id} />
                        </div>
                        <p className="pt-5 text-lg leading-snug font-medium">{item.blurb}</p>
                        <p className="pt-2 pb-8 font-medium text-black/70">{item.scope.join(', ')}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </li>
            )
          })}
        </ul>

        {desktop && service && (
          <div className="lg:col-span-4">
            <div className="sticky top-[11svh]">
              <div data-surface="black" data-ignore-nav className="relative aspect-[4/5] max-h-[62svh] w-full overflow-hidden bg-black text-white">
                <AnimatePresence>
                  <motion.div key={service.id} className="absolute inset-0 bg-black" initial={{ clipPath: 'inset(100% 0% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ scale: 1.08, transition: { duration: 0.7 } }} transition={{ duration: 0.75, ease: PRESS }}>
                    <ServiceStage id={service.id} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <motion.div key={service.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: FORGE, delay: 0.1 }}>
                <p className="pt-5 text-[1.25rem] leading-snug font-semibold tracking-[-0.01em]">{service.blurb}</p>
                <p className="pt-2 font-medium text-black/70">{service.scope.join(', ')}</p>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
