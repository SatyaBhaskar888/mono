-- =====================================================================
-- MONO — database schema for Supabase (PostgreSQL)
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.
-- =====================================================================

create table if not exists public.profiles (
  user_id        uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name   text check (display_name is null or char_length(display_name) <= 60),
  monthly_salary numeric(14,2) check (monthly_salary is null or monthly_salary >= 0),
  salary_day     int check (salary_day is null or salary_day between 1 and 31),
  updated_at     timestamptz not null default now()
);

create table if not exists public.categories (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name           text not null check (char_length(btrim(name)) between 1 and 50),
  kind           text not null default 'expense' check (kind in ('expense','income')),
  color          text not null default '#0E9F91',
  icon           text not null default '◈',
  monthly_budget numeric(14,2) check (monthly_budget is null or monthly_budget >= 0),
  keywords       text[] not null default '{}',
  created_at     timestamptz not null default now()
);
create unique index if not exists categories_user_name_uq on public.categories (user_id, lower(name));

create table if not exists public.credit_cards (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name          text not null check (char_length(btrim(name)) between 1 and 60),
  bank          text,
  last4         text check (last4 is null or last4 ~ '^[0-9]{4}$'),
  credit_limit  numeric(14,2) check (credit_limit is null or credit_limit >= 0),
  statement_day int check (statement_day is null or statement_day between 1 and 31),
  due_day       int check (due_day is null or due_day between 1 and 31),
  color         text not null default '#173A47',
  created_at    timestamptz not null default now()
);

create table if not exists public.transactions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  txn_date       date not null default current_date,
  type           text not null check (type in ('income','expense')),
  amount         numeric(14,2) not null check (amount > 0 and amount < 1000000000),
  description    text not null default '' check (char_length(description) <= 200),
  category_id    uuid references public.categories(id) on delete set null,
  payment_method text not null default 'UPI' check (payment_method in ('UPI','Cash','Debit card','Credit card','Bank transfer','Other')),
  card_id        uuid references public.credit_cards(id) on delete set null,
  notes          text check (notes is null or char_length(notes) <= 500),
  source         text not null default 'manual' check (source in ('manual','chat')),
  created_at     timestamptz not null default now()
);
create index if not exists transactions_user_date_idx on public.transactions (user_id, txn_date);

create table if not exists public.card_payments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id    uuid not null references public.credit_cards(id) on delete cascade,
  amount     numeric(14,2) not null check (amount > 0),
  paid_on    date not null default current_date,
  note       text,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 1 and 150),
  frequency  text not null default 'once' check (frequency in ('daily','monthly','once')),
  due_date   date,
  created_at timestamptz not null default now()
);

create table if not exists public.task_completions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  task_id    uuid not null references public.tasks(id) on delete cascade,
  done_on    date not null default current_date,
  created_at timestamptz not null default now(),
  unique (task_id, done_on)
);

create table if not exists public.goals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title          text not null check (char_length(btrim(title)) between 1 and 150),
  goal_type      text not null check (goal_type in ('money','count','milestone','habit')),
  period         text not null default 'yearly' check (period in ('yearly','monthly')),
  year           int not null check (year between 2000 and 2100),
  month          int check (month between 1 and 12),
  target         numeric(14,2) check (target is null or target > 0),
  unit           text,
  money_source   text check (money_source is null or money_source in ('savings','manual')),
  reward         text,
  reward_claimed boolean not null default false,
  linked_task_id uuid references public.tasks(id) on delete set null,
  parent_goal_id uuid references public.goals(id) on delete set null,
  created_at     timestamptz not null default now(),
  constraint goals_month_matches_period check ((period = 'monthly' and month is not null) or (period = 'yearly' and month is null))
);

create table if not exists public.goal_milestones (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id    uuid not null references public.goals(id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 1 and 150),
  done       boolean not null default false,
  done_at    date,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.goal_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id    uuid not null references public.goals(id) on delete cascade,
  amount     numeric(14,2) not null check (amount <> 0),
  logged_on  date not null default current_date,
  note       text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row Level Security: every user can only see and change their own rows
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profiles','categories','credit_cards','transactions','card_payments','tasks','task_completions','goals','goal_milestones','goal_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- v1.1 Growth tab (same as supabase/growth.sql)
-- ---------------------------------------------------------------------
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
