"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPreregCount, preregisterEmail } from "@/lib/preregister";
import { isFirebaseConfigured } from "@/lib/firebase";
import { site } from "@/lib/site";

type Status = "idle" | "loading" | "success" | "duplicate" | "error";

export default function PreRegister() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [displayCount, setDisplayCount] = useState(0);
  const rafRef = useRef<number | null>(null);

  const refreshCount = useCallback(async () => {
    const c = await fetchPreregCount();
    if (c != null) setCount(c);
  }, []);

  // Initial load + refresh when the tab regains focus.
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    refreshCount();
    const onFocus = () => refreshCount();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshCount]);

  // Animate the counter toward the real value.
  useEffect(() => {
    if (count == null) return;
    const start = displayCount;
    const diff = count - start;
    if (diff === 0) return;
    const duration = 900;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayCount(Math.round(start + diff * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    const res = await preregisterEmail(email);
    if (res.status === "ok") {
      setStatus("success");
      setMessage("Du bist auf der Liste! Wir melden uns, sobald die Beta startet.");
      setEmail("");
      refreshCount();
    } else if (res.status === "duplicate") {
      setStatus("duplicate");
      setMessage("Diese E-Mail ist bereits vorgemerkt — du stehst schon auf der Liste.");
    } else {
      setStatus("error");
      setMessage(res.message);
    }
  }

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">
              Geschlossene Beta
            </p>
            <h2 className="mt-2 text-balance text-2xl font-bold text-white sm:text-3xl">
              Sichere dir deinen Beta-Platz
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/60">
              Trage dich ein und teste <span className="text-white/80">{site.gameName}</span>{" "}
              vor allen anderen. Kostenlos, unverbindlich, jederzeit kündbar.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/10 bg-ink-900/70 px-5 py-4 text-center">
            <div className="font-display text-3xl font-black tabular-nums text-white sm:text-4xl">
              {count == null ? "—" : displayCount.toLocaleString("de-DE")}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
              Vorregistrierungen
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "loading") setStatus("idle");
            }}
            placeholder="deine@email.de"
            autoComplete="email"
            className="w-full flex-1 rounded-full border border-white/10 bg-ink-900/80 px-6 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-brand-glow/60 focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
          <button type="submit" disabled={status === "loading"} className="btn-primary sm:w-auto">
            {status === "loading" ? "Wird gesendet …" : "Vorregistrieren"}
          </button>
        </form>

        {message && (
          <p
            className={`mt-3 text-sm ${
              status === "success"
                ? "text-emerald-400"
                : status === "duplicate"
                  ? "text-amber-300"
                  : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}

        {!isFirebaseConfigured && (
          <p className="mt-3 text-xs text-amber-300/80">
            Hinweis (Betreiber): Firebase-Umgebungsvariablen fehlen noch — siehe README.
          </p>
        )}
      </div>
    </div>
  );
}