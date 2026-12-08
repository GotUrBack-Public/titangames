import Link from "next/link";
import type { Game } from "@/content/games";
import { statusLabel, themeStyle } from "@/content/games";
import type { NewsPost } from "@/content/news";
import { formatDate } from "@/content/news";
import { GameTitle } from "./GameTitle";

/* ---------- Seitenkopf für Studio-Seiten ---------- */

export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="brushed border-b border-graphite/10">
      <div className="page-x pb-14 pt-16 sm:pb-20 sm:pt-24">
        <h1 className="display text-[clamp(2.75rem,8vw,6rem)]">{title}</h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-titan-700">{children}</div>}
      </div>
    </section>
  );
}

/* ---------- Spiele als große Zeilen ---------- */

export function GameIndex({ games, showUpcoming = true }: { games: Game[]; showUpcoming?: boolean }) {
  return (
    <ul className="border-t border-graphite/15">
      {games.map((g) => (
        <li key={g.slug} className="border-b border-graphite/15">
          <Link
            href={`/spiele/${g.slug}/`}
            className="group grid gap-6 py-8 sm:py-10 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-7">
              <span
                data-world
                style={themeStyle(g.theme)}
                className="block"
              >
                <GameTitle
                  as="h3"
                  title={g.title}
                  dotClassName="bg-graphite"
                  className="text-[clamp(2.4rem,6.5vw,4.75rem)] text-graphite decoration-[3px] underline-offset-[10px] group-hover:underline"
                />
              </span>
              <p className="mt-4 max-w-xl text-titan-700">{g.tagline}</p>
            </div>
            <dl className="meta grid grid-cols-2 gap-x-6 gap-y-3 text-titan-600 md:col-span-5 md:grid-cols-4">
              <div className="col-span-2">
                <dt className="sr-only">Status</dt>
                <dd className="inline-flex items-center gap-2 text-graphite">
                  <span className="h-2 w-2" style={{ background: g.theme.accent, outline: "1px solid rgba(26,30,34,.35)" }} aria-hidden="true" />
                  {statusLabel[g.status]}
                </dd>
              </div>
              <div>
                <dt className="sr-only">Genre</dt>
                <dd>{g.genre}</dd>
              </div>
              <div>
                <dt className="sr-only">Release</dt>
                <dd>{g.releaseLabel}</dd>
              </div>
            </dl>
          </Link>
        </li>
      ))}
      {showUpcoming && (
        <li className="border-b border-graphite/15 py-8 sm:py-10">
          <p className="display text-[clamp(2rem,5vw,3.5rem)] text-titan-300" aria-hidden="true">
            In Entwicklung
          </p>
          <p className="mt-3 max-w-xl text-titan-600">
            <span className="sr-only">Nächstes Projekt: </span>
            Unser nächstes Projekt entsteht gerade. Mehr verraten wir, wenn es so weit ist – zuerst in
            der Studio-Mail.
          </p>
        </li>
      )}
    </ul>
  );
}

/* ---------- Neuigkeiten ---------- */

export function NewsList({ posts }: { posts: NewsPost[] }) {
  if (posts.length === 0) {
    return <p className="text-titan-600">Noch keine Beiträge. Der erste Devlog ist in Arbeit.</p>;
  }
  return (
    <ul className="border-t border-graphite/15">
      {posts.map((p) => (
        <li key={p.slug} className="border-b border-graphite/15">
          <Link href={`/neuigkeiten/${p.slug}/`} className="group grid gap-3 py-7 md:grid-cols-12 md:gap-8">
            <time dateTime={p.date} className="meta text-titan-600 md:col-span-3 md:pt-1">
              {formatDate(p.date)}
            </time>
            <div className="md:col-span-9">
              <h3 className="heading text-xl group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-2xl">
                {p.title}
              </h3>
              <p className="mt-2 max-w-prose text-titan-700">{p.excerpt}</p>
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
