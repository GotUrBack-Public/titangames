"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { preregister, validateEmail, type PreregisterResult } from "@/lib/preregister";

type Props = { gameSlug: string; gameTitle: string };

type View = { kind: "idle" } | { kind: "sending" } | ({ kind: "done" } & PreregisterResult);

export function PreregisterForm({ gameSlug, gameTitle }: Props) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState(false);
  const [view, setView] = useState<View>({ kind: "idle" });
  const emailRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateEmail(email);
    setFieldError(err);
    setConsentError(!consent);
    if (err) {
      emailRef.current?.focus();
      return;
    }
    if (!consent) return;

    setView({ kind: "sending" });
    const result = await preregister({ email, game: gameSlug, consent });
    setView({ kind: "done", ...result });
  }

  if (view.kind === "done" && (view.status === "ok" || view.status === "duplicate")) {
    return (
      <div role="status" className="border border-g-accent/50 bg-g-accent/[0.06] p-6 sm:p-8">
        {view.status === "ok" ? (
          <>
            <p className="heading text-xl text-g-fg">Bestätige jetzt deine E-Mail</p>
            <p className="mt-3 text-g-muted">
              Wir haben eine Nachricht an <span className="text-g-fg">{email.trim()}</span> geschickt.
              Klicke auf den Link darin, dann ist dein Platz für {gameTitle} gesichert. Nichts
              angekommen? Schau im Spam-Ordner nach.
            </p>
          </>
        ) : (
          <>
            <p className="heading text-xl text-g-fg">Du bist schon dabei</p>
            <p className="mt-3 text-g-muted">
              <span className="text-g-fg">{email.trim()}</span> ist bereits für {gameTitle}{" "}
              vorregistriert. Alle Neuigkeiten kommen an diese Adresse.
            </p>
          </>
        )}
      </div>
    );
  }

  const sending = view.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={`${id}-email`} className="meta block text-g-fg">
        E-Mail-Adresse
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          ref={emailRef}
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@beispiel.de"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError(null);
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? `${id}-email-error` : undefined}
          className="min-h-[3.25rem] w-full flex-1 border border-g-line bg-g-bg px-4 text-base text-g-fg placeholder:text-g-muted/60 focus:border-g-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-accent aria-[invalid]:border-[#E0745F]"
        />
        <button type="submit" className="btn-accent min-h-[3.25rem] sm:px-8" disabled={sending}>
          {sending ? "Wird gesendet …" : "Vorregistrieren"}
        </button>
      </div>
      {fieldError && (
        <p id={`${id}-email-error`} className="mt-2 text-sm text-[#F08C78]">
          {fieldError}
        </p>
      )}

      <div className="mt-5 flex items-start gap-3">
        <input
          id={`${id}-consent`}
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (e.target.checked) setConsentError(false);
          }}
          aria-invalid={consentError ? true : undefined}
          aria-describedby={consentError ? `${id}-consent-error` : undefined}
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--g-accent)]"
        />
        <label htmlFor={`${id}-consent`} className="cursor-pointer text-sm text-g-muted">
          Ich möchte per E-Mail über {gameTitle} informiert werden – zur Beta, zum Release und mit
          Neuigkeiten. Abmeldung jederzeit über den Link in jeder Mail. Details in der{" "}
          <Link href="/datenschutz/" className="link-underline text-g-fg">
            Datenschutzerklärung
          </Link>
          .
        </label>
      </div>
      {consentError && (
        <p id={`${id}-consent-error`} className="mt-2 pl-8 text-sm text-[#F08C78]">
          Setze den Haken, damit wir dir schreiben dürfen.
        </p>
      )}

      <div aria-live="polite" className="mt-4 min-h-[1.5rem] text-sm">
        {view.kind === "done" && view.status === "unavailable" && (
          <p className="text-g-fg">
            Die Vorregistrierung öffnet in Kürze. Schau in ein paar Tagen wieder vorbei – deine
            Eingabe wurde noch nicht gespeichert.
          </p>
        )}
        {view.kind === "done" && view.status === "error" && <p className="text-[#F08C78]">{view.message}</p>}
      </div>
    </form>
  );
}
