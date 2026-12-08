/**
 * Vorregistrierung für Spiele von Titan Games – Edge Function "preregister".
 *
 * Alle Aufrufe sind POST-Anfragen mit JSON:
 *
 *   { action: "register", email, game, consent: true, lang: "de"|"en", source?, website? }
 *       → speichert die Anmeldung (noch unbestätigt) und schickt die Bestätigungs-Mail.
 *         Antwortet immer gleich, egal ob die Adresse schon bekannt ist (kein Auslesen möglich).
 *   { action: "confirm", token }
 *       → bestätigt die Adresse (Double-Opt-in) und schickt die Willkommens-Mail.
 *   { action: "unsubscribe", token }
 *       → löscht den Eintrag.
 *
 * Zusätzlich: POST ?unsubscribe=<token> (Ein-Klick-Abmeldung aus dem Mailprogramm, RFC 8058).
 *
 * Geheimnisse (Supabase → Edge Functions → Secrets):
 *   RESEND_API_KEY   – Pflicht, API-Schlüssel von Resend (nur "Sending access")
 *   SUPABASE_DB_URL  – stellt Supabase automatisch bereit
 * Optional: SITE_URL, MAIL_FROM, ALLOWED_ORIGINS (kommagetrennt), RESEND_API_URL
 */

import postgres from "postgres";
import { confirmMail, welcomeMail, type Lang, type Mail } from "./mail.ts";

/* ---------------------------------------------------------------- Konfiguration */

/** Spiele, für die man sich vorregistrieren kann (Slug → Name in der Mail). */
export const GAMES: Record<string, string> = {
  "outbreak-zero": "Outbreak:Zero",
};

const env = (k: string) => Deno.env.get(k)?.trim() || undefined;

const SITE_URL = (env("SITE_URL") ?? "https://titan-games.de").replace(/\/+$/, "");
// echtes Postfach als Absender (kein "noreply"): Antworten landen direkt beim Support
const MAIL_FROM = env("MAIL_FROM") ?? "Titan Games <support@titan-games.de>";
const REPLY_TO = "support@titan-games.de";
const SUPPORT = "support@titan-games.de";
const INFO = "info@titan-games.de";
const RESEND_API_URL = (env("RESEND_API_URL") ?? "https://api.resend.com").replace(/\/+$/, "");

