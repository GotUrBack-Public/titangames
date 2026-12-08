import Link from "next/link";
import { games, themeStyle, acceptsPreregistration, isDownloadable, type Game } from "@/content/games";
import { anchors, formatBytes, gamePath, numberLocale, paths, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldVideoGame, ldWebPage, pageMetadata } from "@/lib/seo";
import { PageIntro } from "@/components/StudioBlocks";
import { GameTitle } from "@/components/GameTitle";
import { PreregCount } from "@/components/PreregCount";
import { AccountCta } from "@/components/HeaderControls";
import { DonateBanner } from "@/components/Donate";
import { JsonLd } from "./shell";

export function storeMetadata(lang: Lang) {
  const t = ui[lang].store;
  return pageMetadata({
    lang,
    path: paths.store,
    title: t.metaTitle,
    description: t.description,
    card: { eyebrow: t.title, title: ui[lang].og.storeTitle, cta: ui[lang].og.store },
  });
}

export function formatPrice(game: Game, lang: Lang): string {
  const t = ui[lang].store;
  if (!game.price) return t.priceTba;
  if (game.price === "free") return t.free;
  return game.price.eur.toLocaleString(numberLocale[lang], { style: "currency", currency: "EUR" });
}

function StoreCard({ game, lang }: { game: Game; lang: Lang }) {
  const t = ui[lang].store;
  const status = ui[lang].status[game.status];
  const path = gamePath(lang, game.slug);
  const download = isDownloadable(game) ? game.download : undefined;
  const prereg = acceptsPreregistration(game);
  const paid = game.price && game.price !== "free";
  const price = formatPrice(game, lang);
  const version = download?.version ?? game.versionLabel?.[lang] ?? "–";

  const facts: [string, string][] = [
    [t.facts.status, status],
    [t.facts.version, version],
    [t.facts.platform, game.platforms[lang].join(", ")],
    ...(download ? ([[t.facts.size, formatBytes(download.sizeBytes, lang)]] as [string, string][]) : []),
    [t.facts.release, game.releaseLabel[lang]],
    [t.facts.price, price],
  ];

  return (
    <li className="grid overflow-hidden border border-graphite/15 bg-titan-50 lg:grid-cols-12">
      {/* Spielwelt-Fläche mit Titel */}
      <Link
        href={path}
        data-world
        style={themeStyle(game)}
        className="group relative flex min-h-[15rem] flex-col justify-between gap-6 bg-g-bg p-6 text-g-fg sm:p-8 lg:col-span-5"
      >
        <span className="meta inline-flex items-center gap-2 text-g-fg">
          <span className="h-2 w-2 bg-g-accent ring-1 ring-g-fg/20" aria-hidden="true" />
          {status}
        </span>
        <span>
          <GameTitle as="span" title={game.title} className="block text-[clamp(2.4rem,5vw,3.6rem)]" />
          <span className="mt-3 block text-g-muted transition-colors group-hover:text-g-fg">{game.tagline[lang]}</span>
        </span>
      </Link>

      <div className="flex flex-col gap-6 p-6 sm:p-8 lg:col-span-7">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k} className="border-t border-graphite/15 pt-3">
              <dt className="meta text-titan-600">{k}</dt>
              <dd className="mt-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {download &&
            (game.downloadRequiresAccount ? (
              <Link href={paths.account[lang]} className="btn-ink">
                {t.loginToDownload}
              </Link>
            ) : (
              <Link href={`${path}#${anchors.download[lang]}`} className="btn-ink">
                {t.download}
              </Link>
            ))}
          {paid &&
            (game.checkoutUrl ? (
              <a href={game.checkoutUrl} className="btn-ink" rel="noopener">
                {t.buy(price)}
              </a>
            ) : (
              <span className="btn-line cursor-not-allowed opacity-70" aria-disabled="true">
                {t.buySoon}
              </span>
            ))}
          {prereg && !download && (
            <Link href={`${path}#${anchors.preregister[lang]}`} className="btn-ink">
              {t.preregister}
            </Link>
          )}
          <Link href={path} className="btn-line">
            {t.details}
          </Link>
        </div>
        {prereg && !download && (
          <div data-world style={themeStyle(game)} className="contents">
            <PreregCount slug={game.slug} lang={lang} />
          </div>
        )}
      </div>
    </li>
  );
}

export function StoreView({ lang }: { lang: Lang }) {
  const t = ui[lang].store;
  const hasPrices = games.some((g) => g.price && g.price !== "free");
  return (
    <>
      <PageIntro title={t.title}>
        <p>{t.intro}</p>
      </PageIntro>

      <section aria-label={t.title} className="bg-titan-100">
        <div className="page-x py-14 sm:py-20">
          <ul className="grid gap-8">
            {games.map((g) => (
              <StoreCard key={g.slug} game={g} lang={lang} />
            ))}
          </ul>
          {hasPrices && <p className="mt-6 text-sm text-titan-600">{t.vat}</p>}

          <div className="mt-14 flex flex-col gap-6 border-t-[3px] border-graphite pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-lg text-titan-700">{t.accountHint}</p>
            <AccountCta lang={lang} className="btn-ink shrink-0" />
          </div>
        </div>
      </section>

      <DonateBanner lang={lang} />

      <JsonLd
        data={graph(
          ldWebPage(lang, paths.store[lang], t.metaTitle, t.description, "CollectionPage"),
          {
            "@type": "ItemList",
            itemListElement: games.map((g, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: ldVideoGame(g, lang, gamePath(lang, g.slug)),
            })),
          },
          ldBreadcrumbs([homeCrumb(lang), { name: t.title, path: paths.store[lang] }])
        )}
      />
    </>
  );
}

