import { news } from "@/content/news";
import { htmlLang, paths, postPath, ui, type Lang } from "./i18n";
import { site } from "./site";

/** Adresse des RSS-Feeds je Sprache */
export const feedPath = { de: `${paths.news.de}feed.xml`, en: `${paths.news.en}feed.xml` } as const;

const x = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** RSS 2.0 mit allen Neuigkeiten einer Sprache */
export function rssFeed(lang: Lang): Response {
  const title = lang === "de" ? `Neuigkeiten – ${site.name}` : `News – ${site.name}`;
  const description =
    lang === "de"
      ? "Neuigkeiten und Devlogs von Titan Games, dem unabhängigen Spielestudio aus Deutschland."
      : "News and devlogs from Titan Games, the independent game studio from Germany.";
  const items = news
    .map((p) => {
      const url = `${site.url}${postPath(lang, p.slug)}`;
      const body = p.body[lang].map((para) => `<p>${x(para)}</p>`).join("");
      return `    <item>
      <title>${x(p.title[lang])}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${p.date}T09:00:00Z`).toUTCString()}</pubDate>
      <description>${x(p.excerpt[lang])}</description>
      <content:encoded><![CDATA[${body}]]></content:encoded>
    </item>`;
    })
    .join("\n");
  const last = news[0] ? new Date(`${news[0].updated ?? news[0].date}T09:00:00Z`).toUTCString() : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${x(title)}</title>
    <link>${site.url}${paths.news[lang]}</link>
    <atom:link href="${site.url}${feedPath[lang]}" rel="self" type="application/rss+xml" />
    <description>${x(description)}</description>
    <language>${htmlLang[lang]}</language>
    <lastBuildDate>${last}</lastBuildDate>
    <image>
      <url>${site.url}/icon-512.png</url>
      <title>${x(title)}</title>
      <link>${site.url}${paths.news[lang]}</link>
    </image>
    <copyright>© ${new Date().getFullYear()} ${x(site.name)} – ${x(ui[lang].studioTagline)}</copyright>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
