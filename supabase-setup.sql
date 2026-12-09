-- Ruth's birthday site: run this once in Supabase (SQL Editor → New query → paste → Run).
-- It creates three tables. Visitors can add rows and read them, but can't edit or delete anything.
-- You can delete a rude wish any time in Table Editor.

create table if not exists public.wishes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  text text not null check (char_length(text) between 1 and 400),
  mem text check (mem is null or char_length(mem) <= 400),
  created_at timestamptz not null default now()
);

create table if not exists public.leaderboard (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 24),
  score int not null check (score between 0 and 10),
  created_at timestamptz not null default now()
);

create table if not exists public.prayers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now()
);

alter table public.wishes enable row level security;
alter table public.leaderboard enable row level security;
alter table public.prayers enable row level security;

create policy "anyone can read wishes" on public.wishes for select to anon using (true);
create policy "anyone can add a wish" on public.wishes for insert to anon with check (true);
create policy "anyone can read the board" on public.leaderboard for select to anon using (true);
create policy "anyone can add a score" on public.leaderboard for insert to anon with check (true);
create policy "anyone can read prayers" on public.prayers for select to anon using (true);
create policy "anyone can add a prayer" on public.prayers for insert to anon with check (true);

grant select, insert on public.wishes, public.leaderboard, public.prayers to anon;
