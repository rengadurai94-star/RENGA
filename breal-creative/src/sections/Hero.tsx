import { motion, useAnimationControls, useScroll, useTransform } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Dot } from '../components/Dot'
import { Line, Rise } from '../components/Headline'
import { Magnetic } from '../components/Magnetic'
import { scrollToSection } from '../lib/scroll'
import { Forge } from '../three/Forge'

/**
 * Type and object share the space in three layers: the refusal sits behind the
 * press, the promise sits in front of it. The first strike throws the words in.
 */
export function Hero({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null)
  const [struck, setStruck] = useState(false)
  const jolt = useAnimationControls()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-38%'])
  const right = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const fade = useTransform(scrollYProgress, [0, 0.45], [1, 0])

  const onImpact = useCallback(() => {
    setStruck(true)
    void jolt.start({ y: [0, 14, -7, 3, 0], transition: { duration: 0.45, ease: 'easeOut' } })
  }, [jolt])

  // the words never wait on the graphics card
  useEffect(() => {
    if (!ready || struck) return
    const timer = setTimeout(() => setStruck(true), 1100)
    return () => clearTimeout(timer)
  }, [ready, struck])

  const size = 'text-[min(15.6vw,7.6svh)] lg:text-[min(11.6vw,18.4svh)]'

  return (
    <section id="home" ref={section} data-surface="black" className="relative h-svh min-h-[600px] overflow-hidden bg-black" aria-labelledby="hero-title">
      <h1 id="hero-title" className="sr-only">
        We don’t follow brands. We forge them.
      </h1>

      {/* ember glow behind the press */}
      <motion.div aria-hidden className="absolute top-1/2 left-1/2 size-[120vmax] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(255_196_61/0.26),rgb(255_196_61/0.07)_42%,transparent_70%)] lg:left-[68%]" initial={{ opacity: 0 }} animate={{ opacity: struck ? 1 : 0 }} transition={{ duration: 1.4 }} />

      <motion.div animate={jolt} className="absolute inset-0">
        <motion.p aria-hidden style={{ x: left }} className={`display pointer-events-none absolute top-[clamp(6.5rem,14svh,8.5rem)] left-gutter z-10 ${size} lg:top-[13.5svh] lg:z-auto`}>
          <Line play={struck}>We don’t</Line>
          <Line play={struck} delay={0.06}>
            Follow
          </Line>
          <Line play={struck} delay={0.12}>
            Brands
            <Dot still />
          </Line>
        </motion.p>

        <div data-cursor="Strike" className="absolute inset-0">
          <Forge live={ready} onImpact={onImpact} />
        </div>

        <motion.p aria-hidden style={{ x: right }} className={`display pointer-events-none absolute right-gutter bottom-[9.75rem] flex flex-col items-end ${size} lg:bottom-[4.5svh]`}>
          <Line play={struck} delay={0.2}>
            We forge
          </Line>
          <Line play={struck} delay={0.28}>
            Them
            <Dot still />
          </Line>
        </motion.p>
      </motion.div>

      <motion.div style={{ opacity: fade }} className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-gutter pb-6 lg:pb-[5.5svh]">
        <Rise play={struck} delay={0.5} className="pointer-events-auto lg:max-w-[19rem]">
          <p className="mb-6 hidden text-ash lg:block">A creative and digital marketing agency for brands with a story worth telling.</p>
          <Magnetic>
            <button type="button" onClick={() => scrollToSection('work')} className="group relative overflow-hidden bg-gold px-6 py-4 font-bold text-black uppercase">
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-white transition-transform duration-500 ease-forge group-hover:scale-y-100" />
              <span className="relative">Explore our work</span>
            </button>
          </Magnetic>
        </Rise>
        <Rise play={struck} delay={0.65} className="lg:absolute lg:bottom-[5.5svh] lg:left-[27rem]">
          <span className="flex items-center gap-3 text-[0.9375rem] text-ash">
            <span aria-hidden className="relative h-12 w-[3px] bg-white/25">
              <motion.span className="absolute -left-[3px] size-[9px] rounded-full bg-gold" animate={{ y: [0, 39, 39], opacity: [1, 1, 0] }} transition={{ duration: 1.9, repeat: Infinity, ease: [0.7, 0, 0.3, 1], times: [0, 0.7, 1] }} />
            </span>
            Scroll
          </span>
        </Rise>
      </motion.div>
    </section>
  )
}
