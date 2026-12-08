import type { Metadata } from "next";
import { feedPath } from "./rss";
import type { Game } from "@/content/games";
import { isDownloadable } from "@/content/games";
import type { NewsPost } from "@/content/news";
import { htmlLang, ogLocale, paths, ui, type Lang, type Loc } from "./i18n";
import { site } from "./site";

/**
 * Suchmaschinen-Grundlagen an einer Stelle:
 * - `pageMetadata` erzeugt Titel, Beschreibung, Canonical, hreflang (de/en/x-default),
 *   Open Graph und Twitter-Karten für jede Seite.
 * - Die `ld*`-Funktionen liefern strukturierte Daten (schema.org, JSON-LD).
 */

export const abs = (path: string) => `${site.url}${path}`;

const ogImage: Loc = { de: "/og.png", en: "/og-en.png" };

/**
 * Link-Vorschau: Jede Seite bekommt ihr eigenes Vorschaubild (1200 × 630, JPEG).
 * Die Bilder entstehen nach dem Build automatisch mit `npm run og` (scripts/make-og.cjs)
 * aus den Angaben in `card` – dafür steht in jeder Seite ein unsichtbares
 * <meta name="tg-card">. Der Pfad des Bildes folgt aus dem Pfad der Seite.
 */
export type OgCard = {
  /** studio = Studio-Design, game = Farben des Spiels, article = Neuigkeit */
  kind?: "studio" | "game" | "article";
  /** kleine Zeile über dem Titel */
  eyebrow?: string;
  /** großer Titel (Standard: Seitentitel) */
  title?: string;
  /** Text darunter (Standard: Beschreibung) */
  text?: string;
  /** Button-Text unten rechts */
  cta?: string;
  /** nur für kind "game" */
  game?: {
    title: string;
    tagline: string;
    chips: string[];
    theme: { bg: string; surface: string; line: string; fg: string; muted: string; accent: string; accentInk: string };
  };
};

export function ogImagePath(path: string): string {
  const key = path.replace(/^\/|\/$/g, "").replace(/\//g, "-") || "home";
  return `/og/${key}.jpg`;
}

function encodeCard(card: OgCard & { lang: Lang; url: string }): string {
  return Buffer.from(JSON.stringify(card), "utf8").toString("base64");
}

type PageMetaInput = {
  lang: Lang;
  /** Pfad dieser Seite in beiden Sprachen */
  path: Loc;
  title?: string;
  /** Titel ohne " – Titan Games"-Zusatz (z. B. Startseite) */
  absoluteTitle?: string;
  description: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: readonly string[];
  noindex?: boolean;
  /** Inhalt des Vorschaubilds für Links (WhatsApp, Discord, X …) */
  card?: OgCard;
};

export function pageMetadata(input: PageMetaInput): Metadata {
  const { lang, path, description } = input;
  const fullTitle = input.absoluteTitle ?? `${input.title} – ${site.name}`;
  const other: Lang = lang === "de" ? "en" : "de";
  const image = ogImagePath(path[lang]);
  const card = {
    kind: "studio" as const,
    title: input.title ?? input.absoluteTitle,
    text: description,
    ...input.card,
    lang,
    url: `${site.domain}${path[lang] === "/" ? "" : path[lang].replace(/\/$/, "")}`,
  };
  const imageAlt = card.kind === "game" && card.game ? `${card.game.title} – ${card.game.tagline}` : `${card.title} – ${site.name}`;
  return {
    title: input.absoluteTitle ? { absolute: input.absoluteTitle } : input.title,
    description,
    keywords: input.keywords ? [...input.keywords] : undefined,
    alternates: {
      canonical: path[lang],
      languages: {
        [htmlLang.de]: path.de,
        [htmlLang.en]: path.en,
        "x-default": path.de,
      },
      types: { "application/rss+xml": [{ url: feedPath[lang], title: `${site.name} – ${lang === "de" ? "Neuigkeiten" : "News"}` }] },
    },
    openGraph: {
      type: input.ogType ?? "website",
      locale: ogLocale[lang],
      alternateLocale: [ogLocale[other]],
      url: path[lang],
      siteName: site.name,
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt, type: "image/jpeg" }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
    robots: input.noindex ? { index: false, follow: true } : undefined,
    other: { "tg-card": encodeCard(card) },
  };
}

/* ------------------------------------------------------------------ */
/* Strukturierte Daten                                                 */
/* ------------------------------------------------------------------ */

const ORG_ID = `${site.url}/#organization`;
const SITE_ID = `${site.url}/#website`;

export function ldOrganization(lang: Lang) {
  const l = site.legal;
  const sameAs = [...site.social.map((s) => s.url), site.donateUrl].filter(Boolean);
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.name,
    ...(l.owner && l.owner !== site.name ? { legalName: l.owner } : {}),
    url: site.url,
    logo: { "@type": "ImageObject", url: abs("/icon-512.png"), width: 512, height: 512 },
    image: abs(ogImage[lang]),
    description: ui[lang].description,
    email: site.contact.info,
    address: {
      "@type": "PostalAddress",
      addressCountry: l.countryCode,
      addressRegion: l.regionCode,
      ...(l.street ? { streetAddress: l.street } : {}),
      ...(l.postalCode ? { postalCode: l.postalCode } : {}),
      ...(l.city ? { addressLocality: l.city } : {}),
    },
    areaServed: "Worldwide",
    ...(l.managingDirector ? { founder: { "@type": "Person", name: l.managingDirector, jobTitle: "Managing Director" } } : {}),
    ...(l.vatId ? { vatID: l.vatId } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: site.contact.support,
        availableLanguage: ["German", "English"],
      },
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: site.contact.info,
        availableLanguage: ["German", "English"],
      },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function ldWebsite(lang: Lang) {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: site.url,
    name: site.name,
    description: ui[lang].description,
    inLanguage: [htmlLang.de, htmlLang.en],
    publisher: { "@id": ORG_ID },
  };
}

