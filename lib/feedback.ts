/**
 * Feedback-Formular – Schnittstelle zur Edge Function "feedback"
 * (Code: supabase/functions/feedback/). Landet in Supabase und als Mail bei info@titan-games.de.
 */

import { site } from "./site";
import type { Lang } from "./i18n";

export type FeedbackKind = "feedback" | "idea" | "bug" | "other";

export type FeedbackInput = {
  kind: FeedbackKind;
  game: string;
  message: string;
  email: string;
  lang: Lang;
  page: string;
  /** Honeypot – bleibt bei Menschen leer */
  website: string;
  /** Millisekunden seit dem Öffnen des Formulars (Spam-Schutz) */
  elapsed: number;
};

const ENDPOINT = process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT || site.feedbackEndpoint;

export async function sendFeedback(input: FeedbackInput): Promise<{ ok: true } | { ok: false; message?: string }> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, email: input.email.trim().toLowerCase(), message: input.message.trim() }),
    });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    return { ok: false, message: data.message };
  } catch {
    return { ok: false };
  }
}
