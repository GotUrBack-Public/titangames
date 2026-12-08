"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { langs, switchLangPath, ui, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/** Sprachwahl DE | EN – springt auf dieselbe Seite in der anderen Sprache. */
export function LangSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const pathname = usePathname() ?? "/";
  const t = ui[lang];
  return (
    <nav aria-label={t.langLabel} className={className}>
      <ul className="flex h-9 items-stretch sm:h-10 border border-graphite/20 text-xs font-bold tracking-wide">
        {langs.map((l) => {
          const active = l === lang;
          return (
            <li key={l} className="flex">
              {active ? (
                <span
                  aria-current="true"
                  className="grid w-8 place-items-center bg-graphite text-titan-50 sm:w-10"
                  title={t.langNames[l]}
                >
                  <span className="sr-only">{t.langNames[l]}</span>
                  <span aria-hidden="true">{l.toUpperCase()}</span>
                </span>
              ) : (
                <Link
                  href={switchLangPath(pathname, l)}
                  hrefLang={l}
                  lang={l}
                  title={t.langNames[l]}
                  className="grid w-8 place-items-center text-titan-600 sm:w-10 transition-colors hover:bg-graphite/[0.06] hover:text-graphite"
                >
                  <span className="sr-only">{t.langNames[l]}</span>
                  <span aria-hidden="true">{l.toUpperCase()}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Hell/Dunkel-Umschalter. Beide Symbole sind im HTML, CSS zeigt das passende – kein Flackern. */
export function ThemeToggle({ lang }: { lang: Lang }) {
  const [theme, setTheme] = useTheme();
  const t = ui[lang];
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="grid h-9 w-9 place-items-center border border-graphite/20 sm:h-10 sm:w-10 text-graphite transition-colors hover:bg-graphite/[0.06]"
      aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
      title={theme === "dark" ? t.themeToLight : t.themeToDark}
    >
      {/* Mond: im hellen Design sichtbar */}
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] dark:hidden" aria-hidden="true">
        <path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1Z" fill="currentColor" />
      </svg>
      {/* Sonne: im dunklen Design sichtbar */}
      <svg viewBox="0 0 20 20" className="hidden h-[18px] w-[18px] dark:block" aria-hidden="true">
        <circle cx="10" cy="10" r="3.6" fill="currentColor" />
        <path
          d="M10 1.5v2.2M10 16.3v2.2M1.5 10h2.2M16.3 10h2.2M4 4l1.6 1.6M14.4 14.4 16 16M4 16l1.6-1.6M14.4 5.6 16 4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
        />
      </svg>
    </button>
  );
}
