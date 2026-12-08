import type { GameDownload, Requirements, RoadmapStep } from "@/content/games";
import { formatBytes, formatDate, ui, type Lang } from "@/lib/i18n";

/* ---------- Abschnittskopf innerhalb einer Spielwelt ---------- */

export function WorldHeading({ id, title, intro }: { id: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="heading text-2xl text-g-fg sm:text-3xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-g-muted">{intro}</p>}
    </div>
  );
}

/* ---------- Fahrplan (echte Abfolge → nummeriert) ---------- */

export function Roadmap({ steps, lang }: { steps: RoadmapStep[]; lang: Lang }) {
  const t = ui[lang].game;
  return (
    <ol className="grid gap-px overflow-hidden border border-g-line bg-g-line md:grid-cols-4">
      {steps.map((step, i) => {
        const current = step.state === "current";
        const done = step.state === "done";
        return (
          <li
            key={step.title.de}
            aria-current={current ? "step" : undefined}
            className={`relative bg-g-bg p-6 sm:p-7 ${current ? "bg-g-surface" : ""}`}
          >
            {current && <span className="absolute inset-x-0 top-0 h-[3px] bg-g-accent" aria-hidden="true" />}
            <div className="flex items-center justify-between">
              <span className={`w-expanded text-3xl font-extrabold tabular-nums ${done || current ? "text-g-fg" : "text-g-muted/50"}`}>
                {i + 1}
              </span>
              <span className={`meta ${current ? "text-g-accent-text" : done ? "text-g-fg/70" : "text-g-muted/70"}`}>
                {done ? t.done : current ? t.now : step.when?.[lang] ?? t.next}
              </span>
            </div>
            <h3 className={`heading mt-6 text-lg ${step.state === "upcoming" ? "text-g-fg/70" : "text-g-fg"}`}>
              {step.title[lang]}
            </h3>
            <p className="mt-2 text-sm text-g-muted">{step.text[lang]}</p>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Highlights als Definitionsliste ---------- */

export function Highlights({ items }: { items: { title: string; text: string }[] }) {
  return (
    <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
      {items.map((h) => (
        <div key={h.title} className="border-t border-g-line pt-5">
          <dt className="heading text-lg text-g-fg">{h.title}</dt>
          <dd className="mt-2 text-g-muted">{h.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- 1-Klick-Download ---------- */

export function DownloadPanel({ download, title, lang }: { download: GameDownload; title: string; lang: Lang }) {
  const t = ui[lang].game;
  return (
    <div className="grid gap-8 border border-g-line bg-g-surface p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
      <div>
        <p className="meta text-g-accent-text">{t.version} {download.version}</p>
        <p className="heading mt-2 text-2xl text-g-fg sm:text-3xl">{t.forPlatform(title, download.platform)}</p>
        <dl className="meta mt-6 grid grid-cols-2 gap-x-8 gap-y-3 text-g-muted sm:grid-cols-3">
          <div>
            <dt>{t.size}</dt>
            <dd className="text-g-fg">{formatBytes(download.sizeBytes, lang)}</dd>
          </div>
          <div>
            <dt>{t.published}</dt>
            <dd className="text-g-fg">{formatDate(download.releasedAt, lang)}</dd>
          </div>
          <div>
            <dt>{t.file}</dt>
            <dd className="break-all text-g-fg">{download.fileName}</dd>
          </div>
        </dl>
        {download.sha256 && (
          <details className="mt-5 text-sm text-g-muted">
            <summary className="cursor-pointer text-g-fg/80 hover:text-g-fg">{t.checksum}</summary>
            <p className="mt-2 break-all font-mono text-xs">SHA-256: {download.sha256}</p>
          </details>
        )}
      </div>
      <a href={download.url} download={download.fileName} className="btn-accent min-h-[3.75rem] px-10 text-base">
        <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
          <path d="M10 2v11m0 0-4.5-4.5M10 13l4.5-4.5M3 17h14" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        {t.download}
      </a>
    </div>
  );
}

/* ---------- Systemanforderungen ---------- */

export function RequirementsTable({ req, lang }: { req: Requirements; lang: Lang }) {
  const t = ui[lang].game;
  const keys = Array.from(new Set([...Object.keys(req.minimum), ...Object.keys(req.recommended ?? {})]));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-g-line text-g-fg">
            <th scope="col" className="meta py-3 pr-6 font-medium text-g-muted">
              <span className="sr-only">{t.component}</span>
            </th>
            <th scope="col" className="meta py-3 pr-6">{t.minimum}</th>
            {req.recommended && <th scope="col" className="meta py-3">{t.recommended}</th>}
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => (
            <tr key={k} className="border-b border-g-line/60">
              <th scope="row" className="py-3 pr-6 font-medium text-g-muted">{k}</th>
              <td className="py-3 pr-6 text-g-fg">{req.minimum[k] ?? "–"}</td>
              {req.recommended && <td className="py-3 text-g-fg">{req.recommended[k] ?? "–"}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- FAQ ---------- */

export function Faq({ items, tone = "world" }: { items: readonly { q: string; a: string }[]; tone?: "world" | "studio" }) {
  const line = tone === "world" ? "border-g-line" : "border-graphite/15";
  const q = tone === "world" ? "text-g-fg" : "text-graphite";
  const a = tone === "world" ? "text-g-muted" : "text-titan-700";
  const icon = tone === "world" ? "bg-g-accent-text" : "bg-graphite";
  return (
    <div className={`border-t ${line}`}>
      {items.map((item) => (
        <details key={item.q} className={`group border-b ${line}`}>
          <summary className={`flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-semibold sm:text-lg ${q} [&::-webkit-details-marker]:hidden`}>
            {item.q}
            <span className="relative h-3 w-3 shrink-0" aria-hidden="true">
              <span className={`absolute left-0 top-[5px] h-[2px] w-3 ${icon}`} />
              <span className={`absolute left-[5px] top-0 h-3 w-[2px] transition-transform duration-200 group-open:scale-y-0 ${icon}`} />
            </span>
          </summary>
          <p className={`max-w-prose pb-6 ${a}`}>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
