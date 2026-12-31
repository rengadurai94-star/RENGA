import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { FORGE } from '../lib/motion'

type LineProps = { children: ReactNode; delay?: number; className?: string; play?: boolean }

/**
 * One masked headline line. It rises out of a slot while its letterforms
 * widen from condensed to full width, as if pressed into shape.
 */
export function Line({ children, delay = 0, className = '', play }: LineProps) {
  // the slot, not the hidden text, is what gets observed
  const trigger = play === undefined ? { whileInView: 'shown', viewport: { once: true, margin: '0px 0px -8% 0px' } } : { animate: play ? 'shown' : 'hidden' }
  return (
    <motion.span className={`-my-[0.05em] block overflow-hidden py-[0.05em] ${className}`} initial="hidden" {...trigger}>
      <motion.span className="block w-fit whitespace-nowrap will-change-transform" variants={{ hidden: { y: '112%', fontStretch: '62%' }, shown: { y: '0%', fontStretch: '112%' } }} transition={{ duration: 1.25, ease: FORGE, delay }}>
        {children}
      </motion.span>
    </motion.span>
  )
}

/** Quiet entrance for supporting copy. */
export function Rise({ children, delay = 0, className, play }: LineProps) {
  const shown = { opacity: 1, y: 0 }
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} {...(play === undefined ? { whileInView: shown, viewport: { once: true, margin: '0px 0px -8% 0px' } } : { animate: play ? shown : undefined })} transition={{ duration: 1, ease: FORGE, delay }}>
      {children}
    </motion.div>
  )
}
