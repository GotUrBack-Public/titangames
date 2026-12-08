/**
 * Vorregistrierung – Schnittstelle zwischen Formular und Backend.
 *
 * Das Frontend ist fertig; das Backend wird später angeschlossen.
 * Sobald es steht, nur die Umgebungsvariable setzen:
 *
 *   NEXT_PUBLIC_PREREG_ENDPOINT=https://…/preregister
 *
 * Erwartet wird ein POST mit JSON { email, game, consent, lang, source }
 * und eine Antwort mit Status 200/201 (neu), 409 (schon registriert)
 * oder 4xx/5xx mit { message } (Fehler).
 * Das Backend verschickt die Bestätigungs-Mail (Double-Opt-in).
 */

import { ui, type Lang } from "./i18n";

export type PreregisterInput = {
  email: string;
  game: string;
  consent: boolean;
  lang: Lang;
};

export type PreregisterResult =
  | { status: "ok" }
  | { status: "duplicate" }
  | { status: "unavailable" }
  | { status: "error"; message: string };

const ENDPOINT = process.env.NEXT_PUBLIC_PREREG_ENDPOINT ?? "";

export const preregistrationConnected = ENDPOINT.length > 0;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(raw: string, lang: Lang): string | null {
  const email = raw.trim();
  if (!email) return ui[lang].form.errEmpty;
  if (email.length > 254 || !EMAIL_RE.test(email)) return ui[lang].form.errInvalid;
  return null;
}

export async function preregister(input: PreregisterInput): Promise<PreregisterResult> {
  if (!preregistrationConnected) return { status: "unavailable" };

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        game: input.game,
        consent: input.consent,
        // Sprache der Bestätigungs-Mail
        lang: input.lang,
        source: "website",
      }),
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
