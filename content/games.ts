import type { CSSProperties } from "react";
import type { Lang, Loc } from "@/lib/i18n";

/**
 * Alle Spiele des Studios.
 *
 * Neues Spiel? Einen Eintrag in `games` ergänzen – Startseite, Spieleübersicht,
 * Spielseite (/spiele/<slug>/ und /en/games/<slug>/), Sitemap und Navigation
 * aktualisieren sich automatisch.
 *
 * Texte stehen immer als { de: "…", en: "…" } – beide Sprachen nebeneinander.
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
  /** Flächen: Buttons, Markierungen */
  accent: string;
  /** Schrift auf der Akzentfläche */
  accentInk: string;
  /** Akzent als Textfarbe – im hellen Design dunkler, damit er lesbar bleibt */
  accentText?: string;
};

export type GameDownload = {
  /** Direkter Link zur Datei, z. B. in Cloudflare R2: https://downloads.titan-games.de/outbreak-zero/1.0.0/Setup.exe */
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
  state: "done" | "current" | "upcoming";
  title: Loc;
  text: Loc;
  /** frei formulierter Zeitraum, z. B. { de: "Frühjahr 2027", en: "Spring 2027" } */
  when?: Loc;
};

export type Requirements = {
  minimum: Record<string, string>;
  recommended?: Record<string, string>;
};

export type QA = { q: string; a: string };

export type Game = {
  slug: string;
  title: string;
  tagline: Loc;
  summary: Loc;
  description: Loc<string[]>;
  genre: Loc;
  platforms: Loc<string[]>;
  /** Was als Termin angezeigt wird, z. B. "2027" oder "Termin folgt" */
  releaseLabel: Loc;
  status: GameStatus;
  /** Welche Hero-Animation die Spielseite nutzt */
  hero: "outbreak" | "contour";
  /** Farbwelt im dunklen Design */
  theme: GameTheme;
  /** Farbwelt im hellen Design */
  themeLight: GameTheme;
  highlights: Loc<{ title: string; text: string }[]>;
  roadmap: RoadmapStep[];
  requirements?: Loc<Requirements>;
  download?: GameDownload;
  stores?: { label: string; url: string }[];
  /**
   * Store: Preis in Euro (inkl. MwSt.), z. B. { eur: 19.99 } – oder "free".
   * Fehlt er, steht im Store „Preis folgt“.
   */
  price?: { eur: number } | "free";
  /**
   * Store: Link zur Kaufseite des Zahlungsanbieters (z. B. Paddle, Lemon Squeezy, Stripe Payment Link).
   * Ohne Link steht beim Preis „Kauf bald möglich“.
   */
  checkoutUrl?: string;
  /** Store: Entwicklungsstand, solange es noch keinen Download gibt, z. B. { de: "Pre-Alpha", en: "Pre-alpha" } */
  versionLabel?: Loc;
  /** Download nur für angemeldete Konten anzeigen (Standard: für alle) */
  downloadRequiresAccount?: boolean;
  /** Bilder unter /public/games/<slug>/… – Galerie erscheint erst, wenn hier Bilder stehen */
  media?: { src: string; alt: Loc }[];
  /** YouTube-Video-ID für den Trailer (optional) */
  trailerYouTubeId?: string;
  /** Suchbegriffe für Suchmaschinen (optional) */
  keywords?: Loc<string[]>;
  faq: Loc<QA[]>;
};

