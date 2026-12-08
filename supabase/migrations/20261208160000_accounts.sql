-- Benutzerkonten: Profil, Bibliothek (Spiele im Besitz), Vorregistrierung aus dem Konto
--
-- Anmeldung selbst übernimmt Supabase Auth (Tabelle auth.users).
-- Alles hier ist per RLS auf das eigene Konto beschränkt.

-- 1. Profil – wird beim Registrieren automatisch angelegt
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 2 and 40),
  lang         text not null default 'de' check (lang in ('de', 'en')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Eigenes Profil lesen" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Eigenes Profil ändern" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, lang) on table public.profiles to authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, lang, display_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'lang' = 'en' then 'en' else 'de' end,
    nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 40), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Bibliothek: welche Spiele ein Konto besitzt bzw. freigeschaltet hat
--    (Kauf, Tester-Zugang, Geschenk). Einträge legt das Studio im Dashboard an –
--    später auch automatisch der Zahlungsanbieter.
create table public.entitlements (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  game       text not null check (game ~ '^[a-z0-9-]{1,64}$'),
  kind       text not null default 'purchase' check (kind in ('purchase', 'tester', 'gift', 'free')),
  note       text,
  created_at timestamptz not null default now(),
  unique (user_id, game)
);

create index entitlements_user_idx on public.entitlements (user_id);

comment on table public.entitlements is
  'Spiele im Besitz eines Kontos. kind: purchase (gekauft), tester (Alpha/Beta-Zugang), gift (geschenkt), free.';

alter table public.entitlements enable row level security;

create policy "Eigene Spiele lesen" on public.entitlements
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on table public.entitlements from anon;
revoke all on table public.entitlements from authenticated;
grant select on table public.entitlements to authenticated;

-- 3. Vorregistrierungen des eigenen Kontos (verknüpft über die bestätigte E-Mail-Adresse)

-- E-Mail des angemeldeten Kontos – nur, wenn Supabase sie bestätigt hat
create function public.current_verified_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(u.email)
  from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null
$$;

revoke all on function public.current_verified_email() from public, anon;

create function public.my_preregistrations()
returns table (game text, confirmed boolean, wants_testing boolean, since timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.game, p.confirmed_at is not null, p.wants_testing, coalesce(p.confirmed_at, p.created_at)
  from public.preregistrations p
  where p.email = public.current_verified_email()
  order by p.created_at
$$;

-- Vorregistrieren mit einem Klick aus dem Konto. Die E-Mail ist durch Supabase bereits
-- bestätigt, deshalb gilt die Anmeldung sofort (kein zweiter Bestätigungslink nötig).
create function public.preregister_me(p_game text, p_tester boolean default false, p_lang text default 'de')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := public.current_verified_email();
begin
  if v_email is null then
    raise exception 'E-Mail-Adresse nicht bestätigt' using errcode = '42501';
  end if;
  if p_game !~ '^[a-z0-9-]{1,64}$' then
    raise exception 'Ungültiges Spiel' using errcode = '22023';
  end if;
  insert into public.preregistrations (email, game, lang, source, confirm_token_hash, confirmed_at, wants_testing)
  values (
    v_email, p_game, case when p_lang = 'en' then 'en' else 'de' end, 'account',
    encode(extensions.gen_random_bytes(32), 'hex'), now(), coalesce(p_tester, false)
  )
  on conflict (email, game) do update
    set confirmed_at = coalesce(public.preregistrations.confirmed_at, now()),
        consent_at = now(),
        wants_testing = coalesce(p_tester, public.preregistrations.wants_testing);
end;
$$;

create function public.unpreregister_me(p_game text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.preregistrations
  where email = public.current_verified_email() and game = p_game
$$;

-- 4. Konto selbst löschen – mit Profil, Bibliothek und allen Vorregistrierungen dieser Adresse
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  delete from public.preregistrations where email = public.current_verified_email();
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.my_preregistrations() from public, anon;
revoke all on function public.preregister_me(text, boolean, text) from public, anon;
revoke all on function public.unpreregister_me(text) from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.my_preregistrations() to authenticated;
grant execute on function public.preregister_me(text, boolean, text) to authenticated;
grant execute on function public.unpreregister_me(text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- 5. Aufräumen (täglich, wie in der Datenschutzerklärung beschrieben):
--    - Anmelde-Protokolle von Supabase Auth (enthalten IP-Adressen) nach 30 Tagen
--    - Konten, deren E-Mail-Adresse nach 7 Tagen nicht bestätigt wurde
create extension if not exists pg_cron with schema pg_catalog;

create function public.cleanup_accounts()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.audit_log_entries where created_at < now() - interval '30 days';
  delete from auth.users
  where email_confirmed_at is null
    and created_at < now() - interval '7 days';
end;
$$;

revoke all on function public.cleanup_accounts() from public, anon, authenticated;

select cron.schedule('titan-cleanup-accounts', '23 3 * * *', 'select public.cleanup_accounts()');
