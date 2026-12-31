/** The mark: an F whose arm is an anvil's horn and whose foot is an anvil's base. */
export const MARK_PATH = "M0 0h12L8.2 3.1H3.4v1.3h4.2L5.4 7h-2l2.2 3H0z";

export function Mark({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 12 10" className={className} fill="currentColor" aria-hidden><path d={MARK_PATH} /></svg>;
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark className="h-[22px] w-auto" />
      <span className="text-[15px] font-bold uppercase leading-[0.9] tracking-[-0.045em]">Brand<br />Forge</span>
    </span>
  );
}
