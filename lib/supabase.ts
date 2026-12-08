"use client";

/**
 * Supabase im Browser – nur für Benutzerkonten (Anmeldung, Bibliothek).
 *
 * Die öffentlichen Zugangsdaten (Projekt-URL + Publishable Key) holt die Seite beim ersten
 * Bedarf von der Edge Function "public-config". Zum lokalen Testen können sie auch über
 * NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_KEY gesetzt werden.
 * Die Bibliothek wird erst geladen, wenn sie gebraucht wird (Kontoseiten) – alle anderen
 * Seiten bleiben schlank.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { site } from "./site";

let clientPromise: Promise<SupabaseClient | null> | null = null;

async function loadConfig(): Promise<{ url: string; key: string } | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_KEY;
  if (url && key) return { url, key };
  try {
    const res = await fetch(site.publicConfigEndpoint);
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string; key?: string };
    return data.url && data.key ? { url: data.url, key: data.key } : null;
  } catch {
    return null;
  }
}

/** Supabase-Client oder null, wenn der Server gerade nicht erreichbar ist. */
export function getSupabase(): Promise<SupabaseClient | null> {
  clientPromise ??= (async () => {
    const cfg = await loadConfig();
    if (!cfg) {
      clientPromise = null; // beim nächsten Versuch erneut probieren
      return null;
    }
    const { createClient } = await import("@supabase/supabase-js");
    return createClient(cfg.url, cfg.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
    });
  })();
  return clientPromise;
}

/**
 * Schnelle Prüfung ohne Netzwerk und ohne Supabase-Bibliothek: Liegt im Browser
 * eine gespeicherte Anmeldung? (für den Konto-Button in der Kopfzeile)
 */
export function hasStoredSession(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /^sb-.+-auth-token$/.test(k)) return true;
    }
  } catch {
    // localStorage gesperrt
  }
  return false;
}
