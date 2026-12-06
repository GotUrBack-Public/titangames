"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { site } from "@/lib/site";

const links = [
  { href: "/#game", label: "Das Spiel" },
  { href: "/#beta", label: "Beta" },
  { href: "/#studio", label: "Studio" },
  { href: "/#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-white/10 bg-ink-950/80 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav className="container-px flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-glow to-brand-accent text-sm font-black text-ink-950 shadow-glow">
            T
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            {site.studioName}
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href="/beta" className="btn-ghost !px-4 !py-2 text-xs">
                Beta-Bereich
              </Link>
              <button onClick={logout} className="btn-ghost !px-4 !py-2 text-xs">
                Logout
              </button>
            </>
          ) : (
            <Link href="/auth" className="btn-primary !px-5 !py-2 text-xs">
              Konto erstellen
            </Link>
          )}
        </div>

        <button
          aria-label="Menü"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 md:hidden"
        >
          <span className="text-lg">{open ? "✕" : "☰"}</span>
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-ink-950/95 px-5 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-white/80 hover:bg-white/5"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              {user ? (
                <>
                  <Link href="/beta" className="btn-ghost flex-1 !py-2 text-xs">
                    Beta-Bereich
                  </Link>
                  <button onClick={logout} className="btn-ghost flex-1 !py-2 text-xs">
                    Logout
                  </button>
                </>
              ) : (
                <Link href="/auth" className="btn-primary flex-1 !py-2 text-xs">
                  Konto erstellen
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}