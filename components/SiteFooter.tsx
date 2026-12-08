import Link from "next/link";
import { Mark } from "./Wordmark";
import { site } from "@/lib/site";
import { games } from "@/content/games";

export function SiteFooter() {
  const social = site.social.filter((s) => s.url);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-graphite text-titan-200">
      <span className="heat-rule" aria-hidden="true" />
      <div className="page-x pb-10 pt-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3 text-titan-50" aria-label="Titan Games – Startseite">
              <Mark className="h-9 w-9" />
              <span className="display text-2xl">Titan Games</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm text-titan-300">
              Unabhängiges Spielestudio. Unsere Spiele erscheinen zuerst hier – mit Vorregistrierung,
              Beta-Einladungen und Download direkt vom Studio.
            </p>
          </div>

          <nav aria-label="Spiele" className="md:col-span-2">
            <h2 className="meta text-titan-50">Spiele</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {games.map((g) => (
                <li key={g.slug}>
                  <Link href={`/spiele/${g.slug}/`} className="hover:text-titan-50">
                    {g.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/spiele/" className="hover:text-titan-50">
                  Alle Spiele
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Studio" className="md:col-span-2">
            <h2 className="meta text-titan-50">Studio</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/studio/" className="hover:text-titan-50">Über uns</Link></li>
              <li><Link href="/neuigkeiten/" className="hover:text-titan-50">Neuigkeiten</Link></li>
              <li><Link href="/presse/" className="hover:text-titan-50">Presse</Link></li>
              <li><Link href="/support/" className="hover:text-titan-50">Support</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2 className="meta text-titan-50">Kontakt</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href={`mailto:${site.contact.general}`} className="hover:text-titan-50">
                  {site.contact.general}
                </a>
              </li>
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-titan-50">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-titan-50/10 pt-6 text-xs text-titan-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. Alle Rechte vorbehalten.</p>
          <ul className="flex gap-6">
            <li><Link href="/impressum/" className="hover:text-titan-50">Impressum</Link></li>
            <li><Link href="/datenschutz/" className="hover:text-titan-50">Datenschutz</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
