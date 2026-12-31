import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { image, type ImageName } from '../lib/images'
import { PRESS } from '../lib/motion'

const masks = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 0% 0% 100%)',
  right: 'inset(0% 100% 0% 0%)',
  letterbox: 'inset(48% 0% 48% 0%)',
}

type Props = {
  name: ImageName
  alt: string
  /** Direction the mask opens in. */
  reveal?: keyof typeof masks
  /** Parallax travel inside the frame, as a fraction of its height. */
  depth?: number
  sizes?: string
  className?: string
  focus?: string
}

/** Image in a mask that wipes open on scroll, drifting inside its frame. */
export function Picture({ name, alt, reveal = 'up', depth = 0.09, sizes = '100vw', className = '', focus = 'center' }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${-depth * 100}%`, `${depth * 100}%`])
  const { src, srcSet, width, height } = image(name)

  return (
    <motion.div ref={frame} className={`relative ${className}`} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.15 }}>
      <motion.div className="absolute inset-0 overflow-hidden" variants={{ hidden: { clipPath: masks[reveal] }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } }} transition={{ duration: 1.5, ease: PRESS }}>
        <motion.div className="absolute inset-x-0" style={{ y, top: `${-depth * 100}%`, bottom: `${-depth * 100}%` }}>
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-[1400ms] ease-forge group-hover:scale-[1.06]"
            style={{ objectPosition: focus }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
