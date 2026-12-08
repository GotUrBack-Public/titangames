import Link from "next/link";
import type { Game } from "@/content/games";
import { games, themeStyle } from "@/content/games";
import type { NewsPost } from "@/content/news";
import { formatDate, gamePath, paths, postPath, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { GameTitle } from "./GameTitle";
import { GermanyMark } from "./Wordmark";
import { FeedbackForm } from "./FeedbackForm";

/* ---------- Seitenkopf für Studio-Seiten ---------- */

export function PageIntro({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="brushed border-b border-graphite/10">
      <div className="page-x pb-14 pt-16 sm:pb-20 sm:pt-24">
        {eyebrow && <div className="meta mb-5 text-titan-600">{eyebrow}</div>}
        <h1 className="display text-[clamp(2.75rem,8vw,6rem)]">{title}</h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-titan-700">{children}</div>}
      </div>
    </section>
  );
}

/* ---------- Vertrauensleiste: direkt unter dem Hero ---------- */

export function TrustBar({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const items = [
    { icon: <GermanyMark />, title: t.company.badge, href: paths.imprint[lang] },
    { icon: <Glyph kind="feedback" />, title: t.promises.feedback.title, href: `${paths.studio[lang]}#feedback` },
    { icon: <Glyph kind="star" />, title: t.promises.exclusive.title, href: `${paths.studio[lang]}#feedback` },
  ];
  return (
    <section aria-label={t.promises.eyebrow} className="border-b border-graphite/10 bg-titan-50">
      <ul className="page-x grid divide-y divide-graphite/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((it) => (
          <li key={it.title}>
            <Link
              href={it.href}
              className="group flex min-h-[4.5rem] items-center gap-4 py-4 text-sm font-semibold text-graphite md:justify-center md:px-6"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center">{it.icon}</span>
              <span className="group-hover:underline group-hover:underline-offset-4">{it.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Glyph({ kind }: { kind: "feedback" | "star" | "download" }) {
  if (kind === "feedback")
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5 text-heat-bronze" aria-hidden="true">
        <path d="M3 4h14v9H8l-4 3v-3H3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7 8.5h6" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (kind === "star")
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5 text-heat-violet dark:text-[#9C88E0]" aria-hidden="true">
        <path d="m10 2 2.3 5.2 5.7.5-4.3 3.8 1.3 5.5L10 14.2 5 17l1.3-5.5L2 7.7l5.7-.5z" fill="currentColor" />
      </svg>
    );
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 text-heat-blue dark:text-[#7FA8E0]" aria-hidden="true">
      <path d="M10 2v11m0 0-4.5-4.5M10 13l4.5-4.5M3 17h14" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/* ---------- Unser Versprechen: drei Säulen ---------- */

export function Promises({ lang, id = "versprechen" }: { lang: Lang; id?: string }) {
  const p = ui[lang].promises;
  const items = [
    { ...p.feedback, glyph: "feedback" as const },
    { ...p.exclusive, glyph: "star" as const },
    { ...p.direct, glyph: "download" as const },
  ];
  return (
    <dl className="grid gap-x-10 gap-y-10 md:grid-cols-3" id={id}>
      {items.map((it, i) => (
        <div key={it.title} className={`pt-5 ${i === 0 ? "border-t-[3px] border-graphite" : "border-t border-graphite/25"}`}>
          <dt className="flex items-center gap-3">
            <Glyph kind={it.glyph} />
            <span className="heading text-xl">{it.title}</span>
          </dt>
          <dd className="mt-3 text-titan-700">{it.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Unternehmensangaben ---------- */

export function CompanyFacts({ lang }: { lang: Lang }) {
  const l = site.legal;
  const de = lang === "de";
  const rows: [string, string][] = [
    [de ? "Unternehmen" : "Company", l.owner || site.name],
    ...(l.managingDirector ? ([[de ? "Geschäftsführer" : "Managing director", l.managingDirector]] as [string, string][]) : []),
    [de ? "Sitz" : "Based in", [l.city, de ? l.region : l.regionEn, de ? l.country : "Germany"].filter(Boolean).join(", ")],
    ...(l.register ? ([[de ? "Registereintrag" : "Register entry", l.register]] as [string, string][]) : []),
    ...(l.vatId ? ([[de ? "USt-IdNr." : "VAT ID", l.vatId]] as [string, string][]) : []),
    [de ? "Recht" : "Applicable law", de ? "Deutsches Recht, DSGVO" : "German law, GDPR"],
  ];
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="border-t border-graphite/20 py-4">
          <dt className="meta text-titan-600">{k}</dt>
          <dd className="mt-1 font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Spiele als große Zeilen ---------- */

export function GameIndex({ games, lang, showUpcoming = true }: { games: Game[]; lang: Lang; showUpcoming?: boolean }) {
  const t = ui[lang];
  return (
    <ul className="border-t border-graphite/15">
      {games.map((g) => (
        <li key={g.slug} className="border-b border-graphite/15">
          <Link href={gamePath(lang, g.slug)} className="group grid gap-6 py-8 sm:py-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <span data-world style={themeStyle(g)} className="block">
                <GameTitle
                  as="h3"
                  title={g.title}
                  dotClassName="bg-graphite"
                  className="text-[clamp(2.4rem,6.5vw,4.75rem)] text-graphite decoration-[3px] underline-offset-[10px] group-hover:underline"
                />
              </span>
              <p className="mt-4 max-w-xl text-titan-700">{g.tagline[lang]}</p>
            </div>
            <dl className="meta grid grid-cols-2 gap-x-6 gap-y-3 text-titan-600 md:col-span-5 md:grid-cols-4">
              <div className="col-span-2">
                <dt className="sr-only">{t.game.facts.status}</dt>
                <dd className="inline-flex items-center gap-2 text-graphite">
                  <span className="h-2 w-2 ring-1 ring-graphite/35" style={{ background: g.theme.accent }} aria-hidden="true" />
                  {t.status[g.status]}
                </dd>
              </div>
              <div>
                <dt className="sr-only">{t.game.facts.genre}</dt>
                <dd>{g.genre[lang]}</dd>
              </div>
              <div>
                <dt className="sr-only">{t.game.facts.release}</dt>
                <dd>{g.releaseLabel[lang]}</dd>
              </div>
            </dl>
          </Link>
        </li>
      ))}
      {showUpcoming && (
        <li className="border-b border-graphite/15 py-8 sm:py-10">
          <p className="display text-[clamp(2rem,5vw,3.5rem)] text-titan-300" aria-hidden="true">
            {t.game.inDevelopment}
          </p>
          <p className="mt-3 max-w-xl text-titan-600">
            <span className="sr-only">{t.game.nextProject}</span>
            {t.game.nextProjectText}
          </p>
        </li>
      )}
    </ul>
  );
}

/* ---------- Neuigkeiten ---------- */

export function NewsList({ posts, lang }: { posts: NewsPost[]; lang: Lang }) {
  if (posts.length === 0) {
    return <p className="text-titan-600">{ui[lang].news.empty}</p>;
  }
  return (
    <ul className="border-t border-graphite/15">
      {posts.map((p) => (
        <li key={p.slug} className="border-b border-graphite/15">
          <Link href={postPath(lang, p.slug)} className="group grid gap-3 py-7 md:grid-cols-12 md:gap-8">
            <time dateTime={p.date} className="meta text-titan-600 md:col-span-3 md:pt-1">
              {formatDate(p.date, lang)}
            </time>
            <div className="md:col-span-9">
              <h3 className="heading text-xl group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-2xl">
                {p.title[lang]}
              </h3>
              <p className="mt-2 max-w-prose text-titan-700">{p.excerpt[lang]}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Abschnittskopf für Studio-Bereiche ---------- */

export function SectionHead({
  id,
  title,
  action,
}: {
  id: string;
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 sm:mb-10">
      <h2 id={id} className="heading text-2xl sm:text-3xl">
        {title}
      </h2>
      {action && (
        <Link href={action.href} className="link-underline shrink-0 text-sm font-semibold">
          {action.label}
        </Link>
      )}
    </div>
  );
}

/* ---------- Brotkrumen (sichtbar + für Suchmaschinen) ---------- */

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-titan-300">/</span>}
            {it.href ? (
              <Link href={it.href} className="link-underline">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Feedback-Formular als eigener Abschnitt (Studio, Support) ---------- */

export function FeedbackSection({ lang, id = "feedback-formular" }: { lang: Lang; id?: string }) {
  const t = ui[lang].feedback;
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-16 border-t border-graphite/10 bg-titan-100">
      <div className="page-x grid gap-10 py-20 sm:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="meta text-titan-600">{t.eyebrow}</p>
          <h2 id={`${id}-h`} className="heading mt-3 text-2xl sm:text-3xl">
            {t.heading}
          </h2>
          <p className="mt-4 text-titan-700">{t.intro}</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <FeedbackForm lang={lang} games={games.map((g) => ({ slug: g.slug, title: g.title }))} />
        </div>
      </div>
    </section>
  );
}
