import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-white/10 py-12">
      <div className="container-px">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-glow to-brand-accent text-sm font-black text-ink-950">
              T
            </span>
            <div>
              <div className="font-display font-bold text-white">{site.studioName}</div>
              <div className="text-xs text-white/40">{site.domain}</div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/50">
            <Link href="/#game" className="hover:text-white">Spiel</Link>
            <Link href="/#beta" className="hover:text-white">Beta</Link>
            <Link href="/#studio" className="hover:text-white">Studio</Link>
            <Link href="/#faq" className="hover:text-white">FAQ</Link>
            <Link href="/auth" className="hover:text-white">Konto</Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/5 pt-6 text-xs text-white/35 sm:flex-row">
          <p>© {year} {site.studioName}. Alle Rechte vorbehalten.</p>
          <p>Made with ♥ — {site.gameName}</p>
        </div>
      </div>
    </footer>
  );
}