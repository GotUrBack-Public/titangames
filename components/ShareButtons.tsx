"use client";

import { useEffect, useState } from "react";
import { ui, type Lang } from "@/lib/i18n";

/**
 * Teilen ohne Fremd-Skripte: normale Links zu den Diensten, kein Tracking.
 * Auf dem Handy zusätzlich das System-Teilen-Menü.
 */
export function ShareButtons({ url, title, lang, className = "" }: { url: string; title: string; lang: Lang; className?: string }) {
  const t = ui[lang].share;
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = t.text(title);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const e = encodeURIComponent;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${e(`${text} ${url}`)}` },
    { label: "X", href: `https://x.com/intent/post?text=${e(text)}&url=${e(url)}` },
    { label: "Reddit", href: `https://www.reddit.com/submit?url=${e(url)}&title=${e(text)}` },
    { label: "Telegram", href: `https://t.me/share/url?url=${e(url)}&text=${e(text)}` },
    { label: t.email, href: `mailto:?subject=${e(title)}&body=${e(`${text}\n${url}`)}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(t.copy, url);
    }
  }

  const btn =
    "inline-flex min-h-[2.5rem] items-center border border-g-line px-4 text-sm font-semibold text-g-fg transition-colors hover:border-g-fg/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-accent";

  return (
    <div className={className} role="group" aria-label={t.label(title)}>
      <ul className="flex flex-wrap gap-2">
        {canShare && (
          <li>
            <button type="button" className={btn} onClick={() => navigator.share({ title, text, url }).catch(() => {})}>
              {t.native}
            </button>
          </li>
        )}
        <li>
          <button type="button" className={btn} onClick={copy} aria-live="polite">
            {copied ? `✓ ${t.copied}` : t.copy}
          </button>
        </li>
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className={btn}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
