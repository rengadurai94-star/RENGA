import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Logo } from '../brand/Logo'
import { CONTACT, NAV } from '../data/site'
import { FORGE, PRESS, usePageScroll } from '../lib/motion'
import { lockScroll, scrollToSection } from '../lib/scroll'
import { Magnetic } from './Magnetic'

type Surface = 'black' | 'white' | 'gold'
const PROBE = 48 // the header reads whichever surface sits this far below the top edge

export function Nav({ ready }: { ready: boolean }) {
  const [surface, setSurface] = useState<Surface>('black')
  const [current, setCurrent] = useState('home')
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  const read = useCallback(() => {
    let found: Surface = 'black'
    for (const el of document.querySelectorAll<HTMLElement>('[data-surface]')) {
      const box = el.getBoundingClientRect()
      if (box.top <= PROBE && box.bottom > PROBE && !el.closest('[data-ignore-nav]')) found = el.dataset.surface as Surface
    }
    setSurface(found)
    const middle = window.innerHeight * 0.45
    for (const { id } of NAV) {
      const top = document.getElementById(id)?.getBoundingClientRect().top
      if (top !== undefined && top <= middle) setCurrent(id)
    }
  }, [])

  usePageScroll((y, previous) => {
    read()
    if (Math.abs(y - previous) > 2) setHidden(y > previous && y > window.innerHeight * 0.6)
  })

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    lockScroll(false)
    scrollToSection(id)
  }

  const onDark = surface === 'black' && !open
  const tone = open || surface === 'gold' ? 'black' : surface === 'white' ? 'on-white' : 'brand'

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 flex items-start justify-between px-gutter pt-[clamp(1rem,2.2vw,1.75rem)] transition-colors duration-500 ${onDark ? 'text-white' : 'text-black'}`}
        animate={{ y: hidden && !open ? '-120%' : '0%' }}
        transition={{ duration: 0.7, ease: FORGE }}
      >
        <a href="#home" aria-label="B.REAL CREATIVE, home" onClick={(e) => (e.preventDefault(), go('home'))} className="block w-[clamp(7.5rem,10.5vw,10.5rem)]">
          {ready && (
            <motion.div layoutId="lockup" transition={{ duration: 1.1, ease: PRESS }}>
              <Logo tone={tone} />
            </motion.div>
          )}
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <motion.ul className={`flex gap-9 pt-1 ${onDark ? '[text-shadow:0_0_14px_#000]' : ''}`} initial={{ opacity: 0, y: -20 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.9, ease: FORGE, delay: 0.7 }}>
            {NAV.map(({ id, label }) => (
              <li key={id}>
                <Magnetic strength={0.25}>
                  <a href={`#${id}`} onClick={(e) => (e.preventDefault(), go(id))} aria-current={current === id ? 'true' : undefined} className="group relative block py-2 text-[0.9375rem] font-semibold uppercase">
                    <span className="block h-[1.4em] overflow-hidden leading-[1.4]">
                      <span className="block transition-transform duration-500 ease-forge group-hover:-translate-y-full">{label}</span>
                      <span aria-hidden className="block transition-transform duration-500 ease-forge group-hover:-translate-y-full">{label}</span>
                    </span>
                    {current === id && <motion.span layoutId="nav-dot" className={`absolute -bottom-1 left-1/2 -ml-[3px] size-1.5 rounded-full ${surface === 'gold' ? 'bg-black' : 'bg-gold'}`} transition={{ type: 'spring', stiffness: 320, damping: 28 }} />}
                  </a>
                </Magnetic>
              </li>
            ))}
          </motion.ul>
        </nav>

        <button ref={menuButton} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="flex h-11 items-center gap-2.5 text-[0.9375rem] font-bold uppercase lg:hidden">
          {open ? 'Close' : 'Menu'}
          <span aria-hidden className={`size-3 rounded-full ${onDark ? 'bg-gold' : 'bg-black'}`} />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            data-surface="gold"
            data-ignore-nav
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-gold px-gutter pt-32 pb-8 text-black lg:hidden"
            initial={{ clipPath: 'circle(0% at calc(100% - 24px) 38px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 24px) 38px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 24px) 38px)' }}
            transition={{ duration: 0.8, ease: PRESS }}
          >
            <ul>
              {NAV.map(({ id, label }, i) => (
                <li key={id} className="overflow-hidden">
                  <motion.a href={`#${id}`} onClick={(e) => (e.preventDefault(), go(id))} className="display block py-[0.07em] text-[clamp(3.25rem,16.5vw,7rem)]" initial={{ y: '110%', fontStretch: '62%' }} animate={{ y: 0, fontStretch: current === id ? '125%' : '100%' }} transition={{ duration: 0.9, ease: FORGE, delay: 0.18 + i * 0.06 }}>
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              {CONTACT.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="py-2">
                  {s.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
