import Link from "next/link";
import { DonateBanner } from "@/components/Donate";
import { CompanyFacts, FeedbackSection, PageIntro, Promises } from "@/components/StudioBlocks";
import { GermanyMark } from "@/components/Wordmark";
import { paths, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldWebPage, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "./shell";

const copy = {
  de: {
    title: "Studio",
    metaTitle: "Über das Studio",
    description:
      "Titan Games ist ein angemeldetes, unabhängiges Spielestudio aus Deutschland ohne Publisher. So arbeiten wir, das versprechen wir unseren Spielern – und so erreichst du uns.",
    intro:
      "Titan Games ist ein unabhängiges Spielestudio aus Deutschland. Wir bauen Spiele, die wir selbst spielen wollen, und eine Community, die mit uns wächst.",
    principlesHeading: "So arbeiten wir",
    principles: [
      { title: "Unabhängig", text: "Kein Publisher, keine Kompromisse bei dem, was ins Spiel kommt. Wir entscheiden selbst – und die Community redet mit." },
      { title: "Direkt", text: "Unsere Spiele erscheinen zuerst hier. Du lädst sie direkt beim Studio herunter, ohne Umweg und ohne Abo." },
      { title: "Offen", text: "Wir zeigen, woran wir arbeiten: mit Devlogs, Alpha- und Beta-Phasen und einem Fahrplan auf jeder Spielseite." },
    ],
    promiseHeading: "Feedback und exklusive Inhalte",
    promiseIntro:
      "Zwei Dinge gelten bei uns ohne Ausnahme: Gutes Feedback landet im Spiel. Und wer früh dabei ist, bekommt etwas, das andere nicht bekommen.",
    companyHeading: "Unternehmen",
    companyIntro: "Titan Games ist ein in Deutschland angemeldetes Unternehmen. Alle Pflichtangaben stehen im Impressum.",
    imprint: "Zum Impressum",
    contactHeading: "Kontakt",
    contacts: [
      { key: "support", label: "Support", text: "Hilfe bei Vorregistrierung, Downloads, Installation und Fehlern im Spiel." },
      { key: "info", label: "Info", text: "Feedback, Änderungswünsche, Bewerbungen, Presse, Kooperationen und alles andere." },
    ],
    jobs: "Du willst bei Titan Games mitmachen? Schick deine Bewerbung mit ein paar Sätzen über dich und Arbeitsproben an",
    press: "Material für Presse und Creator findest du auf der",
    pressLink: "Presseseite",
  },
  en: {
    title: "Studio",
    metaTitle: "About the studio",
    description:
      "Titan Games is a registered, independent, publisher-free game studio from Germany. How we work, what we promise our players – and how to reach us.",
    intro:
      "Titan Games is an independent game studio from Germany. We make the games we want to play ourselves, and build a community that grows with us.",
    principlesHeading: "How we work",
    principles: [
      { title: "Independent", text: "No publisher, no compromises on what goes into the game. We decide for ourselves – and the community has a say." },
      { title: "Direct", text: "Our games launch here first. You download them straight from the studio, no detours and no subscription." },
      { title: "Open", text: "We show what we're working on: with devlogs, alpha and beta phases and a roadmap on every game page." },
    ],
    promiseHeading: "Feedback and exclusive content",
    promiseIntro:
      "Two things hold true without exception: good feedback ends up in the game. And those who join early get something no one else does.",
    companyHeading: "Company",
    companyIntro: "Titan Games is a company registered in Germany. All legally required details are in our legal notice.",
    imprint: "View legal notice",
    contactHeading: "Contact",
    contacts: [
      { key: "support", label: "Support", text: "Help with pre-registration, downloads, installation and in-game bugs." },
      { key: "info", label: "Info", text: "Feedback, change requests, job applications, press, partnerships and everything else." },
    ],
    jobs: "Want to join Titan Games? Send your application with a few lines about yourself and samples of your work to",
    press: "Assets for press and creators are on our",
    pressLink: "press page",
  },
} as const;

export function studioMetadata(lang: Lang) {
  const c = copy[lang];
  return pageMetadata({ lang, path: paths.studio, title: c.metaTitle, description: c.description, card: { eyebrow: ui[lang].nav.studio, cta: ui[lang].og.studio } });
}

export function StudioView({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const t = ui[lang];
  return (
    <>
      <PageIntro
        title={c.title}
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <GermanyMark /> {t.company.badge}
          </span>
        }
      >
        <p>{c.intro}</p>
      </PageIntro>

      <section aria-labelledby="principles-h" className="bg-titan-50">
        <div className="page-x py-20 sm:py-28">
          <h2 id="principles-h" className="heading text-2xl sm:text-3xl">{c.principlesHeading}</h2>
          <dl className="mt-12 grid gap-10 md:grid-cols-3">
            {c.principles.map((p) => (
              <div key={p.title} className="border-t-[3px] border-graphite pt-5">
                <dt className="display text-3xl">{p.title}</dt>
                <dd className="mt-4 text-titan-700">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="feedback" aria-labelledby="promise-h" className="brushed scroll-mt-16">
        <div className="page-x py-20 sm:py-28">
          <p className="meta text-titan-600">{t.promises.eyebrow}</p>
          <h2 id="promise-h" className="heading mt-3 text-2xl sm:text-3xl">{c.promiseHeading}</h2>
          <p className="mb-12 mt-4 max-w-2xl text-lg text-titan-700">{c.promiseIntro}</p>
          <Promises lang={lang} id="versprechen-studio" />
        </div>
      </section>

      <DonateBanner lang={lang} />

      <FeedbackSection lang={lang} />

      <section id="unternehmen" aria-labelledby="company-h" className="scroll-mt-16 bg-titan-50">
        <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="company-h" className="heading flex items-center gap-3 text-2xl sm:text-3xl">
              <GermanyMark className="scale-125" /> {c.companyHeading}
            </h2>
            <p className="mt-4 text-titan-700">{c.companyIntro}</p>
            <Link href={paths.imprint[lang]} className="btn-line mt-6">
              {c.imprint}
            </Link>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <CompanyFacts lang={lang} />
          </div>
        </div>
      </section>

      <section id="kontakt" aria-labelledby="contact-h" className="brushed scroll-mt-16">
        <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <h2 id="contact-h" className="heading text-2xl sm:text-3xl lg:col-span-4">{c.contactHeading}</h2>
          <div className="lg:col-span-8">
            <dl className="grid gap-8 sm:grid-cols-2">
              {c.contacts.map((ct) => {
                const mail = site.contact[ct.key];
                return (
                  <div key={ct.key} className="border-t-[3px] border-graphite pt-4">
                    <dt className="meta text-titan-600">{ct.label}</dt>
                    <dd className="mt-1">
                      <a href={`mailto:${mail}`} className="link-underline break-all text-lg font-semibold">
                        {mail}
                      </a>
                      <p className="mt-2 text-titan-700">{ct.text}</p>
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-10 max-w-2xl text-titan-700">
              {c.jobs}{" "}
              <a href={`mailto:${site.contact.info}`} className="link-underline font-semibold text-graphite">
                {site.contact.info}
              </a>
              .
            </p>
            <p className="mt-3 text-titan-700">
              {c.press}{" "}
              <Link href={paths.press[lang]} className="link-underline text-graphite">
                {c.pressLink}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <JsonLd
        data={graph(
          ldWebPage(lang, paths.studio[lang], c.metaTitle, c.description, "AboutPage"),
          ldBreadcrumbs([homeCrumb(lang), { name: c.title, path: paths.studio[lang] }])
        )}
      />
    </>
  );
}
