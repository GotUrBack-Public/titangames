import type { Metadata } from "next";
import { news } from "@/content/news";
import { NewsList, PageIntro } from "@/components/StudioBlocks";

export const metadata: Metadata = {
  title: "Neuigkeiten",
  description: "Devlogs, Ankündigungen und Updates von Titan Games.",
  alternates: { canonical: "/neuigkeiten/" },
};

export default function NewsPage() {
  return (
    <>
      <PageIntro title="Neuigkeiten">
        <p>Devlogs, Ankündigungen und Updates aus dem Studio.</p>
      </PageIntro>
      <section aria-label="Beiträge" className="bg-titan-50">
        <div className="page-x py-16 sm:py-24">
          <NewsList posts={news} />
        </div>
      </section>
    </>
  );
}
