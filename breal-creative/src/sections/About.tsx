import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import { Line, Rise } from '../components/Headline'
import { Picture } from '../components/Picture'
import { image, type ImageName } from '../lib/images'

type Token = string | { image: ImageName; focus: string }

const STATEMENT: Token[] = [
  ...'B.REAL CREATIVE is a creative and digital marketing agency.'.split(' '),
  { image: 'browser', focus: '60% 45%' },
  ...'We build distinctive brands through strategy, visual storytelling'.split(' '),
  { image: 'lens', focus: '30% 55%' },
  ...'and digital experiences.'.split(' '),
]

function Word({ token, progress, range }: { token: Token; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  const clipPath = useTransform(progress, range, ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'])
  if (typeof token === 'string') return <motion.span style={{ opacity }}>{token} </motion.span>
  return <motion.img src={image(token.image).small} alt="" loading="lazy" style={{ clipPath, objectPosition: token.focus }} className="mr-[0.25em] inline-block h-[0.78em] w-[1.9em] object-cover align-[-0.04em]" />
}

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 48%'] })
  const step = 1 / STATEMENT.length
  return (
    <p ref={ref} className="text-[clamp(1.9rem,4.5vw,4.6rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
      {STATEMENT.map((token, i) => (
        <Word key={i} token={token} progress={scrollYProgress} range={[i * step, Math.min((i + 2.5) * step, 1)]} />
      ))}
    </p>
  )
}

export function About() {
  const opening = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: opening, offset: ['start start', 'end end'] })
  const { scrollYProgress: entering } = useScroll({ target: opening, offset: ['start end', 'start start'] })
  const clipPath = useTransform(entering, [0, 1], ['inset(34% 6% 0% 58%)', 'inset(0% 0% 0% 0%)'])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.16])
  // BLEND IN starts the same black as its surroundings, then refuses to stay there
  const wash = useTransform(scrollYProgress, [0.08, 0.72], ['100% 0', '0% 0'])
  const umbrellas = image('umbrellas')

  return (
    <section id="about" data-surface="black" className="relative bg-black" aria-labelledby="about-title">
      <div ref={opening} className="h-[190svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <motion.div className="absolute inset-0" style={{ clipPath }}>
            <motion.img src={umbrellas.src} srcSet={umbrellas.srcSet} sizes="100vw" alt="A crowd of black umbrellas seen from above, with a single golden one among them" loading="lazy" className="size-full origin-[77%_18%] object-cover object-[87%_0%] lg:object-[50%_12%]" style={{ scale }} />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,#000_4%,rgb(0_0_0/0.62)_38%,transparent_70%)]" />
          </motion.div>
          <h2 id="about-title" className="display absolute inset-x-gutter bottom-[5svh] text-[min(12.9vw,11svh)] lg:text-[min(12.4vw,19svh)]">
            <span className="sr-only">We are not here to blend in.</span>
            <span aria-hidden>
              <Line>We are not</Line>
              <Line delay={0.08}>here to</Line>
              <motion.span className="block w-fit bg-[linear-gradient(90deg,#ffc43d_0_48%,#1c1c1c_54%)] bg-[length:210%_100%] bg-clip-text py-[0.05em] whitespace-nowrap text-transparent" style={{ backgroundPosition: wash }}>
                blend in<span className="ml-[0.055em] inline-block size-[0.17em] rounded-full bg-gold" />
              </motion.span>
            </span>
          </h2>
        </div>
      </div>

      <div className="px-gutter pt-[14vh] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-10 lg:col-start-3">
          <Statement />
        </div>
      </div>

      <div className="relative pt-[14vh] pb-[6vh] lg:pb-[16vh] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <Picture name="studio" reveal="right" sizes="(min-width: 1024px) 62vw, 100vw" alt="A golden B on a plinth in a dark photo studio, lit by softboxes with a camera facing it" className="mr-gutter aspect-[16/10] lg:col-span-7 lg:mr-0" focus="45% 50%" />
        <Rise className="px-gutter py-14 lg:col-span-4 lg:col-start-9 lg:self-end lg:py-0 lg:pr-gutter lg:pl-0">
          <p className="text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.22] font-semibold tracking-[-0.02em]">Every brand has a story worth telling.</p>
          <p className="mt-5 max-w-[34ch] text-ash">We combine creativity, strategy and technology to transform ideas into impactful brand experiences. No house style, no templates, nothing you have already scrolled past.</p>
        </Rise>
        <Picture name="silk" reveal="up" depth={0.14} sizes="(min-width: 1024px) 34vw, 70vw" alt="A ribbon of liquid gold running through folds of glossy black" className="ml-auto aspect-[4/5] w-[68%] lg:col-span-4 lg:col-start-5 lg:mt-[-7vw] lg:ml-0 lg:w-full" />
      </div>
    </section>
  )
}