export const games: Game[] = [
  {
    slug: "outbreak-zero",
    title: "Outbreak:Zero",
    tagline: {
      de: "Jeder Ausbruch beginnt mit einem einzigen Fall.",
      en: "Every outbreak starts with a single case.",
    },
    summary: {
      de: "Das erste Spiel von Titan Games. Die geschlossene Beta steht bevor – registriere dich jetzt, sichere dir deinen Platz und exklusive Inhalte für Vorregistrierte.",
      en: "The first game from Titan Games. The closed beta is coming – pre-register now to secure your spot and exclusive content for pre-registered players.",
    },
    description: {
      de: [
        "Am Anfang steht Patient Null. Was danach passiert, entscheidet sich in den ersten Stunden – und an dir.",
        "Outbreak:Zero entsteht mit Fokus auf Atmosphäre, Spieltiefe und einer Community, die mitentscheidet. Jedes Feedback aus Alpha und Beta wird geprüft, und was das Spiel besser macht, kommt ins Spiel. Alle Vorregistrierten bekommen bevorzugt Zugang und exklusive Inhalte.",
      ],
      en: [
        "It all starts with patient zero. What happens next is decided in the first few hours – and by you.",
        "Outbreak:Zero is being built around atmosphere, depth and a community that has a real say. Every piece of feedback from the alpha and beta is reviewed, and whatever makes the game better goes into the game. Everyone who pre-registers gets priority access and exclusive content.",
      ],
    },
    genre: { de: "Action / Survival", en: "Action / Survival" },
    platforms: { de: ["PC (Windows)"], en: ["PC (Windows)"] },
    releaseLabel: { de: "Termin folgt", en: "Date to be announced" },
    status: "preregistration",
    versionLabel: { de: "In Entwicklung", en: "In development" },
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
    themeLight: {
      bg: "#EEF0EB",
      surface: "#E3E6E0",
      line: "#C8CDC6",
      fg: "#111518",
      muted: "#4A545A",
      accent: "#F2C230",
      accentInk: "#141108",
      accentText: "#7D5E00",
    },
    keywords: {
      de: ["Outbreak:Zero", "Outbreak Zero", "Survival-Spiel", "Action-Survival", "PC-Spiel", "Indie-Spiel aus Deutschland", "Beta", "Vorregistrierung"],
      en: ["Outbreak:Zero", "Outbreak Zero", "survival game", "action survival", "PC game", "indie game from Germany", "closed beta", "pre-registration"],
    },
    highlights: {
      de: [
        { title: "Handgebaute Spielwelt", text: "Jede Ecke ist von Hand gestaltet. Kein generisches Füllmaterial." },
        { title: "Dein Feedback zählt", text: "Jedes Feedback wird geprüft. Was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um." },
        { title: "Exklusiv für Tester", text: "Vorregistrierte sowie Alpha- und Beta-Tester erhalten immer exklusive Inhalte." },
        { title: "Einmal kaufen, für immer spielen", text: "Keine Abos, keine versteckten Kosten. Der Download gehört dir." },
      ],
      en: [
        { title: "A hand-built world", text: "Every corner is crafted by hand. No generic filler." },
        { title: "Your feedback counts", text: "Every piece of feedback is reviewed. Whatever genuinely improves the game, we implement – without exception." },
        { title: "Exclusive for testers", text: "Pre-registered players and alpha and beta testers always get exclusive content." },
        { title: "Buy once, play forever", text: "No subscriptions, no hidden costs. The download is yours." },
      ],
    },
    roadmap: [
      {
        state: "done",
        title: { de: "Ankündigung", en: "Announcement" },
        text: {
          de: "Outbreak:Zero wird als erstes Spiel von Titan Games vorgestellt.",
          en: "Outbreak:Zero is revealed as the first game from Titan Games.",
        },
      },
      {
        state: "current",
        title: { de: "Vorregistrierung", en: "Pre-registration" },
        text: {
          de: "Die Liste ist offen. Wer jetzt dabei ist, bekommt exklusive Inhalte.",
          en: "The list is open. Everyone who joins now gets exclusive content.",
        },
      },
      {
        state: "upcoming",
        title: { de: "Geschlossene Beta", en: "Closed beta" },
        text: {
          de: "Vorregistrierte bekommen eine Einladung per E-Mail, spielen eine frühe Version und gestalten das Spiel mit.",
          en: "Pre-registered players get an email invitation, play an early build and help shape the game.",
        },
      },
      {
        state: "upcoming",
        title: { de: "Release", en: "Release" },
        text: {
          de: "Das Spiel erscheint und kann hier direkt heruntergeladen werden.",
          en: "The game launches and can be downloaded right here.",
        },
      },
    ],
    faq: {
      de: [
        {
          q: "Was ist die geschlossene Beta?",
          a: "Ein Vorab-Zugang zu einer frühen Version des Spiels. Vorregistrierte bekommen bevorzugt eine Einladung, sobald die Beta startet.",
        },
        {
          q: "Was bekomme ich als Vorregistrierte:r oder Tester:in?",
          a: "Vorregistrierte sowie Alpha- und Beta-Tester erhalten immer exklusive Inhalte, die es nur für sie gibt. Was genau, verraten wir rechtzeitig per E-Mail.",
        },
        {
          q: "Wird mein Feedback wirklich umgesetzt?",
          a: "Ja. Wir lesen und prüfen jedes Feedback. Alles, was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um. Schreib uns an info@titan-games.de.",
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
      en: [
        {
          q: "What is the closed beta?",
          a: "Early access to a pre-release build of the game. Pre-registered players get priority invitations as soon as the beta starts.",
        },
        {
          q: "What do I get for pre-registering or testing?",
          a: "Pre-registered players and alpha and beta testers always receive exclusive content that is theirs alone. We'll reveal the details by email in good time.",
        },
        {
          q: "Will my feedback actually be implemented?",
          a: "Yes. We read and review every piece of feedback. Whatever genuinely makes the game better, we implement – without exception. Write to us at info@titan-games.de.",
        },
        {
          q: "Does pre-registration cost anything?",
          a: "No. It's free and non-binding. You can unsubscribe at any time via the link in every email.",
        },
        {
          q: "When will the game be released?",
          a: "We'll announce the date to pre-registered players by email first, then here on the site.",
        },
        {
          q: "Where can I get the game after release?",
          a: "Right here on the game page, as a one-click download. We'll announce any additional stores in good time.",
        },
        {
          q: "Which platforms will it be on?",
          a: "PC (Windows) first. We'll look at other platforms after release.",
        },
      ],
    },
  },
];

export function getGame(slug: string): Game | undefined {
  return games.find((g) => g.slug === slug);
}

export function acceptsPreregistration(game: Game): boolean {
  return game.status === "preregistration" || game.status === "beta";
}

export function isDownloadable(game: Game): game is Game & { download: GameDownload } {
  return game.status === "released" && Boolean(game.download?.url);
}

const VARS: [keyof GameTheme, string][] = [
  ["bg", "bg"],
  ["surface", "surface"],
  ["line", "line"],
  ["fg", "fg"],
  ["muted", "muted"],
  ["accent", "accent"],
  ["accentInk", "accent-ink"],
  ["accentText", "accent-text"],
];

/**
 * Inline-Style, der die Spielwelt auf einen Bereich legt – für beide Designs.
 * Welche Farben gelten, entscheidet globals.css anhand von data-theme auf <html>.
 */
export function themeStyle(game: Pick<Game, "theme" | "themeLight">): CSSProperties {
  const style: Record<string, string> = {};
  for (const [key, name] of VARS) {
    const dark = game.theme[key] ?? game.theme.accent;
    const light = game.themeLight[key] ?? game.themeLight.accent;
    style[`--gd-${name}`] = dark;
    style[`--gl-${name}`] = light;
  }
  return style as CSSProperties;
}

/** Kurzform: Text eines Spiels in einer Sprache */
export const tr = <T,>(value: Loc<T>, lang: Lang): T => value[lang];
