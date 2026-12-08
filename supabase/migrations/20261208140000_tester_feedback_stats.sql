-- Tester-Interesse, Feedback-Formular, Statistik für das Dashboard

-- 1. Vorregistrierte können sich zusätzlich als Alpha-/Beta-Tester melden
alter table public.preregistrations
  add column wants_testing boolean not null default false;

-- 2. Rate-Limit gilt getrennt für Vorregistrierung und Feedback
alter table public.preregistration_attempts
  add column scope text not null default 'prereg' check (scope in ('prereg', 'feedback'));
create index preregistration_attempts_scope_idx on public.preregistration_attempts (scope, created_at);

-- 3. Feedback, Ideen und Fehlermeldungen von der Website
create table public.feedback (
  id         bigint generated always as identity primary key,
  kind       text        not null check (kind in ('feedback', 'idea', 'bug', 'other')),
  game       text        check (game is null or game ~ '^[a-z0-9-]{1,64}$'),
  message    text        not null check (char_length(message) between 10 and 5000),
  email      text        check (email is null or (char_length(email) <= 254 and email = lower(email))),
  lang       text        not null default 'de' check (lang in ('de', 'en')),
  page       text        check (page is null or char_length(page) <= 200),
  -- in Supabase von Hand setzen, sobald das Feedback bearbeitet ist
  handled_at timestamptz,
  note       text,
  created_at timestamptz not null default now()
);

create index feedback_created_idx on public.feedback (created_at desc);

comment on table public.feedback is
  'Feedback von der Website. Wird zusätzlich an info@titan-games.de geschickt. Einträge werden nach 12 Monaten gelöscht.';

alter table public.feedback enable row level security;
revoke all on table public.feedback from anon, authenticated;

-- 4. Übersicht für das Supabase-Dashboard (Table Editor → preregistration_stats)
create view public.preregistration_stats
with (security_invoker = true) as
select
  game,
  count(*) filter (where confirmed_at is not null)                                     as bestaetigt,
  count(*) filter (where confirmed_at is null)                                         as unbestaetigt,
  count(*) filter (where confirmed_at is not null and wants_testing)                   as tester,
  count(*) filter (where confirmed_at is not null and lang = 'de')                     as deutsch,
  count(*) filter (where confirmed_at is not null and lang = 'en')                     as englisch,
  count(*) filter (where confirmed_at > now() - interval '7 days')                     as neu_7_tage,
  count(*) filter (where confirmed_at > now() - interval '30 days')                    as neu_30_tage
from public.preregistrations
group by game;

comment on view public.preregistration_stats is 'Vorregistrierungen pro Spiel (nur zum Ansehen im Dashboard).';

revoke all on table public.preregistration_stats from anon, authenticated;
