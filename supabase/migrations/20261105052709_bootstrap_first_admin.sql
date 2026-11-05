-- Operator-only bootstrap foundation; does not create Auth users or credentials.
create table simpres_private.admin_bootstrap_events (
  id bigint generated always as identity primary key,
  target_user_id uuid not null references public.profiles(user_id) on delete restrict,
  operator_db_role text not null,
  authorization_reference text not null check (length(trim(authorization_reference)) between 3 and 200),
  created_at timestamptz not null default now()
);
alter table simpres_private.admin_bootstrap_events enable row level security;
revoke all on simpres_private.admin_bootstrap_events from public, anon, authenticated, service_role;

-- SECURITY INVOKER: only the owner or an explicitly authorized DB operator
-- with the required underlying table privileges may call this private function.
-- No application role or service_role is granted execution.
create function simpres_private.bootstrap_first_admin(
  p_user_id uuid, p_full_name text, p_administrator_id text, p_authorization_reference text
) returns void language plpgsql security invoker set search_path = '' as $$
declare normalized_id text := simpres_private.normalize_administrator_id(p_administrator_id);
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Bootstrap memerlukan READ COMMITTED';
  end if;
  if auth.uid() is not null then raise exception 'Bootstrap hanya untuk sesi operator'; end if;
  if p_user_id is null or p_full_name is null or length(trim(p_full_name)) not between 1 and 200
     or p_authorization_reference is null or length(trim(p_authorization_reference)) not between 3 and 200
     or normalized_id is null or normalized_id !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'Data bootstrap tidak valid';
  end if;

  -- Same global lock as set_staff_role and the ID management RPCs.
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if exists (select 1 from public.staff_roles s where s.role = 'admin' and s.active) then
    raise exception 'Admin aktif sudah ada';
  end if;
  -- Lock Auth identity so confirmation/email cannot change during bootstrap.
  perform 1 from auth.users u where u.id = p_user_id and u.email is not null
    and length(trim(u.email)) > 0 and u.email_confirmed_at is not null for update;
  if not found then raise exception 'Akun tidak ada atau email belum terverifikasi'; end if;
  if exists (select 1 from public.student_profiles s where s.user_id = p_user_id) then
    raise exception 'Akun mahasiswa tidak dapat menjadi staf';
  end if;
  if exists (select 1 from public.staff_roles s where s.user_id = p_user_id) then
    raise exception 'Akun sudah memiliki peran staf; perlu peninjauan operator';
  end if;

  -- Preserve an existing profile exactly; never overwrite its name.
  insert into public.profiles(user_id, full_name) values (p_user_id, trim(p_full_name))
    on conflict (user_id) do nothing;
  insert into public.staff_roles(user_id, role, active) values (p_user_id, 'admin', true);
  insert into simpres_private.staff_administrator_ids(user_id, administrator_id) values (p_user_id, normalized_id);
  insert into simpres_private.admin_bootstrap_events(target_user_id,operator_db_role,authorization_reference)
    values (p_user_id, session_user::text, trim(p_authorization_reference));
end;
$$;
revoke all on function simpres_private.bootstrap_first_admin(uuid,text,text,text) from public, anon, authenticated, service_role;
