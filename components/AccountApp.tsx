"use client";

/**
 * Benutzerkonto: Anmelden, Registrieren, Passwort vergessen – und angemeldet
 * Bibliothek, Vorregistrierungen, Einstellungen und Konto löschen.
 *
 * Alles läuft im Browser direkt gegen Supabase Auth. Daten im Konto sind per
 * Row Level Security auf das eigene Konto beschränkt (siehe Migration "accounts").
 */

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { acceptsPreregistration, games, isDownloadable, type Game } from "@/content/games";
import { formatDate, gamePath, paths, ui, type Lang } from "@/lib/i18n";

type Notice = { kind: "ok" | "error"; text: string } | null;
type Texts = (typeof ui)[Lang]["account"];

const field =
  "w-full border border-graphite/25 bg-titan-50 px-4 py-3 text-base text-graphite placeholder:text-titan-600/70 focus:border-graphite focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite aria-[invalid]:border-[#B23A26] dark:aria-[invalid]:border-[#F08C78]";
const errText = "text-sm text-[#B23A26] dark:text-[#F08C78]";
const okText = "text-sm font-semibold text-graphite";

/** Sagt dem Konto-Symbol in der Kopfzeile, dass sich die Anmeldung geändert hat. */
export function notifyAuthChange() {
  window.dispatchEvent(new Event("tg-auth"));
}

/** Fehler von Supabase Auth in verständliche Sätze übersetzen. */
function authError(e: { code?: string; status?: number; message?: string } | null | undefined, t: Texts): string {
  const code = e?.code ?? "";
  const msg = (e?.message ?? "").toLowerCase();
  if (code === "invalid_credentials" || msg.includes("invalid login")) return t.errInvalidLogin;
  if (code === "email_not_confirmed" || msg.includes("not confirmed")) return t.errNotConfirmed;
  if (code === "user_already_exists" || code === "email_exists" || msg.includes("already registered")) return t.errExists;
  if (code === "weak_password" || msg.includes("password should")) return t.errWeak;
  if (code.startsWith("over_") || e?.status === 429) return t.errRate;
  if (code === "email_address_invalid" || code === "validation_failed" || msg.includes("invalid format")) return t.errEmail;
  return t.errGeneric;
}

