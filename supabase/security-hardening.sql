-- Alpha Mark: security hardening. Run once AFTER setup.sql, and only after the updated
-- /mark/ panel is live: from this point the panel's data opens only with two-step verification.
-- No row in requests, site_content or admins is changed or deleted. Safe to run again.
begin;

-- 1) A private schema the public API cannot reach -----------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 2) Team access: member + two-step verified (aal2) + session still open and under 12 hours
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2'
     and exists (select 1 from public.admins a where a.user_id = auth.uid())
     and exists (select 1 from auth.sessions s
                  where s.id = nullif(auth.jwt()->>'session_id', '')::uuid
                    and s.user_id = auth.uid()
                    and s.created_at > now() - interval '12 hours');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 3) Request form: cap the free-text list, and a limit that a forged header cannot bypass
alter table public.requests drop constraint if exists requests_services_length;
alter table public.requests add constraint requests_services_length
  check (char_length(array_to_string(services, ',')) <= 1200);

create table if not exists private.settings (key text primary key, value text not null);
insert into private.settings (key, value)
values ('ip_salt', encode(extensions.gen_random_bytes(32), 'hex')) on conflict (key) do nothing;

create index if not exists requests_created_at on public.requests (created_at);

create or replace function public.requests_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare hd json; raw text; ip text; salt text; mine int; everyone int;
begin
  hd := nullif(current_setting('request.headers', true), '')::json;
  -- cf-connecting-ip is written by Cloudflare. In x-forwarded-for only the LAST entry is not client-supplied.
  raw := trim(coalesce(nullif(hd->>'cf-connecting-ip', ''), split_part(coalesce(hd->>'x-forwarded-for', ''), ',', -1)));
  begin -- one IPv6 visitor owns a whole /64
    ip := case when family(raw::inet) = 6 then network(set_masklen(raw::inet, 64))::text else host(raw::inet) end;
  exception when others then ip := 'unknown';
  end;
  select value into salt from private.settings where key = 'ip_salt';
  new.ip_hash := encode(extensions.digest(ip || salt, 'sha256'), 'hex');
  perform pg_advisory_xact_lock(727001); -- count and insert one at a time
  select count(*) filter (where ip_hash = new.ip_hash), count(*) into mine, everyone
    from public.requests where created_at > now() - interval '10 minutes';
  if mine >= 5 or everyone >= 60 then raise exception 'rate_limited'; end if;
  return new;
end $$;
revoke all on function public.requests_rate_limit() from public, anon, authenticated;

-- 4) Change log: who changed what, with the previous site content so it can be restored
create table if not exists private.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid, action text not null, tbl text not null, row_key text,
  old_value jsonb
);
create or replace function private.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
        n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
        r jsonb := coalesce(n, o);
begin
  insert into private.audit_log (actor, action, tbl, row_key, old_value)
  values (auth.uid(), tg_op, tg_table_name, coalesce(r->>'key', r->>'id', r->>'user_id'),
    -- client requests hold personal data: keep only the status, never the contents
    case tg_table_name when 'site_content' then o->'value'
                       when 'requests' then jsonb_build_object('status', o->>'status') end);
  return null;
end $$;
revoke all on function private.audit() from public, anon, authenticated;
revoke all on all tables in schema private from public, anon, authenticated;

drop trigger if exists audit on public.site_content;
create trigger audit after insert or update or delete on public.site_content for each row execute function private.audit();
drop trigger if exists audit on public.requests;
create trigger audit after update or delete on public.requests for each row execute function private.audit();
drop trigger if exists audit on public.admins;
create trigger audit after insert or update or delete on public.admins for each row execute function private.audit();

-- 5) Remove privileges the site never uses (RLS does not cover TRUNCATE)
revoke truncate, references, trigger, maintain on public.site_content, public.requests, public.admins from anon, authenticated;
revoke all on public.admins from anon;
alter default privileges in schema public revoke truncate, references, trigger, maintain on tables from anon, authenticated;

commit;
