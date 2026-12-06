import { site } from "@/lib/site";

export default function BuySection() {
  if (!site.released) {
    return (
      <section id="buy" className="relative py-24">
        <div className="container-px">
          <div className="glass relative overflow-hidden rounded-3xl p-8 text-center sm:p-14">
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
            <div className="relative">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-2xl">
                🔒
              </div>
              <h2 className="section-title mt-5">Release steht noch aus</h2>
              <p className="mx-auto mt-3 max-w-md text-white/60">
                Kaufen & Downloaden ist bald möglich. Trage dich in die Beta-Liste ein, damit
                du zum Verkaufsstart sofort Bescheid weißt.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a href="#beta" className="btn-primary w-full sm:w-auto">
                  Zur Vorregistrierung
                </a>
                <a href="/auth" className="btn-ghost w-full sm:w-auto">
                  Konto erstellen
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="buy" className="relative py-24">
      <div className="container-px">
        <div className="glass relative overflow-hidden rounded-3xl p-8 sm:p-14">
          <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
                Jetzt erhältlich
              </p>
              <h2 className="section-title mt-3">
                Hol dir <span className="text-gradient">{site.gameName}</span>
              </h2>
              <p className="mt-4 text-white/60">
                Einmal kaufen, für immer spielen. Lade das Spiel direkt herunter oder hole es
                dir über deinen bevorzugten Store.
              </p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-black text-white">
                  {site.price} €
                </span>
                <span className="text-sm text-white/50">einmalig</span>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {site.links.steam && (
                  <a href={site.links.steam} className="btn-primary">
                    Bei Steam kaufen
                  </a>
                )}
                {site.links.itch && (
                  <a href={site.links.itch} className="btn-ghost">
                    Auf itch.io
                  </a>
                )}
                {site.links.download && (
                  <a href={site.links.download} className="btn-ghost">
                    Download
                  </a>
                )}
              </div>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-ink-900">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/30 via-ink-900 to-brand-accent/20" />
              <div className="absolute inset-0 grid place-items-center text-4xl">🎮</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}