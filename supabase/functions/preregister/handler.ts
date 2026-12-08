/**
 * Vorregistrierung für Spiele von Titan Games – Edge Function "preregister".
 *
 * GET                          → { counts: { "<slug>": <bestätigte Vorregistrierungen> } } (5 Min. gecacht)
 *
 * POST mit JSON:
 *   { action: "register", email, game, consent: true, lang: "de"|"en", tester?, source?, website? }
 *       → speichert die Anmeldung (noch unbestätigt) und schickt die Bestätigungs-Mail.
 *         Antwortet immer gleich, egal ob die Adresse schon bekannt ist (kein Auslesen möglich).
 *   { action: "confirm", token }
 *       → bestätigt die Adresse (Double-Opt-in) und schickt die Willkommens-Mail.
 *   { action: "unsubscribe", token }
 *       → löscht den Eintrag.
 *
 * POST ?unsubscribe=<token> → Ein-Klick-Abmeldung aus dem Mailprogramm (RFC 8058).
 *
 * Geheimnisse (Supabase → Edge Functions → Secrets):
 *   RESEND_API_KEY   – Pflicht, API-Schlüssel von Resend (nur "Sending access")
 *   SUPABASE_DB_URL  – stellt Supabase automatisch bereit
 * Optional: SITE_URL, MAIL_FROM, ALLOWED_ORIGINS (kommagetrennt), RESEND_API_URL
 */

import {
  cors,
  db,
  EMAIL_RE,
  env,
  foreignOrigin,
  GAMES,
  INFO,
  json,
  langOf,
  newToken,
  rateLimited,
  readBody,
  sendMail,
  sha256,
  SITE_URL,
  SUPPORT,
  type Body,
  type Lang,
} from "../_shared/common.ts";
import { confirmMail, welcomeMail } from "./mail.ts";

export { GAMES };

/** Missbrauchsschutz */
const LIMIT_PER_IP_PER_HOUR = 6;
const LIMIT_TOTAL_PER_HOUR = 300;
const RESEND_COOLDOWN = "2 minutes"; // frühestens dann eine neue Bestätigungs-Mail an dieselbe Adresse
const CONFIRM_VALID = "7 days";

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

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

/* ---------------------------------------------------------------- Aktionen */

async function counts(req: Request): Promise<Response> {
  const rows = await db()<{ game: string; n: number }[]>`
    select game, count(*)::int as n from public.preregistrations
    where confirmed_at is not null group by game`;
  const result: Record<string, number> = {};
  for (const slug of Object.keys(GAMES)) result[slug] = 0;
  for (const r of rows) if (Object.hasOwn(GAMES, r.game)) result[r.game] = r.n;
  return json(req, 200, { counts: result }, "public, max-age=300");
}

async function register(req: Request, body: Body): Promise<Response> {
  const lang: Lang = langOf(body.lang);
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
  const tester = body.tester === true;

  const sql = db();

  // Aufräumen: unbestätigte Anmeldungen nach 7 Tagen
  await sql`delete from public.preregistrations
            where confirmed_at is null and confirm_sent_at < now() - ${CONFIRM_VALID}::interval`;

  if (await rateLimited(req, "prereg", LIMIT_PER_IP_PER_HOUR, LIMIT_TOTAL_PER_HOUR)) {
    return json(req, 429, { message: t.rate });
  }

  // Bereits bestätigte Adresse: nur den Tester-Wunsch übernehmen (nie zurücksetzen), keine Mail.
  if (tester) {
    await sql`update public.preregistrations set wants_testing = true
              where email = ${email} and game = ${game} and confirmed_at is not null`;
  }

  // Neu anlegen – oder bei unbestätigter Adresse einen neuen Link schicken (frühestens nach 2 Minuten).
  const token = newToken();
  const tokenHash = await sha256(token);
  const rows = await sql<{ id: number; inserted: boolean }[]>`
    insert into public.preregistrations (email, game, lang, source, confirm_token_hash, wants_testing)
    values (${email}, ${game}, ${lang}, ${source}, ${tokenHash}, ${tester})
    on conflict (email, game) do update
      set confirm_token_hash = excluded.confirm_token_hash,
          lang = excluded.lang,
          source = excluded.source,
          wants_testing = preregistrations.wants_testing or excluded.wants_testing,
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
    {
      id: number;
      email: string;
      game: string;
      lang: Lang;
      confirmed_at: Date | null;
      expired: boolean;
      unsubscribe_token: string;
      wants_testing: boolean;
    }[]
  >`
    select id, email, game, lang, confirmed_at, unsubscribe_token, wants_testing,
           (confirmed_at is null and confirm_sent_at < now() - ${CONFIRM_VALID}::interval) as expired
    from public.preregistrations where confirm_token_hash = ${tokenHash}`;

  if (!row || row.expired) return json(req, 404, { status: "invalid" });
  const gameName = GAMES[row.game] ?? row.game;
  const result = { game: row.game, gameName, tester: row.wants_testing };
  if (row.confirmed_at) return json(req, 200, { status: "already", ...result });

  const updated = await sql`
    update public.preregistrations set confirmed_at = now()
    where id = ${row.id} and confirmed_at is null returning id`;
  if (updated.length === 0) return json(req, 200, { status: "already", ...result });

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
      tester: row.wants_testing,
    }),
    { headers: { "List-Unsubscribe": `<${oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } },
  );

  return json(req, 200, { status: "confirmed", ...result });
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
  if (foreignOrigin(req)) return json(req, 403, { message: "Forbidden" });

  try {
    if (req.method === "GET") return await counts(req);
    if (req.method !== "POST") return json(req, 405, { message: "Method not allowed" });

    // Ein-Klick-Abmeldung aus dem Mailprogramm (List-Unsubscribe-Post)
    const oneClick = new URL(req.url).searchParams.get("unsubscribe");
    if (oneClick) return await unsubscribe(req, oneClick);

    const body = await readBody(req, 4096);
    if (body instanceof Response) return body;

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
    return json(req, 500, { message: `${text.de.generic} / ${text.en.generic}` });
  }
}
