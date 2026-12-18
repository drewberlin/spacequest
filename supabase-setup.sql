-- SpaceQuest: one-time setup for syncing the two consoles.
-- Paste all of this into Supabase: SQL Editor > New query > Run.

create table if not exists public.ships (
  code text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists public.items (
  id text primary key,
  ship text not null,
  kind text not null,              -- sample, log or comm
  data jsonb not null default '{}'::jsonb,
  file text,                       -- path of the photo or recording in storage
  deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);
create index if not exists items_ship on public.items (ship);

-- The app has no logins: the consoles use the publishable key, which acts as the "anon" role.
alter table public.ships enable row level security;
alter table public.items enable row level security;
drop policy if exists "spacequest ships" on public.ships;
create policy "spacequest ships" on public.ships for all to anon using (true) with check (true);
drop policy if exists "spacequest items" on public.items;
create policy "spacequest items" on public.items for all to anon using (true) with check (true);

-- Live updates between the consoles.
alter publication supabase_realtime add table public.ships, public.items;

-- Private storage for photos and voice recordings.
insert into storage.buckets (id, name, public) values ('spacequest', 'spacequest', false)
on conflict (id) do nothing;
drop policy if exists "spacequest media read" on storage.objects;
create policy "spacequest media read" on storage.objects for select to anon using (bucket_id = 'spacequest');
drop policy if exists "spacequest media write" on storage.objects;
create policy "spacequest media write" on storage.objects for insert to anon with check (bucket_id = 'spacequest');
drop policy if exists "spacequest media update" on storage.objects;
create policy "spacequest media update" on storage.objects for update to anon using (bucket_id = 'spacequest');
drop policy if exists "spacequest media delete" on storage.objects;
create policy "spacequest media delete" on storage.objects for delete to anon using (bucket_id = 'spacequest');