export function ldBreadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function ldWebPage(lang: Lang, path: string, name: string, description: string, type = "WebPage") {
  return {
    "@type": type,
    "@id": `${abs(path)}#webpage`,
    url: abs(path),
    name,
    description,
    inLanguage: htmlLang[lang],
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
  };
}

export function ldVideoGame(game: Game, lang: Lang, path: string) {
  const download = isDownloadable(game) ? game.download : undefined;
  return {
    "@type": "VideoGame",
    "@id": `${abs(path)}#game`,
    name: game.title,
    url: abs(path),
    description: game.summary[lang],
    genre: game.genre[lang],
    gamePlatform: game.platforms[lang],
    operatingSystem: "Windows",
    applicationCategory: "Game",
    inLanguage: htmlLang[lang],
    image: abs(ogImagePath(path)),
    keywords: game.keywords?.[lang].join(", "),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    ...(game.trailerYouTubeId
      ? {
          trailer: {
            "@type": "VideoObject",
            name: `Trailer: ${game.title}`,
            embedUrl: `https://www.youtube-nocookie.com/embed/${game.trailerYouTubeId}`,
            thumbnailUrl: `https://i.ytimg.com/vi/${game.trailerYouTubeId}/hqdefault.jpg`,
          },
        }
      : {}),
    ...(download
      ? {
          softwareVersion: download.version,
          datePublished: download.releasedAt,
          downloadUrl: download.url,
          fileSize: `${Math.round(download.sizeBytes / 1024 / 1024)} MB`,
        }
      : {}),
    ...(game.price
      ? {
          offers: {
            "@type": "Offer",
            price: game.price === "free" ? "0" : game.price.eur.toFixed(2),
            priceCurrency: "EUR",
            availability:
              game.status === "released" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
            url: abs(path),
            seller: { "@id": ORG_ID },
          },
        }
      : {}),
  };
}

export function ldFaq(items: readonly { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

export function ldArticle(post: NewsPost, lang: Lang, path: string) {
  return {
    "@type": "BlogPosting",
    "@id": `${abs(path)}#article`,
    headline: post.title[lang],
    description: post.excerpt[lang],
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: htmlLang[lang],
    mainEntityOfPage: abs(path),
    image: abs(ogImagePath(path)),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

/** Bündelt mehrere Knoten in einem @graph */
export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export const homeCrumb = (lang: Lang) => ({ name: ui[lang].breadcrumbHome, path: paths.home[lang] });
