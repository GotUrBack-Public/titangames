"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { confirmPreregistration, unsubscribePreregistration, type OptinResult } from "@/lib/preregister";
import { gamePath, paths, ui, type Lang } from "@/lib/i18n";

type State = { kind: "loading" } | { kind: "missing" } | { kind: "ready" } | { kind: "busy" } | ({ kind: "done" } & OptinResult);

function readToken(): string | null {
  const token = new URLSearchParams(window.location.search).get("token");
  return token && token.trim() ? token.trim() : null;
}

function Box({ tone = "neutral", title, children }: { tone?: "neutral" | "ok" | "warn"; title: string; children: React.ReactNode }) {
  const border =
    tone === "ok" ? "border-l-graphite" : tone === "warn" ? "border-l-[#B23A26] dark:border-l-[#F08C78]" : "border-l-titan-300";
  return (
    <div role="status" className={`border border-graphite/15 border-l-4 ${border} bg-titan-50 p-6 sm:p-8`}>
      <p className="heading text-2xl">{title}</p>
      <div className="mt-3 max-w-2xl text-titan-700">{children}</div>
    </div>
  );
}

function Links({ lang, game, gameName }: { lang: Lang; game?: string; gameName?: string }) {
  const t = ui[lang].optin;
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {game && gameName && (
        <Link href={gamePath(lang, game)} className="btn-ink">
          {t.toGame(gameName)}
        </Link>
      )}
      <Link href={paths.games[lang]} className={game && gameName ? "btn-line" : "btn-ink"}>
        {t.toGames}
      </Link>
    </div>
  );
}

const supportLink = (
  <>
    {" "}
    <a href="mailto:support@titan-games.de" className="link-underline">
      support@titan-games.de
    </a>
  </>
);

/** Bestätigt die E-Mail-Adresse automatisch, sobald die Seite im Browser geöffnet wird. */
export function ConfirmPanel({ lang }: { lang: Lang }) {
  const t = ui[lang].optin;
  const [state, setState] = useState<State>({ kind: "loading" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = readToken();
    if (!token) {
      setState({ kind: "missing" });
      return;
    }
    confirmPreregistration(token).then((r) => setState({ kind: "done", ...r }));
  }, []);

  if (state.kind === "loading" || state.kind === "busy" || state.kind === "ready") {
    return (
      <p role="status" className="text-lg text-titan-700">
        {t.confirming}
      </p>
    );
  }
  if (state.kind === "missing") return <Box tone="warn" title={t.invalidTitle}>{t.missing}</Box>;

  if (state.status === "confirmed" || state.status === "already") {
    const name = state.gameName ?? "";
    return (
      <>
        <Box tone="ok" title={state.status === "confirmed" ? t.confirmedTitle : t.alreadyTitle}>
          {state.status === "confirmed" ? t.confirmedText(name) : t.alreadyText(name)}
        </Box>
        <Links lang={lang} game={state.game} gameName={state.gameName} />
      </>
    );
  }
  if (state.status === "invalid") {
    return (
      <>
        <Box tone="warn" title={t.invalidTitle}>
          {t.invalidText}
        </Box>
        <Links lang={lang} />
      </>
    );
  }
  return (
    <Box tone="warn" title={t.invalidTitle}>
      {t.error}
      {supportLink}
    </Box>
  );
}

/**
 * Abmelden erst nach Klick auf den Button – so melden Link-Scanner von
 * Mailprogrammen niemanden versehentlich ab.
 */
export function UnsubscribePanel({ lang }: { lang: Lang }) {
  const t = ui[lang].optin;
  const [state, setState] = useState<State>({ kind: "loading" });
  const token = useRef<string | null>(null);

  useEffect(() => {
    token.current = readToken();
    setState(token.current ? { kind: "ready" } : { kind: "missing" });
  }, []);

  async function onClick() {
    if (!token.current) return;
    setState({ kind: "busy" });
    const r = await unsubscribePreregistration(token.current);
    setState({ kind: "done", ...r });
  }

  if (state.kind === "loading") return null;
  if (state.kind === "missing") {
    return (
      <Box tone="warn" title={t.unsubTitle}>
        {t.missing}
        {supportLink}
      </Box>
    );
  }
  if (state.kind === "ready" || state.kind === "busy") {
    return (
      <div>
        <p className="max-w-2xl text-lg text-titan-700">{t.unsubIntro}</p>
        <button type="button" onClick={onClick} disabled={state.kind === "busy"} className="btn-ink mt-8">
          {state.kind === "busy" ? t.unsubbing : t.unsubButton}
        </button>
      </div>
    );
  }
  if (state.status === "unsubscribed") {
    return (
      <>
        <Box tone="ok" title={t.unsubDoneTitle}>
          {t.unsubDoneText}
        </Box>
        <Links lang={lang} />
      </>
    );
  }
  return (
    <Box tone="warn" title={t.unsubTitle}>
      {state.status === "invalid" ? t.unsubInvalid : t.error}
      {supportLink}
    </Box>
  );
}
