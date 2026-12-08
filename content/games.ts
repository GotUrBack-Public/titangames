import type { CSSProperties } from "react";

/**
 * Alle Spiele des Studios.
 *
 * Neues Spiel? Einen Eintrag in `games` ergänzen – Startseite, Spieleübersicht,
 * Spielseite (/spiele/<slug>/), Sitemap und Navigation aktualisieren sich automatisch.
 *
 * Status-Ablauf:  "announced" → "preregistration" → "beta" → "released"
 * - preregistration / beta: Vorregistrierungsformular wird angezeigt
 * - released + `download`:   1-Klick-Download-Bereich wird freigeschaltet
 */

export type GameStatus = "announced" | "preregistration" | "beta" | "released";

export type GameTheme = {
  bg: string;
  surface: string;
  line: string;
  fg: string;
  muted: string;
  accent: string;
  accentInk: string;
};

export type GameDownload = {
  /** Direkter Link zur Datei, z. B. in Cloudflare R2: https://downloads.titangames.store/outbreak-zero/1.0.0/Setup.exe */
  url: string;
  fileName: string;
  sizeBytes: number;
  version: string;
  platform: string;
  /** ISO-Datum, z. B. "2027-03-14" */
  releasedAt: string;
  /** Optional: SHA-256-Prüfsumme für Leute, die die Datei verifizieren wollen */
  sha256?: string;
};

export type RoadmapStep = {
  title: string;
  text: string;
  state: "done" | "current" | "upcoming";
  /** frei formulierter Zeitraum, z. B. "Frühjahr 2027" */
  when?: string;
};

export type Requirements = {
  minimum: Record<string, string>;
  recommended?: Record<string, string>;
};

export type Game = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  description: string[];
  genre: string;
  platforms: string[];
  /** Was als Termin angezeigt wird, z. B. "2027" oder "Termin folgt" */
  releaseLabel: string;
  status: GameStatus;
  /** Welche Hero-Animation die Spielseite nutzt */
  hero: "outbreak" | "contour";
  theme: GameTheme;
  highlights: { title: string; text: string }[];
  roadmap: RoadmapStep[];
  requirements?: Requirements;
  download?: GameDownload;
  stores?: { label: string; url: string }[];
  /** Bilder unter /public/games/<slug>/… – Galerie erscheint erst, wenn hier Bilder stehen */
  media?: { src: string; alt: string }[];
  /** YouTube-Video-ID für den Trailer (optional) */
  trailerYouTubeId?: string;
  faq: { q: string; a: string }[];
};

export const games: Game[] = [
  {
    slug: "outbreak-zero",
    title: "Outbreak:Zero",
    tagline: "Jeder Ausbruch beginnt mit einem einzigen Fall.",
    summary:
      "Das erste Spiel von Titan Games. Die geschlossene Beta steht bevor – registriere dich jetzt, um als Erste:r einen Platz zu bekommen.",
    description: [
      "Am Anfang steht Patient Null. Was danach passiert, entscheidet sich in den ersten Stunden – und an dir.",
      "Outbreak:Zero entsteht mit Fokus auf Atmosphäre, Spieltiefe und einer Community, die mitentscheidet. Die geschlossene Beta ist der erste Einblick, und alle Vorregistrierten bekommen bevorzugt Zugang.",
    ],
    genre: "Action / Survival",
    platforms: ["PC (Windows)"],
    releaseLabel: "Termin folgt",
    status: "preregistration",
    hero: "outbreak",
    theme: {
      bg: "#0F1316",
      surface: "#161C20",
      line: "#2A3238",
      fg: "#ECEEE9",
      muted: "#A3ACB1",
      accent: "#F2C230",
      accentInk: "#141108",
    },
    highlights: [
      {
        title: "Handgebaute Spielwelt",
        text: "Jede Ecke ist von Hand gestaltet. Kein generisches Füllmaterial.",
      },
      {
        title: "Mit der Community entwickelt",
        text: "Feedback aus der Beta fließt direkt in die Entwicklung ein.",
      },
      {
        title: "Einmal kaufen, für immer spielen",
        text: "Keine Abos, keine versteckten Kosten. Der Download gehört dir.",
      },
      {
        title: "Regelmäßige Updates",
        text: "Devlogs und Patches erscheinen hier und in der Studio-Mail.",
      },
    ],
    roadmap: [
      {
        title: "Ankündigung",
        text: "Outbreak:Zero wird als erstes Spiel von Titan Games vorgestellt.",
        state: "done",
      },
      {
        title: "Vorregistrierung",
        text: "Die Liste für die geschlossene Beta ist offen.",
        state: "current",
      },
      {
        title: "Geschlossene Beta",
        text: "Vorregistrierte bekommen eine Einladung per E-Mail und spielen eine frühe Version.",
        state: "upcoming",
      },
      {
        title: "Release",
        text: "Das Spiel erscheint und kann hier direkt heruntergeladen werden.",
        state: "upcoming",
      },
    ],
    faq: [
      {
        q: "Was ist die geschlossene Beta?",
        a: "Ein Vorab-Zugang zu einer frühen Version des Spiels. Vorregistrierte bekommen bevorzugt eine Einladung, sobald die Beta startet.",
      },
      {
        q: "Kostet die Vorregistrierung etwas?",
        a: "Nein. Sie ist kostenlos und unverbindlich. Du kannst dich jederzeit über den Link in jeder E-Mail wieder austragen.",
      },
      {
        q: "Wann erscheint das Spiel?",
        a: "Den Termin geben wir zuerst den Vorregistrierten per E-Mail bekannt, danach hier auf der Seite.",
      },
      {
        q: "Wo bekomme ich das Spiel nach dem Release?",
        a: "Direkt hier auf der Spielseite, mit einem Klick als Download. Weitere Stores geben wir rechtzeitig bekannt.",
      },
      {
        q: "Auf welchen Plattformen erscheint es?",
        a: "Zuerst auf PC (Windows). Weitere Plattformen prüfen wir nach dem Release.",
      },
    ],
  },
];

export function getGame(slug: string): Game | undefined {
  return games.find((g) => g.slug === slug);
}

export const statusLabel: Record<GameStatus, string> = {
  announced: "Angekündigt",
  preregistration: "Vorregistrierung offen",
  beta: "Beta läuft",
  released: "Erhältlich",
};

export function acceptsPreregistration(game: Game): boolean {
  return game.status === "preregistration" || game.status === "beta";
}

export function isDownloadable(game: Game): game is Game & { download: GameDownload } {
  return game.status === "released" && Boolean(game.download?.url);
}

export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toLocaleString("de-DE", { maximumFractionDigits: n < 10 ? 1 : 0 })} ${units[i]}`;
}

/** Inline-Style, der die Spielwelt (CSS-Variablen) auf einen Bereich legt */
export function themeStyle(theme: GameTheme): CSSProperties {
  return {
    ["--g-bg" as string]: theme.bg,
    ["--g-surface" as string]: theme.surface,
    ["--g-line" as string]: theme.line,
    ["--g-fg" as string]: theme.fg,
    ["--g-muted" as string]: theme.muted,
    ["--g-accent" as string]: theme.accent,
    ["--g-accent-ink" as string]: theme.accentInk,
  };
}
