type Props = { className?: string; showText?: boolean };

/**
 * Titan-Marke: ein T aus zwei Platten. Die Querplatte trägt die Anlauffarben
 * von erhitztem Titan – die einzige Stelle, an der das Logo Farbe hat.
 */
export function Mark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tg-heat" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#CFA243" />
          <stop offset="0.34" stopColor="#A85E36" />
          <stop offset="0.68" stopColor="#5E46A0" />
          <stop offset="1" stopColor="#2B67B0" />
        </linearGradient>
      </defs>
      <rect x="2" y="3" width="28" height="8" fill="url(#tg-heat)" />
      <path d="M11.5 13h9v16h-9z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className = "", showText = true }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-3 ${className}`}>
      <Mark />
      {showText && (
        <span className="w-expanded whitespace-nowrap text-[0.9rem] font-extrabold sm:text-[1.05rem] leading-none tracking-[-0.02em]">
          Titan Games
        </span>
      )}
    </span>
  );
}

/** Kleine Kennung in den Farben Deutschlands */
export function GermanyMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex h-3 w-[18px] shrink-0 flex-col overflow-hidden ring-1 ring-black/10 dark:ring-white/15 ${className}`} aria-hidden="true">
      <span className="h-1 bg-[#000]" />
      <span className="h-1 bg-[#DD0000]" />
      <span className="h-1 bg-[#FFCE00]" />
    </span>
  );
}
