import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { games } from "@/content/games";
import { news } from "@/content/news";
import { gamePath, htmlLang, paths, postPath, type Loc, type PageKey } from "@/lib/i18n";

export const dynamic = "force-static";

/** Jede Seite in beiden Sprachen, mit hreflang-Verweisen aufeinander. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: Loc, priority: number, changeFrequency: "daily" | "weekly" | "monthly" | "yearly", lastModified: Date = now) =>
    (["de", "en"] as const).map((lang) => ({
      url: `${site.url}${path[lang]}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: {
          [htmlLang.de]: `${site.url}${path.de}`,
          [htmlLang.en]: `${site.url}${path.en}`,
          "x-default": `${site.url}${path.de}`,
        },
      },
    }));

  const pages: [PageKey, number, "daily" | "weekly" | "monthly" | "yearly"][] = [
    ["home", 1, "weekly"],
    ["games", 0.9, "weekly"],
    ["store", 0.8, "weekly"],
    ["studio", 0.7, "monthly"],
    ["news", 0.7, "weekly"],
    ["support", 0.6, "monthly"],
    ["press", 0.5, "monthly"],
    ["imprint", 0.2, "yearly"],
    ["privacy", 0.2, "yearly"],
  ];

  return [
    ...pages.flatMap(([key, prio, freq]) => entry(paths[key], prio, freq)),
    ...games.flatMap((g) => entry({ de: gamePath("de", g.slug), en: gamePath("en", g.slug) }, 0.9, "weekly")),
    ...news.flatMap((n) =>
      entry({ de: postPath("de", n.slug), en: postPath("en", n.slug) }, 0.6, "monthly", new Date(n.updated ?? n.date))
    ),
  ];
}
