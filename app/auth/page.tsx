"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { site } from "@/lib/site";

type Mode = "login" | "signup";

function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/email-already-in-use":
      return "Diese E-Mail ist bereits registriert. Bitte melde dich an.";
    case "auth/invalid-email":
      return "Bitte gib eine gültige E-Mail-Adresse ein.";
    case "auth/weak-password":
      return "Das Passwort ist zu schwach (min. 6 Zeichen).";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-Mail oder Passwort ist falsch.";
    case "auth/user-not-found":
      return "Kein Konto mit dieser E-Mail gefunden.";
    case "auth/popup-closed-by-user":
      return "Anmeldung abgebrochen.";
    case "auth/operation-not-allowed":
      return "Diese Anmeldemethode ist in Firebase nicht aktiviert.";
    case "auth/network-request-failed":
      return "Netzwerkfehler. Bitte versuche es erneut.";
    default:
      return "Etwas ist schiefgelaufen. Bitte versuche es erneut.";
  }
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Firebase ist noch nicht konfiguriert (siehe README).");
      return;
    }
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      router.push("/beta");
    } catch (err: unknown) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Firebase ist noch nicht konfiguriert (siehe README).");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      router.push("/beta");
    } catch (err: unknown) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-16">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]" />

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-glow to-brand-accent text-sm font-black text-ink-950">
            T
          </span>
          <span className="font-display text-lg font-bold text-white">{site.studioName}</span>
        </Link>

        <div className="glass rounded-3xl p-7 sm:p-9">
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-ink-900/60 p-1">
            {(["signup", "login"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`rounded-full py-2 text-sm font-medium transition-colors ${
                  mode === m ? "bg-brand text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {m === "signup" ? "Registrieren" : "Anmelden"}
              </button>
            ))}
          </div>

          <h1 className="text-xl font-bold text-white">
            {mode === "signup" ? "Konto erstellen" : "Willkommen zurück"}
          </h1>
          <p className="mt-1 text-sm text-white/50">
            {mode === "signup"
              ? "Erstelle dein Konto für Beta-Zugang und Release-Updates."
              : "Melde dich an, um in den Beta-Bereich zu gelangen."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            {mode === "signup" && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anzeigename (optional)"
                autoComplete="name"
                className="w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-brand-glow/60 focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-Mail"
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-brand-glow/60 focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passwort (min. 6 Zeichen)"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-brand-glow/60 focus:outline-none focus:ring-2 focus:ring-brand/30"
            />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Bitte warten …" : mode === "signup" ? "Konto erstellen" : "Anmelden"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-white/35">
            <span className="h-px flex-1 bg-white/10" />
            oder
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button onClick={handleGoogle} disabled={loading} className="btn-ghost w-full">
            <span className="text-base">G</span> Mit Google {mode === "signup" ? "registrieren" : "anmelden"}
          </button>

          {!isFirebaseConfigured && (
            <p className="mt-4 text-center text-xs text-amber-300/80">
              Betreiber: Firebase-Umgebungsvariablen fehlen (siehe README).
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          <Link href="/" className="hover:text-white">← Zurück zur Startseite</Link>
        </p>
      </div>
    </main>
  );
}