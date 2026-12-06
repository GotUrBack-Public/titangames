"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthProvider, useAuth } from "@/components/AuthProvider";

function BetaInner() {
  const router = useRouter();
  const { user, loading, configured, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center text-white/50">Lädt …</main>
    );
  }
  if (!user) return null;

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-20">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]" />

      <div className="relative mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-glow to-brand-accent text-sm font-black text-ink-950">
              T
            </span>
            <span className="font-display text-lg font-bold text-white">Beta-Bereich</span>
          </Link>
          <button onClick={logout} className="btn-ghost !px-4 !py-2 text-xs">
            Logout
          </button>
        </div>

        <div className="glass mt-10 rounded-3xl p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
            Angemeldet als
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">
            {user.displayName || user.email}
          </h1>
          <p className="mt-1 text-sm text-white/50">{user.email}</p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-ink-900/60 p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Beta-Zugang folgt in Kürze
            </h2>
            <p className="mt-2 text-sm text-white/60">
              Dein Konto ist bereit. Sobald die geschlossene Beta startet, erhältst du hier
              deinen Download-Link und Build-Informationen. Wir benachrichtigen dich per E-Mail.
            </p>
            {!configured && (
              <p className="mt-3 text-xs text-amber-300/80">
                Betreiber: Firebase ist nicht konfiguriert.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/#beta" className="btn-primary flex-1">
              Zur Startseite
            </Link>
            <Link href="/#faq" className="btn-ghost flex-1">
              Fragen?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BetaPage() {
  return (
    <AuthProvider>
      <BetaInner />
    </AuthProvider>
  );
}