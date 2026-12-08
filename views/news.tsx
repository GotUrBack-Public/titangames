import Link from "next/link";
import { notFound } from "next/navigation";
import { news, getPost } from "@/content/news";
import { getGame } from "@/content/games";
import { NewsList, PageIntro } from "@/components/StudioBlocks";
import { formatDate, gamePath, paths, postPath, ui, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldArticle, ldBreadcrumbs, ldWebPage, pageMetadata } from "@/lib/seo";
import { JsonLd } from "./shell";
import { asset } from "@/lib/asset";
import { feedPath } from "@/lib/rss";

const copy = {
  de: {
    title: "Neuigkeiten",
    description: "Devlogs, Ankündigungen und Updates von Titan Games, dem unabhängigen Spielestudio aus Deutschland.",
    intro: "Devlogs, Ankündigungen und Updates aus dem Studio.",
    list: "Beiträge",
  },
  en: {
    title: "News",
    description: "Devlogs, announcements and updates from Titan Games, the independent game studio from Germany.",
    intro: "Devlogs, announcements and updates from the studio.",
    list: "Posts",
  },
} as const;

export function newsMetadata(lang: Lang) {
  const c = copy[lang];
  return pageMetadata({ lang, path: paths.news, title: c.title, description: c.description, card: { eyebrow: ui[lang].nav.news, cta: ui[lang].og.news } });
}

export function NewsView({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <>
      <PageIntro title={c.title}>
        <p>{c.intro}</p>
        <p className="mt-4 text-base">
          <a href={asset(feedPath[lang])} className="link-underline font-semibold text-graphite">
            {lang === "de" ? "RSS-Feed abonnieren" : "Subscribe via RSS"}
          </a>
        </p>
      </PageIntro>
      <section aria-label={c.list} className="bg-titan-50">
        <div className="page-x py-16 sm:py-24">
          <NewsList posts={news} lang={lang} />
        </div>
      </section>
      <JsonLd
        data={graph(
          ldWebPage(lang, paths.news[lang], c.title, c.description, "CollectionPage"),
          ldBreadcrumbs([homeCrumb(lang), { name: c.title, path: paths.news[lang] }])
        )}
      />
    </>
  );
}

export const postParams = () => news.map((p) => ({ slug: p.slug }));

export function postMetadata(lang: Lang, slug: string) {
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    lang,
    path: { de: postPath("de", slug), en: postPath("en", slug) },
    title: post.title[lang],
    description: post.excerpt[lang],
    ogType: "article",
    publishedTime: post.date,
    modifiedTime: post.updated ?? post.date,
    card: { kind: "article", eyebrow: `${ui[lang].og.newsEyebrow} · ${formatDate(post.date, lang)}`, cta: ui[lang].og.read },
  });
}

export function PostView({ lang, slug }: { lang: Lang; slug: string }) {
  const post = getPost(slug);
  if (!post) notFound();
  const game = post.game ? getGame(post.game) : undefined;
  const path = postPath(lang, post.slug);

  return (
    <article className="bg-titan-50">
      <header className="brushed border-b border-graphite/10">
        <div className="page-x pb-14 pt-14 sm:pb-20 sm:pt-20">
          <Link href={paths.news[lang]} className="link-underline text-sm font-semibold text-titan-600">
            {ui[lang].news.all}
          </Link>
          <h1 className="display mt-8 max-w-4xl text-[clamp(2.25rem,6vw,4.5rem)]">{post.title[lang]}</h1>
          <p className="meta mt-6 flex flex-wrap gap-x-6 text-titan-600">
            <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
            {game && (
              <Link href={gamePath(lang, game.slug)} className="link-underline text-graphite">
                {game.title}
              </Link>
            )}
          </p>
        </div>
      </header>
      <div className="page-x py-14 sm:py-20">
        <div className="prose-titan">
          <p className="!text-lg !text-graphite">{post.excerpt[lang]}</p>
          {post.body[lang].map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
      <JsonLd
        data={graph(
          ldArticle(post, lang, path),
          ldBreadcrumbs([
            homeCrumb(lang),
            { name: copy[lang].title, path: paths.news[lang] },
            { name: post.title[lang], path },
          ])
        )}
      />
    </article>
  );
}
