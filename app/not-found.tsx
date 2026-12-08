import Link from "next/link";

export default function NotFound() {
  return (
    <section className="brushed">
      <div className="page-x flex min-h-[70svh] flex-col justify-center py-24">
        <p className="meta text-titan-600">Fehler 404</p>
        <h1 className="display mt-4 text-[clamp(2.75rem,8vw,6rem)]">Diese Seite gibt es nicht.</h1>
        <p className="mt-6 max-w-xl text-lg text-titan-700">
          Vielleicht hat sich die Adresse geändert, oder sie war nie richtig. Von hier aus kommst du
          weiter:
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-ink">Zur Startseite</Link>
          <Link href="/spiele/" className="btn-line">Alle Spiele ansehen</Link>
        </div>
      </div>
    </section>
  );
}
