-- Alpha Mark Agency: database setup for the team panel (/mark/)
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

-- 1) Team members allowed into the panel ------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- 2) Site content: one row per block (texts, services, goals, clients, works, steps, values)
create table if not exists public.site_content (
  key text primary key check (key in ('texts','services','goals','clients','works','steps','values')),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.site_content enable row level security;

drop policy if exists "anyone reads content" on public.site_content;
create policy "anyone reads content" on public.site_content
  for select to anon, authenticated using (true);
drop policy if exists "team writes content" on public.site_content;
create policy "team writes content" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3) Client requests from «ابدأ مشروعك» --------------------------------------
create table if not exists public.requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  org text check (char_length(org) <= 160),
  contact text not null check (char_length(contact) between 3 and 160),
  city text check (char_length(city) <= 80),
  timeline text check (char_length(timeline) <= 40),
  goal text check (char_length(goal) <= 2000),
  services text[] not null default '{}' check (cardinality(services) <= 20),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  notes text check (char_length(notes) <= 4000),
  ip_hash text
);
alter table public.requests enable row level security;

drop policy if exists "public sends requests" on public.requests;
create policy "public sends requests" on public.requests
  for insert to anon, authenticated
  with check (status = 'new' and notes is null);
drop policy if exists "team reads requests" on public.requests;
create policy "team reads requests" on public.requests
  for select to authenticated using (public.is_admin());
drop policy if exists "team updates requests" on public.requests;
create policy "team updates requests" on public.requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "team deletes requests" on public.requests;
create policy "team deletes requests" on public.requests
  for delete to authenticated using (public.is_admin());

-- Spam guard: at most 5 requests per visitor (hashed IP) every 10 minutes
create or replace function public.requests_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare ip text; n int;
begin
  ip := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1);
  new.ip_hash := encode(extensions.digest(ip || 'am-salt', 'sha256'), 'hex');
  select count(*) into n from public.requests
    where ip_hash = new.ip_hash and created_at > now() - interval '10 minutes';
  if n >= 5 then raise exception 'rate_limited'; end if;
  return new;
end $$;
drop trigger if exists requests_rate_limit on public.requests;
create trigger requests_rate_limit before insert on public.requests
  for each row execute function public.requests_rate_limit();

-- 4) Image storage (logos, works, hero images) --------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

drop policy if exists "team uploads media" on storage.objects;
create policy "team uploads media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "team updates media" on storage.objects;
create policy "team updates media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "team deletes media" on storage.objects;
create policy "team deletes media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- 5) Table privileges (new Supabase projects do not grant these by default) ----
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant insert (name, org, contact, city, timeline, goal, services) on public.requests to anon, authenticated;
grant select, update, delete on public.requests to authenticated;
grant select on public.admins to authenticated;
-- the rate-limit function runs only as a trigger, never as an API call
revoke all on function public.requests_rate_limit() from public, anon, authenticated;

-- 6) After creating each team member in Authentication > Users, add them here:
-- insert into public.admins (user_id) select id from auth.users where email = 'name@example.com';
