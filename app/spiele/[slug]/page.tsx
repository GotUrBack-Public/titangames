import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  games,
  getGame,
  statusLabel,
  themeStyle,
  acceptsPreregistration,
  isDownloadable,
} from "@/content/games";
import { site } from "@/lib/site";
import { asset } from "@/lib/asset";
import { GameHero } from "@/components/GameHero";
import { PreregisterForm } from "@/components/PreregisterForm";
import { Trailer } from "@/components/Trailer";
import {
  DownloadPanel,
  Faq,
  Highlights,
  RequirementsTable,
  Roadmap,
  WorldHeading,
} from "@/components/GameSections";

export const dynamicParams = false;

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return {};
  return {
    title: game.title,
    description: `${game.tagline} ${game.summary}`,
    alternates: { canonical: `/spiele/${game.slug}/` },
    openGraph: {
      title: `${game.title} – ${site.name}`,
      description: game.summary,
      url: `${site.url}/spiele/${game.slug}/`,
    },
  };
}

export default async function GamePage({ params }: Params) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  const prereg = acceptsPreregistration(game);
  const download = isDownloadable(game) ? game.download : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: game.summary,
    genre: game.genre,
    gamePlatform: game.platforms,
    url: `${site.url}/spiele/${game.slug}/`,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    author: { "@type": "Organization", name: site.name },
  };

  return (
    <div data-world style={themeStyle(game.theme)} className="bg-g-bg text-g-fg">
      <GameHero game={game} context="game" />

      {/* Über das Spiel */}
      <section id="ueber" aria-labelledby="ueber-h" className="scroll-mt-16 border-t border-g-line">
        <div className="page-x grid gap-14 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="ueber-h" className="sr-only">Über {game.title}</h2>
            {game.description.map((p, i) => (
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
              ["Status", statusLabel[game.status]],
              ["Genre", game.genre],
              ["Plattformen", game.platforms.join(", ")],
              ["Release", game.releaseLabel],
              ["Entwicklung", site.name],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-t border-g-line pt-4">
                <dt>{k}</dt>
                <dd className="text-g-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="page-x pb-20 sm:pb-28">
          <Highlights items={game.highlights} />
        </div>
      </section>

      {game.trailerYouTubeId && (
        <section aria-labelledby="trailer-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="trailer-h" title="Trailer" />
            <div className="mt-10">
              <Trailer youtubeId={game.trailerYouTubeId} title={game.title} />
            </div>
          </div>
        </section>
      )}

      {game.media && game.media.length > 0 && (
        <section aria-labelledby="media-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="media-h" title="Bilder" />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {game.media.map((m, i) => (
                <li key={m.src} className={i === 0 ? "sm:col-span-2" : ""}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(m.src)} alt={m.alt} loading="lazy" className="w-full border border-g-line" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {download && (
        <section id="download" aria-labelledby="download-h" className="scroll-mt-16 border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="download-h" title="Herunterladen" intro="Ein Klick, und der Download startet direkt vom Studio." />
            <div className="mt-10">
              <DownloadPanel download={download} title={game.title} />
            </div>
          </div>
        </section>
      )}

      {prereg && (
        <section id="vorregistrieren" aria-labelledby="prereg-h" className="scroll-mt-16 border-t border-g-line bg-g-surface">
          <div className="page-x grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <WorldHeading
                id="prereg-h"
                title="Vorregistrieren"
                intro="Trag deine E-Mail-Adresse ein. Du bekommst eine Bestätigungs-Mail, dann die Einladung zur Beta und den Release-Termin vor allen anderen."
              />
            </div>
            <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
              <PreregisterForm gameSlug={game.slug} gameTitle={game.title} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="roadmap-h" className="border-t border-g-line">
        <div className="page-x py-20 sm:py-28">
          <WorldHeading id="roadmap-h" title="Fahrplan" />
          <div className="mt-10">
            <Roadmap steps={game.roadmap} />
          </div>
        </div>
      </section>

      {game.requirements && (
        <section aria-labelledby="req-h" className="border-t border-g-line">
          <div className="page-x py-20 sm:py-28">
            <WorldHeading id="req-h" title="Systemanforderungen" />
            <div className="mt-10">
              <RequirementsTable req={game.requirements} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="faq-h" className="border-t border-g-line">
        <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <WorldHeading id="faq-h" title="Häufige Fragen" />
          </div>
          <div className="lg:col-span-8">
            <Faq items={game.faq} />
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
