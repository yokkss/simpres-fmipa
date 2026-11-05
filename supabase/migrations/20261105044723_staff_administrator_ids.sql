-- Apply atomically with READ COMMITTED. Existing staff need a reviewed backfill;
-- never guess IDs or silently change existing staff accounts.
do $$ begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Migrasi memerlukan READ COMMITTED';
  end if;
end $$;
lock table public.staff_roles in share row exclusive mode;
do $$ begin
  if exists (select 1 from public.staff_roles) then
    raise exception 'Staf sudah ada; tinjau rencana pengisian ID sebelum migrasi';
  end if;
end $$;

-- ASCII only, lower-case, outer ASCII spaces removed; inner whitespace rejected.
create function simpres_private.normalize_administrator_id(p_id text) returns text
language sql immutable strict set search_path = '' as $$
  select pg_catalog.lower(pg_catalog.btrim(p_id, ' ') collate "C");
$$;
revoke all on function simpres_private.normalize_administrator_id(text) from public, anon, authenticated, service_role;

create table simpres_private.staff_administrator_ids (
  user_id uuid primary key references public.staff_roles(user_id) on delete restrict,
  administrator_id text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (administrator_id = simpres_private.normalize_administrator_id(administrator_id)
     and administrator_id ~ '^[a-z0-9._-]{3,32}$')
);
create table simpres_private.staff_administrator_id_events (
  id bigint generated always as identity primary key,
  target_user_id uuid not null references public.staff_roles(user_id) on delete restrict,
  actor_id uuid references public.profiles(user_id) on delete restrict,
  old_id text, new_id text not null,
  actor_kind text not null check (actor_kind in ('admin', 'bootstrap_operator')),
  created_at timestamptz not null default now()
);
alter table simpres_private.staff_administrator_ids enable row level security;
alter table simpres_private.staff_administrator_id_events enable row level security;
revoke all on simpres_private.staff_administrator_ids, simpres_private.staff_administrator_id_events from public, anon, authenticated, service_role;
-- No direct table access for clients or service_role; lookup uses the server-only RPC.

create function simpres_private.audit_staff_administrator_id() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or old.administrator_id is distinct from new.administrator_id then
    insert into simpres_private.staff_administrator_id_events(target_user_id,actor_id,old_id,new_id,actor_kind)
    values (new.user_id, auth.uid(), case when tg_op = 'UPDATE' then old.administrator_id else null end,
      new.administrator_id, case when auth.uid() is null then 'bootstrap_operator' else 'admin' end);
  end if;
  return new;
end $$;
revoke all on function simpres_private.audit_staff_administrator_id() from public, anon, authenticated, service_role;
create trigger audit_staff_administrator_id after insert or update of administrator_id
on simpres_private.staff_administrator_ids for each row execute function simpres_private.audit_staff_administrator_id();

-- Deferred checks allow staff role and ID to be created in a single transaction,
-- while preventing an ID-less staff account at commit, including inactive staff.
create function simpres_private.require_staff_administrator_id() returns trigger
language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if tg_table_name = 'staff_roles' then target := new.user_id; else target := old.user_id; end if;
  if exists (select 1 from public.staff_roles s where s.user_id = target)
     and not exists (select 1 from simpres_private.staff_administrator_ids i where i.user_id = target) then
    raise exception 'Setiap akun staf harus memiliki ID Administrator';
  end if;
  return null;
end $$;
revoke all on function simpres_private.require_staff_administrator_id() from public, anon, authenticated, service_role;
create constraint trigger staff_requires_administrator_id after insert or update of user_id on public.staff_roles
deferrable initially deferred for each row execute function simpres_private.require_staff_administrator_id();
create constraint trigger administrator_id_required_after_removal after delete or update of user_id on simpres_private.staff_administrator_ids
deferrable initially deferred for each row execute function simpres_private.require_staff_administrator_id();

-- Create a staff role and its ID together. Existing role RPC remains responsible
-- for role rules and last-admin protection, using the same transaction lock.
create function public.create_staff_with_administrator_id(p_user_id uuid, p_role text, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare normalized text := simpres_private.normalize_administrator_id(p_id);
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if p_user_id is null or p_user_id = auth.uid() or p_role is null or p_role not in ('admin','petugas') then raise exception 'Data staf tidak valid'; end if;
  if normalized is null or normalized !~ '^[a-z0-9._-]{3,32}$' then raise exception 'ID Administrator tidak valid'; end if;
  if exists (select 1 from public.staff_roles s where s.user_id = p_user_id) then raise exception 'Akun staf sudah ada'; end if;
  perform public.set_staff_role(p_user_id, p_role, true);
  insert into simpres_private.staff_administrator_ids(user_id,administrator_id) values (p_user_id,normalized);
end $$;

create function public.set_staff_administrator_id(p_user_id uuid, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare normalized text := simpres_private.normalize_administrator_id(p_id);
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if normalized is null or normalized !~ '^[a-z0-9._-]{3,32}$' then raise exception 'ID Administrator tidak valid'; end if;
  update simpres_private.staff_administrator_ids set administrator_id = normalized, updated_at = now() where user_id = p_user_id;
  if not found then raise exception 'Akun staf tidak ditemukan'; end if;
end $$;
-- Only the trusted login service may resolve an ID. Do not expose the UUID,
-- email, existence, or differing errors to unauthenticated callers.
create function public.server_find_staff_by_administrator_id(p_id text) returns uuid
language sql stable security definer set search_path = '' as $$
  select i.user_id from simpres_private.staff_administrator_ids i
  join public.staff_roles s on s.user_id = i.user_id and s.active
  join auth.users u on u.id = i.user_id and u.email_confirmed_at is not null
  where i.administrator_id = simpres_private.normalize_administrator_id(p_id)
    and s.role in ('admin','petugas');
$$;
revoke all on function public.create_staff_with_administrator_id(uuid,text,text), public.set_staff_administrator_id(uuid,text) from public, anon, authenticated;
grant execute on function public.create_staff_with_administrator_id(uuid,text,text), public.set_staff_administrator_id(uuid,text) to authenticated;
revoke all on function public.server_find_staff_by_administrator_id(text) from public, anon, authenticated, service_role;
grant execute on function public.server_find_staff_by_administrator_id(text) to service_role;
