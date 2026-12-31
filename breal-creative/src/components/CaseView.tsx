import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { PROJECTS } from '../data/site'
import { image } from '../lib/images'
import { FORGE, PRESS } from '../lib/motion'
import { lockScroll } from '../lib/scroll'
import { Line, Rise } from './Headline'
import { Dot } from './Dot'
import { Magnetic } from './Magnetic'

type Props = { index: number; from: DOMRect | null; onChange: (index: number) => void; onClose: () => void }

/** Full-screen case. It opens out of the exact picture that was clicked. */
export function CaseView({ index, from, onChange, onClose }: Props) {
  const project = PROJECTS[index]
  const next = (index + 1) % PROJECTS.length
  const previous = (index + PROJECTS.length - 1) % PROJECTS.length
  const dialog = useRef<HTMLDivElement>(null)
  const [closed] = useState(() => {
    if (!from) return 'inset(50% 50% 50% 50%)'
    const px = (n: number) => `${Math.max(n, 0)}px`
    return `inset(${px(from.top)} ${px(window.innerWidth - from.right)} ${px(window.innerHeight - from.bottom)} ${px(from.left)})`
  })

  useEffect(() => {
    const opener = document.activeElement
    lockScroll(true)
    dialog.current?.focus()
    return () => {
      lockScroll(false)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
    if (event.key === 'ArrowRight') onChange(next)
    if (event.key === 'ArrowLeft') onChange(previous)
    if (event.key !== 'Tab') return
    const stops = dialog.current?.querySelectorAll<HTMLElement>('button')
    if (!stops?.length) return
    const edge = event.shiftKey ? stops[0] : stops[stops.length - 1]
    if (document.activeElement === edge || document.activeElement === dialog.current) {
      event.preventDefault()
      ;(event.shiftKey ? stops[stops.length - 1] : stops[0]).focus()
    }
  }

  const { src, srcSet, width, height } = image(project.image)
  const step = 'group flex min-h-11 items-center gap-3 font-bold uppercase'

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      data-lenis-prevent
      data-surface="black"
      data-ignore-nav
      className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-black outline-none"
      initial={{ clipPath: closed }}
      animate={{ clipPath: 'inset(0px 0px 0px 0px)' }}
      exit={{ clipPath: closed }}
      transition={{ duration: 0.95, ease: PRESS }}
    >
      <div key={project.id} className="relative flex min-h-full flex-col lg:block lg:h-full lg:overflow-hidden">
        <motion.div className="h-[58svh] shrink-0 overflow-hidden lg:absolute lg:inset-0 lg:h-full" initial={{ clipPath: 'inset(0% 0% 0% 100%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} transition={{ duration: from ? 0 : 0.9, ease: PRESS }}>
          <motion.img src={src} srcSet={srcSet} sizes="100vw" width={width} height={height} alt={project.alt} className="size-full object-cover" initial={{ scale: 1.18 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: FORGE }} />
          <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(to_top,#000_6%,rgb(0_0_0/0.72)_34%,transparent_72%)] lg:block" />
        </motion.div>

        <div className="relative flex flex-1 flex-col justify-end gap-8 px-gutter pt-8 pb-8 lg:h-full lg:pb-[5svh]">
          <h2 id="case-title" className="display text-[clamp(2.6rem,13vw,6rem)] lg:text-[min(8.8vw,17svh)]">
            <Line play delay={0.35}>
              <span className="whitespace-normal">
                {project.title}
                <Dot still />
              </span>
            </Line>
          </h2>
          <Rise play delay={0.55} className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="font-bold">{project.category}</p>
              <p className="text-ash">Studio concept</p>
            </div>
            <p className="max-w-[46ch] text-lg leading-snug lg:col-span-5">{project.idea}</p>
            <p className="text-ash lg:col-span-2">{project.scope.join(', ')}</p>
            <div className="flex items-end gap-8 lg:col-span-2 lg:justify-end">
              <button type="button" className={step} onClick={() => onChange(previous)}>
                Previous
              </button>
              <button type="button" className={`${step} text-gold`} onClick={() => onChange(next)}>
                Next
              </button>
            </div>
          </Rise>
        </div>
      </div>

      <div className="fixed top-[clamp(1rem,2.2vw,1.75rem)] right-gutter">
        <Magnetic>
          <button type="button" onClick={onClose} className="grid size-20 place-items-center rounded-full bg-gold font-bold text-black">
            Close
          </button>
        </Magnetic>
      </div>
    </motion.div>
  )
}
