import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { asset } from "@/lib/asset";
import { htmlLang, ui, type Lang } from "@/lib/i18n";
import { graph, ldOrganization, ldWebsite } from "@/lib/seo";
import { site } from "@/lib/site";
import { themeInitScript } from "@/lib/theme-script";
import { archivo } from "@/lib/font";

/** Gemeinsame Metadaten beider Sprach-Layouts */
export function rootMetadata(lang: Lang): Metadata {
  const t = ui[lang];
  const verification: Metadata["verification"] = {};
  if (site.googleSiteVerification) verification.google = site.googleSiteVerification;
  if (site.bingSiteVerification) verification.other = { "msvalidate.01": site.bingSiteVerification };
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} – ${t.studioTagline}`,
      template: `%s – ${site.name}`,
    },
    description: t.description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: "games",
    formatDetection: { telephone: false, address: false, email: false },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    icons: {
      icon: [
        { url: asset("/icon.svg"), type: "image/svg+xml" },
        { url: asset("/icon-192.png"), type: "image/png", sizes: "192x192" },
      ],
      apple: asset("/apple-touch-icon.png"),
    },
    manifest: asset(lang === "de" ? "/manifest.webmanifest" : "/en/manifest.webmanifest"),
    verification,
  };
}

export const rootViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E6E9EB" },
    { media: "(prefers-color-scheme: dark)", color: "#14181B" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    // data-theme wird vor dem ersten Zeichnen vom Skript gesetzt → Warnung unterdrücken
    <html lang={htmlLang[lang]} className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <SiteHeader lang={lang} />
        <main id="inhalt" className="flex-1">
          {children}
        </main>
        <SiteFooter lang={lang} />
        <JsonLd data={graph(ldOrganization(lang), ldWebsite(lang))} />
      </body>
    </html>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" maskieren, damit kein Text das Script-Tag schließen kann
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
