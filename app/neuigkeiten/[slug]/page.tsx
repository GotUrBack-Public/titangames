import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { news, getPost, formatDate } from "@/content/news";
import { getGame } from "@/content/games";

export const dynamicParams = false;

export function generateStaticParams() {
  return news.map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/neuigkeiten/${post.slug}/` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const game = post.game ? getGame(post.game) : undefined;

  return (
    <article className="bg-titan-50">
      <header className="brushed border-b border-graphite/10">
        <div className="page-x pb-14 pt-14 sm:pb-20 sm:pt-20">
          <Link href="/neuigkeiten/" className="link-underline text-sm font-semibold text-titan-600">
            Alle Neuigkeiten
          </Link>
          <h1 className="display mt-8 max-w-4xl text-[clamp(2.25rem,6vw,4.5rem)]">{post.title}</h1>
          <p className="meta mt-6 flex flex-wrap gap-x-6 text-titan-600">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {game && (
              <Link href={`/spiele/${game.slug}/`} className="link-underline text-graphite">
                {game.title}
              </Link>
            )}
          </p>
        </div>
      </header>
      <div className="page-x py-14 sm:py-20">
        <div className="prose-titan">
          <p className="!text-lg !text-graphite">{post.excerpt}</p>
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
