import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'
import { CaseView } from '../components/CaseView'
import { Dot } from '../components/Dot'
import { Line, Rise } from '../components/Headline'
import { Picture } from '../components/Picture'
import { PROJECTS, type Project } from '../data/site'
import { image } from '../lib/images'

const byId = (id: string) => PROJECTS.find((p) => p.id === id) as Project
type Open = (id: string, picture: Element) => void

/** "Speaks" moves like a voice: each letter is a level meter. */
function Speaks() {
  const levels = [
    [1, 0.72, 1.12, 0.86, 1],
    [1, 1.18, 0.7, 1.08, 1],
    [1, 0.64, 1.2, 0.92, 1],
    [1, 1.14, 0.78, 1.16, 1],
    [1, 0.8, 1.08, 0.7, 1],
    [1, 1.2, 0.82, 1.1, 1],
  ]
  return (
    <span className="flex items-end">
      {[...'speaks'].map((char, i) => (
        <motion.span key={i} className="block origin-[50%_82%]" whileInView={{ scaleY: levels[i] }} viewport={{ amount: 0.8 }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1.3, ease: 'easeInOut', delay: 0.9 + i * 0.05 }}>
          {char}
        </motion.span>
      ))}
      <Dot className="mb-[0.135em]" />
    </span>
  )
}

type PieceProps = {
  id: string
  open: Open
  className?: string
  frame: string
  caption?: string
  reveal?: 'up' | 'down' | 'left' | 'right' | 'letterbox'
  depth?: number
  sizes?: string
  focus?: string
}

function Piece({ id, open, className = '', frame, caption = '', ...picture }: PieceProps) {
  const project = byId(id)
  return (
    <button type="button" data-cursor="Open" onClick={(e) => open(id, e.currentTarget.querySelector('[data-picture]') ?? e.currentTarget)} className={`group relative block text-left ${className.includes('w-[calc') ? '' : 'w-full'} ${className}`}>
      <div data-picture>
        <Picture name={project.image} alt={project.alt} className={frame} {...picture} />
      </div>
      <Rise className={`pointer-events-none relative pt-4 ${caption}`}>
        <span className="display block text-[clamp(2rem,9vw,3.4rem)] transition-[font-stretch,letter-spacing] duration-700 ease-forge group-hover:[font-stretch:125%] lg:text-[clamp(2.4rem,4.3vw,5rem)]">{project.title}</span>
        <span className="mt-3 block text-ash">{project.category}</span>
      </Rise>
    </button>
  )
}

/** The lead piece starts as a slot in the dark and opens to the full screen. */
function Lead({ open }: { open: Open }) {
  const project = byId('roadside-manners')
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start end', 'end end'] })
  const clipPath = useTransform(scrollYProgress, [0.12, 0.75], ['inset(38% 30% 30% 8%)', 'inset(0% 0% 0% 0%)'])
  const scale = useTransform(scrollYProgress, [0.12, 1], [1.25, 1])
  const { src, srcSet, width, height } = image(project.image)
  return (
    <div ref={track} className="h-[170svh]">
      <button type="button" data-cursor="Open" onClick={(e) => open(project.id, e.currentTarget)} className="group sticky top-0 block h-svh w-full overflow-hidden text-left">
        <motion.span className="absolute inset-0 block" style={{ clipPath }}>
          <motion.img src={src} srcSet={srcSet} sizes="100vw" width={width} height={height} alt={project.alt} loading="lazy" className="size-full object-cover object-[38%_50%]" style={{ scale }} />
        </motion.span>
        <span className="absolute inset-x-gutter bottom-[5svh] flex flex-col justify-between gap-3 lg:flex-row lg:items-end lg:gap-6">
          <span className="display block text-[clamp(2rem,9vw,3.4rem)] transition-[font-stretch] duration-700 ease-forge group-hover:[font-stretch:125%] lg:text-[clamp(2.4rem,4.3vw,5rem)]">{project.title}</span>
          <span className="block shrink-0">{project.category}</span>
        </span>
      </button>
    </div>
  )
}

export function Work() {
  const [current, setCurrent] = useState<{ index: number; from: DOMRect | null } | null>(null)
  const open: Open = (id, picture) => setCurrent({ index: PROJECTS.findIndex((p) => p.id === id), from: picture.getBoundingClientRect() })

  return (
    <section id="work" data-surface="black" className="relative overflow-x-clip bg-black" aria-labelledby="work-title">
      <div className="relative px-gutter pt-[20vh]">
        <h2 id="work-title" className="display text-[14.6vw] lg:text-[15.2vw]">
          <span className="sr-only">Our work speaks.</span>
          <span aria-hidden>
            <Line>Our work</Line>
            <Speaks />
          </span>
        </h2>
        <Rise className="mt-8 max-w-[30ch] text-ash lg:absolute lg:right-gutter lg:bottom-[2.6vw] lg:mt-0 lg:w-[17vw]">
          <p>Eight studio concepts, one for each thing we make. Open any of them.</p>
        </Rise>
      </div>

      <Lead open={open} />

      <div className="px-gutter pt-[16vh] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <Piece id="the-hard-copy" open={open} reveal="right" sizes="(min-width: 1024px) 42vw, 90vw" className="max-lg:pr-[12%] lg:col-span-5" frame="aspect-[4/5]" />
        <Piece id="glass-and-grain" open={open} reveal="left" depth={0.12} sizes="(min-width: 1024px) 58vw, 100vw" className="mt-24 w-[calc(100%+var(--spacing-gutter))] lg:col-span-6 lg:col-start-7 lg:mt-[34vw]" frame="aspect-[16/11]" />
        <Piece id="not-for-everyone" open={open} reveal="up" depth={0.13} sizes="(min-width: 1024px) 34vw, 80vw" className="mt-24 max-lg:pl-[16%] lg:col-span-4 lg:col-start-2 lg:mt-[-16vw]" frame="aspect-[4/5]" />
        <Piece id="amber-hour" open={open} reveal="down" depth={0.06} sizes="(min-width: 1024px) 34vw, 72vw" className="mt-24 max-lg:pr-[26%] lg:col-span-4 lg:col-start-8 lg:mt-[9vw]" frame="aspect-[4/5]" />
      </div>

      <Piece id="the-only-seat" open={open} reveal="letterbox" depth={0.05} className="mt-[18vh]" frame="aspect-[4/3] lg:aspect-[21/9]" caption="px-gutter" focus="66% 50%" />

      <div className="px-gutter pt-[16vh] pb-[18vh] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <Piece id="forge-ahead" open={open} reveal="left" sizes="(min-width: 1024px) 66vw, 100vw" className="max-lg:-ml-gutter max-lg:w-[calc(100%+2*var(--spacing-gutter))] lg:col-span-8 lg:col-start-5 lg:row-start-1" frame="aspect-[3/2]" caption="max-lg:pl-gutter lg:pl-[26%]" />
        <Piece id="other-way" open={open} reveal="up" depth={0.15} sizes="(min-width: 1024px) 42vw, 84vw" className="mt-24 max-lg:pl-[10%] lg:z-10 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mt-[30vw]" frame="aspect-square" />
      </div>

      <AnimatePresence>{current && <CaseView key="case" index={current.index} from={current.from} onChange={(index) => setCurrent({ index, from: null })} onClose={() => setCurrent(null)} />}</AnimatePresence>
    </section>
  )
}
