import type { Metadata } from "next";
import { games } from "@/content/games";
import { GameIndex, PageIntro } from "@/components/StudioBlocks";

export const metadata: Metadata = {
  title: "Spiele",
  description: "Alle Spiele von Titan Games – mit Vorregistrierung für kommende Titel und Download für veröffentlichte Spiele.",
  alternates: { canonical: "/spiele/" },
};

export default function GamesPage() {
  return (
    <>
      <PageIntro title="Spiele">
        <p>
          Alles, was bei uns entsteht und erschienen ist. Kommende Spiele kannst du vorregistrieren,
          veröffentlichte direkt herunterladen.
        </p>
      </PageIntro>
      <section aria-label="Spieleliste" className="bg-titan-50">
        <div className="page-x py-16 sm:py-24">
          <GameIndex games={games} />
        </div>
      </section>
    </>
  );
}
