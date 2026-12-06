import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: {
    default: `${site.studioName} — ${site.gameName}`,
    template: `%s · ${site.studioName}`,
  },
  description: `Registriere dich für die geschlossene Beta von ${site.gameName} von ${site.studioName}. Sichere dir deinen Platz und erfahre als Erstes, wenn das Spiel erscheint.`,
  openGraph: {
    title: `${site.studioName} — ${site.gameName}`,
    description: `Beta-Vorregistrierung für ${site.gameName}.`,
    url: `https://${site.domain}`,
    siteName: site.studioName,
    type: "website",
    locale: "de_DE",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.studioName} — ${site.gameName}`,
    description: `Beta-Vorregistrierung für ${site.gameName}.`,
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#07070b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}