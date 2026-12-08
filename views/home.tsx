import Link from "next/link";
import { CommunityBox } from "@/components/CommunityBox";
import { DonateBanner } from "@/components/Donate";
import { games, acceptsPreregistration, isDownloadable, themeStyle } from "@/content/games";
import { news } from "@/content/news";
import { GameHero } from "@/components/GameHero";
import { GameIndex, NewsList, Promises, SectionHead, TrustBar } from "@/components/StudioBlocks";
import { PreregisterForm } from "@/components/PreregisterForm";
import { GameTitle } from "@/components/GameTitle";
import { GermanyMark } from "@/components/Wordmark";
import { paths, ui, type Lang } from "@/lib/i18n";
import { graph, ldWebPage, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "./shell";

const copy = {
  de: {
    keywords: [
      "Titan Games",
      "Spielestudio",
      "Indie-Spielestudio",
      "Spielestudio Deutschland",
      "Indie Games aus Deutschland",
      "PC-Spiele",
      "Vorregistrierung",
      "Beta-Test",
      "Outbreak:Zero",
    ],
    studioHeading: "Wir bauen die Spiele, die wir selbst spielen wollen.",
    studioText:
      "Titan Games ist klein, unabhängig und ohne Publisher – und ein in Deutschland angemeldetes Unternehmen. Jedes Spiel erscheint zuerst hier: Wer sich vorregistriert, spielt Alpha und Beta vor allen anderen, bekommt exklusive Inhalte und lädt das fertige Spiel direkt bei uns herunter.",
    moreStudio: "Mehr über das Studio",
    promisesHeading: "Was du von uns erwarten kannst",
    games: "Spiele",
    allGames: "Alle Spiele",
    news: "Neuigkeiten",
    allPosts: "Alle Beiträge",
    finalText:
      "Trag dich ein: Du bekommst die Einladung, sobald es losgeht, und exklusive Inhalte, die es nur für Vorregistrierte gibt. Kostenlos und jederzeit abbestellbar.",
  },
  en: {
    keywords: [
      "Titan Games",
      "game studio",
      "indie game studio",
      "game studio Germany",
      "indie games from Germany",
      "PC games",
      "pre-registration",
      "beta test",
      "Outbreak:Zero",
    ],
    studioHeading: "We make the games we want to play ourselves.",
    studioText:
      "Titan Games is small, independent and publisher-free – and a company registered in Germany. Every game launches here first: pre-register to play the alpha and beta before anyone else, get exclusive content and download the finished game straight from us.",
    moreStudio: "More about the studio",
    promisesHeading: "What you can expect from us",
    games: "Games",
    allGames: "All games",
    news: "News",
    allPosts: "All posts",
    finalText:
      "Sign up and get your invitation the moment it starts – plus exclusive content reserved for pre-registered players. Free, and you can unsubscribe at any time.",
  },
} as const;

const homePreregGame = games.find(acceptsPreregistration);

export function homeMetadata(lang: Lang) {
  const t = ui[lang];
  return pageMetadata({
    lang,
    path: paths.home,
    absoluteTitle: `${site.name} – ${t.studioTagline}`,
    description: t.description,
    keywords: copy[lang].keywords,
    card: {
      eyebrow: t.og.homeEyebrow,
      title: t.og.homeTitle,
      text: t.og.homeText,
      cta: homePreregGame ? t.preregisterFor(homePreregGame.title) : t.og.games,
    },
  });
}

export function HomeView({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const c = copy[lang];
  // Im Rampenlicht: zuerst ein veröffentlichtes, dann ein vorregistrierbares Spiel
  const featured = games.find(isDownloadable) ?? games.find(acceptsPreregistration) ?? games[0];
  const preregGame = games.find(acceptsPreregistration);

  return (
    <>
      <h1 className="sr-only">
        {site.name} – {t.studioTagline}
      </h1>

      {featured && (
        <GameHero game={featured} lang={lang} context="home" aside={<CommunityBox lang={lang} />} />
      )}

      <TrustBar lang={lang} />

      {/* Studio */}
      <section aria-labelledby="studio-heading" className="brushed">
        <div className="page-x grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="studio-heading" className="display text-[clamp(2.2rem,5.2vw,4.25rem)]">
              {c.studioHeading}
            </h2>
            <p className="mt-8 max-w-xl text-lg text-titan-700">{c.studioText}</p>
            <Link href={paths.studio[lang]} className="btn-line mt-10">
              {c.moreStudio}
            </Link>
          </div>
          <aside className="self-end border-t-[3px] border-graphite pt-6 lg:col-span-4 lg:col-start-9">
            <p className="flex items-center gap-3">
              <GermanyMark />
              <span className="heading text-lg">{t.company.badge}</span>
            </p>
            <p className="mt-3 text-titan-700">{t.company.text}</p>
            <Link href={paths.imprint[lang]} className="link-underline mt-4 inline-block text-sm font-semibold">
              {t.company.imprintLink}
            </Link>
          </aside>
        </div>
      </section>

      {/* Unterstützen */}
      <DonateBanner lang={lang} />

      {/* Versprechen */}
      <section aria-labelledby="promise-heading" className="bg-titan-50">
        <div className="page-x py-20 sm:py-28">
          <p className="meta text-titan-600">{t.promises.eyebrow}</p>
          <h2 id="promise-heading" className="heading mb-12 mt-3 text-2xl sm:text-3xl">
            {c.promisesHeading}
          </h2>
          <Promises lang={lang} />
        </div>
      </section>

      {/* Spiele */}
      <section aria-labelledby="games-heading" className="brushed">
        <div className="page-x py-20 sm:py-28">
          <SectionHead id="games-heading" title={c.games} action={{ href: paths.games[lang], label: c.allGames }} />
          <GameIndex games={games} lang={lang} />
        </div>
      </section>

      {/* Neuigkeiten */}
      <section aria-labelledby="news-heading" className="bg-titan-50">
        <div className="page-x py-20 sm:py-28">
          <SectionHead
            id="news-heading"
            title={c.news}
            action={news.length > 3 ? { href: paths.news[lang], label: c.allPosts } : undefined}
          />
          <NewsList posts={news.slice(0, 3)} lang={lang} />
        </div>
      </section>

      {/* Abschluss: Vorregistrierung in der Spielwelt */}
      {preregGame && (
        <section data-world style={themeStyle(preregGame)} aria-labelledby="final-prereg" className="bg-g-bg text-g-fg">
          <div className="page-x grid gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="meta text-g-muted">{t.game.closedBeta}</p>
              <h2 id="final-prereg" className="sr-only">
                {t.preregisterFor(preregGame.title)}
              </h2>
              <GameTitle as="p" title={preregGame.title} className="mt-3 text-[clamp(2.6rem,6vw,4.5rem)]" />
              <p className="mt-5 max-w-md text-g-muted">{c.finalText}</p>
            </div>
            <div className="lg:col-span-6">
              <PreregisterForm gameSlug={preregGame.slug} gameTitle={preregGame.title} lang={lang} />
            </div>
          </div>
        </section>
      )}

      <JsonLd data={graph(ldWebPage(lang, paths.home[lang], `${site.name} – ${t.studioTagline}`, t.description))} />
    </>
  );
}
