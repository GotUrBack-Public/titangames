/**
 * Edge Function "public-config": liefert der Website die ÖFFENTLICHEN Zugangsdaten
 * für Supabase Auth (Projekt-URL + Publishable/Anon-Key). Diese Werte sind dafür gemacht,
 * im Browser zu stehen – geschützt wird alles über Row Level Security.
 * So muss kein Schlüssel von Hand in den Code kopiert werden, und ein neuer Schlüssel
 * gilt sofort.
 */

const ALLOWED = new Set(["https://titan-games.de", "https://www.titan-games.de", "http://localhost:3000"]);

function publishableKey(): string | undefined {
  const raw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>;
      const key = keys.default ?? Object.values(keys)[0];
      if (key) return key;
    } catch {
      // ignorieren, Fallback unten
    }
  }
  return Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? undefined;
}

Deno.serve((req) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
    Vary: "Origin",
  };
  if (origin && ALLOWED.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
  }
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "GET") return new Response(JSON.stringify({ message: "Method not allowed" }), { status: 405, headers });

  const url = Deno.env.get("SUPABASE_PUBLIC_URL") ?? Deno.env.get("SUPABASE_URL");
  const key = publishableKey();
  if (!url || !key) return new Response(JSON.stringify({ message: "not configured" }), { status: 503, headers });
  return new Response(JSON.stringify({ url, key }), { status: 200, headers });
});
