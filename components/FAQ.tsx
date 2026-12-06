const faqs = [
  {
    q: "Was ist die geschlossene Beta?",
    a: "Die Beta ist ein exklusiver Vorab-Zugang zu einer frühen Version des Spiels. Vorregistrierte erhalten bevorzugt Zugang, sobald die Beta startet.",
  },
  {
    q: "Kostet die Vorregistrierung etwas?",
    a: "Nein. Die Vorregistrierung ist kostenlos und unverbindlich. Du gehst keine Verpflichtung ein und kannst dich jederzeit austragen.",
  },
  {
    q: "Wann erscheint das Spiel?",
    a: "Wir arbeiten mit Hochdruck an der Fertigstellung. Das genaue Releasedatum geben wir rechtzeitig über die Beta-Liste und unsere Kanäle bekannt.",
  },
  {
    q: "Wie kann ich das Spiel nach dem Release kaufen?",
    a: "Zum Release wird hier ein Kaufen- und Download-Bereich freigeschaltet. Du kannst das Spiel dann direkt oder über Stores wie Steam erwerben.",
  },
  {
    q: "Welche Plattformen werden unterstützt?",
    a: "Geplant ist zunächst PC. Weitere Plattformen prüfen wir nach dem Release — abhängig vom Feedback der Community.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="relative py-24">
      <div className="container-px">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
            FAQ
          </p>
          <h2 className="section-title mt-3">Häufige Fragen</h2>
        </div>

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group glass rounded-2xl px-5 py-4 transition-colors open:border-brand-glow/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white">
                {f.q}
                <span className="text-brand-glow transition-transform group-open:rotate-45">
                  ＋
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}