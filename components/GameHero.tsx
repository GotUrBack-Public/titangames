import Link from "next/link";
import type { Game } from "@/content/games";
import { statusLabel, themeStyle, acceptsPreregistration, isDownloadable } from "@/content/games";
import { OutbreakCanvas } from "./OutbreakCanvas";
import { ContourField } from "./ContourField";
import { GameTitle } from "./GameTitle";

type Props = {
  game: Game;
  /** Auf der Startseite verlinkt der Hero zur Spielseite, auf der Spielseite zu den Abschnitten */
  context: "home" | "game";
};

export function GameHero({ game, context }: Props) {
  const prereg = acceptsPreregistration(game);
  const download = isDownloadable(game);
  const base = context === "home" ? `/spiele/${game.slug}/` : "";

  return (
    <section
      data-world
      style={themeStyle(game.theme)}
      className="relative isolate overflow-hidden bg-g-bg text-g-fg"
      aria-labelledby={`hero-${game.slug}`}
    >
      <div className="absolute inset-0 -z-10">
        {game.hero === "outbreak" ? (
          <OutbreakCanvas accent={game.theme.accent} fg={game.theme.fg} className="h-full w-full" />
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

      <div className="page-x pointer-events-none flex min-h-[min(88svh,52rem)] flex-col justify-end pb-14 pt-32 sm:pb-20">
        <div className="pointer-events-auto max-w-3xl">
          <p className="meta flex flex-wrap gap-x-5 gap-y-1 text-g-muted">
            <span className="inline-flex items-center gap-2 text-g-fg">
              <span className="h-2 w-2 bg-g-accent" aria-hidden="true" />
              {statusLabel[game.status]}
            </span>
            <span>{game.genre}</span>
            <span>{game.platforms.join(", ")}</span>
          </p>

          <GameTitle
            id={`hero-${game.slug}`}
            title={game.title}
            as={context === "home" ? "h2" : "h1"}
            className="mt-5 text-[clamp(3.1rem,11vw,9.5rem)]"
          />

          <p className="mt-6 max-w-xl text-lg text-g-fg/85 sm:text-xl">{game.tagline}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {download ? (
              <Link href={`${base}#download`} className="btn-accent">
                Jetzt herunterladen
              </Link>
            ) : prereg ? (
              <Link href={`${base}#vorregistrieren`} className="btn-accent">
                Jetzt vorregistrieren
              </Link>
            ) : null}
            {context === "home" ? (
              <Link href={base} className="btn-ghost">
                Mehr über {game.title}
              </Link>
            ) : (
              <Link href="#ueber" className="btn-ghost">
                Über das Spiel
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
