import { FeedbackSection, PageIntro } from "@/components/StudioBlocks";
import { DonateBanner } from "@/components/Donate";
import { Faq } from "@/components/GameSections";
import { paths, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldFaq, ldWebPage, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "./shell";

const copy = {
  de: {
    title: "Support",
    metaTitle: "Support & Hilfe",
    description:
      "Hilfe zu Vorregistrierung, Downloads und Installation der Spiele von Titan Games. Support per E-Mail an support@titan-games.de, Feedback an info@titan-games.de.",
    introBefore: "Antworten auf die häufigsten Fragen. Nichts dabei? Schreib an",
    introAfter: "– wir antworten in der Regel innerhalb von zwei Werktagen.",
    feedbackBefore: "Feedback, Ideen und Änderungswünsche fürs Spiel gehen an",
    feedbackAfter: "Wir prüfen jede Nachricht, und was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um.",
    faqHeading: "Häufige Fragen",
    faq: [
      {
        q: "Ich habe keine Bestätigungs-Mail bekommen.",
        a: "Schau im Spam- oder Werbung-Ordner nach. Die Mail kommt von einer Adresse mit @titan-games.de. Ist sie nach 15 Minuten nicht da, registriere dich einfach noch einmal oder schreib an support@titan-games.de.",
      },
      {
        q: "Wie gebe ich Feedback oder schlage Änderungen vor?",
        a: "Schreib an info@titan-games.de – gern mit Screenshots oder einer kurzen Beschreibung, wo im Spiel du warst. Jedes Feedback wird geprüft, und alles, was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um.",
      },
      {
        q: "Welche exklusiven Inhalte bekommen Vorregistrierte und Tester?",
        a: "Vorregistrierte sowie Alpha- und Beta-Tester erhalten immer Inhalte, die es nur für sie gibt. Was genau, kündigen wir pro Spiel per E-Mail an. Damit sie dir zugeordnet werden, nutze beim Spielen dieselbe E-Mail-Adresse wie bei der Vorregistrierung.",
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
        a: "Lade Spiele nur von titan-games.de herunter. Erscheint die Meldung trotzdem, kannst du unter „Weitere Informationen“ prüfen, dass Titan Games als Herausgeber angegeben ist.",
      },
      {
        q: "Wie bekomme ich Updates?",
        a: "Neue Versionen erscheinen auf der jeweiligen Spielseite. Vorregistrierte und Käufer:innen bekommen bei großen Updates eine E-Mail.",
      },
      {
        q: "Wer steckt hinter Titan Games?",
        a: "Titan Games ist ein in Deutschland angemeldetes, unabhängiges Spielestudio. Alle Angaben zum Unternehmen findest du im Impressum.",
      },
    ],
  },
  en: {
    title: "Support",
    metaTitle: "Support & help",
    description:
      "Help with pre-registration, downloads and installing games from Titan Games. Email support@titan-games.de for help and info@titan-games.de for feedback.",
    introBefore: "Answers to the most common questions. Can't find yours? Email",
    introAfter: "– we usually reply within two working days.",
    feedbackBefore: "Feedback, ideas and change requests for the game go to",
    feedbackAfter: "We review every message, and whatever genuinely makes the game better, we implement – without exception.",
    faqHeading: "FAQ",
    faq: [
      {
        q: "I didn't receive a confirmation email.",
        a: "Check your spam or promotions folder. The email comes from an @titan-games.de address. If it hasn't arrived after 15 minutes, simply register again or email support@titan-games.de.",
      },
      {
        q: "How do I give feedback or suggest changes?",
        a: "Email info@titan-games.de – screenshots or a short note on where you were in the game help a lot. Every piece of feedback is reviewed, and whatever genuinely makes the game better, we implement without exception.",
      },
      {
        q: "What exclusive content do pre-registered players and testers get?",
        a: "Pre-registered players and alpha and beta testers always receive content that is theirs alone. We announce the details for each game by email. To make sure it's assigned to you, play with the same email address you pre-registered with.",
      },
      {
        q: "How do I unsubscribe from emails?",
        a: "Every email has an unsubscribe link at the bottom. One click and you won't receive any more messages.",
      },
      {
        q: "The download won't start or keeps stopping.",
        a: "Make sure you have enough free disk space and start the download again. Large files download most reliably on a stable connection. If that doesn't help, email us with your browser and the error message.",
      },
      {
        q: "Windows shows a warning when I run the installer.",
        a: "Only download games from titan-games.de. If the message still appears, click “More info” to check that Titan Games is listed as the publisher.",
      },
      {
        q: "How do I get updates?",
        a: "New versions appear on the game's page. Pre-registered players and buyers get an email for major updates.",
      },
      {
        q: "Who is behind Titan Games?",
        a: "Titan Games is an independent game studio registered in Germany. You'll find all company details in our legal notice.",
      },
    ],
  },
} as const;

export function supportMetadata(lang: Lang) {
  const c = copy[lang];
  return pageMetadata({ lang, path: paths.support, title: c.metaTitle, description: c.description, card: { eyebrow: ui[lang].nav.support, cta: ui[lang].og.help } });
}

export function SupportView({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <>
      <PageIntro title={c.title}>
        <p>
          {c.introBefore}{" "}
          <a href={`mailto:${site.contact.support}`} className="link-underline font-semibold text-graphite">
            {site.contact.support}
          </a>{" "}
          {c.introAfter}
        </p>
        <p className="mt-4 text-base">
          {c.feedbackBefore}{" "}
          <a href={`mailto:${site.contact.info}`} className="link-underline font-semibold text-graphite">
            {site.contact.info}
          </a>
          . {c.feedbackAfter}
        </p>
      </PageIntro>
      <section aria-labelledby="support-faq" className="bg-titan-50">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <h2 id="support-faq" className="heading text-2xl lg:col-span-4">{c.faqHeading}</h2>
          <div className="lg:col-span-8">
            <Faq items={c.faq} tone="studio" />
          </div>
        </div>
      </section>
      <DonateBanner lang={lang} />

      <FeedbackSection lang={lang} />
      <JsonLd
        data={graph(
          ldWebPage(lang, paths.support[lang], c.metaTitle, c.description),
          ldFaq(c.faq),
          ldBreadcrumbs([homeCrumb(lang), { name: c.title, path: paths.support[lang] }])
        )}
      />
    </>
  );
}
