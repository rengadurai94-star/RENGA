import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import fallback from '../assets/forge-still.webp'
import type { ForgeScene } from './ForgeScene'

type Props = {
  /** Starts the first strike once the page is ready. */
  live: boolean
  onImpact: () => void
}

/** Loads the 3D press on demand and pauses it whenever the hero is off screen. */
export function Forge({ live, onImpact }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ForgeScene | null>(null)
  const impact = useRef(onImpact)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduced = Boolean(useReducedMotion())

  useEffect(() => {
    impact.current = onImpact
  }, [onImpact])

  useEffect(() => {
    const host = wrap.current
    const surface = canvas.current
    if (!host || !surface) return
    let cancelled = false
    let cleanup = () => {}

    import('./ForgeScene')
      .then(({ ForgeScene }) => {
        if (cancelled) return
        const forge = new ForgeScene(surface, { onImpact: () => impact.current(), still: reduced })
        scene.current = forge

        const fit = new ResizeObserver(() => forge.resize(host.clientWidth, host.clientHeight))
        fit.observe(host)
        const watch = new IntersectionObserver(([entry]) => (entry.isIntersecting ? forge.start() : forge.stop()))
        watch.observe(host)
        const point = (event: PointerEvent) => forge.point((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1)
        const scroll = () => forge.setScroll(Math.min(scrollY / host.clientHeight, 1))
        if (!reduced) {
          window.addEventListener('pointermove', point, { passive: true })
          window.addEventListener('scroll', scroll, { passive: true })
        }
        cleanup = () => {
          fit.disconnect()
          watch.disconnect()
          window.removeEventListener('pointermove', point)
          window.removeEventListener('scroll', scroll)
          forge.dispose()
          scene.current = null
        }
        setLoaded(true)
      })
      .catch(() => {
        if (cancelled) return
        setFailed(true)
        impact.current()
      })

    return () => {
      cancelled = true
      cleanup()
    }
  }, [reduced])

  useEffect(() => {
    if (live && loaded) scene.current?.strike()
  }, [live, loaded])

  return (
    <div ref={wrap} className="absolute inset-0" onClick={() => scene.current?.strike()}>
      {failed ? (
        <img src={fallback} alt="" className="absolute inset-0 size-full object-cover object-[70%_50%] mix-blend-screen lg:object-center portrait:top-[20%] portrait:h-[74%] portrait:object-[88%_50%]" />
      ) : (
        <canvas ref={canvas} className="size-full" aria-hidden />
      )}
    </div>
  )
}
