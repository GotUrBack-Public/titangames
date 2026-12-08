import type { Loc } from "@/lib/i18n";

/**
 * Neuigkeiten / Devlogs.
 * Neuester Eintrag oben. `body` ist eine Liste von Absätzen, jeweils auf Deutsch und Englisch.
 * `game` verknüpft den Beitrag optional mit einem Spiel (Slug aus content/games.ts).
 * Die Adresse ist in beiden Sprachen gleich: /neuigkeiten/<slug>/ und /en/news/<slug>/.
 */
export type NewsPost = {
  slug: string;
  date: string; // ISO, z. B. "2026-12-08"
  /** Optional: Datum der letzten Änderung (ISO) */
  updated?: string;
  title: Loc;
  excerpt: Loc;
  body: Loc<string[]>;
  game?: string;
};

export const news: NewsPost[] = [
  {
    slug: "neue-studio-website",
    date: "2026-12-08",
    title: {
      de: "Titan Games hat ein neues Zuhause",
      en: "Titan Games has a new home",
    },
    excerpt: {
      de: "Unsere neue Website ist online. Hier erscheinen ab jetzt alle Spiele, Vorregistrierungen, Downloads und Devlogs.",
      en: "Our new website is live. From now on, this is where all our games, pre-registrations, downloads and devlogs live.",
    },
    body: {
      de: [
        "Ab heute findest du alles von Titan Games an einem Ort: unsere Spiele, die Vorregistrierung für kommende Titel und – sobald ein Spiel erscheint – den direkten Download.",
        "Als Erstes steht Outbreak:Zero auf der Liste. Wer sich vorregistriert, bekommt bevorzugt eine Einladung zur geschlossenen Beta, exklusive Inhalte und erfährt den Release-Termin vor allen anderen.",
        "Wir sind ein in Deutschland angemeldetes, unabhängiges Studio. Jedes Feedback wird gelesen und geprüft – was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um. Schreib uns jederzeit an info@titan-games.de.",
        "Neuigkeiten und Devlogs veröffentlichen wir hier. Danke, dass du von Anfang an dabei bist.",
      ],
      en: [
        "Starting today, everything from Titan Games is in one place: our games, pre-registration for upcoming titles and – as soon as a game launches – the direct download.",
        "First up is Outbreak:Zero. Everyone who pre-registers gets priority invitations to the closed beta, exclusive content and hears the release date before anyone else.",
        "We're an independent studio registered in Germany. Every piece of feedback is read and reviewed – whatever genuinely makes the game better, we implement without exception. Write to us any time at info@titan-games.de.",
        "We'll publish news and devlogs right here. Thanks for being with us from the very beginning.",
      ],
    },
  },
];

export function getPost(slug: string): NewsPost | undefined {
  return news.find((p) => p.slug === slug);
}
