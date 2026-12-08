"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GermanyMark, Wordmark } from "./Wordmark";
import { AccountButton, LangSwitch, ThemeToggle } from "./HeaderControls";
import { DonateButton } from "./Donate";
import { games, acceptsPreregistration } from "@/content/games";
import { anchors, gamePath, paths, ui, type Lang } from "@/lib/i18n";

const preregGame = games.find(acceptsPreregistration);

export function SiteHeader({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = [
    { href: paths.games[lang], label: t.nav.games },
    { href: paths.store[lang], label: t.nav.store },
    { href: paths.studio[lang], label: t.nav.studio },
    { href: paths.news[lang], label: t.nav.news },
    { href: paths.support[lang], label: t.nav.support },
  ];
  const preregHref = preregGame ? `${gamePath(lang, preregGame.slug)}#${anchors.preregister[lang]}` : "";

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
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:bg-graphite focus:px-4 focus:py-2 focus:text-titan-50"
        >
          {t.skip}
        </a>
        <div className="page-x flex h-16 items-center justify-between gap-3 lg:gap-6">
          <Link href={paths.home[lang]} className="flex shrink-0 text-graphite" aria-label={t.homeLabel}>
            <Wordmark />
          </Link>

          <nav aria-label={t.mainNav} className="hidden lg:block">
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

          <div className="flex items-center gap-1.5 sm:gap-3">
            <LangSwitch lang={lang} />
            <ThemeToggle lang={lang} />
            <AccountButton lang={lang} className="hidden sm:grid" />
            <DonateButton lang={lang} variant="icon" className="min-[1240px]:hidden" />
            <DonateButton lang={lang} variant="header" className="hidden min-[1240px]:inline-flex" />
            {preregGame && (
              <Link href={preregHref} className="btn-ink hidden min-h-[2.5rem] px-5 md:inline-flex">
                {t.preregister}
              </Link>
            )}
            <button
              type="button"
              className="-mr-1 grid h-9 w-9 place-items-center sm:mr-0 sm:h-10 sm:w-10 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t.menuClose : t.menuOpen}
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
          aria-label={t.mobileNav}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-titan-100 lg:hidden"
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
            <li className="border-b border-graphite/10">
              <Link
                href={paths.account[lang]}
                aria-current={isActive(paths.account[lang]) ? "page" : undefined}
                className="display block py-5 text-2xl"
              >
                {t.account.headerAccount}
              </Link>
            </li>
          </ul>
          {preregGame && (
            <div className="page-x pb-6">
              <Link href={preregHref} className="btn-ink w-full">
                {t.preregisterFor(preregGame.title)}
              </Link>
            </div>
          )}
          <div className="page-x pb-6">
            <DonateButton lang={lang} variant="inline" label={t.donate.buttonLong} className="w-full" />
          </div>
          <p className="page-x meta flex items-center gap-2 pb-10 text-titan-600">
            <GermanyMark /> {t.company.badge}
          </p>
        </nav>
      )}
    </>
  );
}
