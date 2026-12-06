import { site } from "@/lib/site";

const features = [
  {
    title: "Handgefertigte Spielwelt",
    text: "Jede Ecke wurde mit Liebe zum Detail gebaut — keine generischen Assets, kein Füllmaterial.",
    icon: "◈",
  },
  {
    title: "Community-getrieben",
    text: "Feedback aus der Beta fließt direkt in die Entwicklung ein. Du gestaltest das Spiel mit.",
    icon: "◎",
  },
  {
    title: "Fair & DRM-freundlich",
    text: "Einmal kaufen, für immer besitzen. Keine Abos, keine versteckten Kosten.",
    icon: "⬡",
  },
  {
    title: "Regelmäßige Updates",
    text: "Wir veröffentlichen Entwickler-Updates und Devlogs, damit du nichts verpasst.",
    icon: "✦",
  },
];

export default function Features() {
  return (
    <section id="game" className="relative py-24">
      <div className="container-px">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
            Das Spiel
          </p>
          <h2 className="section-title mt-3">
            Ein neues Studio. Ein <span className="text-gradient">neues Abenteuer.</span>
          </h2>
          <p className="mt-4 text-white/60">
            {site.studioName} ist ein unabhängiges Studio, das {site.gameName} entwickelt —
            ein Spiel, das wir selbst spielen wollen.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="glass group rounded-2xl p-6 transition-colors hover:border-brand-glow/40"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand/30 to-brand-accent/20 text-xl text-brand-glow">
                {f.icon}
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}