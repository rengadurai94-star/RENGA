import { AnimatePresence, motion, useMotionValue } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useFinePointer } from '../lib/motion'

type State = { label: string | null; active: boolean; dark: boolean; hidden: boolean }
const idle: State = { label: null, active: false, dark: false, hidden: true }

/**
 * The gold dot as a pointer. Elements opt in to a label with data-cursor="View";
 * links and buttons enlarge it; on gold surfaces it turns black.
 */
export function Cursor() {
  const enabled = useFinePointer()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const [state, setState] = useState(idle)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-pointer')
    let queued = 0
    const read = (target: Element | null) => {
      const next: State = {
        label: target?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? null,
        active: Boolean(target?.closest('a, button, label')),
        dark: Boolean(target?.closest('[data-surface="gold"]')),
        hidden: Boolean(target?.closest('input, textarea')),
      }
      setState((now) => (now.label === next.label && now.active === next.active && now.dark === next.dark && now.hidden === next.hidden ? now : next))
    }
    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      read(event.target instanceof Element ? event.target : null)
    }
    // the page can change under a pointer that is standing still
    const recheck = () => {
      cancelAnimationFrame(queued)
      if (x.get() >= 0) queued = requestAnimationFrame(() => read(document.elementFromPoint(x.get(), y.get())))
    }
    const leave = () => setState(idle)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', recheck, { passive: true })
    window.addEventListener('click', recheck)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-pointer')
      cancelAnimationFrame(queued)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', recheck)
      window.removeEventListener('click', recheck)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  const size = state.hidden ? 0 : state.label ? 92 : state.active ? 40 : 16
  return (
    <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[100]" style={{ x, y }}>
      <motion.div
        className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-colors duration-300 ${state.dark ? 'bg-black text-gold' : 'bg-gold text-black'}`}
        animate={{ width: size, height: size, opacity: state.active && !state.label ? 0.55 : 1 }}
        transition={{ type: 'spring', stiffness: 480, damping: 30 }}
      >
        <AnimatePresence>
          {state.label && (
            <motion.span key={state.label} className="absolute text-[0.9375rem] font-bold" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }}>
              {state.label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
