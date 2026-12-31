import type { ReactNode } from "react";

/** Small technical label, set in open brackets like a die-stamp. */
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`micro inline-flex gap-[0.9em] ${className}`}>
      <span aria-hidden>[</span><span>{children}</span><span aria-hidden>]</span>
    </span>
  );
}
