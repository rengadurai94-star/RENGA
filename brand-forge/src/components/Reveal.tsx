import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";

export const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Mask reveals must be triggered from an unclipped parent: an element clipped to nothing never
 * counts as "in view". Spread `onEnter` on the wrapper and give the clipped child `unmask`.
 */
export const onEnter = { initial: "hide", whileInView: "show", viewport: { once: true, amount: 0.15 } } as const;
export const unmask = {
  hide: { clipPath: "inset(100% 0% 0% 0%)" },
  show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.3, ease } },
};

/** Headline lines rise out of a mask as they enter the viewport. */
export function MaskLines({ lines, className = "", delay = 0, as: Tag = "h2", lineClass }: {
  lines: ReactNode[]; className?: string; delay?: number; as?: "h1" | "h2" | "h3" | "p"; lineClass?: (i: number) => string;
}) {
  return (
    <Tag className={className}>
      {lines.map((l, i) => (
        <motion.span key={i} className={`-my-[0.06em] block overflow-hidden py-[0.06em] pr-[0.07em] ${lineClass?.(i) ?? ""}`}
          initial="hide" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
          <motion.span className="block origin-left will-change-transform"
            variants={{ hide: { y: "112%", rotate: 3 }, show: { y: "0%", rotate: 0, transition: { duration: 1.15, ease, delay: delay + i * 0.09 } } }}>
            {l}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

export function FadeUp({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease, delay }}>
      {children}
    </motion.div>
  );
}

/** Image unveiled by a rising mask while it settles from an over-scale. */
export function MaskImage({ src, alt, className = "", ratio, drift = 0, children }: {
  src: string; alt: string; className?: string; ratio: string; drift?: number; children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [drift, -drift]);
  const inner = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <motion.div ref={ref} className={className} style={{ y }} {...onEnter}>
      <motion.div className="relative overflow-hidden" style={{ aspectRatio: ratio }} variants={unmask}>
        <motion.img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ y: inner, scale: 1.16 }} />
        {children}
      </motion.div>
    </motion.div>
  );
}

/** One word that lights up as `progress` passes it. */
export function LitWord({ children, progress, at }: { children: ReactNode; progress: MotionValue<number>; at: [number, number] }) {
  const opacity = useTransform(progress, at, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}
