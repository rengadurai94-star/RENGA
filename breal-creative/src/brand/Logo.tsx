import { motion, type Variants } from 'framer-motion'
import { FORGE } from '../lib/motion'
import { GLYPHS, LOGO, TAGLINE } from './logo-paths'

type Tone = 'brand' | 'black' | 'on-white'

const fills: Record<Tone, { type: string; accent: string }> = {
  brand: { type: '#fff', accent: '#ffc43d' },
  'on-white': { type: '#000', accent: '#ffc43d' },
  black: { type: '#000', accent: '#000' },
}

const letter: Variants = {
  hidden: { y: 130, opacity: 0 },
  shown: (i: number) => ({ y: 0, opacity: 1, transition: { duration: 0.9, ease: FORGE, delay: 0.12 + i * 0.035 } }),
}
const dot: Variants = {
  hidden: { scale: 0 },
  shown: (row: number) => ({ scale: 1, transition: { type: 'spring', stiffness: 420, damping: 16, delay: 0.55 + row * 0.12 } }),
}

type Props = {
  tone?: Tone
  tagline?: boolean
  /** 'intro' assembles on mount, 'view' assembles when scrolled to. */
  animate?: 'intro' | 'view'
  /** Letters react to the pointer. */
  playful?: boolean
  className?: string
}

/** The official lockup, drawn from the traced artwork. */
export function Logo({ tone = 'brand', tagline = false, animate, playful = false, className }: Props) {
  const { type, accent } = fills[tone]
  const height = tagline ? LOGO.heightWithTagline : LOGO.height
  const state = animate === 'intro' ? { initial: 'hidden', animate: 'shown' } : animate === 'view' ? { initial: 'hidden', whileInView: 'shown', viewport: { once: true, amount: 0.35 } } : { initial: false as const }

  return (
    <motion.svg viewBox={`0 0 ${LOGO.width} ${height}`} role="img" aria-label="B.REAL CREATIVE" className={className} {...state} style={{ overflow: 'visible' }}>
      <motion.rect width={LOGO.barWidth} height={LOGO.height} fill={type} className="transition-[fill] duration-500" style={{ originY: 0 }} variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1, transition: { duration: 0.9, ease: FORGE } } }} />
      {GLYPHS.map((glyph, i) => {
        const gold = glyph.row === 0 || glyph.kind === 'dot'
        return (
          <motion.path
            key={i}
            d={glyph.d}
            fill={gold ? accent : type}
            fillRule="evenodd"
            className="transition-[fill] duration-500"
            custom={glyph.kind === 'dot' ? glyph.row : i}
            variants={glyph.kind === 'dot' ? dot : letter}
            whileHover={playful ? { y: -16, fill: '#ffc43d', transition: { type: 'spring', stiffness: 500, damping: 14 } } : undefined}
          />
        )
      })}
      {tagline && <motion.path d={TAGLINE} fill={type} variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.8, delay: 0.7 } } }} />}
    </motion.svg>
  )
}
