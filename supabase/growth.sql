-- =====================================================================
-- MONO v1.1 — Growth tab tables (study plan, fitness, habits)
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once. Does NOT change or delete any existing data.
-- =====================================================================

create table if not exists public.growth_settings (
  user_id       uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  study_start   date not null default '2027-01-01',
  fit_end       date not null default '2027-03-18',
  fit_mode      text not null default 'gym' check (fit_mode in ('gym','home','cali')),
  custom_habits text[] not null default '{}',
  updated_at    timestamptz not null default now(),
  constraint growth_settings_dates check (fit_end > study_start)
);

create table if not exists public.growth_days (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day        date not null,
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint growth_days_user_day_uq unique (user_id, day)
);

-- Row Level Security: every user can only see and change their own rows
do $$
declare t text;
begin
  foreach t in array array['growth_settings','growth_days']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- Done. You should see "Success. No rows returned".
