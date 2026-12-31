import { motion } from 'framer-motion'

/** The logo's full stop. Every headline on the site ends with it. */
export function Dot({ className = '', still = false }: { className?: string; still?: boolean }) {
  return (
    <>
      <span className="sr-only">.</span>
      <motion.span
        aria-hidden
        className={`ml-[0.055em] inline-block size-[0.17em] rounded-full bg-gold align-baseline ${className}`}
        {...(still ? {} : { initial: { scale: 0 }, whileInView: { scale: 1 }, viewport: { once: true }, transition: { type: 'spring', stiffness: 380, damping: 15, delay: 0.5 } })}
      />
    </>
  )
}
