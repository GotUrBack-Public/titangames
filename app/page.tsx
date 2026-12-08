import Link from "next/link";
import { games, acceptsPreregistration, isDownloadable, themeStyle } from "@/content/games";
import { news } from "@/content/news";
import { GameHero } from "@/components/GameHero";
import { GameIndex, NewsList, SectionHead } from "@/components/StudioBlocks";
import { PreregisterForm } from "@/components/PreregisterForm";
import { GameTitle } from "@/components/GameTitle";

export default function HomePage() {
  // Im Rampenlicht: zuerst ein veröffentlichtes, dann ein vorregistrierbares Spiel
  const featured = games.find(isDownloadable) ?? games.find(acceptsPreregistration) ?? games[0];
  const preregGame = games.find(acceptsPreregistration);

  return (
    <>
      <h1 className="sr-only">Titan Games – Unabhängiges Spielestudio</h1>

      {featured && <GameHero game={featured} context="home" />}

      {/* Studio */}
      <section aria-labelledby="studio-heading" className="brushed">
        <div className="page-x grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="studio-heading" className="display text-[clamp(2.2rem,5.2vw,4.25rem)]">
              Wir bauen die Spiele, die wir selbst spielen wollen.
            </h2>
            <p className="mt-8 max-w-xl text-lg text-titan-700">
              Titan Games ist klein, unabhängig und ohne Publisher. Jedes Spiel erscheint zuerst
              hier – wer sich vorregistriert, spielt die Beta vor allen anderen und lädt das fertige
              Spiel direkt bei uns herunter.
            </p>
            <Link href="/studio/" className="btn-line mt-10">
              Mehr über das Studio
            </Link>
          </div>
          <dl className="grid content-end gap-8 lg:col-span-4 lg:col-start-9">
            <div className="border-t-[3px] border-graphite pt-4">
              <dt className="heading text-lg">Direkt vom Studio</dt>
              <dd className="mt-1 text-titan-700">Veröffentlichte Spiele lädst du hier mit einem Klick herunter.</dd>
            </div>
            <div className="border-t border-graphite/25 pt-4">
              <dt className="heading text-lg">Vorregistrierte zuerst</dt>
              <dd className="mt-1 text-titan-700">Beta-Einladungen und Release-Termine gehen zuerst an die Liste.</dd>
            </div>
            <div className="border-t border-graphite/25 pt-4">
              <dt className="heading text-lg">Mit der Community</dt>
              <dd className="mt-1 text-titan-700">Feedback aus jeder Beta fließt direkt ins Spiel ein.</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Spiele */}
      <section aria-labelledby="games-heading" className="bg-titan-50">
        <div className="page-x py-20 sm:py-28">
          <SectionHead id="games-heading" title="Spiele" action={{ href: "/spiele/", label: "Alle Spiele" }} />
          <GameIndex games={games} />
        </div>
      </section>

      {/* Neuigkeiten */}
      <section aria-labelledby="news-heading" className="brushed">
        <div className="page-x py-20 sm:py-28">
          <SectionHead
            id="news-heading"
            title="Neuigkeiten"
            action={news.length > 3 ? { href: "/neuigkeiten/", label: "Alle Beiträge" } : undefined}
          />
          <NewsList posts={news.slice(0, 3)} />
        </div>
      </section>

      {/* Abschluss: Vorregistrierung in der Spielwelt */}
      {preregGame && (
        <section
          data-world
          style={themeStyle(preregGame.theme)}
          aria-labelledby="final-prereg"
          className="bg-g-bg text-g-fg"
        >
          <div className="page-x grid gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="meta text-g-muted">Geschlossene Beta</p>
              <h2 id="final-prereg" className="sr-only">
                Für {preregGame.title} vorregistrieren
              </h2>
              <GameTitle as="p" title={preregGame.title} className="mt-3 text-[clamp(2.6rem,6vw,4.5rem)]" />
              <p className="mt-5 max-w-md text-g-muted">
                Trag dich ein und bekomm die Beta-Einladung, sobald es losgeht. Kostenlos und
                jederzeit abbestellbar.
              </p>
            </div>
            <div className="lg:col-span-6">
              <PreregisterForm gameSlug={preregGame.slug} gameTitle={preregGame.title} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
