-- One row per payment. Only the server writes here; a player can read their own rows.
create table public.pass_purchases (
  payment_intent text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  season text not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.pass_purchases (user_id, season);
alter table public.pass_purchases enable row level security;
revoke all on public.pass_purchases from anon, authenticated;
grant select on public.pass_purchases to authenticated;
grant all on public.pass_purchases to service_role;
create policy "read own purchases" on public.pass_purchases
  for select to authenticated using ((select auth.uid()) = user_id);

-- The saved game, one per player.
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select, insert, update on public.saves to authenticated;
grant all on public.saves to service_role;
create policy "read own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "create own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own save" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
