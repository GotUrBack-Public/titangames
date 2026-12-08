import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { games } from "@/content/games";
import { news } from "@/content/news";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "spiele/", "studio/", "neuigkeiten/", "support/", "presse/", "impressum/", "datenschutz/"];
  return [
    ...pages.map((p) => ({ url: `${site.url}/${p}`, lastModified: now })),
    ...games.map((g) => ({ url: `${site.url}/spiele/${g.slug}/`, lastModified: now, priority: 0.9 })),
    ...news.map((n) => ({ url: `${site.url}/neuigkeiten/${n.slug}/`, lastModified: new Date(n.date) })),
  ];
}
