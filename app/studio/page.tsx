import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/StudioBlocks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Studio",
  description: "Titan Games ist ein unabhängiges Spielestudio ohne Publisher. So arbeiten wir und so erreichst du uns.",
  alternates: { canonical: "/studio/" },
};

const principles = [
  {
    title: "Unabhängig",
    text: "Kein Publisher, keine Kompromisse bei dem, was ins Spiel kommt. Wir entscheiden selbst – und die Community redet mit.",
  },
  {
    title: "Direkt",
    text: "Unsere Spiele erscheinen zuerst hier. Du lädst sie direkt beim Studio herunter, ohne Umweg und ohne Abo.",
  },
  {
    title: "Offen",
    text: "Wir zeigen, woran wir arbeiten: mit Devlogs, Beta-Phasen und einem Fahrplan auf jeder Spielseite.",
  },
];

export default function StudioPage() {
  return (
    <>
      <PageIntro title="Studio">
        <p>
          Titan Games ist ein unabhängiges Spielestudio. Wir bauen Spiele, die wir selbst spielen
          wollen, und eine Community, die mit uns wächst.
        </p>
      </PageIntro>

      <section aria-labelledby="principles-h" className="bg-titan-50">
        <div className="page-x py-20 sm:py-28">
          <h2 id="principles-h" className="heading text-2xl sm:text-3xl">So arbeiten wir</h2>
          <dl className="mt-12 grid gap-10 md:grid-cols-3">
            {principles.map((p) => (
              <div key={p.title} className="border-t-[3px] border-graphite pt-5">
                <dt className="display text-3xl">{p.title}</dt>
                <dd className="mt-4 text-titan-700">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="contact-h" className="brushed">
        <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <h2 id="contact-h" className="heading text-2xl sm:text-3xl lg:col-span-4">Kontakt</h2>
          <dl className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
            {[
              ["Allgemein", site.contact.general],
              ["Support", site.contact.support],
              ["Presse", site.contact.press],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-graphite/25 pt-4">
                <dt className="meta text-titan-600">{k}</dt>
                <dd className="mt-1">
                  <a href={`mailto:${v}`} className="link-underline break-all font-semibold">{v}</a>
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-titan-700 lg:col-span-8 lg:col-start-5">
            Presseanfragen und Materialien findest du auf der <Link href="/presse/" className="link-underline text-graphite">Presseseite</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
