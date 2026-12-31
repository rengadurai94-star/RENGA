import { useMotionValueEvent, useScroll } from 'framer-motion'
import { useSyncExternalStore } from 'react'

/** Shared easing: a hard start and a long settle, like metal cooling. */
export const FORGE = [0.16, 1, 0.3, 1] as const
export const PRESS = [0.7, 0, 0.2, 1] as const

export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}
export const useDesktop = () => useMedia('(min-width: 1024px)')
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')

/** Runs a callback on every page scroll with the current and previous position. */
export function usePageScroll(run: (y: number, previous: number) => void) {
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => run(y, scrollY.getPrevious() ?? 0))
}
