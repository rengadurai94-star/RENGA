import { motion, useSpring } from 'framer-motion'
import type { PointerEvent, ReactNode } from 'react'

/** Pulls its child toward the pointer. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 })
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 })

  const pull = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left - box.width / 2) * strength)
    y.set((event.clientY - box.top - box.height / 2) * strength)
  }
  const release = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div className={`w-fit ${className ?? ''}`} style={{ x, y }} onPointerMove={pull} onPointerLeave={release}>
      {children}
    </motion.div>
  )
}
