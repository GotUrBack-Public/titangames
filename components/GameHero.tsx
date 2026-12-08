import Link from "next/link";
import type { ReactNode } from "react";
import type { Game } from "@/content/games";
import { themeStyle, acceptsPreregistration, isDownloadable } from "@/content/games";
import { anchors, gamePath, ui, type Lang } from "@/lib/i18n";
import { OutbreakCanvas } from "./OutbreakCanvas";
import { ContourField } from "./ContourField";
import { GameTitle } from "./GameTitle";
import { PreregCount } from "./PreregCount";

type Props = {
  game: Game;
  lang: Lang;
  /** Auf der Startseite verlinkt der Hero zur Spielseite, auf der Spielseite zu den Abschnitten */
  context: "home" | "game";
  /** Zusätzlicher Kasten unten rechts (Startseite: Community-Box) – auf kleineren Bildschirmen darunter */
  aside?: ReactNode;
};

export function GameHero({ game, lang, context, aside }: Props) {
  const t = ui[lang];
  const prereg = acceptsPreregistration(game);
  const download = isDownloadable(game);
  const base = context === "home" ? gamePath(lang, game.slug) : "";

  return (
    <section
      data-world
      style={themeStyle(game)}
      className="relative isolate overflow-hidden bg-g-bg text-g-fg"
      aria-labelledby={`hero-${game.slug}`}
    >
      <div className="absolute inset-0 -z-10">
        {game.hero === "outbreak" ? (
          <OutbreakCanvas
            lang={lang}
            palette={{
              dark: { accent: game.theme.accent, fg: game.theme.fg },
              light: { accent: game.themeLight.accent, fg: game.themeLight.fg },
            }}
            className="h-full w-full"
          />
        ) : (
          <ContourField className="h-full w-full" />
        )}
        {/* Lesbarkeit: Verlauf hinter dem Text, Karte bleibt rechts frei */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, var(--g-bg) 0%, color-mix(in srgb, var(--g-bg) 82%, transparent) 34%, transparent 68%), linear-gradient(0deg, var(--g-bg) 0%, transparent 38%)",
          }}
        />
      </div>

      <div className="page-x pointer-events-none flex min-h-[min(88svh,52rem)] flex-col justify-end pb-14 pt-32 sm:pb-20 lg:flex-row lg:items-end lg:justify-between lg:gap-10 xl:gap-12">
        <div className={`pointer-events-auto max-w-3xl ${aside ? "lg:min-w-0 lg:flex-1" : ""}`}>
          <p className="meta flex flex-wrap gap-x-5 gap-y-1 text-g-muted">
            <span className="inline-flex items-center gap-2 text-g-fg">
              <span className="h-2 w-2 bg-g-accent ring-1 ring-g-fg/20" aria-hidden="true" />
              {t.status[game.status]}
            </span>
            <span>{game.genre[lang]}</span>
            <span>{game.platforms[lang].join(", ")}</span>
          </p>

          <GameTitle
            id={`hero-${game.slug}`}
            title={game.title}
            as={context === "home" ? "h2" : "h1"}
            className="mt-5 text-[clamp(3.1rem,11vw,9.5rem)]"
          />

          <p className="mt-6 max-w-xl text-lg text-g-fg/85 sm:text-xl">{game.tagline[lang]}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {download ? (
              <Link href={`${base}#${anchors.download[lang]}`} className="btn-accent">
                {t.game.downloadNow}
              </Link>
            ) : prereg ? (
              <Link href={`${base}#${anchors.preregister[lang]}`} className="btn-accent">
                {t.game.preregisterNow}
              </Link>
            ) : null}
            {context === "home" ? (
              <Link href={base} className="btn-ghost">
                {t.game.moreAbout(game.title)}
              </Link>
            ) : (
              <Link href={`#${anchors.about[lang]}`} className="btn-ghost">
                {t.game.aboutGame}
              </Link>
            )}
          </div>
          {prereg && !download && <PreregCount slug={game.slug} lang={lang} className="mt-6" />}
        </div>
        {aside && <div className="pointer-events-auto mt-8 lg:mt-0 lg:w-[24rem] lg:shrink-0 xl:w-[26rem]">{aside}</div>}
      </div>
    </section>
  );
}
