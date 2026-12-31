import type { CSSProperties } from 'react'
import type { ServiceId } from '../data/site'

type Shape = { wght: number; wdth: number; y?: number; skew?: number; gap?: number }

/** How each discipline bends the same typeface once it is active. */
const SHAPES: Record<ServiceId, (i: number, n: number) => Shape> = {
  strategy: () => ({ wght: 420, wdth: 125 }),
  identity: () => ({ wght: 900, wdth: 118, gap: -0.02 }),
  graphic: (i) => (i % 2 ? { wght: 200, wdth: 125 } : { wght: 900, wdth: 90 }),
  social: (i) => ({ wght: 800, wdth: 96, y: i % 2 ? -9 : 5 }),
  performance: (i, n) => ({ wght: 120 + (780 * i) / (n - 1), wdth: 70 + (55 * i) / (n - 1) }),
  content: () => ({ wght: 560, wdth: 100, gap: 0.015 }),
  video: () => ({ wght: 860, wdth: 108, skew: -14 }),
  films: () => ({ wght: 760, wdth: 62, gap: 0.12 }),
  digital: (i, n) => ({ wght: 800, wdth: 62 + 63 * Math.abs(Math.sin((i / n) * Math.PI * 1.5)) }),
}
const REST: Shape = { wght: 800, wdth: 100 }

export function ServiceName({ id, lines, active }: { id: ServiceId; lines: string[]; active: boolean }) {
  return (
    <span aria-hidden className="block">
      {lines.map((line) => (
        <span key={line} className="block whitespace-nowrap">
          {[...line].map((char, i) => {
            const s = active ? SHAPES[id](i, line.length) : REST
            const style: CSSProperties = {
              fontVariationSettings: `'wght' ${s.wght}, 'wdth' ${s.wdth}`,
              transform: `translateY(${s.y ?? 0}%) skewX(${s.skew ?? 0}deg)`,
              marginRight: `${s.gap ?? 0}em`,
              transitionDelay: `${i * 14}ms`,
            }
            return (
              <span key={i} style={style} className="inline-block whitespace-pre transition-[font-variation-settings,transform,margin] duration-500 ease-forge">
                {char}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
