/**
 * Neuigkeiten / Devlogs.
 * Neuester Eintrag oben. `body` ist eine Liste von Absätzen.
 * `game` verknüpft den Beitrag optional mit einem Spiel (Slug aus content/games.ts).
 */
export type NewsPost = {
  slug: string;
  title: string;
  date: string; // ISO, z. B. "2026-12-08"
  excerpt: string;
  body: string[];
  game?: string;
};

export const news: NewsPost[] = [
  {
    slug: "neue-studio-website",
    title: "Titan Games hat ein neues Zuhause",
    date: "2026-12-08",
    excerpt:
      "Unsere neue Website ist online. Hier erscheinen ab jetzt alle Spiele, Vorregistrierungen, Downloads und Devlogs.",
    body: [
      "Ab heute findest du alles von Titan Games an einem Ort: unsere Spiele, die Vorregistrierung für kommende Titel und – sobald ein Spiel erscheint – den direkten Download.",
      "Als Erstes steht Outbreak:Zero auf der Liste. Wer sich vorregistriert, bekommt bevorzugt eine Einladung zur geschlossenen Beta und erfährt den Release-Termin vor allen anderen.",
      "Neuigkeiten und Devlogs veröffentlichen wir hier. Danke, dass du von Anfang an dabei bist.",
    ],
  },
];

export function getPost(slug: string): NewsPost | undefined {
  return news.find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
