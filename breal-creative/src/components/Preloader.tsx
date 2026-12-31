import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Logo } from '../brand/Logo'
import { PRESS } from '../lib/motion'

/** The lockup assembles itself, then travels to its place in the header. */
export function Preloader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1750)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-black" exit={{ backgroundColor: 'rgba(0,0,0,0)', transition: { duration: 0.5 } }}>
      <motion.div layoutId="lockup" className="w-[min(78vw,34rem)]" transition={{ duration: 1.1, ease: PRESS }}>
        <Logo animate="intro" />
      </motion.div>
    </motion.div>
  )
}
