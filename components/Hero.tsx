import { site } from "@/lib/site";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]" />
      <div className="pointer-events-none absolute right-10 top-40 h-64 w-64 rounded-full bg-brand-accent/10 blur-[100px]" />

      <div className="container-px relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/70 animate-fade-up">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            {site.released ? "Jetzt erhältlich" : "In Entwicklung · Beta startet bald"}
          </span>

          <h1 className="mt-6 text-balance font-display text-5xl font-black leading-[1.05] tracking-tight text-white animate-fade-up sm:text-7xl">
            {site.gameName.includes(":") ? (
              <>
                {site.gameName.split(":")[0]}
                <span className="text-gradient">:{site.gameName.split(":")[1]}</span>
              </>
            ) : (
              site.gameName
            )}
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-balance text-base text-white/60 animate-fade-up sm:text-lg">
            {site.studioName} entwickelt {site.gameName}. Sichere dir jetzt deinen Platz für
            die geschlossene Beta — und sei beim Release dabei.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 animate-fade-up sm:flex-row">
            <a href="#beta" className="btn-primary w-full sm:w-auto">
              Zur Beta-Vorregistrierung
            </a>
            <a href="#game" className="btn-ghost w-full sm:w-auto">
              Mehr zum Spiel
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}