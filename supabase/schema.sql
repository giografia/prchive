create table public.exercises (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  position bigint generated always as identity,
  name text not null,
  unilateral boolean not null default false,
  bodyweight boolean not null default false,
  primary key (user_id, id)
);

create table public.sessions (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  position bigint generated always as identity,
  date date not null,
  weekday text,
  entries jsonb not null,
  primary key (user_id, id)
);

create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  unit text not null default 'kg',
  split jsonb,
  subscription jsonb
);

alter table public.exercises enable row level security;
alter table public.sessions enable row level security;
alter table public.settings enable row level security;

create policy "own rows" on public.exercises for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.sessions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.settings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.exercises, public.sessions, public.settings from anon;
grant select, insert, update, delete
  on public.exercises, public.sessions, public.settings to authenticated;