import { site } from "@/lib/site";

export default function Studio() {
  return (
    <section id="studio" className="relative py-24">
      <div className="container-px">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
              Das Studio
            </p>
            <h2 className="section-title mt-3">
              Klein, unabhängig, <span className="text-gradient">besessen</span> von guten
              Spielen.
            </h2>
            <p className="mt-4 text-white/60">
              {site.studioName} wurde mit einer einfachen Idee gegründet: Spiele machen, die
              wir selbst lieben — und eine Community aufbauen, die mit uns wächst. Kein
              Publisher, keine Kompromisse. Nur wir und das nächste große Abenteuer.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { k: "Studio", v: "Unabhängig" },
              { k: "Plattform", v: "PC" },
              { k: "Status", v: site.released ? "Released" : "Beta" },
            ].map((s) => (
              <div key={s.k} className="glass rounded-2xl p-4 text-center">
                <div className="font-display text-lg font-bold text-white">{s.v}</div>
                <div className="mt-1 text-[11px] uppercase tracking-wider text-white/45">
                  {s.k}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}