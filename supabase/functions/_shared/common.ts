/**
 * Gemeinsame Bausteine der Edge Functions (Vorregistrierung, Feedback).
 */

import postgres from "postgres";

export type Lang = "de" | "en";
export type Mail = { subject: string; html: string; text: string };
export type Body = Record<string, unknown>;

/** Spiele (Slug → Name). Neues Spiel: hier UND in content/games.ts eintragen. */
export const GAMES: Record<string, string> = {
  "outbreak-zero": "Outbreak:Zero",
};

export const env = (k: string) => Deno.env.get(k)?.trim() || undefined;

export const SITE_URL = (env("SITE_URL") ?? "https://titan-games.de").replace(/\/+$/, "");
// echtes Postfach als Absender (kein "noreply"): Antworten landen direkt beim Support
export const MAIL_FROM = env("MAIL_FROM") ?? "Titan Games <support@titan-games.de>";
export const SUPPORT = "support@titan-games.de";
export const INFO = "info@titan-games.de";
const RESEND_API_URL = (env("RESEND_API_URL") ?? "https://api.resend.com").replace(/\/+$/, "");

export const ALLOWED_ORIGINS = new Set([
  "https://titan-games.de",
  "https://www.titan-games.de",
  "http://localhost:3000",
  ...(env("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
]);

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export const langOf = (v: unknown): Lang => (v === "en" ? "en" : "de");

/* ---------------------------------------------------------------- Datenbank */

let sql: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!sql) {
    const url = env("SUPABASE_DB_URL");
    if (!url) throw new Error("SUPABASE_DB_URL fehlt");
    sql = postgres(url, { prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10 });
  }
  return sql;
}

/* ---------------------------------------------------------------- HTTP */

export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  const h: Record<string, string> = { Vary: "Origin" };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "content-type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

export function json(req: Request, status: number, body: unknown, cache = "no-store"): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache },
  });
}

/** Fremde Websites dürfen die Funktionen nicht aus dem Browser aufrufen. */
export const foreignOrigin = (req: Request) => {
  const origin = req.headers.get("origin");
  return !!origin && !ALLOWED_ORIGINS.has(origin);
};

/** JSON-Body lesen (max. 16 KB). Gibt eine fertige Fehler-Antwort zurück, wenn etwas nicht stimmt. */
export async function readBody(req: Request, max = 16384): Promise<Body | Response> {
  const raw = await req.text();
  if (raw.length > max) return json(req, 413, { message: "Payload too large" });
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    return parsed as Body;
  } catch {
    return json(req, 400, { message: "Invalid JSON" });
  }
}

/* ---------------------------------------------------------------- Krypto */

export async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? req.headers.get("cf-connecting-ip") ?? "unknown";
}

/** IP nur als Hash mit geheimem Salz und Tagesdatum – lässt sich nicht zurückrechnen. */
export async function ipHash(req: Request): Promise<string> {
  const pepper = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("SUPABASE_DB_URL") ?? "";
  const day = new Date().toISOString().slice(0, 10);
  return await sha256(`${pepper}|${day}|${clientIp(req)}`);
}

/**
 * Rate-Limit pro IP und insgesamt (schützt auch das Mail-Kontingent).
 * Zählt den Versuch mit und räumt Einträge älter als 24 Stunden auf.
 * true = Limit erreicht.
 */
export async function rateLimited(
  req: Request,
  scope: "prereg" | "feedback",
  perIp: number,
  total: number,
): Promise<boolean> {
  const sql = db();
  await sql`delete from public.preregistration_attempts where created_at < now() - interval '24 hours'`;
  const ip = await ipHash(req);
  const [{ mine, all }] = await sql<{ mine: number; all: number }[]>`
    select count(*) filter (where ip_hash = ${ip})::int as mine, count(*)::int as all
    from public.preregistration_attempts
    where scope = ${scope} and created_at > now() - interval '1 hour'`;
  if (mine >= perIp || all >= total) return true;
  await sql`insert into public.preregistration_attempts (ip_hash, scope) values (${ip}, ${scope})`;
  return false;
}

/* ---------------------------------------------------------------- Mail */

export async function sendMail(
  to: string,
  mail: Mail,
  opts: { replyTo?: string; headers?: Record<string, string> } = {},
): Promise<boolean> {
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
        reply_to: opts.replyTo ?? SUPPORT,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        headers: opts.headers,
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

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
