export function InfoButton({ info, className = "" }: { info: string; className?: string }) {
  return (
    <span className={`group/info relative inline-flex shrink-0 ${className}`}>
      <button
        type="button"
        aria-label="More info"
        className="flex h-[16px] w-[16px] items-center justify-center rounded-full border border-border bg-panel2 text-[10px] font-bold leading-none text-muted transition-colors hover:border-accent/60 hover:text-accent focus:outline-none focus-visible:border-accent focus-visible:text-accent"
      >
        i
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 top-[22px] z-20 w-max max-w-[240px] rounded-md border border-border bg-panel2 px-2.5 py-1.5 text-[11.5px] font-normal normal-case leading-relaxed tracking-normal text-text opacity-0 shadow-lg transition-opacity duration-150 group-hover/info:opacity-100 group-focus-within/info:opacity-100"
      >
        {info}
      </span>
    </span>
  );
}