const ALLOWED_ORIGINS = new Set([
  "https://titan-games.de",
  "https://www.titan-games.de",
  "http://localhost:3000",
  ...(env("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
]);

/** Missbrauchsschutz */
const LIMIT_PER_IP_PER_HOUR = 6;
const LIMIT_TOTAL_PER_HOUR = 300;
const RESEND_COOLDOWN = "2 minutes"; // frühestens dann eine neue Bestätigungs-Mail an dieselbe Adresse
const CONFIRM_VALID = "7 days";

/* ---------------------------------------------------------------- Datenbank */

let sql: ReturnType<typeof postgres> | undefined;
function db() {
  if (!sql) {
    const url = env("SUPABASE_DB_URL");
    if (!url) throw new Error("SUPABASE_DB_URL fehlt");
    sql = postgres(url, { prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10 });
  }
  return sql;
}

/* ---------------------------------------------------------------- Hilfen */

const text = {
  de: {
    invalidEmail: "Diese E-Mail-Adresse sieht nicht vollständig aus. Prüfe sie bitte noch einmal.",
    consent: "Setze den Haken, damit wir dir schreiben dürfen.",
    game: "Für dieses Spiel ist keine Vorregistrierung möglich.",
    rate: "Zu viele Versuche. Warte bitte eine Stunde und versuche es dann erneut.",
    mail: "Die Bestätigungs-Mail konnte nicht verschickt werden. Versuche es in ein paar Minuten erneut.",
    generic: "Die Anmeldung hat nicht geklappt. Versuche es in ein paar Minuten erneut.",
  },
  en: {
    invalidEmail: "That email address doesn't look complete. Please check it again.",
    consent: "Tick the box so we're allowed to email you.",
    game: "Pre-registration isn't available for this game.",
    rate: "Too many attempts. Please wait an hour and try again.",
    mail: "We couldn't send the confirmation email. Please try again in a few minutes.",
    generic: "Sign-up didn't work. Please try again in a few minutes.",
  },
} as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  const h: Record<string, string> = { Vary: "Origin" };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "content-type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? req.headers.get("cf-connecting-ip") ?? "unknown";
}

/** IP nur als Hash mit geheimem Salz und Tagesdatum – lässt sich nicht zurückrechnen. */
async function ipHash(req: Request): Promise<string> {
  const pepper = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("SUPABASE_DB_URL") ?? "";
  const day = new Date().toISOString().slice(0, 10);
  return await sha256(`${pepper}|${day}|${clientIp(req)}`);
}

const pathFor = {
  confirm: { de: "/bestaetigen/", en: "/en/confirm/" },
  unsubscribe: { de: "/abmelden/", en: "/en/unsubscribe/" },
  game: { de: (s: string) => `/spiele/${s}/`, en: (s: string) => `/en/games/${s}/` },
};

const functionUrl = (req: Request) => {
  const u = new URL(req.url);
  // hinter dem Supabase-Gateway lautet die öffentliche Adresse …/functions/v1/preregister
  const base = env("SUPABASE_URL");
  return base ? `${base.replace(/\/+$/, "")}/functions/v1/preregister` : `${u.origin}${u.pathname}`;
};

async function sendMail(to: string, mail: Mail, headers?: Record<string, string>): Promise<boolean> {
  const key = env("RESEND_API_KEY");
  if (!key) {
    console.error("RESEND_API_KEY fehlt");
    return false;
  }
  try {
    const res = await fetch(`${RESEND_API_URL}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [to],
        reply_to: REPLY_TO,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        headers,
      }),
    });
    if (!res.ok) {
      console.error("Resend-Fehler", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (e) {
    console.error("Resend nicht erreichbar", e);
    return false;
  }
}

/* ---------------------------------------------------------------- Aktionen */

type Body = Record<string, unknown>;

async function register(req: Request, body: Body): Promise<Response> {
  const lang: Lang = body.lang === "en" ? "en" : "de";
  const t = text[lang];

  // Honeypot: unsichtbares Feld, das nur Bots ausfüllen → so tun, als wäre alles gut
  if (typeof body.website === "string" && body.website.trim() !== "") return json(req, 200, { ok: true });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) {
    return json(req, 400, { message: t.invalidEmail });
  }
  if (body.consent !== true) return json(req, 400, { message: t.consent });
  const game = typeof body.game === "string" ? body.game : "";
  if (!Object.hasOwn(GAMES, game)) return json(req, 400, { message: t.game });
  const source = typeof body.source === "string" ? body.source.slice(0, 32) : "website";

  const sql = db();

  // Aufräumen: Rate-Limit-Einträge nach 24 h, unbestätigte Anmeldungen nach 7 Tagen
  await sql`delete from public.preregistration_attempts where created_at < now() - interval '24 hours'`;
  await sql`delete from public.preregistrations
            where confirmed_at is null and confirm_sent_at < now() - ${CONFIRM_VALID}::interval`;

  // Rate-Limit pro IP und insgesamt (schützt auch das Mail-Kontingent)
  const ip = await ipHash(req);
  const [{ mine, total }] = await sql<{ mine: number; total: number }[]>`
    select count(*) filter (where ip_hash = ${ip})::int as mine, count(*)::int as total
    from public.preregistration_attempts where created_at > now() - interval '1 hour'`;
  if (mine >= LIMIT_PER_IP_PER_HOUR || total >= LIMIT_TOTAL_PER_HOUR) {
    return json(req, 429, { message: t.rate });
  }
  await sql`insert into public.preregistration_attempts (ip_hash) values (${ip})`;

  // Neu anlegen – oder bei unbestätigter Adresse einen neuen Link schicken (frühestens nach 2 Minuten).
  // Bereits bestätigte Adressen bleiben unverändert und bekommen keine Mail.
  const token = newToken();
  const tokenHash = await sha256(token);
  const rows = await sql<{ id: number; inserted: boolean }[]>`
    insert into public.preregistrations (email, game, lang, source, confirm_token_hash)
    values (${email}, ${game}, ${lang}, ${source}, ${tokenHash})
    on conflict (email, game) do update
      set confirm_token_hash = excluded.confirm_token_hash,
          lang = excluded.lang,
          source = excluded.source,
          consent_at = now(),
          confirm_sent_at = now()
      where preregistrations.confirmed_at is null
        and preregistrations.confirm_sent_at < now() - ${RESEND_COOLDOWN}::interval
    returning id, (xmax = 0) as inserted`;

  if (rows.length === 0) return json(req, 200, { ok: true });

  const url = `${SITE_URL}${pathFor.confirm[lang]}?token=${token}`;
  const sent = await sendMail(email, confirmMail({ lang, game: GAMES[game], url, site: SITE_URL, support: SUPPORT }));
  if (!sent) {
    // ohne Mail kein Eintrag: neue Anmeldung wieder entfernen, damit ein neuer Versuch sofort klappt
    if (rows[0].inserted) await sql`delete from public.preregistrations where id = ${rows[0].id}`;
    else await sql`update public.preregistrations set confirm_sent_at = now() - interval '1 day' where id = ${rows[0].id}`;
    return json(req, 502, { message: t.mail });
  }
  return json(req, 200, { ok: true });
}

async function confirm(req: Request, body: Body): Promise<Response> {
  const token = typeof body.token === "string" ? body.token : "";
  if (!TOKEN_RE.test(token)) return json(req, 400, { status: "invalid" });

  const sql = db();
  const tokenHash = await sha256(token);
  const [row] = await sql<
    { id: number; email: string; game: string; lang: Lang; confirmed_at: Date | null; expired: boolean; unsubscribe_token: string }[]
  >`
    select id, email, game, lang, confirmed_at, unsubscribe_token,
           (confirmed_at is null and confirm_sent_at < now() - ${CONFIRM_VALID}::interval) as expired
    from public.preregistrations where confirm_token_hash = ${tokenHash}`;

  if (!row || row.expired) return json(req, 404, { status: "invalid" });
  const gameName = GAMES[row.game] ?? row.game;
  if (row.confirmed_at) return json(req, 200, { status: "already", game: row.game, gameName });

  const updated = await sql`
    update public.preregistrations set confirmed_at = now()
    where id = ${row.id} and confirmed_at is null returning id`;
  if (updated.length === 0) return json(req, 200, { status: "already", game: row.game, gameName });

  const unsubscribeUrl = `${SITE_URL}${pathFor.unsubscribe[row.lang]}?token=${row.unsubscribe_token}`;
  const oneClick = `${functionUrl(req)}?unsubscribe=${row.unsubscribe_token}`;
  // Willkommens-Mail: wenn sie scheitert, ist die Bestätigung trotzdem gültig
  await sendMail(
    row.email,
    welcomeMail({
      lang: row.lang,
      game: gameName,
      gameUrl: `${SITE_URL}${pathFor.game[row.lang](row.game)}`,
      unsubscribeUrl,
      site: SITE_URL,
      support: SUPPORT,
      info: INFO,
    }),
    { "List-Unsubscribe": `<${oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  );

  return json(req, 200, { status: "confirmed", game: row.game, gameName });
}

async function unsubscribe(req: Request, token: string): Promise<Response> {
  if (!UUID_RE.test(token)) return json(req, 400, { status: "invalid" });
  const rows = await db()`
    delete from public.preregistrations where unsubscribe_token = ${token.toLowerCase()} returning game`;
  const game = rows[0]?.game as string | undefined;
  return json(req, 200, { status: "unsubscribed", game, gameName: game ? GAMES[game] ?? game : undefined });
}

/* ---------------------------------------------------------------- Einstieg */

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { message: "Method not allowed" });

  // Fremde Websites dürfen die Funktion nicht aus dem Browser aufrufen
  const origin = req.headers.get("origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json(req, 403, { message: "Forbidden" });

  try {
    // Ein-Klick-Abmeldung aus dem Mailprogramm (List-Unsubscribe-Post)
    const oneClick = new URL(req.url).searchParams.get("unsubscribe");
    if (oneClick) return await unsubscribe(req, oneClick);

    const raw = await req.text();
    if (raw.length > 4096) return json(req, 413, { message: "Payload too large" });
    let body: Body;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
      body = parsed as Body;
    } catch {
      return json(req, 400, { message: "Invalid JSON" });
    }

    switch (body.action ?? "register") {
      case "register":
        return await register(req, body);
      case "confirm":
        return await confirm(req, body);
      case "unsubscribe":
        return await unsubscribe(req, typeof body.token === "string" ? body.token : "");
      default:
        return json(req, 400, { message: "Unknown action" });
    }
  } catch (e) {
    console.error("Unerwarteter Fehler", e);
    return json(req, 500, { message: text.de.generic + " / " + text.en.generic });
  }
}
