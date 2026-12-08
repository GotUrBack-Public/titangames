-- Community-Box auf der Startseite: Follower-/Mitgliederzahlen von Instagram und Discord.
-- Beide Tabellen liest und schreibt nur die Edge Function "social" (direkte DB-Verbindung).
-- Die Website selbst kommt hier nicht heran: RLS an, keine Policies, keine Rechte für anon/authenticated.

-- 1. Zwischenspeicher: letzte Zahlen pro Plattform, damit nicht jeder Seitenaufruf Instagram fragt
create table public.social_cache (
  key        text        primary key check (key in ('instagram', 'discord')),
  data       jsonb       not null default '{}'::jsonb,
  -- wann zuletzt versucht wurde zu aktualisieren (auch bei Fehlern, damit nicht ständig neu gefragt wird)
  checked_at timestamptz not null default now(),
  -- wann die Zahlen in data zuletzt erfolgreich geholt wurden
  fetched_at timestamptz
);

comment on table public.social_cache is
  'Follower-/Mitgliederzahlen für die Community-Box (Edge Function social). Wird automatisch gefüllt.';

-- 2. Instagram-Zugangsschlüssel: Der Schlüssel aus dem Secret INSTAGRAM_ACCESS_TOKEN läuft nach 60 Tagen ab.
--    Die Funktion verlängert ihn automatisch und merkt sich den neuen hier.
create table public.social_tokens (
  provider     text        primary key check (provider in ('instagram')),
  token        text        not null,
  -- Fingerabdruck des Secrets, aus dem der Schlüssel stammt: neues Secret → neuer Start
  seed_hash    text        not null,
  refreshed_at timestamptz not null default now()
);

comment on table public.social_tokens is
  'Automatisch verlängerter Instagram-Schlüssel (Edge Function social). Geheim – nicht weitergeben.';

alter table public.social_cache enable row level security;
alter table public.social_tokens enable row level security;
revoke all on table public.social_cache, public.social_tokens from anon, authenticated;
