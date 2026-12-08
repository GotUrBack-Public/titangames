import type { Metadata } from "next";
import { PageIntro } from "@/components/StudioBlocks";
import { Mark } from "@/components/Wordmark";
import { site } from "@/lib/site";
import { asset } from "@/lib/asset";
import { games } from "@/content/games";

export const metadata: Metadata = {
  title: "Presse",
  description: "Pressekontakt, Logos und Informationen zu den Spielen von Titan Games.",
  alternates: { canonical: "/presse/" },
};

export default function PressPage() {
  return (
    <>
      <PageIntro title="Presse">
        <p>
          Für Presse, Creator und Streamer. Keys für Beta und Release, Interviews oder Material
          bekommst du über{" "}
          <a href={`mailto:${site.contact.press}`} className="link-underline font-semibold text-graphite">
            {site.contact.press}
          </a>
          .
        </p>
      </PageIntro>

      <section aria-labelledby="logo-h" className="bg-titan-50">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="logo-h" className="heading text-2xl">Logo</h2>
            <p className="mt-4 text-titan-700">
              Das Logo als SVG – bitte nicht verzerren, umfärben oder mit Effekten versehen.
            </p>
            <a href={asset("/icon.svg")} download="titan-games-logo.svg" className="btn-line mt-6">
              Logo herunterladen (SVG)
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            <div className="grid aspect-[4/3] place-items-center border border-graphite/15 bg-titan-100 text-graphite">
              <Mark className="h-24 w-24" />
            </div>
            <div className="grid aspect-[4/3] place-items-center bg-graphite text-titan-50">
              <Mark className="h-24 w-24" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="facts-h" className="brushed">
        <div className="page-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <h2 id="facts-h" className="heading text-2xl lg:col-span-4">Spiele im Überblick</h2>
          <div className="lg:col-span-8">
            {games.map((g) => (
              <div key={g.slug} className="border-t border-graphite/25 py-6">
                <p className="heading text-xl">{g.title}</p>
                <p className="mt-2 max-w-prose text-titan-700">{g.summary}</p>
                <p className="meta mt-3 flex flex-wrap gap-x-6 text-titan-600">
                  <span>{g.genre}</span>
                  <span>{g.platforms.join(", ")}</span>
                  <span>{g.releaseLabel}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
