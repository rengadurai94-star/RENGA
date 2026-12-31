import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GLYPHS } from '../brand/logo-paths'
import type { ServiceId } from '../data/site'
import { image, type ImageName } from '../lib/images'
import { FORGE } from '../lib/motion'

const GOLD = '#ffc43d'

/* Every stage is drawn in a 400 x 500 frame. */
const Frame = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 400 500" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
    {children}
  </svg>
)

/** A field of options, one considered route through it. */
function Strategy() {
  const route: [number, number][] = [[1, 9], [1, 6], [3, 6], [3, 3], [6, 3], [6, 1]]
  const at = ([c, r]: [number, number]) => [50 + c * 50, 50 + r * 44.5] as const
  const d = route.map((p, i) => `${i ? 'L' : 'M'}${at(p).join(' ')}`).join('')
  const end = at(route[route.length - 1])
  return (
    <Frame>
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={50 + (i % 7) * 50} cy={50 + Math.floor(i / 7) * 44.5} r="3" fill="#4a4a4a" />
      ))}
      <motion.path d={d} fill="none" stroke="#fff" strokeWidth="5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: [0.7, 0, 0.2, 1] }} />
      {route.slice(0, -1).map((p, i) => (
        <motion.circle key={i} cx={at(p)[0]} cy={at(p)[1]} r="9" fill="#fff" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.36, duration: 0.4, ease: FORGE }} />
      ))}
      <motion.circle cx={end[0]} cy={end[1]} r="34" fill={GOLD} initial={{ scale: 0 }} animate={{ scale: [0, 1.25, 1] }} transition={{ delay: 1.75, duration: 0.7 }} />
    </Frame>
  )
}

/** The mark under construction: guides first, then the cast. */
function Identity() {
  const b = GLYPHS[0]
  const point = GLYPHS[1]
  const guide = { stroke: '#6a6a6a', strokeWidth: 0.5, fill: 'none' }
  return (
    <svg viewBox="28 -46 160 200" className="absolute inset-0 size-full">
      {[0.2, 16, 43, 58, 85, 101.2].map((y) => (
        <motion.line key={y} x1="20" x2="196" y1={y} y2={y} {...guide} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: FORGE }} />
      ))}
      {[53.8, 71.6, 128, 139.6, 161.9].map((x) => (
        <motion.line key={x} x1={x} x2={x} y1="-50" y2="160" {...guide} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: FORGE, delay: 0.15 }} />
      ))}
      {[[97, 27, 27], [98, 75, 30], [150.7, 92, 11.1]].map(([cx, cy, r]) => (
        <motion.circle key={cy} cx={cx} cy={cy} r={r} {...guide} stroke="#fff" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: FORGE, delay: 0.3 }} />
      ))}
      <motion.path d={b.d} fillRule="evenodd" stroke={GOLD} strokeWidth="1" initial={{ pathLength: 0, fill: 'rgba(255,196,61,0)' }} animate={{ pathLength: 1, fill: 'rgba(255,196,61,1)' }} transition={{ pathLength: { duration: 1.5, delay: 0.3 }, fill: { duration: 0.5, delay: 1.7 } }} />
      <motion.path d={point.d} fill={GOLD} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14, delay: 1.9 }} />
    </svg>
  )
}

