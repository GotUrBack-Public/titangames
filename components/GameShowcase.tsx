import { site } from "@/lib/site";

export default function GameShowcase() {
  return (
    <section className="relative py-24">
      <div className="container-px">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* Art / media frame — replace with real screenshots or a trailer later */}
          <div className="group relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
            <div className="absolute inset-0 bg-gradient-to-br from-brand/30 via-ink-900 to-brand-accent/20" />
            <div className="absolute inset-0 bg-grid opacity-40" />
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-3xl backdrop-blur animate-float">
                  🎮
                </div>
                <p className="mt-4 text-sm text-white/60">Screenshot / Trailer folgt</p>
              </div>
            </div>
            <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[11px] uppercase tracking-wider text-white/70 backdrop-blur">
              {site.released ? "Release" : "In Arbeit"}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
              {site.gameName}
            </p>
            <h2 className="section-title mt-3">
              Dein nächstes Lieblingsspiel — <span className="text-gradient">bald.</span>
            </h2>
            <p className="mt-4 text-white/60">
              Wir bauen {site.gameName} mit Fokus auf Atmosphäre, Gameplay-Tiefe und eine
              Community, die mitentscheidet. Die Beta ist der erste Einblick — und du kannst
              dabei sein.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              {[
                "Closed Beta mit exklusivem Early-Access",
                "Direkter Draht zum Entwicklungsteam",
                "Fester Platz für alle Vorregistrierten",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/20 text-[11px] text-brand-glow">
                    ✓
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <a href="#beta" className="btn-primary mt-8">
              Platz sichern
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}