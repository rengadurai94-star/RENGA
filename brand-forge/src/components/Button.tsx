import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Magnetic } from "./Magnetic";

const tones = {
  volt: "bg-volt text-white [--fill:#fff] [--on:#050505]",
  white: "bg-white text-ink [--fill:#050505] [--on:#fff]",
  ink: "bg-ink text-white [--fill:#fff] [--on:#050505]",
};

/** Square-cut button: a second colour is stamped up from the base on hover. */
export function Button({ children, onClick, tone = "volt", type = "button", disabled }: {
  children: ReactNode; onClick?: () => void; tone?: keyof typeof tones; type?: "button" | "submit"; disabled?: boolean;
}) {
  return (
    <Magnetic>
      <button type={type} onClick={onClick} disabled={disabled}
        className={`group relative inline-flex h-14 items-center gap-8 overflow-hidden pl-6 pr-5 text-[16px] font-medium tracking-[-0.02em] transition-colors duration-300 hover:text-[var(--on)] disabled:opacity-60 ${tones[tone]}`}>
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--fill)] transition-transform duration-500 ease-forge group-hover:scale-y-100" />
        <span className="relative">{children}</span>
        <span className="relative h-5 w-5 overflow-hidden" aria-hidden>
          <ArrowUpRight className="absolute inset-0 h-5 w-5 transition-transform duration-500 ease-forge group-hover:-translate-y-full group-hover:translate-x-full" />
          <ArrowUpRight className="absolute inset-0 h-5 w-5 -translate-x-full translate-y-full transition-transform duration-500 ease-forge group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      </button>
    </Magnetic>
  );
}