/** A modular poster that keeps recomposing itself. */
function Graphic() {
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTurn((t) => t + 1), 1100)
    return () => clearInterval(timer)
  }, [])
  const colours = [GOLD, '#fff', '#2a2a2a']
  return (
    <Frame>
      {Array.from({ length: 20 }, (_, i) => {
        const x = (i % 4) * 100
        const y = Math.floor(i / 4) * 100
        const kind = (i * 7 + 3) % 5
        const quarter = (i * 3 + turn * ((i % 3) + 1)) * 90
        return (
          <motion.g key={i} initial={false} animate={{ rotate: quarter }} transition={{ duration: 0.8, ease: FORGE, delay: (i % 5) * 0.03 }} style={{ originX: '50%', originY: '50%', transformBox: 'view-box', transformOrigin: `${x + 50}px ${y + 50}px` }}>
            <rect x={x} y={y} width="100.5" height="100.5" fill={kind === 4 ? colours[1 + (i % 2)] : '#111'} />
            {kind === 0 && <path d={`M${x} ${y}h100a100 100 0 0 1-100 100z`} fill={colours[i % 3]} />}
            {kind === 1 && <circle cx={x + 50} cy={y + 50} r="50" fill={colours[(i + 1) % 3]} />}
            {kind === 2 && <path d={`M${x} ${y}h100v50h-100z`} fill={colours[(i + 2) % 3]} />}
            {kind === 3 && <path d={`M${x} ${y}l100 100h-100z`} fill={colours[i % 3]} />}
          </motion.g>
        )
      })}
    </Frame>
  )
}

/** Two feeds that never stop. */
function Social() {
  const columns: { names: ImageName[]; motion: string }[] = [
    { names: ['phones', 'silk', 'arrows', 'bottle'], motion: 'animate-[rise-loop_16s_linear_infinite]' },
    { names: ['umbrellas', 'identity', 'browser', 'lens'], motion: 'animate-[sink-loop_20s_linear_infinite]' },
  ]
  return (
    <div className="absolute inset-0 grid -rotate-6 scale-[1.22] grid-cols-2 gap-3">
      {columns.map(({ names, motion: loop }) => (
        <div key={loop} className={`h-fit ${loop}`}>
          {[...names, ...names].map((name, i) => (
            <img key={i} src={image(name).small} alt="" loading="lazy" className="mb-3 aspect-[4/5] w-full object-cover" />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Bars that learn: each pass ends a little higher. */
function Performance() {
  const bars = [0.18, 0.3, 0.24, 0.42, 0.5, 0.46, 0.68, 0.92]
  return (
    <Frame>
      {bars.map((h, i) => (
        <motion.rect key={i} x={14 + i * 47} width="41" y={500 - h * 480} height={h * 480} fill={i === bars.length - 1 ? GOLD : '#fff'} fillOpacity={i === bars.length - 1 ? 1 : 0.14 + i * 0.1} style={{ originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: [0, 1, 0.86 + (i % 3) * 0.05, 1] }} transition={{ duration: 3.4, times: [0, 0.35, 0.7, 1], delay: i * 0.07, repeat: Infinity, repeatType: 'mirror', ease: [0.6, 0, 0.2, 1] }} />
      ))}
    </Frame>
  )
}

/** The first draft, live. */
function Content() {
  const text = 'Every brand has a story worth telling. So tell it like you mean it.'
  const [count, setCount] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setCount((c) => (c > text.length + 26 ? 0 : c + 1)), 62)
    return () => clearInterval(timer)
  }, [])
  return (
    <p className="absolute inset-0 p-[8%] text-[clamp(2rem,3.4vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
      {text.slice(0, count)}
      <span className="ml-1 inline-block h-[0.8em] w-[0.09em] animate-[blink_1s_steps(1)_infinite] bg-gold align-[-0.08em]" />
    </p>
  )
}

/** Through the viewfinder. */
function Video() {
  const time = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const start = performance.now()
    const timer = setInterval(() => {
      const t = (performance.now() - start) / 1000
      const two = (n: number) => String(Math.floor(n)).padStart(2, '0')
      if (time.current) time.current.textContent = `00:${two(t / 60)}:${two(t % 60)}:${two((t % 1) * 25)}`
    }, 40)
    return () => clearInterval(timer)
  }, [])
  const corner = 'absolute size-10 border-white'
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.img src={image('lens').src} alt="" className="absolute inset-0 size-full object-cover object-[38%_50%]" initial={{ scale: 1.5, filter: 'blur(14px)' }} animate={{ scale: [1.5, 1.15, 1.3], filter: ['blur(14px)', 'blur(0px)', 'blur(0px)'] }} transition={{ duration: 9, times: [0, 0.18, 1], ease: 'easeOut' }} />
      <div className="absolute inset-[7%] text-[0.9375rem] font-semibold">
        <i className={`${corner} top-0 left-0 border-t-2 border-l-2`} />
        <i className={`${corner} top-0 right-0 border-t-2 border-r-2`} />
        <i className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} />
        <i className={`${corner} right-0 bottom-0 border-r-2 border-b-2`} />
        <span className="absolute top-3 left-4 flex items-center gap-2">
          <i className="size-3 animate-[blink_1.2s_steps(1)_infinite] rounded-full bg-gold" /> Rec
        </span>
        <span ref={time} className="absolute right-4 bottom-3 tabular-nums" />
      </div>
    </div>
  )
}

/** Curtains to scope. */
function Films() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.img src={image('cinema').src} alt="" className="absolute inset-x-0 top-[24%] h-[52%] w-full object-cover object-[64%_100%]" initial={{ x: '4%', scale: 1.12 }} animate={{ x: '-4%' }} transition={{ duration: 14, ease: 'linear', repeat: Infinity, repeatType: 'mirror' }} />
      <motion.div className="absolute inset-x-0 top-0 h-1/2 origin-top bg-black" initial={{ scaleY: 1 }} animate={{ scaleY: 0.48 }} transition={{ duration: 1.5, ease: [0.7, 0, 0.2, 1] }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-black" initial={{ scaleY: 1 }} animate={{ scaleY: 0.48 }} transition={{ duration: 1.5, ease: [0.7, 0, 0.2, 1] }} />
      <motion.p className="absolute inset-x-[8%] bottom-[11%] text-center text-[1.0625rem] font-medium text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        “It started with one empty seat.”
      </motion.p>
    </div>
  )
}

