import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/StudioBlocks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Datenschutz",
  alternates: { canonical: "/datenschutz/" },
};

export default function PrivacyPage() {
  const l = site.legal;
  return (
    <>
      <PageIntro title="Datenschutz">
        <p>Welche Daten wir verarbeiten, wenn du diese Website nutzt – und welche nicht.</p>
      </PageIntro>
      <section className="bg-titan-50">
        <div className="page-x py-14 sm:py-20">
          <div className="prose-titan">
            <h2>Kurz gesagt</h2>
            <ul>
              <li>Wir setzen keine Tracking- oder Werbe-Cookies und keine Analyse-Tools ein.</li>
              <li>Schriften und Grafiken werden von unserem eigenen Server geladen, nicht von Google.</li>
              <li>Deine E-Mail-Adresse speichern wir nur, wenn du dich vorregistrierst und das bestätigst.</li>
            </ul>

            <h2>Verantwortlicher</h2>
            <p>
              {l.owner || "[Name / Firma – siehe Impressum]"}
              <br />
              {l.street || "[Straße]"}, {l.city || "[PLZ Ort]"}
              <br />
              E-Mail: <a href={`mailto:${l.email}`}>{l.email}</a>
            </p>

            <h2>Hosting</h2>
            <p>
              Diese Website wird über GitHub Pages (GitHub Inc., 88 Colin P. Kelly Jr. St, San
              Francisco, CA 94107, USA) ausgeliefert. Beim Aufruf verarbeitet der Hoster technisch
              notwendige Daten wie IP-Adresse, Datum und Uhrzeit, aufgerufene Seite und Browser, um
              die Seite auszuliefern und vor Missbrauch zu schützen. Rechtsgrundlage ist unser
              berechtigtes Interesse an einer sicheren und stabilen Bereitstellung (Art. 6 Abs. 1
              lit. f DSGVO). Eine Übermittlung in die USA erfolgt auf Grundlage des EU-US Data
              Privacy Framework.
            </p>

            <h2>Vorregistrierung und E-Mails</h2>
            <p>
              Wenn du dich für ein Spiel vorregistrierst, verarbeiten wir deine E-Mail-Adresse, das
              gewählte Spiel und den Zeitpunkt deiner Einwilligung. Du bekommst zuerst eine
              Bestätigungs-Mail (Double-Opt-in); erst nach deinem Klick auf den Link darin wirst du
              in die Liste aufgenommen. Wir nutzen die Adresse ausschließlich, um dich über das
              Spiel zu informieren – etwa zur Beta, zum Release und mit Neuigkeiten.
            </p>
            <p>
              Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie
              jederzeit über den Abmelde-Link in jeder E-Mail oder per Nachricht an uns widerrufen;
              deine Adresse wird dann gelöscht.
            </p>
            <p>
              Für Speicherung und Versand setzen wir Dienstleister ein, mit denen ein Vertrag zur
              Auftragsverarbeitung besteht: [Datenbank-Anbieter eintragen] und [E-Mail-Anbieter
              eintragen].
            </p>

            <h2>Downloads</h2>
            <p>
              Spieldateien werden über [Download-Anbieter eintragen] ausgeliefert. Dabei werden
              technisch notwendige Verbindungsdaten (z. B. IP-Adresse) verarbeitet, um die Datei zu
              übertragen (Art. 6 Abs. 1 lit. b und f DSGVO).
            </p>

            <h2>YouTube-Videos</h2>
            <p>
              Trailer sind über eine Zwei-Klick-Lösung eingebunden: Erst wenn du auf „Trailer
              abspielen“ klickst, wird das Video im erweiterten Datenschutzmodus von YouTube
              (Google Ireland Limited) geladen. Dabei werden Daten wie deine IP-Adresse an Google
              übertragen. Rechtsgrundlage ist deine Einwilligung durch den Klick (Art. 6 Abs. 1
              lit. a DSGVO).
            </p>

            <h2>E-Mail-Kontakt</h2>
            <p>
              Wenn du uns schreibst, verarbeiten wir deine Nachricht und Kontaktdaten, um deine
              Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO), und löschen sie, sobald
              sie nicht mehr benötigt werden.
            </p>

            <h2>Deine Rechte</h2>
            <p>
              Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der
              Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine erteilte
              Einwilligung jederzeit zu widerrufen. Außerdem kannst du dich bei einer
              Datenschutz-Aufsichtsbehörde beschweren. Schreib uns dazu an{" "}
              <a href={`mailto:${l.email}`}>{l.email}</a>.
            </p>

            <p className="!mt-12 text-sm">
              Stand: Dezember 2026. Angaben zum Anbieter findest du im{" "}
              <Link href="/impressum/">Impressum</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
