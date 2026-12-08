-- Vorregistrierungen für Spiele (Double-Opt-in)
--
-- Zugriff nur über die Edge Function "preregister" (direkte Datenbankverbindung).
-- Die öffentliche API (anon / authenticated) hat keinerlei Zugriff:
-- RLS ist aktiv, es gibt keine Policies und alle Rechte sind entzogen.

create table public.preregistrations (
  id                 bigint generated always as identity primary key,
  email              text        not null check (char_length(email) between 3 and 254 and email = lower(email)),
  game               text        not null check (game ~ '^[a-z0-9-]{1,64}$'),
  lang               text        not null default 'de' check (lang in ('de', 'en')),
  source             text        not null default 'website' check (char_length(source) <= 32),
  -- Zeitpunkt der Einwilligung (Formular abgeschickt, Haken gesetzt)
  consent_at         timestamptz not null default now(),
  -- SHA-256 des Bestätigungs-Tokens; der Token selbst steht nur in der Mail
  confirm_token_hash text        not null,
  confirm_sent_at    timestamptz not null default now(),
  -- gesetzt, sobald der Link in der Bestätigungs-Mail geklickt wurde
  confirmed_at       timestamptz,
  -- steht in jeder Mail im Abmelde-Link; erlaubt nur das Löschen des Eintrags
  unsubscribe_token  uuid        not null default gen_random_uuid() unique,
  created_at         timestamptz not null default now(),
  unique (email, game)
);

create index preregistrations_confirm_token_idx on public.preregistrations (confirm_token_hash);
create index preregistrations_unconfirmed_idx on public.preregistrations (created_at) where confirmed_at is null;

comment on table public.preregistrations is
  'Vorregistrierungen (Double-Opt-in). Bestätigt = confirmed_at gesetzt. Unbestätigte Einträge werden nach 7 Tagen gelöscht.';

-- Missbrauchsschutz: gehashte IP-Adressen der letzten 24 Stunden
create table public.preregistration_attempts (
  id         bigint generated always as identity primary key,
  ip_hash    text        not null,
  created_at timestamptz not null default now()
);

create index preregistration_attempts_ip_idx on public.preregistration_attempts (ip_hash, created_at);

comment on table public.preregistration_attempts is
  'Rate-Limit für die Vorregistrierung. Enthält nur Hashes, Einträge werden nach 24 Stunden gelöscht.';

alter table public.preregistrations enable row level security;
alter table public.preregistration_attempts enable row level security;

revoke all on table public.preregistrations from anon, authenticated;
revoke all on table public.preregistration_attempts from anon, authenticated;
