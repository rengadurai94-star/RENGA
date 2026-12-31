import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type SparksHandle = { burst: (x: number, y: number, power?: number) => void };
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; w: number };

/** Canvas sparks. The loop only runs while something is alive, so it costs nothing at rest. */
export const Sparks = forwardRef<SparksHandle, { className?: string }>(function Sparks({ className }, ref) {
  const cv = useRef<HTMLCanvasElement>(null);
  const ps = useRef<P[]>([]);
  const raf = useRef(0);

  useEffect(() => {
    const c = cv.current!;
    const fit = () => { const d = Math.min(2, devicePixelRatio); c.width = c.clientWidth * d; c.height = c.clientHeight * d; };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);

  useImperativeHandle(ref, () => ({
    burst(x, y, power = 1) {
      const c = cv.current!, g = c.getContext("2d")!, u = Math.min(1.4, c.clientHeight / 800);
      for (let i = 0; i < 90 * power; i++) {
        const side = Math.random() < 0.5 ? -1 : 1, a = Math.random() ** 1.6 * 1.25 - 0.12, v = (6 + Math.random() ** 2 * 26) * u;
        ps.current.push({ x: x + side * Math.random() * 40 * u, y, vx: side * Math.cos(a) * v, vy: -Math.sin(a) * v, life: 0, max: 24 + Math.random() * 46, w: 1 + Math.random() * 2.2 });
      }
      cancelAnimationFrame(raf.current);
      let last = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(3, (now - last) / 16.7), d = c.width / c.clientWidth;
        last = now;
        g.setTransform(d, 0, 0, d, 0, 0);
        g.clearRect(0, 0, c.clientWidth, c.clientHeight);
        g.lineCap = "round";
        ps.current = ps.current.filter((p) => (p.life += dt) < p.max);
        for (const p of ps.current) {
          p.vy += 0.62 * dt * u; p.vx *= 0.985 ** dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          const t = p.life / p.max;
          g.strokeStyle = t < 0.3 ? "#ffffff" : t < 0.6 ? "#9db4ff" : "#073bff";
          g.globalAlpha = 1 - t * t;
          g.lineWidth = p.w * (1 - t * 0.6);
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 1.7, p.y - p.vy * 1.7); g.stroke();
        }
        g.globalAlpha = 1;
        if (ps.current.length) raf.current = requestAnimationFrame(loop);
        else g.clearRect(0, 0, c.clientWidth, c.clientHeight);
      };
      raf.current = requestAnimationFrame(loop);
    },
  }), []);

  return <canvas ref={cv} aria-hidden className={className} />;
});