function NoticeBox({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <div
      role={notice.kind === "error" ? "alert" : "status"}
      className={`mb-8 border border-graphite/15 border-l-4 bg-titan-50 p-5 ${
        notice.kind === "error" ? "border-l-[#B23A26] dark:border-l-[#F08C78]" : "border-l-graphite"
      }`}
    >
      <p className="font-semibold">{notice.text}</p>
    </div>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  lang,
  autoComplete,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  lang: Lang;
  autoComplete: "current-password" | "new-password";
  invalid?: boolean;
  describedBy?: string;
}) {
  const t = ui[lang].account;
  const [show, setShow] = useState(false);
  return (
    <div className="relative mt-2">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className={`${field} min-h-[3.25rem] pr-28`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-pressed={show}
        aria-controls={id}
        className="meta absolute inset-y-0 right-0 px-4 text-titan-700 hover:text-graphite"
      >
        {show ? t.hide : t.show}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Nicht angemeldet: Anmelden / Registrieren / Passwort vergessen      */
/* ------------------------------------------------------------------ */

type Mode = "login" | "signup" | "reset";

function AuthForms({ sb, lang }: { sb: SupabaseClient; lang: Lang }) {
  const t = ui[lang].account;
  const id = useId();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [canResend, setCanResend] = useState(false);

  const origin = typeof window === "undefined" ? "" : window.location.origin;

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
    setDone(null);
    setCanResend(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(null);
    setCanResend(false);
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return setError(t.errEmail);
    if (mode !== "reset" && password.length < (mode === "signup" ? 8 : 1)) return setError(t.errWeak);
    const displayName = name.trim();
    if (mode === "signup" && displayName && (displayName.length < 2 || displayName.length > 40)) return setError(t.errName);

    setBusy(true);
    try {
      if (mode === "login") {
        const { error: err } = await sb.auth.signInWithPassword({ email: mail, password });
        if (err) {
          setError(authError(err, t));
          setCanResend(err.code === "email_not_confirmed");
        }
      } else if (mode === "signup") {
        const { data, error: err } = await sb.auth.signUp({
          email: mail,
          password,
          options: {
            emailRedirectTo: `${origin}${paths.account[lang]}`,
            data: { lang, ...(displayName ? { display_name: displayName } : {}) },
          },
        });
        if (err) setError(authError(err, t));
        else if (data.user && data.user.identities?.length === 0) setError(t.errExists);
        else if (!data.session) {
          setDone(t.signupDone(mail));
          setPassword("");
        }
        // mit data.session (Bestätigung abgeschaltet) übernimmt onAuthStateChange
      } else {
        const { error: err } = await sb.auth.resetPasswordForEmail(mail, {
          redirectTo: `${origin}${paths.accountPassword[lang]}`,
        });
        if (err && (err.status === 429 || err.code?.startsWith("over_"))) setError(t.errRate);
        else if (err && err.code === "email_address_invalid") setError(t.errEmail);
        else setDone(t.resetDone(mail));
      }
    } catch {
      setError(t.errGeneric);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    const { error: err } = await sb.auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${origin}${paths.account[lang]}` },
    });
    setBusy(false);
    setCanResend(false);
    if (err) setError(authError(err, t));
    else {
      setError(null);
      setDone(t.resent);
    }
  }

  const tabs: Mode[] = ["login", "signup", "reset"];

  return (
    <div className="max-w-xl">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.title}>
        {tabs.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            aria-pressed={mode === m}
            className="border border-graphite/25 px-4 py-2 text-sm font-semibold text-titan-700 transition-colors hover:border-graphite aria-pressed:border-graphite aria-pressed:bg-graphite aria-pressed:text-titan-50"
          >
            {t.tabs[m]}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-6">
        <div>
          <label htmlFor={`${id}-email`} className="meta block text-graphite">
            {t.email}
          </label>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete={mode === "signup" ? "email" : "username"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${field} mt-2 min-h-[3.25rem]`}
          />
        </div>

        {mode !== "reset" && (
          <div>
            <label htmlFor={`${id}-password`} className="meta block text-graphite">
              {t.password}
            </label>
            <PasswordInput
              id={`${id}-password`}
              value={password}
              onChange={setPassword}
              lang={lang}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              describedBy={mode === "signup" ? `${id}-password-hint` : undefined}
            />
            {mode === "signup" && (
              <p id={`${id}-password-hint`} className="mt-2 text-sm text-titan-600">
                {t.passwordHint}
              </p>
            )}
          </div>
        )}

        {mode === "signup" && (
          <div>
            <label htmlFor={`${id}-name`} className="meta block text-graphite">
              {t.displayName}
            </label>
            <input
              id={`${id}-name`}
              type="text"
              autoComplete="nickname"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-describedby={`${id}-name-hint`}
              className={`${field} mt-2 min-h-[3.25rem]`}
            />
            <p id={`${id}-name-hint`} className="mt-2 text-sm text-titan-600">
              {t.nameHint}
            </p>
          </div>
        )}

        {mode === "signup" && (
          <p className="text-sm text-titan-700">
            {t.terms}
            <Link href={paths.privacy[lang]} className="font-semibold text-graphite underline underline-offset-4">
              {t.privacy}
            </Link>
            .
          </p>
        )}

        <div aria-live="polite">
          {error && <p className={errText}>{error}</p>}
          {done && (
            <p role="status" className="border border-graphite/15 border-l-4 border-l-graphite bg-titan-50 p-5 font-semibold">
              {done}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="submit" className="btn-ink" disabled={busy}>
            {busy ? t.busy : t[mode]}
          </button>
          {canResend && (
            <button type="button" className="btn-line" onClick={resend} disabled={busy}>
              {t.resend}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Angemeldet: Übersicht                                               */
/* ------------------------------------------------------------------ */

type Entitlement = { game: string; kind: "purchase" | "tester" | "gift" | "free"; created_at: string };
type Prereg = { game: string; confirmed: boolean; wants_testing: boolean; since: string };

function gameBySlug(slug: string): Game | undefined {
  return games.find((g) => g.slug === slug);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t-[3px] border-graphite pt-6">
      <h2 className="heading text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Library({ items, lang }: { items: Entitlement[]; lang: Lang }) {
  const t = ui[lang].account;
  // Spiele, die mit Konto kostenlos herunterladbar sind, gehören automatisch dazu
  const free = games
    .filter((g) => g.price === "free" && g.downloadRequiresAccount && isDownloadable(g))
    .filter((g) => !items.some((i) => i.game === g.slug))
    .map((g) => ({ game: g.slug, kind: "free" as const, created_at: "" }));
  const all = [...items, ...free];

  if (all.length === 0) {
    return (
      <div>
        <p className="text-titan-700">{t.libraryEmpty}</p>
        <Link href={paths.store[lang]} className="btn-line mt-5">
          {t.storeLink}
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-4">
      {all.map((item) => {
        const g = gameBySlug(item.game);
        const download = g && isDownloadable(g) ? g.download : undefined;
        return (
          <li key={item.game} className="flex flex-col gap-4 border border-graphite/15 bg-titan-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="heading text-xl">{g?.title ?? item.game}</p>
              <p className="meta mt-1 text-titan-600">
                {item.created_at ? t.kinds[item.kind] : t.libraryFree}
                {download && ` · ${download.version}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {download ? (
                <a href={download.url} className="btn-ink" rel="noopener">
                  {t.play}
                </a>
              ) : (
                <span className="meta self-center text-titan-600">{t.notYet}</span>
              )}
              {g && (
                <Link href={gamePath(lang, g.slug)} className="btn-line">
                  {ui[lang].store.details}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function PreregRow({
  game,
  reg,
  sb,
  lang,
  verified,
  onChange,
}: {
  game: Game;
  reg?: Prereg;
  sb: SupabaseClient;
  lang: Lang;
  verified: boolean;
  onChange: () => Promise<void>;
}) {
  const t = ui[lang].account;
  const id = useId();
  const [consent, setConsent] = useState(false);
  const [tester, setTester] = useState(reg?.wants_testing ?? false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Notice>(null);

  useEffect(() => setTester(reg?.wants_testing ?? false), [reg?.wants_testing]);

  async function call(fn: () => PromiseLike<{ error: unknown }>, okMsg?: string) {
    setBusy(true);
    setMsg(null);
    const { error } = await fn();
    if (error) setMsg({ kind: "error", text: t.errGeneric });
    else {
      await onChange();
      if (okMsg) setMsg({ kind: "ok", text: okMsg });
    }
    setBusy(false);
  }

  const active = reg?.confirmed;

  return (
    <li className="border border-graphite/15 bg-titan-50 p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <Link href={gamePath(lang, game.slug)} className="heading text-xl hover:underline hover:underline-offset-4">
          {game.title}
        </Link>
        {reg && (
          <p className="meta text-titan-600">
            {active ? t.preregActive : t.preregPending} · {t.preregSince(formatDate(reg.since.slice(0, 10), lang))}
          </p>
        )}
      </div>

      {active ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor={`${id}-tester`} className="flex cursor-pointer items-center gap-3">
            <input
              id={`${id}-tester`}
              type="checkbox"
              checked={tester}
              disabled={busy}
              onChange={(e) => {
                const v = e.target.checked;
                setTester(v);
                void call(() => sb.rpc("preregister_me", { p_game: game.slug, p_tester: v, p_lang: lang }), t.testerSaved);
              }}
              className="h-5 w-5 shrink-0 accent-graphite"
            />
            <span>
              <span className="font-semibold">{t.tester}</span>
              <span className="block text-sm text-titan-600">{t.testerOn}</span>
            </span>
          </label>
          <button
            type="button"
            className="btn-line"
            disabled={busy}
            onClick={() => void call(() => sb.rpc("unpreregister_me", { p_game: game.slug }))}
          >
            {t.preregLeave}
          </button>
        </div>
      ) : !verified ? (
        <p className="mt-3 text-titan-700">{t.emailUnverified}</p>
      ) : (
        <form
          className="mt-4 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!consent) return setMsg({ kind: "error", text: ui[lang].form.consentError });
            void call(() => sb.rpc("preregister_me", { p_game: game.slug, p_tester: tester, p_lang: lang }));
          }}
        >
          <label htmlFor={`${id}-consent`} className="flex cursor-pointer items-start gap-3">
            <input
              id={`${id}-consent`}
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-graphite"
            />
            <span className="text-sm text-titan-700">{t.preregConsent}</span>
          </label>
          <label htmlFor={`${id}-tester-new`} className="flex cursor-pointer items-start gap-3">
            <input
              id={`${id}-tester-new`}
              type="checkbox"
              checked={tester}
              onChange={(e) => setTester(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-graphite"
            />
            <span className="text-sm text-titan-700">
              <span className="font-semibold text-graphite">{t.tester}:</span> {t.testerOn}
            </span>
          </label>
          <div>
            <button type="submit" className="btn-ink" disabled={busy}>
              {busy ? t.busy : t.preregJoin(game.title)}
            </button>
          </div>
        </form>
      )}
      <div aria-live="polite">{msg && <p className={`mt-3 ${msg.kind === "error" ? errText : okText}`}>{msg.text}</p>}</div>
    </li>
  );
}

function Preregistrations({
  regs,
  sb,
  lang,
  verified,
  reload,
}: {
  regs: Prereg[];
  sb: SupabaseClient;
  lang: Lang;
  verified: boolean;
  reload: () => Promise<void>;
}) {
  const t = ui[lang].account;
  const shown = games.filter((g) => acceptsPreregistration(g) || regs.some((r) => r.game === g.slug));
  if (shown.length === 0) return <p className="text-titan-700">{t.preregEmpty}</p>;
  return (
    <ul className="grid gap-4">
      {shown.map((g) => (
        <PreregRow
          key={g.slug}
          game={g}
          reg={regs.find((r) => r.game === g.slug)}
          sb={sb}
          lang={lang}
          verified={verified}
          onChange={reload}
        />
      ))}
    </ul>
  );
}

function NameForm({ sb, user, initial, lang }: { sb: SupabaseClient; user: User; initial: string; lang: Lang }) {
  const t = ui[lang].account;
  const id = useId();
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Notice>(null);
  useEffect(() => setName(initial), [initial]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = name.trim();
    if (v && (v.length < 2 || v.length > 40)) return setMsg({ kind: "error", text: t.errName });
    setBusy(true);
    const { error } = await sb.from("profiles").update({ display_name: v || null, lang }).eq("id", user.id);
    setBusy(false);
    setMsg(error ? { kind: "error", text: t.errGeneric } : { kind: "ok", text: t.saved });
    if (!error) window.dispatchEvent(new CustomEvent("tg-profile", { detail: v }));
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-name`} className="meta block text-graphite">
        {t.displayName}
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`${id}-name`}
          type="text"
          autoComplete="nickname"
          maxLength={40}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setMsg(null);
          }}
          aria-describedby={`${id}-name-hint`}
          className={`${field} min-h-[3.25rem] flex-1`}
        />
        <button type="submit" className="btn-line" disabled={busy}>
          {busy ? t.busy : t.nameSave}
        </button>
      </div>
      <p id={`${id}-name-hint`} className="mt-2 text-sm text-titan-600">
        {t.nameHint}
      </p>
      <div aria-live="polite">{msg && <p className={`mt-2 ${msg.kind === "error" ? errText : okText}`}>{msg.text}</p>}</div>
    </form>
  );
}

function PasswordForm({ sb, lang, onSaved }: { sb: SupabaseClient; lang: Lang; onSaved?: () => void }) {
  const t = ui[lang].account;
  const id = useId();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Notice>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setMsg({ kind: "error", text: t.errWeak });
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) setMsg({ kind: "error", text: authError(error, t) });
    else {
      setPw("");
      setMsg({ kind: "ok", text: t.passwordSaved });
      onSaved?.();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-pw`} className="meta block text-graphite">
        {t.passwordNew}
      </label>
      <PasswordInput
        id={`${id}-pw`}
        value={pw}
        onChange={(v) => {
          setPw(v);
          setMsg(null);
        }}
        lang={lang}
        autoComplete="new-password"
        invalid={msg?.kind === "error"}
        describedBy={`${id}-pw-hint`}
      />
      <p id={`${id}-pw-hint`} className="mt-2 text-sm text-titan-600">
        {t.passwordHint}
      </p>
      <div aria-live="polite">{msg && <p className={`mt-2 ${msg.kind === "error" ? errText : okText}`}>{msg.text}</p>}</div>
      <button type="submit" className="btn-line mt-4" disabled={busy}>
        {busy ? t.busy : onSaved ? t.recoverySave : t.passwordChange}
      </button>
    </form>
  );
}

function DeleteAccount({ sb, lang, onDeleted }: { sb: SupabaseClient; lang: Lang; onDeleted: () => void }) {
  const t = ui[lang].account;
  const id = useId();
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ok = word.trim().toUpperCase() === t.deleteWord;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ok) return;
    setBusy(true);
    setError(null);
    const { error: err } = await sb.rpc("delete_my_account");
    if (err) {
      setBusy(false);
      setError(t.errGeneric);
      return;
    }
    await sb.auth.signOut({ scope: "local" });
    onDeleted();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <p className="text-titan-700">{t.deleteText}</p>
      <label htmlFor={`${id}-word`} className="meta mt-5 block text-graphite">
        {t.deleteConfirm(t.deleteWord)}
      </label>
      <input
        id={`${id}-word`}
        type="text"
        autoComplete="off"
        value={word}
        onChange={(e) => setWord(e.target.value)}
        className={`${field} mt-2 min-h-[3.25rem]`}
      />
      <div aria-live="polite">{error && <p className={`mt-2 ${errText}`}>{error}</p>}</div>
      <button
        type="submit"
        disabled={!ok || busy}
        className="btn mt-4 border border-[#B23A26] text-[#B23A26] hover:bg-[#B23A26] hover:text-titan-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-[#B23A26] dark:border-[#F08C78] dark:text-[#F08C78]"
      >
        {busy ? t.busy : t.deleteButton}
      </button>
    </form>
  );
}

function Dashboard({
  sb,
  session,
  lang,
  onDeleted,
}: {
  sb: SupabaseClient;
  session: Session;
  lang: Lang;
  onDeleted: () => void;
}) {
  const t = ui[lang].account;
  const user = session.user;
  const verified = Boolean(user.email_confirmed_at);
  const [name, setName] = useState("");
  const [library, setLibrary] = useState<Entitlement[] | null>(null);
  const [regs, setRegs] = useState<Prereg[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  async function loadRegs() {
    const { data, error } = await sb.rpc("my_preregistrations");
    if (error) setLoadError(true);
    else setRegs((data ?? []) as Prereg[]);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [profile, ents] = await Promise.all([
        sb.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
        sb.from("entitlements").select("game, kind, created_at").order("created_at"),
      ]);
      if (cancelled) return;
      setName((profile.data?.display_name as string | null) ?? "");
      if (ents.error) setLoadError(true);
      else setLibrary((ents.data ?? []) as Entitlement[]);
      await loadRegs();
    })();
    const onProfile = (e: Event) => setName((e as CustomEvent<string>).detail ?? "");
    window.addEventListener("tg-profile", onProfile);
    return () => {
      cancelled = true;
      window.removeEventListener("tg-profile", onProfile);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const greeting = name || (user.email ?? "").split("@")[0];

  return (
    <div className="grid gap-14">
      <div className="flex flex-col gap-6 border border-graphite/15 bg-titan-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="heading text-3xl sm:text-4xl">{t.hello(greeting)}</p>
          <p className="mt-2 text-titan-700">
            {t.signedInAs} <span className="font-semibold text-graphite">{user.email}</span>
          </p>
        </div>
        <button type="button" className="btn-line shrink-0" onClick={() => void sb.auth.signOut({ scope: "local" })}>
          {t.logout}
        </button>
      </div>

      {loadError && (
        <p role="alert" className={errText}>
          {t.errGeneric}
        </p>
      )}

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="grid content-start gap-14 lg:col-span-7">
          <Section title={t.libraryHeading}>
            {library === null ? <p className="text-titan-600">{t.loading}</p> : <Library items={library} lang={lang} />}
          </Section>
          <Section title={t.preregHeading}>
            {regs === null ? (
              <p className="text-titan-600">{t.loading}</p>
            ) : (
              <Preregistrations regs={regs} sb={sb} lang={lang} verified={verified} reload={loadRegs} />
            )}
          </Section>
        </div>

        <div className="grid content-start gap-14 lg:col-span-5">
          <Section title={t.settingsHeading}>
            <div className="grid gap-10">
              <NameForm sb={sb} user={user} initial={name} lang={lang} />
              <PasswordForm sb={sb} lang={lang} />
            </div>
          </Section>
          <Section title={t.deleteHeading}>
            <DeleteAccount sb={sb} lang={lang} onDeleted={onDeleted} />
          </Section>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Einstieg                                                            */
/* ------------------------------------------------------------------ */

/** Lädt Supabase und verfolgt die Anmeldung. undefined = lädt noch, null = nicht erreichbar. */
function useAuth(onHash?: (hash: URLSearchParams) => void) {
  const [sb, setSb] = useState<SupabaseClient | null | undefined>(undefined);
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Rückmeldung aus E-Mail-Links lesen, bevor Supabase sie aus der Adresse entfernt
    if (attempt === 0 && window.location.hash.length > 1) onHash?.(new URLSearchParams(window.location.hash.slice(1)));

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    setSb(undefined);
    getSupabase().then(async (client) => {
      if (cancelled) return;
      if (!client) return setSb(null);
      const { data } = client.auth.onAuthStateChange((event, s) => {
        setSession(s);
        if (event === "SIGNED_IN" || event === "SIGNED_OUT") notifyAuthChange();
      });
      unsubscribe = () => data.subscription.unsubscribe();
      const res = await client.auth.getSession();
      if (cancelled) return;
      setSession(res.data.session);
      setSb(client);
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return { sb, session, retry: () => setAttempt((a) => a + 1) };
}

function cleanHash() {
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

function Loading({ lang }: { lang: Lang }) {
  return (
    <p role="status" className="text-titan-600">
      {ui[lang].account.loading}
    </p>
  );
}

function Offline({ lang, retry }: { lang: Lang; retry: () => void }) {
  const t = ui[lang].account;
  return (
    <div role="alert" className="max-w-xl">
      <p className="text-lg text-titan-700">{t.offline}</p>
      <button type="button" className="btn-line mt-6" onClick={retry}>
        {t.retry}
      </button>
    </div>
  );
}

export function AccountApp({ lang }: { lang: Lang }) {
  const t = ui[lang].account;
  const [notice, setNotice] = useState<Notice>(null);
  const { sb, session, retry } = useAuth((hash) => {
    const type = hash.get("type");
    if (type === "recovery") {
      // Link zum Zurücksetzen landete hier statt auf der Passwort-Seite
      window.location.replace(paths.accountPassword[lang] + window.location.hash);
      return;
    }
    if (hash.get("error_code") || hash.get("error")) {
      setNotice({ kind: "error", text: t.errLink });
      cleanHash();
    } else if (type === "signup" && hash.get("access_token")) {
      setNotice({ kind: "ok", text: t.welcome });
    }
  });

  let body: React.ReactNode;
  if (sb === null) body = <Offline lang={lang} retry={retry} />;
  else if (sb === undefined || session === undefined) body = <Loading lang={lang} />;
  else if (session) body = <Dashboard sb={sb} session={session} lang={lang} onDeleted={() => setNotice({ kind: "ok", text: t.deleted })} />;
  else body = <AuthForms sb={sb} lang={lang} />;

  return (
    <>
      <NoticeBox notice={notice} />
      {body}
    </>
  );
}

/** Ziel des Links „Passwort zurücksetzen“ aus der E-Mail. */
export function PasswordRecovery({ lang }: { lang: Lang }) {
  const t = ui[lang].account;
  const [linkError, setLinkError] = useState(false);
  const [done, setDone] = useState(false);
  const { sb, session, retry } = useAuth((hash) => {
    if (hash.get("error_code") || hash.get("error")) {
      setLinkError(true);
      cleanHash();
    }
  });

  if (sb === null) return <Offline lang={lang} retry={retry} />;
  if (sb === undefined || session === undefined) return <Loading lang={lang} />;

  if (done) {
    return (
      <div className="max-w-xl">
        <p role="status" className="border border-graphite/15 border-l-4 border-l-graphite bg-titan-50 p-5 font-semibold">
          {t.recoveryDone}
        </p>
        <Link href={paths.account[lang]} className="btn-ink mt-6">
          {t.toAccount}
        </Link>
      </div>
    );
  }

  if (linkError || !session) {
    return (
      <div className="max-w-xl">
        <p role="alert" className="text-lg text-titan-700">
          {t.recoveryInvalid}
        </p>
        <Link href={paths.account[lang]} className="btn-ink mt-6">
          {t.toAccount}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <p className="mb-6 text-titan-700">{t.recoveryIntro}</p>
      <PasswordForm sb={sb} lang={lang} onSaved={() => setDone(true)} />
    </div>
  );
}
