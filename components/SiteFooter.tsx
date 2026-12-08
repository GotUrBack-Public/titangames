import Link from "next/link";
import { GermanyMark, Mark } from "./Wordmark";
import { DonateButton } from "./Donate";
import { site } from "@/lib/site";
import { games } from "@/content/games";
import { gamePath, paths, ui, type Lang } from "@/lib/i18n";

/** Footer ist in beiden Designs dunkel – daher feste Farben (alu-*) statt titan-*. */
export function SiteFooter({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const f = t.footer;
  const social = site.social.filter((s) => s.url);
  const year = new Date().getFullYear();
  const link = "transition-colors hover:text-alu-50";

  return (
    <footer className="bg-alu-ink text-alu-200 dark:bg-alu-deep">
      <span className="heat-rule" aria-hidden="true" />
      <div className="page-x pb-10 pt-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={paths.home[lang]} className="inline-flex items-center gap-3 text-alu-50" aria-label={t.homeLabel}>
              <Mark className="h-9 w-9" />
              <span className="display text-2xl">Titan Games</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm text-alu-300">{f.about}</p>

            <DonateButton lang={lang} variant="inline" label={t.donate.buttonLong} className="mt-7 w-full max-w-sm" />

            {/* Unternehmensangabe: gut sichtbar, verlinkt aufs Impressum */}
            <Link
              href={paths.imprint[lang]}
              className="mt-7 inline-flex items-center gap-3 border border-alu-50/15 px-4 py-3 text-sm text-alu-50 transition-colors hover:border-alu-50/40"
            >
              <GermanyMark />
              <span>
                <span className="block font-semibold">{t.company.badge}</span>
                <span className="block text-xs text-alu-300">{t.company.imprintLink}</span>
              </span>
            </Link>
          </div>

          <nav aria-label={f.games} className="md:col-span-2">
            <h2 className="meta text-alu-50">{f.games}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {games.map((g) => (
                <li key={g.slug}>
                  <Link href={gamePath(lang, g.slug)} className={link}>
                    {g.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={paths.games[lang]} className={link}>
                  {f.allGames}
                </Link>
              </li>
              <li>
                <Link href={paths.store[lang]} className={link}>
                  {ui[lang].nav.store}
                </Link>
              </li>
              <li>
                <Link href={paths.account[lang]} className={link}>
                  {ui[lang].account.title}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={f.studio} className="md:col-span-2">
            <h2 className="meta text-alu-50">{f.studio}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href={paths.studio[lang]} className={link}>{f.aboutUs}</Link></li>
              <li><Link href={paths.news[lang]} className={link}>{f.news}</Link></li>
              <li><Link href={paths.press[lang]} className={link}>{f.press}</Link></li>
              <li><Link href={paths.support[lang]} className={link}>{f.support}</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2 className="meta text-alu-50">{f.contact}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs text-alu-400">{f.supportMail}</dt>
                <dd>
                  <a href={`mailto:${site.contact.support}`} className={`${link} break-all`}>
                    {site.contact.support}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-alu-400">{f.infoMail}</dt>
                <dd>
                  <a href={`mailto:${site.contact.info}`} className={`${link} break-all`}>
                    {site.contact.info}
                  </a>
                </dd>
              </div>
            </dl>
            {social.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {social.map((s) => (
                  <li key={s.label}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer me" className={link}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-alu-50/10 pt-6 text-xs text-alu-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. {f.rights}
          </p>
          <ul className="flex gap-6">
            <li><Link href={paths.imprint[lang]} className={link}>{f.imprint}</Link></li>
            <li><Link href={paths.privacy[lang]} className={link}>{f.privacy}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
