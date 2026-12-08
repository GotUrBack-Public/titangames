"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { sendFeedback, type FeedbackKind } from "@/lib/feedback";
import { paths, ui, type Lang } from "@/lib/i18n";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const KINDS: FeedbackKind[] = ["feedback", "idea", "bug", "other"];

type Props = {
  lang: Lang;
  /** Spiele zur Auswahl (Slug + Name) */
  games: { slug: string; title: string }[];
  /** vorausgewähltes Spiel */
  defaultGame?: string;
};

export function FeedbackForm({ lang, games, defaultGame = "" }: Props) {
  const t = ui[lang].feedback;
  const id = useId();
  const [kind, setKind] = useState<FeedbackKind>("feedback");
  const [game, setGame] = useState(defaultGame);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ message?: string; email?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverMsg, setServerMsg] = useState<string | null>(null);
  const opened = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    opened.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (message.trim().length < 10) next.message = t.errMessage;
    if (email.trim() && !EMAIL_RE.test(email.trim())) next.email = t.errEmail;
    setErrors(next);
    if (next.message) return messageRef.current?.focus();
    if (next.email) return emailRef.current?.focus();

    setState("sending");
    setServerMsg(null);
    const r = await sendFeedback({
      kind,
      game,
      message,
      email,
      lang,
      page: window.location.pathname,
      website: honeypot.current?.value ?? "",
      elapsed: Date.now() - opened.current,
    });
    if (r.ok) {
      setState("done");
    } else {
      setState("error");
      setServerMsg(r.message ?? t.errGeneric);
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="border border-graphite/15 border-l-4 border-l-graphite bg-titan-50 p-6 sm:p-8">
        <p className="heading text-2xl">{t.okTitle}</p>
        <p className="mt-3 text-titan-700">
          {t.okText} {email.trim() && t.okReply}
        </p>
        <button
          type="button"
          className="btn-line mt-6"
          onClick={() => {
            setMessage("");
            setState("idle");
            opened.current = Date.now();
          }}
        >
          {t.again}
        </button>
      </div>
    );
  }

  const field =
    "w-full border border-graphite/25 bg-titan-50 px-4 py-3 text-base text-graphite placeholder:text-titan-600/70 focus:border-graphite focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite aria-[invalid]:border-[#B23A26] dark:aria-[invalid]:border-[#F08C78]";
  const err = "mt-2 text-sm text-[#B23A26] dark:text-[#F08C78]";

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-6">
      {/* Honeypot gegen Spam-Bots: für Menschen unsichtbar und nicht erreichbar */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input ref={honeypot} id={`${id}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <fieldset>
        <legend className="meta text-graphite">{t.kind}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k}
              className="cursor-pointer border border-graphite/25 px-4 py-2 text-sm font-semibold text-titan-700 transition-colors hover:border-graphite has-[:checked]:border-graphite has-[:checked]:bg-graphite has-[:checked]:text-titan-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-graphite"
            >
              <input
                type="radio"
                name={`${id}-kind`}
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
                className="sr-only"
              />
              {t.kinds[k]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-game`} className="meta block text-graphite">
          {t.game}
        </label>
        <select
          id={`${id}-game`}
          value={game}
          onChange={(e) => setGame(e.target.value)}
          className={`${field} mt-2 min-h-[3.25rem] cursor-pointer`}
        >
          <option value="">{t.gameGeneral}</option>
          {games.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="meta block text-graphite">
          {t.message}
        </label>
        <textarea
          ref={messageRef}
          id={`${id}-message`}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors({ ...errors, message: undefined });
          }}
          rows={6}
          maxLength={5000}
          placeholder={t.messagePlaceholder}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={`${id}-message-count${errors.message ? ` ${id}-message-error` : ""}`}
          className={`${field} mt-2 resize-y`}
        />
        <div className="mt-1 flex justify-between gap-4">
          {errors.message ? (
            <p id={`${id}-message-error`} className={err}>
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <p id={`${id}-message-count`} className="mt-2 shrink-0 text-xs tabular-nums text-titan-600">
            {t.chars(message.length)}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-email`} className="meta block text-graphite">
          {t.email}
        </label>
        <input
          ref={emailRef}
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: undefined });
          }}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={`${id}-email-hint${errors.email ? ` ${id}-email-error` : ""}`}
          className={`${field} mt-2 min-h-[3.25rem]`}
        />
        <p id={`${id}-email-hint`} className="mt-2 text-sm text-titan-600">
          {t.emailHint}
        </p>
        {errors.email && (
          <p id={`${id}-email-error`} className={err}>
            {errors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm text-titan-600">
          {t.privacyBefore}
          <Link href={paths.privacy[lang]} className="link-underline text-graphite">
            {t.privacy}
          </Link>
          .
        </p>
        <button type="submit" className="btn-ink shrink-0" disabled={state === "sending"}>
          {state === "sending" ? t.sending : t.submit}
        </button>
      </div>

      <div aria-live="polite" className="min-h-[1.5rem]">
        {state === "error" && serverMsg && <p className={err}>{serverMsg}</p>}
      </div>
    </form>
  );
}
