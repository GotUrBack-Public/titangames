"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { preregister, validateEmail, type PreregisterResult } from "@/lib/preregister";
import { gamePath, paths, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { ShareButtons } from "./ShareButtons";
import { DonateButton } from "./Donate";

type Props = { gameSlug: string; gameTitle: string; lang: Lang };

type View = { kind: "idle" } | { kind: "sending" } | ({ kind: "done" } & PreregisterResult);

export function PreregisterForm({ gameSlug, gameTitle, lang }: Props) {
  const t = ui[lang].form;
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [tester, setTester] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState(false);
  const [view, setView] = useState<View>({ kind: "idle" });
  const emailRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateEmail(email, lang);
    setFieldError(err);
    setConsentError(!consent);
    if (err) {
      emailRef.current?.focus();
      return;
    }
    if (!consent) return;

    setView({ kind: "sending" });
    const result = await preregister({
      email,
      game: gameSlug,
      consent,
      lang,
      tester,
      website: honeypotRef.current?.value,
    });
    setView({ kind: "done", ...result });
  }

  if (view.kind === "done" && (view.status === "ok" || view.status === "duplicate")) {
    const ts = ui[lang].share;
    return (
      <div>
        <div role="status" className="border border-g-accent/60 bg-g-accent/[0.08] p-6 sm:p-8">
          {view.status === "ok" ? (
            <>
              <p className="heading text-xl text-g-fg">{t.okTitle}</p>
              <p className="mt-3 text-g-muted">{t.okText(email.trim(), gameTitle)}</p>
            </>
          ) : (
            <>
              <p className="heading text-xl text-g-fg">{t.dupTitle}</p>
              <p className="mt-3 text-g-muted">{t.dupText(email.trim(), gameTitle)}</p>
            </>
          )}
        </div>
        <p className="meta mt-8 text-g-fg">{ts.heading}</p>
        <ShareButtons
          url={`${site.url}${gamePath(lang, gameSlug)}`}
          title={gameTitle}
          lang={lang}
          className="mt-3"
        />
        <p className="meta mt-8 text-g-fg">{ui[lang].donate.after}</p>
        <DonateButton lang={lang} variant="inline" label={ui[lang].donate.cta} className="mt-3" />
      </div>
    );
  }

  const sending = view.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="relative w-full">
      {/* Honeypot gegen Spam-Bots: für Menschen unsichtbar und nicht erreichbar */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input ref={honeypotRef} id={`${id}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <label htmlFor={`${id}-email`} className="meta block text-g-fg">
        {t.email}
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          ref={emailRef}
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t.placeholder}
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
          {sending ? t.sending : t.submit}
        </button>
      </div>
      {fieldError && (
        <p id={`${id}-email-error`} className="mt-2 text-sm text-[#B23A26] dark:text-[#F08C78]">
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
          {t.consentBefore(gameTitle)}
          <Link href={paths.privacy[lang]} className="link-underline text-g-fg">
            {t.privacy}
          </Link>
          .
        </label>
      </div>
      {consentError && (
        <p id={`${id}-consent-error`} className="mt-2 pl-8 text-sm text-[#B23A26] dark:text-[#F08C78]">
          {t.consentError}
        </p>
      )}

      <div className="mt-4 flex items-start gap-3">
        <input
          id={`${id}-tester`}
          type="checkbox"
          checked={tester}
          onChange={(e) => setTester(e.target.checked)}
          aria-describedby={`${id}-tester-hint`}
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--g-accent)]"
        />
        <div>
          <label htmlFor={`${id}-tester`} className="cursor-pointer text-sm text-g-fg">
            {ui[lang].tester.label}
          </label>
          <p id={`${id}-tester-hint`} className="mt-1 text-xs text-g-muted">
            {ui[lang].tester.hint}
          </p>
        </div>
      </div>

      <div aria-live="polite" className="mt-4 min-h-[1.5rem] text-sm">
        {view.kind === "done" && view.status === "unavailable" && (
          <p className="text-g-fg">{t.unavailable}</p>
        )}
        {view.kind === "done" && view.status === "error" && <p className="text-[#B23A26] dark:text-[#F08C78]">{view.message}</p>}
      </div>
    </form>
  );
}
