"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "./Wordmark";
import { games, acceptsPreregistration } from "@/content/games";

const nav = [
  { href: "/spiele/", label: "Spiele" },
  { href: "/studio/", label: "Studio" },
  { href: "/neuigkeiten/", label: "Neuigkeiten" },
  { href: "/support/", label: "Support" },
];

const preregGame = games.find(acceptsPreregistration);

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname?.startsWith(href);

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-graphite/10 bg-titan-100/90 backdrop-blur-md">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-graphite focus:px-4 focus:py-2 focus:text-titan-50"
      >
        Zum Inhalt springen
      </a>
      <div className="page-x flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex text-graphite" aria-label="Titan Games – Startseite">
          <Wordmark />
        </Link>

        <nav aria-label="Hauptnavigation" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative py-2 text-sm font-medium transition-colors hover:text-graphite ${
                    isActive(item.href) ? "text-graphite" : "text-titan-600"
                  }`}
                >
                  {item.label}
                  {isActive(item.href) && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[3px] bg-heat" aria-hidden="true" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {preregGame && (
            <Link
              href={`/spiele/${preregGame.slug}/#vorregistrieren`}
              className="btn-ink hidden min-h-[2.5rem] px-5 sm:inline-flex"
            >
              Vorregistrieren
            </Link>
          )}
          <button
            type="button"
            className="grid h-10 w-10 place-items-center md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-6" aria-hidden="true">
              <span
                className={`absolute left-0 h-[2px] w-6 bg-graphite transition-transform duration-200 ${
                  open ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-[2px] w-6 bg-graphite transition-transform duration-200 ${
                  open ? "top-[5px] -rotate-45" : "top-[10px]"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

    </header>
    {/* außerhalb des Headers: backdrop-filter würde "fixed" sonst auf den Header begrenzen */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-titan-100 md:hidden"
        >
          <ul className="page-x flex flex-col py-6">
            {nav.map((item) => (
              <li key={item.href} className="border-b border-graphite/10">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="display block py-5 text-2xl"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {preregGame && (
            <div className="page-x pb-10">
              <Link href={`/spiele/${preregGame.slug}/#vorregistrieren`} className="btn-ink w-full">
                Für {preregGame.title} vorregistrieren
              </Link>
            </div>
          )}
        </nav>
      )}
    </>
  );
}
