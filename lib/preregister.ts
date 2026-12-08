/**
 * Vorregistrierung – Schnittstelle zwischen Website und Backend.
 *
 * Backend: Supabase Edge Function "preregister" (Code: supabase/functions/preregister/).
 * Adresse: site.preregEndpoint (oder NEXT_PUBLIC_PREREG_ENDPOINT, falls gesetzt).
 *
 * Ablauf (Double-Opt-in):
 *   1. Formular → { action: "register", … } → Bestätigungs-Mail mit Link auf /bestaetigen/?token=…
 *   2. Bestätigungsseite → { action: "confirm", token } → Willkommens-Mail mit Abmelde-Link
 *   3. Abmeldeseite → { action: "unsubscribe", token } → Adresse wird gelöscht
 */

import { site } from "./site";
import { ui, type Lang } from "./i18n";

export type PreregisterInput = {
  email: string;
  game: string;
  consent: boolean;
  lang: Lang;
  /** möchte Alpha-/Beta-Tester werden */
  tester?: boolean;
  /** Honeypot – bleibt bei Menschen leer */
  website?: string;
};

export type PreregisterResult =
  | { status: "ok" }
  | { status: "duplicate" }
  | { status: "unavailable" }
  | { status: "error"; message: string };

const ENDPOINT = process.env.NEXT_PUBLIC_PREREG_ENDPOINT || site.preregEndpoint;

export const preregistrationConnected = ENDPOINT.length > 0;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(raw: string, lang: Lang): string | null {
  const email = raw.trim();
  if (!email) return ui[lang].form.errEmpty;
  if (email.length > 254 || !EMAIL_RE.test(email)) return ui[lang].form.errInvalid;
  return null;
}

function post(body: Record<string, unknown>): Promise<Response> {
  return fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function preregister(input: PreregisterInput): Promise<PreregisterResult> {
  if (!preregistrationConnected) return { status: "unavailable" };

  try {
    const res = await post({
      action: "register",
      email: input.email.trim().toLowerCase(),
      game: input.game,
      consent: input.consent,
      // Sprache der Bestätigungs-Mail
      lang: input.lang,
      source: "website",
      tester: input.tester === true,
      website: input.website ?? "",
    });
    if (res.ok) return { status: "ok" };
    if (res.status === 409) return { status: "duplicate" };
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    return {
      status: "error",
      message: data.message ?? ui[input.lang].form.errGeneric,
    };
  } catch {
    return {
      status: "error",
      message: ui[input.lang].form.errNetwork,
    };
  }
}

export type OptinResult =
  | { status: "confirmed" | "already" | "unsubscribed"; game?: string; gameName?: string; tester?: boolean }
  | { status: "invalid" }
  | { status: "error" };

async function optin(body: Record<string, unknown>): Promise<OptinResult> {
  try {
    const res = await post(body);
    const data = (await res.json().catch(() => ({}))) as {
      status?: string;
      game?: string;
      gameName?: string;
      tester?: boolean;
    };
    if (res.ok && (data.status === "confirmed" || data.status === "already" || data.status === "unsubscribed")) {
      return { status: data.status, game: data.game, gameName: data.gameName, tester: data.tester };
    }
    if (res.status === 400 || res.status === 404) return { status: "invalid" };
    return { status: "error" };
  } catch {
    return { status: "error" };
  }
}

export const confirmPreregistration = (token: string) => optin({ action: "confirm", token });
export const unsubscribePreregistration = (token: string) => optin({ action: "unsubscribe", token });

/* ---------------------------------------------------------------- Zähler */

let countsPromise: Promise<Record<string, number> | null> | null = null;

/** Bestätigte Vorregistrierungen pro Spiel (einmal pro Seitenaufruf geladen, Server cacht 5 Minuten). */
export function fetchPreregCounts(): Promise<Record<string, number> | null> {
  if (!preregistrationConnected) return Promise.resolve(null);
  countsPromise ??= fetch(ENDPOINT, { method: "GET" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { counts?: Record<string, number> } | null) => d?.counts ?? null)
    .catch(() => null);
  return countsPromise;
}
