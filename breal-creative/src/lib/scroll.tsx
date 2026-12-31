import { useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import { useEffect, type ReactNode } from 'react'

let lenis: Lenis | null = null

/** Smooth page scrolling. Falls back to native scrolling for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const instance = new Lenis({ lerp: 0.105, wheelMultiplier: 1, autoRaf: true })
    lenis = instance
    return () => {
      instance.destroy()
      lenis = null
    }
  }, [reduced])
  return children
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo({ top: y })
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (target) scrollToY(id === 'home' ? 0 : target.getBoundingClientRect().top + window.scrollY)
}

/** Holds the page still behind a full-screen layer. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