/** A surface that knows where you are. */
function Digital() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let frame = 0
    let aim: [number, number] | null = null
    const point: [number, number] = [0.5, 0.5]
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const x = (e.clientX - box.left) / box.width
      const y = (e.clientY - box.top) / box.height
      aim = x > -0.15 && x < 1.15 && y > -0.15 && y < 1.15 ? [x, y] : null
    }
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const w = (el.width = el.clientWidth * 1.5)
      const h = (el.height = el.clientHeight * 1.5)
      const target = aim ?? [0.5 + Math.sin(now / 900) * 0.32, 0.5 + Math.cos(now / 1300) * 0.36]
      point[0] += (target[0] - point[0]) * 0.09
      point[1] += (target[1] - point[1]) * 0.09
      const cell = w / 11
      for (let r = 0; r * cell < h; r++)
        for (let c = 0; c < 11; c++) {
          const x = (c + 0.5) * cell
          const y = (r + 0.5) * cell
          const distance = Math.hypot(x - point[0] * w, y - point[1] * h) / w
          const pull = Math.max(0, 1 - distance * 2.1)
          const size = cell * (0.1 + pull * pull * 0.98)
          ctx.fillStyle = pull > 0.62 ? GOLD : '#fff'
          ctx.beginPath()
          ctx.roundRect(x - size / 2, y - size / 2, size, size, (size / 2) * (1 - pull))
          ctx.fill()
        }
    }
    frame = requestAnimationFrame(draw)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
    }
  }, [])
  return <canvas ref={canvas} className="absolute inset-0 size-full" />
}

const STAGES: Record<ServiceId, () => ReactNode> = { strategy: Strategy, identity: Identity, graphic: Graphic, social: Social, performance: Performance, content: Content, video: Video, films: Films, digital: Digital }

export function ServiceStage({ id }: { id: ServiceId }) {
  const Stage = STAGES[id]
  return <Stage />
}
