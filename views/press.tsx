import { PageIntro } from "@/components/StudioBlocks";
import { GermanyMark, Mark } from "@/components/Wordmark";
import { site } from "@/lib/site";
import { asset } from "@/lib/asset";
import { games } from "@/content/games";
import { paths, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldWebPage, pageMetadata } from "@/lib/seo";
import { JsonLd } from "./shell";

const copy = {
  de: {
    title: "Presse",
    metaTitle: "Presse & Creator",
    description:
      "Pressekontakt, Logos und Fakten zu Titan Games, dem angemeldeten, unabhängigen Spielestudio aus Deutschland, und seinen Spielen.",
    intro: "Für Presse, Creator und Streamer. Keys für Alpha, Beta und Release, Interviews oder Material bekommst du über",
    factsHeading: "Studio in Kürze",
    facts: [
      ["Name", site.name],
      ["Sitz", `${site.legal.region}, Deutschland`],
      ["Geschäftsführer", site.legal.managingDirector],
      ["Status", "Angemeldetes, unabhängiges Unternehmen ohne Publisher"],
      ["Web", site.domain],
    ],
    logoHeading: "Logo",
    logoText: "Das Logo als SVG – bitte nicht verzerren, umfärben oder mit Effekten versehen.",
    logoDownload: "Logo herunterladen (SVG)",
    logoLight: "Logo auf hellem Grund",
    logoDark: "Logo auf dunklem Grund",
    gamesHeading: "Spiele im Überblick",
  },
  en: {
    title: "Press",
    metaTitle: "Press & creators",
    description:
      "Press contact, logos and facts about Titan Games, the registered, independent game studio from Germany, and its games.",
    intro: "For press, creators and streamers. For alpha, beta and release keys, interviews or assets, email",
    factsHeading: "Studio at a glance",
    facts: [
      ["Name", site.name],
      ["Based in", `${site.legal.regionEn}, Germany`],
      ["Managing director", site.legal.managingDirector],
      ["Status", "Registered, independent company, no publisher"],
      ["Web", site.domain],
    ],
    logoHeading: "Logo",
    logoText: "The logo as SVG – please don't distort, recolour or add effects.",
    logoDownload: "Download logo (SVG)",
    logoLight: "Logo on light background",
    logoDark: "Logo on dark background",
    gamesHeading: "Games at a glance",
  },
} as const;

export function pressMetadata(lang: Lang) {
  const c = copy[lang];
  return pageMetadata({ lang, path: paths.press, title: c.metaTitle, description: c.description, card: { eyebrow: ui[lang].footer.press, cta: ui[lang].og.press } });
}

export function PressView({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const t = ui[lang];
  return (
    <>
      <PageIntro title={c.title}>
        <p>
          {c.intro}{" "}
          <a href={`mailto:${site.contact.info}`} className="link-underline font-semibold text-graphite">
            {site.contact.info}
          </a>
          .
        </p>
      </PageIntro>

      <section aria-labelledby="facts-studio-h" className="bg-titan-50">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="facts-studio-h" className="heading text-2xl">{c.factsHeading}</h2>
            <p className="meta mt-4 inline-flex items-center gap-2 text-titan-600">
              <GermanyMark /> {t.company.badge}
            </p>
          </div>
          <dl className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
            {c.facts.map(([k, v]) => (
              <div key={k} className="border-t border-graphite/20 py-4">
                <dt className="meta text-titan-600">{k}</dt>
                <dd className="mt-1 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="logo-h" className="brushed">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="logo-h" className="heading text-2xl">{c.logoHeading}</h2>
            <p className="mt-4 text-titan-700">{c.logoText}</p>
            <a href={asset("/icon.svg")} download="titan-games-logo.svg" className="btn-line mt-6">
              {c.logoDownload}
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            <div className="grid aspect-[4/3] place-items-center border border-graphite/15 bg-alu-100 text-alu-ink" role="img" aria-label={c.logoLight}>
              <Mark className="h-24 w-24" />
            </div>
            <div className="grid aspect-[4/3] place-items-center border border-graphite/15 bg-alu-ink text-alu-50" role="img" aria-label={c.logoDark}>
              <Mark className="h-24 w-24" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="facts-h" className="bg-titan-50">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <h2 id="facts-h" className="heading text-2xl lg:col-span-4">{c.gamesHeading}</h2>
          <div className="lg:col-span-8">
            {games.map((g) => (
              <div key={g.slug} className="border-t border-graphite/25 py-6">
                <p className="heading text-xl">{g.title}</p>
                <p className="mt-2 max-w-prose text-titan-700">{g.summary[lang]}</p>
                <p className="meta mt-3 flex flex-wrap gap-x-6 text-titan-600">
                  <span>{g.genre[lang]}</span>
                  <span>{g.platforms[lang].join(", ")}</span>
                  <span>{g.releaseLabel[lang]}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <JsonLd
        data={graph(
          ldWebPage(lang, paths.press[lang], c.metaTitle, c.description),
          ldBreadcrumbs([homeCrumb(lang), { name: c.title, path: paths.press[lang] }])
        )}
      />
    </>
  );
}
