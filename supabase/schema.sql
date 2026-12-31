-- LinguaBloom database schema
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run

create table if not exists public.study_records (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date        date not null,                      -- e.g. 2026-08-06
  language    text not null,                      -- "Korean", "French", ...
  minutes     integer not null check (minutes >= 0),
  words       jsonb not null default '[]'::jsonb, -- [{ "language", "word", "meaning" }]
  created_at  timestamptz not null default now()
);

create index if not exists study_records_user_date_idx
  on public.study_records (user_id, date);

create table if not exists public.quiz_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date        date not null,
  language    text not null,
  score       integer not null check (score >= 0),
  total       integer not null check (total > 0 and score <= total),
  created_at  timestamptz not null default now()
);

create index if not exists quiz_results_user_date_idx
  on public.quiz_results (user_id, date);

-- Let logged-in users use this table through the API
-- (newer Supabase projects don't grant this automatically)
-- RLS below still limits each user to their own rows. Logged-out users (anon) get no access.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.study_records to authenticated;
grant select, insert, update, delete on table public.quiz_results to authenticated;

-- Row Level Security: every user can only see and change their own records
alter table public.study_records enable row level security;
alter table public.quiz_results enable row level security;

drop policy if exists "Users can read their own records" on public.study_records;
create policy "Users can read their own records"
  on public.study_records for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own records" on public.study_records;
create policy "Users can add their own records"
  on public.study_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own records" on public.study_records;
create policy "Users can update their own records"
  on public.study_records for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own records" on public.study_records;
create policy "Users can delete their own records"
  on public.study_records for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can read their own quiz results" on public.quiz_results;
create policy "Users can read their own quiz results"
  on public.quiz_results for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own quiz results" on public.quiz_results;
create policy "Users can add their own quiz results"
  on public.quiz_results for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own quiz results" on public.quiz_results;
create policy "Users can update their own quiz results"
  on public.quiz_results for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own quiz results" on public.quiz_results;
create policy "Users can delete their own quiz results"
  on public.quiz_results for delete
  using (auth.uid() = user_id);
