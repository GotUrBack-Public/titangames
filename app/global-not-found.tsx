import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { RootShell } from "@/views/shell";
import { NotFoundView } from "@/views/notfound";
import { paths } from "@/lib/i18n";

/** 404 für alle Adressen, die es nicht gibt (GitHub Pages liefert sie als 404.html aus). */
export const metadata: Metadata = {
  title: "Seite nicht gefunden – Titan Games",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <RootShell lang="de">
      <NotFoundView lang="de" />
      <p lang="en" className="page-x -mt-16 pb-16 text-sm text-titan-600">
        Page not found.{" "}
        <Link href={paths.home.en} className="link-underline text-graphite">
          Go to the English homepage
        </Link>
      </p>
    </RootShell>
  );
}
