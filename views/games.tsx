import { notFound } from "next/navigation";
import { games, getGame, themeStyle, acceptsPreregistration, isDownloadable } from "@/content/games";
import { asset } from "@/lib/asset";
import { anchors, gamePath, paths, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldFaq, ldVideoGame, ldWebPage, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { GameHero } from "@/components/GameHero";
import { PreregisterForm } from "@/components/PreregisterForm";
import { PreregCount } from "@/components/PreregCount";
import { ShareButtons } from "@/components/ShareButtons";
import { DonateBanner } from "@/components/Donate";
import { Trailer } from "@/components/Trailer";
import { GameIndex, PageIntro } from "@/components/StudioBlocks";
import { DownloadPanel, Faq, Highlights, RequirementsTable, Roadmap, WorldHeading } from "@/components/GameSections";
import { JsonLd } from "./shell";

/* ================= Spieleliste ================= */

const listCopy = {
  de: {
    title: "Spiele",
    description:
      "Alle Spiele von Titan Games, dem unabhängigen Spielestudio aus Deutschland – mit Vorregistrierung und exklusiven Inhalten für kommende Titel und Download für veröffentlichte Spiele.",
    intro:
      "Alles, was bei uns entsteht und erschienen ist. Kommende Spiele kannst du vorregistrieren und dir exklusive Inhalte sichern, veröffentlichte direkt herunterladen.",
    list: "Spieleliste",
  },
  en: {
    title: "Games",
    description:
      "All games from Titan Games, the independent game studio from Germany – with pre-registration and exclusive content for upcoming titles and downloads for released games.",
    intro:
      "Everything we're making and have released. Pre-register for upcoming games to secure exclusive content, and download released ones directly.",
    list: "List of games",
  },
} as const;

export function gamesMetadata(lang: Lang) {
  const c = listCopy[lang];
  return pageMetadata({
    lang,
    path: paths.games,
    title: c.title,
    description: c.description,
    card: { eyebrow: ui[lang].nav.games, cta: ui[lang].og.games },
  });
}

export function GamesView({ lang }: { lang: Lang }) {
  const c = listCopy[lang];
  const itemList = {
    "@type": "ItemList",
    itemListElement: games.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${site.url}${gamePath(lang, g.slug)}`,
      name: g.title,
    })),
  };
  return (
    <>
      <PageIntro title={c.title}>
        <p>{c.intro}</p>
      </PageIntro>
      <section aria-label={c.list} className="bg-titan-50">
        <div className="page-x py-16 sm:py-24">
          <GameIndex games={games} lang={lang} />
        </div>
      </section>
      <JsonLd
        data={graph(
          ldWebPage(lang, paths.games[lang], c.title, c.description, "CollectionPage"),
          itemList,
          ldBreadcrumbs([homeCrumb(lang), { name: c.title, path: paths.games[lang] }])
        )}
      />
    </>
  );
}

/* ================= Spielseite ================= */

export const gameParams = () => games.map((g) => ({ slug: g.slug }));

export function gameMetadata(lang: Lang, slug: string) {
  const game = getGame(slug);
  if (!game) return {};
  return pageMetadata({
    lang,
    path: { de: gamePath("de", slug), en: gamePath("en", slug) },
    title: lang === "de" ? `${game.title} – ${game.genre.de} für PC` : `${game.title} – ${game.genre.en} for PC`,
    description: `${game.tagline[lang]} ${game.summary[lang]}`,
    keywords: game.keywords?.[lang],
    card: {
      kind: "game",
      cta: isDownloadable(game) ? ui[lang].og.download : acceptsPreregistration(game) ? ui[lang].og.prereg : ui[lang].og.more,
      game: {
        title: game.title,
        tagline: game.tagline[lang],
        chips: [ui[lang].status[game.status], game.genre[lang], ...game.platforms[lang]],
        theme: {
          bg: game.theme.bg,
          surface: game.theme.surface,
          line: game.theme.line,
          fg: game.theme.fg,
          muted: game.theme.muted,
          accent: game.theme.accent,
          accentInk: game.theme.accentInk,
        },
      },
    },
  });
}

export function GameView({ lang, slug }: { lang: Lang; slug: string }) {
  const game = getGame(slug);
  if (!game) notFound();
  const t = ui[lang];
  const g = t.game;
  const path = gamePath(lang, game.slug);

  const prereg = acceptsPreregistration(game);
  const download = isDownloadable(game) ? game.download : undefined;
  const faq = game.faq[lang];
  const requirements = game.requirements?.[lang];

  return (
    <div data-world style={themeStyle(game)} className="bg-g-bg text-g-fg">
      <GameHero game={game} lang={lang} context="game" />

      {/* Über das Spiel */}
      <section id={anchors.about[lang]} aria-labelledby="ueber-h" className="scroll-mt-16 border-t border-g-line">
        <div className="page-x grid gap-14 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="ueber-h" className="sr-only">{g.aboutHeading(game.title)}</h2>
            {game.description[lang].map((p, i) => (
              <p
                key={i}
                className={i === 0 ? "heading text-2xl leading-snug text-g-fg sm:text-[2rem]" : "mt-6 max-w-prose text-lg text-g-muted"}
              >
                {p}
              </p>
            ))}
          </div>
          <dl className="meta grid content-start gap-5 text-g-muted lg:col-span-4 lg:col-start-9">
            {[
              [g.facts.status, t.status[game.status]],
              [g.facts.genre, game.genre[lang]],
              [g.facts.platforms, game.platforms[lang].join(", ")],
              [g.facts.release, game.releaseLabel[lang]],
              [g.facts.developer, `${site.name} (${lang === "de" ? "Deutschland" : "Germany"})`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-t border-g-line pt-4">
                <dt>{k}</dt>
                <dd className="text-g-fg">{v}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[8rem_1fr] gap-4 border-t border-g-line pt-4">
              <dt>{t.share.native}</dt>
              <dd>
                <ShareButtons url={`${site.url}${path}`} title={game.title} lang={lang} />
              </dd>
            </div>
          </dl>
        </div>
        <div className="page-x pb-20 sm:pb-28">
          <Highlights items={game.highlights[lang]} />
        </div>
      </section>

      {game.trailerYouTubeId && (
        <section aria-labelledby="trailer-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="trailer-h" title={g.trailer} />
            <div className="mt-10">
              <Trailer youtubeId={game.trailerYouTubeId} title={game.title} lang={lang} />
            </div>
          </div>
        </section>
      )}

      {game.media && game.media.length > 0 && (
        <section aria-labelledby="media-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="media-h" title={g.images} />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {game.media.map((m, i) => (
                <li key={m.src} className={i === 0 ? "sm:col-span-2" : ""}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(m.src)} alt={m.alt[lang]} loading="lazy" decoding="async" className="w-full border border-g-line" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {download && (
        <section id={anchors.download[lang]} aria-labelledby="download-h" className="scroll-mt-16 border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="download-h" title={g.download} intro={g.downloadIntro} />
            <div className="mt-10">
              <DownloadPanel download={download} title={game.title} lang={lang} />
            </div>
          </div>
        </section>
      )}

      {prereg && (
        <section
          id={anchors.preregister[lang]}
          aria-labelledby="prereg-h"
          className="scroll-mt-16 border-t border-g-line bg-g-surface"
        >
          <div className="page-x grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <WorldHeading id="prereg-h" title={g.preregHeading} intro={g.preregIntro} />
              <PreregCount slug={game.slug} lang={lang} className="mt-8" />
            </div>
            <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
              <PreregisterForm gameSlug={game.slug} gameTitle={game.title} lang={lang} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="roadmap-h" className="border-t border-g-line">
        <div className="page-x py-20 sm:py-28">
          <WorldHeading id="roadmap-h" title={g.roadmap} />
          <div className="mt-10">
            <Roadmap steps={game.roadmap} lang={lang} />
          </div>
        </div>
      </section>

      {requirements && (
        <section aria-labelledby="req-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="req-h" title={g.requirements} />
            <div className="mt-10">
              <RequirementsTable req={requirements} lang={lang} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="faq-h" className="border-t border-g-line">
        <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <WorldHeading id="faq-h" title={g.faq} />
          </div>
          <div className="lg:col-span-8">
            <Faq items={faq} />
          </div>
        </div>
      </section>

      <DonateBanner lang={lang} />

      <JsonLd
        data={graph(
          ldWebPage(lang, path, game.title, game.summary[lang], "ItemPage"),
          ldVideoGame(game, lang, path),
          ldFaq(faq),
          ldBreadcrumbs([
            homeCrumb(lang),
            { name: listCopy[lang].title, path: paths.games[lang] },
            { name: game.title, path },
          ])
        )}
      />
    </div>
  );
}
