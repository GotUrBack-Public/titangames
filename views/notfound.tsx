import Link from "next/link";
import { paths, type Lang } from "@/lib/i18n";

const copy = {
  de: {
    code: "Fehler 404",
    title: "Diese Seite gibt es nicht.",
    text: "Vielleicht hat sich die Adresse geändert, oder sie war nie richtig. Von hier aus kommst du weiter:",
    home: "Zur Startseite",
    games: "Alle Spiele ansehen",
  },
  en: {
    code: "Error 404",
    title: "This page doesn't exist.",
    text: "The address may have changed, or it was never quite right. Here's where you can go from here:",
    home: "Go to homepage",
    games: "View all games",
  },
} as const;

export function NotFoundView({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section className="brushed">
      <div className="page-x flex min-h-[70svh] flex-col justify-center py-24">
        <p className="meta text-titan-600">{c.code}</p>
        <h1 className="display mt-4 text-[clamp(2.75rem,8vw,6rem)]">{c.title}</h1>
        <p className="mt-6 max-w-xl text-lg text-titan-700">{c.text}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={paths.home[lang]} className="btn-ink">{c.home}</Link>
          <Link href={paths.games[lang]} className="btn-line">{c.games}</Link>
        </div>
      </div>
    </section>
  );
}
