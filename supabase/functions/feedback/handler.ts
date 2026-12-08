/**
 * Feedback-Formular der Website – Edge Function "feedback".
 *
 * POST { kind: "feedback"|"idea"|"bug"|"other", message, game?, email?, lang, page?, website?, elapsed? }
 *   → speichert das Feedback (Tabelle public.feedback) und schickt es an info@titan-games.de.
 *     Mit E-Mail-Adresse kann man direkt auf die Mail antworten.
 *
 * Spam-Schutz: Honeypot (website), Mindest-Ausfüllzeit (elapsed), Rate-Limit pro IP.
 */

import {
  cors,
  db,
  EMAIL_RE,
  esc,
  foreignOrigin,
  GAMES,
  INFO,
  json,
  langOf,
  rateLimited,
  readBody,
  sendMail,
  type Body,
  type Mail,
} from "../_shared/common.ts";

const KINDS = {
  feedback: "Feedback",
  idea: "Idee",
  bug: "Fehler",
  other: "Sonstiges",
} as const;
type Kind = keyof typeof KINDS;

const LIMIT_PER_IP_PER_HOUR = 5;
const LIMIT_TOTAL_PER_HOUR = 200;
const MIN_FILL_MS = 2500; // schneller füllt kein Mensch das Formular aus

const text = {
  de: {
    kind: "Wähle aus, worum es geht.",
    message: "Schreib uns bitte mindestens ein paar Worte (10 Zeichen).",
    long: "Die Nachricht ist zu lang (höchstens 5.000 Zeichen).",
    email: "Diese E-Mail-Adresse sieht nicht vollständig aus. Lass das Feld leer oder prüfe sie noch einmal.",
    rate: "Du hast gerade schon mehrere Nachrichten geschickt. Warte bitte eine Stunde oder schreib an info@titan-games.de.",
    generic: "Das hat nicht geklappt. Versuche es später erneut oder schreib an info@titan-games.de.",
  },
  en: {
    kind: "Choose what it's about.",
    message: "Please write at least a few words (10 characters).",
    long: "The message is too long (5,000 characters max).",
    email: "That email address doesn't look complete. Leave the field empty or check it again.",
    rate: "You've just sent several messages. Please wait an hour or email info@titan-games.de.",
    generic: "That didn't work. Please try again later or email info@titan-games.de.",
  },
} as const;

function feedbackMail(f: {
  kind: Kind;
  game: string | null;
  message: string;
  email: string | null;
  lang: "de" | "en";
  page: string | null;
  id: number;
}): Mail {
  const gameName = f.game ? GAMES[f.game] ?? f.game : "Allgemein / Website";
  const preview = f.message.replace(/\s+/g, " ").slice(0, 60);
  const subject = `[${KINDS[f.kind]}] ${gameName}: ${preview}${f.message.length > 60 ? " …" : ""}`;
  const rows: [string, string][] = [
    ["Art", KINDS[f.kind]],
    ["Spiel", gameName],
    ["Antwort an", f.email ?? "– (anonym)"],
    ["Sprache", f.lang === "de" ? "Deutsch" : "Englisch"],
    ["Seite", f.page ?? "–"],
    ["Nr.", `#${f.id} (Supabase → Table Editor → feedback)`],
  ];
  const html = `<!DOCTYPE html><html lang="de"><body style="font-family:Arial,Helvetica,sans-serif;color:#1A1E22;">
<h2 style="margin:0 0 12px;">Neues Feedback von der Website</h2>
<table cellpadding="4" style="border-collapse:collapse;font-size:14px;margin-bottom:16px;">
${rows.map(([k, v]) => `<tr><td style="color:#59626A;padding-right:16px;">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("\n")}
</table>
<div style="white-space:pre-wrap;font-size:15px;line-height:1.6;border-left:3px solid #1A1E22;padding:8px 14px;background:#F1F3F4;">${esc(f.message)}</div>
<p style="font-size:12px;color:#59626A;margin-top:16px;">${f.email ? "Auf diese Mail antworten = Antwort an die Person." : "Ohne E-Mail-Adresse – eine Antwort ist nicht möglich."}</p>
</body></html>`;
  const textBody = [
    "Neues Feedback von der Website",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    f.message,
  ].join("\n");
  return { subject, html, text: textBody };
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (foreignOrigin(req)) return json(req, 403, { message: "Forbidden" });
  if (req.method !== "POST") return json(req, 405, { message: "Method not allowed" });

  try {
    const body: Body | Response = await readBody(req, 24000);
    if (body instanceof Response) return body;
    const lang = langOf(body.lang);
    const t = text[lang];

    // Bots: Honeypot ausgefüllt oder unmenschlich schnell → so tun, als wäre alles gut
    if (typeof body.website === "string" && body.website.trim() !== "") return json(req, 200, { ok: true });
    if (typeof body.elapsed === "number" && body.elapsed < MIN_FILL_MS) return json(req, 200, { ok: true });

    const kind = typeof body.kind === "string" && Object.hasOwn(KINDS, body.kind) ? (body.kind as Kind) : null;
    if (!kind) return json(req, 400, { message: t.kind });

    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (message.length < 10) return json(req, 400, { message: t.message });
    if (message.length > 5000) return json(req, 400, { message: t.long });

    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (rawEmail && (rawEmail.length > 254 || !EMAIL_RE.test(rawEmail))) return json(req, 400, { message: t.email });
    const email = rawEmail || null;

    const game = typeof body.game === "string" && Object.hasOwn(GAMES, body.game) ? body.game : null;
    const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page.slice(0, 200) : null;

    if (await rateLimited(req, "feedback", LIMIT_PER_IP_PER_HOUR, LIMIT_TOTAL_PER_HOUR)) {
      return json(req, 429, { message: t.rate });
    }

    const sql = db();
    // Aufräumen: Feedback nach 12 Monaten löschen
    await sql`delete from public.feedback where created_at < now() - interval '12 months'`;
    const [{ id }] = await sql<{ id: number }[]>`
      insert into public.feedback (kind, game, message, email, lang, page)
      values (${kind}, ${game}, ${message}, ${email}, ${lang}, ${page})
      returning id`;

    // Mail an info@ – wenn sie scheitert, bleibt das Feedback trotzdem in der Datenbank
    const sent = await sendMail(INFO, feedbackMail({ kind, game, message, email, lang, page, id }), {
      replyTo: email ?? INFO,
    });
    if (!sent) console.error("Feedback gespeichert, aber Mail nicht verschickt", id);

    return json(req, 200, { ok: true });
  } catch (e) {
    console.error("Unerwarteter Fehler", e);
    return json(req, 500, { message: `${text.de.generic} / ${text.en.generic}` });
  }
}
