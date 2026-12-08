"use client";

import { useEffect, useState } from "react";
import { fetchPreregCounts } from "@/lib/preregister";
import { numberLocale, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

/**
 * „1.234 bereits vorregistriert“ – zählt nur bestätigte Anmeldungen.
 * Unter site.preregCounterMin steht stattdessen „Sei unter den Ersten“.
 * Ist der Server nicht erreichbar, erscheint gar nichts.
 */
export function PreregCount({ slug, lang, className = "" }: { slug: string; lang: Lang; className?: string }) {
  const t = ui[lang].counter;
  const [target, setTarget] = useState<number | null>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchPreregCounts().then((c) => {
      if (alive && c && typeof c[slug] === "number") setTarget(c[slug]);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  // kurz hochzählen (ohne Animation, wenn das System reduzierte Bewegung wünscht)
  useEffect(() => {
    if (target === null || target < site.preregCounterMin) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target < 20) {
      setShown(target);
      return;
    }
    const start = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setShown(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  // Platz von Anfang an freihalten, damit nichts springt, wenn die Zahl nachlädt
  if (target === null) {
    return (
      <p className={`meta invisible ${className}`} aria-hidden="true">
        &nbsp;
      </p>
    );
  }
  const big = target >= site.preregCounterMin;

  return (
    <p className={`meta inline-flex items-center gap-2 text-g-muted ${className}`}>
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping bg-g-accent opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 bg-g-accent" />
      </span>
      {big ? (
        <span>
          <span className="sr-only">{t.count(target.toLocaleString(numberLocale[lang]))}</span>
          <span aria-hidden="true">
            <strong className="font-semibold tabular-nums text-g-fg">{shown.toLocaleString(numberLocale[lang])}</strong>{" "}
            {t.count("").trim()}
          </span>
        </span>
      ) : (
        <span>{t.first}</span>
      )}
    </p>
  );
}
