import type { Metadata } from "next";
import { PageIntro } from "@/components/StudioBlocks";
import { Faq } from "@/components/GameSections";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support",
  description: "Hilfe zu Vorregistrierung, Downloads und Installation von Spielen von Titan Games.",
  alternates: { canonical: "/support/" },
};

const faq = [
  {
    q: "Ich habe keine Bestätigungs-Mail bekommen.",
    a: "Schau im Spam- oder Werbung-Ordner nach. Die Mail kommt von einer Adresse mit @titangames.store. Ist sie nach 15 Minuten nicht da, registriere dich einfach noch einmal oder schreib uns.",
  },
  {
    q: "Wie melde ich mich von den E-Mails ab?",
    a: "In jeder E-Mail steht unten ein Abmelde-Link. Ein Klick genügt, danach bekommst du keine Nachrichten mehr.",
  },
  {
    q: "Der Download startet nicht oder bricht ab.",
    a: "Prüfe, ob genug Speicherplatz frei ist, und starte den Download erneut. Große Dateien laden am zuverlässigsten über eine stabile Verbindung. Hilft das nicht, schreib uns mit Browser und Fehlermeldung.",
  },
  {
    q: "Windows warnt beim Start des Installers.",
    a: "Lade Spiele nur von titangames.store herunter. Erscheint die Meldung trotzdem, kannst du unter „Weitere Informationen“ prüfen, dass Titan Games als Herausgeber angegeben ist.",
  },
  {
    q: "Wie bekomme ich Updates?",
    a: "Neue Versionen erscheinen auf der jeweiligen Spielseite. Vorregistrierte und Käufer:innen bekommen bei großen Updates eine E-Mail.",
  },
];

export default function SupportPage() {
  return (
    <>
      <PageIntro title="Support">
        <p>
          Antworten auf die häufigsten Fragen. Nichts dabei? Schreib an{" "}
          <a href={`mailto:${site.contact.support}`} className="link-underline font-semibold text-graphite">
            {site.contact.support}
          </a>{" "}
          – wir antworten in der Regel innerhalb von zwei Werktagen.
        </p>
      </PageIntro>
      <section aria-labelledby="support-faq" className="bg-titan-50">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <h2 id="support-faq" className="heading text-2xl lg:col-span-4">Häufige Fragen</h2>
          <div className="lg:col-span-8">
            <Faq items={faq} tone="studio" />
          </div>
        </div>
      </section>
    </>
  );
}
