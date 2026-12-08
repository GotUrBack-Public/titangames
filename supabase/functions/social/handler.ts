/**
 * Community-Box der Startseite – Edge Function "social".
 *
 * GET                  → { instagram: {...} | null, discord: {...} | null }
 * GET ?img=instagram   → Profilbild (bzw. ?img=discord → Server-Bild)
 *
 * Instagram: offizielle Instagram API (Instagram-Login). Braucht das Secret INSTAGRAM_ACCESS_TOKEN
 *   (Anleitung: docs/LIVEGANG.md, Abschnitt 8). Der Schlüssel läuft nach 60 Tagen ab – die Funktion
 *   verlängert ihn alle paar Tage selbst. Ohne Secret: instagram = null, die Box zeigt dann nur den Link.
 * Discord: öffentliche Einladungs-API, kein Schlüssel nötig. Einladungscode unten bei DISCORD_INVITE
 *   eintragen (und in lib/site.ts unter community.discordInvite). Leer = Platzhalter auf der Website.
 *
 * Die Zahlen liegen zwischengespeichert in public.social_cache (Instagram 30 Min., Discord 10 Min.).
 * Bilder holt der Server und liefert sie selbst aus: Besucher verbinden sich nie mit Instagram/Discord.
 */

import { cors, db, env, foreignOrigin, json, sha256 } from "../_shared/common.ts";

/** Einladungscode des Discord-Servers, z. B. "AbCd1234" aus https://discord.gg/AbCd1234 */
export const DISCORD_INVITE = "";

const INSTAGRAM_TTL_MIN = 30;
const DISCORD_TTL_MIN = 10;
/** Ältere Zahlen werden nicht mehr gezeigt (z. B. wenn der Instagram-Schlüssel abgelaufen ist). */
const MAX_AGE_DAYS = 3;
/** Instagram-Schlüssel nach so vielen Tagen verlängern (gültig sind sie 60 Tage). */
const TOKEN_REFRESH_DAYS = 2;
const MAX_IMAGE_BYTES = 300_000;
const TIMEOUT_MS = 6000;

const IG_API = (env("INSTAGRAM_API_URL") ?? "https://graph.instagram.com").replace(/\/+$/, "");
const DISCORD_API = (env("DISCORD_API_URL") ?? "https://discord.com/api/v10").replace(/\/+$/, "");
const DISCORD_CDN = (env("DISCORD_CDN_URL") ?? "https://cdn.discordapp.com").replace(/\/+$/, "");

type Key = "instagram" | "discord";
type Image = { data: string; type: string; hash: string };
type Instagram = { username: string; followers: number; posts: number; image?: Image };
type Discord = { name: string; invite: string; members: number; online: number; image?: Image };
type Cached = (Instagram | Discord) & { image?: Image };

/* ---------------------------------------------------------------- Hilfen */

const count = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : null;

async function getJson(url: string): Promise<Record<string, unknown>> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = (body.error ?? body) as Record<string, unknown>;
    throw new Error(`${res.status} ${String(err.message ?? err.code ?? "").slice(0, 200)}`);
  }
  return body;
}

/** Bild abholen und als Base64 speichern – nur echte, kleine Bilder. */
async function image(url: string | undefined): Promise<Image | undefined> {
  if (!url || !/^https?:\/\//.test(url)) return undefined;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!res.ok || !/^image\/(jpeg|png|webp|gif)$/.test(type)) return undefined;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) return undefined;
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const data = btoa(bin);
    return { data, type, hash: (await sha256(data)).slice(0, 12) };
  } catch {
    return undefined;
  }
}

/* ---------------------------------------------------------------- Instagram */

/** Gültigen Schlüssel liefern: aus dem Secret, verlängert und in public.social_tokens gemerkt. */
async function instagramToken(): Promise<string | null> {
  const seed = env("INSTAGRAM_ACCESS_TOKEN");
  if (!seed) return null;
  const sql = db();
  const seedHash = await sha256(seed);
  const [row] = await sql<{ token: string; seed_hash: string; due: boolean }[]>`
    select token, seed_hash, refreshed_at < now() - ${TOKEN_REFRESH_DAYS}::int * interval '1 day' as due
    from public.social_tokens where provider = 'instagram'`;

  // neues Secret eingetragen → damit neu anfangen
  if (!row || row.seed_hash !== seedHash) {
    await sql`
      insert into public.social_tokens (provider, token, seed_hash, refreshed_at)
      values ('instagram', ${seed}, ${seedHash}, now())
      on conflict (provider) do update
        set token = excluded.token, seed_hash = excluded.seed_hash, refreshed_at = excluded.refreshed_at`;
    return seed;
  }
  if (!row.due) return row.token;

  try {
    const r = await getJson(
      `${IG_API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(row.token)}`,
    );
    const fresh = typeof r.access_token === "string" && r.access_token ? r.access_token : null;
    if (fresh) {
      await sql`
        update public.social_tokens set token = ${fresh}, refreshed_at = now()
        where provider = 'instagram' and seed_hash = ${seedHash}`;
      return fresh;
    }
  } catch (e) {
    console.error("Instagram-Schlüssel konnte nicht verlängert werden:", (e as Error).message);
  }
  return row.token;
}

