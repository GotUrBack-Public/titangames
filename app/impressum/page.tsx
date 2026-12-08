import type { Metadata } from "next";
import { PageIntro } from "@/components/StudioBlocks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Impressum",
  alternates: { canonical: "/impressum/" },
  robots: { index: true, follow: true },
};

/** Fehlende Pflichtangaben werden auffällig markiert, damit sie vor dem Livegang auffallen. */
function V({ value, label }: { value: string; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="bg-heat-gold/40 px-1 text-graphite">[{label} fehlt]</mark>;
}

export default function ImprintPage() {
  const l = site.legal;
  return (
    <>
      <PageIntro title="Impressum" />
      <section className="bg-titan-50">
        <div className="page-x py-14 sm:py-20">
          <div className="prose-titan">
            <h2>Angaben gemäß § 5 DDG</h2>
            <p>
              <V value={l.owner} label="Name / Firma" />
              <br />
              {l.representative && (
                <>
                  {l.representative}
                  <br />
                </>
              )}
              <V value={l.street} label="Straße und Hausnummer" />
              <br />
              <V value={l.city} label="PLZ und Ort" />
              <br />
              {l.country}
            </p>

            <h2>Kontakt</h2>
            <p>
              E-Mail: <a href={`mailto:${l.email}`}>{l.email}</a>
              {l.phone && (
                <>
                  <br />
                  Telefon: {l.phone}
                </>
              )}
            </p>

            {l.register && (
              <>
                <h2>Registereintrag</h2>
                <p>{l.register}</p>
              </>
            )}

            {l.vatId && (
              <>
                <h2>Umsatzsteuer-ID</h2>
                <p>Umsatzsteuer-Identifikationsnummer gemäß § 27 a UStG: {l.vatId}</p>
              </>
            )}

            <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
            <p>
              <V value={l.responsibleForContent} label="Name und Anschrift" />
            </p>

            <h2>Verbraucherstreitbeilegung</h2>
            <p>
              Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
              Verbraucherschlichtungsstelle teilzunehmen.
            </p>

            <h2>Haftung für Inhalte und Links</h2>
            <p>
              Die Inhalte dieser Seiten wurden mit Sorgfalt erstellt. Für die Richtigkeit,
              Vollständigkeit und Aktualität können wir jedoch keine Gewähr übernehmen. Für Inhalte
              externer Links sind ausschließlich deren Betreiber verantwortlich; zum Zeitpunkt der
              Verlinkung waren keine Rechtsverstöße erkennbar.
            </p>

            <h2>Urheberrecht</h2>
            <p>
              Die Inhalte, Spiele, Grafiken und Marken auf dieser Website sind urheberrechtlich
              geschützt. Eine Verwendung außerhalb der Grenzen des Urheberrechts bedarf der
              schriftlichen Zustimmung von {site.name}. Für Presse- und Creator-Material gelten die
              Hinweise auf der Presseseite.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
