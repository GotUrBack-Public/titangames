"use client";

import { useState } from "react";
import { ui, type Lang } from "@/lib/i18n";

/**
 * Trailer mit Zwei-Klick-Lösung: YouTube wird erst nach Klick geladen
 * (datenschutzfreundlich, keine Verbindung zu Google beim Seitenaufruf).
 */
export function Trailer({ youtubeId, title, lang }: { youtubeId: string; title: string; lang: Lang }) {
  const t = ui[lang].trailer;
  const [load, setLoad] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden border border-g-line bg-g-surface">
      {load ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&hl=${lang}`}
          title={t.title(title)}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoad(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center"
        >
          <span className="grid h-20 w-20 place-items-center bg-g-accent text-g-accent-ink transition-transform group-hover:scale-105">
            <svg viewBox="0 0 20 20" className="ml-1 h-7 w-7" aria-hidden="true">
              <path d="M5 3l12 7-12 7z" fill="currentColor" />
            </svg>
          </span>
          <span className="heading text-lg text-g-fg">{t.play}</span>
          <span className="max-w-sm text-xs text-g-muted">
            {t.notice}
          </span>
        </button>
      )}
    </div>
  );
}