async function fetchInstagram(): Promise<Instagram | null> {
  const token = await instagramToken();
  if (!token) return null;
  const me = await getJson(
    `${IG_API}/me?fields=username,followers_count,media_count,profile_picture_url&access_token=${encodeURIComponent(token)}`,
  );
  const followers = count(me.followers_count);
  if (typeof me.username !== "string" || followers === null) throw new Error("Antwort ohne Follower-Zahl");
  return {
    username: me.username,
    followers,
    posts: count(me.media_count) ?? 0,
    image: await image(typeof me.profile_picture_url === "string" ? me.profile_picture_url : undefined),
  };
}

/* ---------------------------------------------------------------- Discord */

const inviteCode = () => {
  const code = (env("DISCORD_INVITE") ?? DISCORD_INVITE).replace(/^(https?:\/\/)?(discord\.gg|discord\.com\/invite)\//, "");
  return /^[A-Za-z0-9-]{2,32}$/.test(code) ? code : null;
};

async function fetchDiscord(): Promise<Discord | null> {
  const code = inviteCode();
  if (!code) return null;
  const inv = await getJson(`${DISCORD_API}/invites/${code}?with_counts=true`);
  const guild = (inv.guild ?? {}) as { id?: string; name?: string; icon?: string | null };
  const members = count(inv.approximate_member_count);
  if (!guild.name || members === null) throw new Error("Antwort ohne Mitgliederzahl");
  const icon =
    guild.id && guild.icon && /^\d+$/.test(guild.id) && /^(a_)?[0-9a-f]{32}$/.test(guild.icon)
      ? `${DISCORD_CDN}/icons/${guild.id}/${guild.icon}.png?size=128`
      : undefined;
  return {
    name: guild.name,
    invite: `https://discord.gg/${code}`,
    members,
    online: count(inv.approximate_presence_count) ?? 0,
    image: await image(icon),
  };
}

/* ---------------------------------------------------------------- Zwischenspeicher */

/**
 * Höchstens ein Aufruf pro Zeitfenster fragt bei der Plattform nach, alle anderen bekommen
 * die gespeicherten Zahlen. Bei Fehlern bleiben die alten Zahlen stehen (bis MAX_AGE_DAYS).
 */
async function cached(key: Key, ttlMin: number, load: () => Promise<Cached | null>): Promise<Cached | null> {
  const sql = db();
  const claimed = await sql`
    insert into public.social_cache as c (key, checked_at) values (${key}, now())
    on conflict (key) do update set checked_at = now()
      where c.checked_at < now() - ${ttlMin}::int * interval '1 minute'
    returning key`;

  if (claimed.length) {
    try {
      const fresh = await load();
      if (fresh) {
        await sql`update public.social_cache set data = ${sql.json(fresh)}, fetched_at = now() where key = ${key}`;
        return fresh;
      }
      // nicht eingerichtet → nichts anzeigen
      await sql`update public.social_cache set data = '{}'::jsonb, fetched_at = null where key = ${key}`;
      return null;
    } catch (e) {
      console.error(`${key}: Zahlen konnten nicht geladen werden:`, (e as Error).message);
    }
  }

  const [row] = await sql<{ data: Cached }[]>`
    select data from public.social_cache
    where key = ${key} and fetched_at > now() - ${MAX_AGE_DAYS}::int * interval '1 day'`;
  return row?.data ?? null;
}

/** Bild-Daten nicht in die Antwort packen, nur einen Fingerabdruck (für die Bild-Adresse). */
function publicView(v: Cached | null) {
  if (!v) return null;
  const { image: img, ...rest } = v;
  return { ...rest, image: img?.hash ?? null };
}

/* ---------------------------------------------------------------- HTTP */

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { message: "Method not allowed" });
  if (foreignOrigin(req)) return json(req, 403, { message: "Forbidden" });

  try {
    const img = new URL(req.url).searchParams.get("img");
    if (img !== null) {
      if (img !== "instagram" && img !== "discord") return json(req, 400, { message: "Unknown image" });
      const [row] = await db()<{ data: string | null; type: string | null }[]>`
        select data #>> '{image,data}' as data, data #>> '{image,type}' as type
        from public.social_cache where key = ${img}`;
      if (!row?.data || !row.type) return json(req, 404, { message: "No image" }, "public, max-age=300");
      const bytes = Uint8Array.from(atob(row.data), (c) => c.charCodeAt(0));
      return new Response(bytes, {
        headers: {
          ...cors(req),
          "Content-Type": row.type,
          // Adresse enthält den Fingerabdruck (?v=…) – neues Bild = neue Adresse
          "Cache-Control": "public, max-age=86400",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const [instagram, discord] = await Promise.all([
      cached("instagram", INSTAGRAM_TTL_MIN, fetchInstagram),
      cached("discord", DISCORD_TTL_MIN, fetchDiscord),
    ]);
    return json(req, 200, { instagram: publicView(instagram), discord: publicView(discord) }, "public, max-age=300");
  } catch (e) {
    console.error("social:", e);
    return json(req, 500, { message: "Internal error" });
  }
}
