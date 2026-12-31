const N = 6;

/** Image cut into vertical strips that slip out of register on hover, like a knocked printing plate. */
export function SliceImage({ src, alt, position = "50%" }: { src: string; alt: string; position?: string }) {
  return (
    <span className="absolute inset-0 block" role="img" aria-label={alt}>
      <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      <span className="absolute inset-0 hidden transition-none [@media(hover:hover)]:block">
        {Array.from({ length: N }, (_, i) => (
          <span key={i} className="absolute inset-y-0 overflow-hidden" style={{ left: `${(i * 100) / N}%`, width: `calc(${100 / N}% + 1px)` }}>
            <img src={src} alt="" loading="lazy" decoding="async" draggable={false}
              className="absolute top-0 h-full max-w-none object-cover transition-transform duration-[900ms] ease-forge group-hover:translate-y-[var(--slip)] group-hover:scale-y-[1.16] group-focus-visible:translate-y-[var(--slip)] group-focus-visible:scale-y-[1.16]"
              style={{ width: `${N * 100}%`, left: `${-i * 100}%`, objectPosition: position, transitionDelay: `${i * 28}ms`, ["--slip" as string]: `${i % 2 ? 6 : -6}%` }} />
          </span>
        ))}
      </span>
    </span>
  );
}
