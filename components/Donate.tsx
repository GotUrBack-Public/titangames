import { site } from "@/lib/site";
import { ui, type Lang } from "@/lib/i18n";

/* Unterstützen über Buy Me a Coffee – Link aus lib/site.ts (donateUrl). */

export const hasDonate = Boolean(site.donateUrl);

export function CoffeeIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 9h13v5.5A5.5 5.5 0 0 1 11.5 20h-2A5.5 5.5 0 0 1 4 14.5V9Z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5" />
    </svg>
  );
}

/** Goldener Button – in beiden Designs gleich (feste Farben), damit er überall auffällt. */
const gold =
  "inline-flex items-center justify-center gap-2.5 bg-heat-gold font-semibold text-alu-ink transition-colors hover:bg-[#DDB55A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heat-gold";

type Variant = "header" | "icon" | "large" | "inline";

export function DonateButton({
  lang,
  variant = "large",
  label,
  className = "",
}: {
  lang: Lang;
  variant?: Variant;
  label?: string;
  className?: string;
}) {
  if (!hasDonate) return null;
  const t = ui[lang].donate;
  const text = label ?? (variant === "large" ? t.cta : t.button);
  const size = {
    header: "min-h-[2.5rem] px-4 text-sm",
    icon: "h-9 w-9 sm:h-10 sm:w-10",
    large: "min-h-[3.25rem] px-7 text-base",
    inline: "min-h-[3rem] px-6 text-sm",
  }[variant];

  return (
    <a
      href={site.donateUrl}
      target="_blank"
      rel="noopener"
      className={`${gold} ${size} ${className}`}
      aria-label={variant === "icon" ? `${t.buttonLong} ${t.newTab}` : undefined}
      title={variant === "icon" ? t.buttonLong : undefined}
      data-donate={variant}
    >
      <CoffeeIcon className={variant === "large" ? "h-5 w-5" : "h-[18px] w-[18px]"} />
      {variant !== "icon" && (
        <span>
          {text}
          <span className="sr-only"> {t.newTab}</span>
        </span>
      )}
    </a>
  );
}

/** Auffälliges Band: Überschrift, kurzer Text, großer Button. */
export function DonateBanner({ lang, headingLevel = "h2" }: { lang: Lang; headingLevel?: "h2" | "h3" }) {
  if (!hasDonate) return null;
  const t = ui[lang].donate;
  const H = headingLevel;
  return (
    <section aria-labelledby={`donate-${lang}`} className="bg-heat-gold text-alu-ink">
      <div className="page-x grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <p className="meta flex items-center gap-2">
            <CoffeeIcon /> {t.eyebrow}
          </p>
          <H id={`donate-${lang}`} className="display mt-3 text-[clamp(2rem,4.5vw,3.5rem)]">
            {t.heading}
          </H>
          <p className="mt-5 max-w-2xl text-lg">{t.text}</p>
        </div>
        <div className="lg:col-span-4 lg:justify-self-end">
          <a
            href={site.donateUrl}
            target="_blank"
            rel="noopener"
            data-donate="banner"
            className="inline-flex min-h-[3.5rem] w-full items-center justify-center gap-3 bg-alu-ink px-8 text-base font-semibold text-alu-50 transition-colors hover:bg-alu-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alu-ink sm:w-auto"
          >
            <CoffeeIcon className="h-5 w-5" />
            <span>
              {t.cta}
              <span className="sr-only"> {t.newTab}</span>
            </span>
          </a>
          <p className="mt-3 text-sm lg:text-right">{t.note}</p>
        </div>
      </div>
    </section>
  );
}
