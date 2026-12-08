-- "Kelola Pengguna": Super Admin can block (nonaktifkan) and unblock any
-- account. Students and staff stay separate accounts (see
-- 20261105041810_separate_student_staff_accounts.sql), so the UI no longer
-- offers "Jadikan Staf".

-- A blocked account loses data access immediately, not only after its
-- current access token expires.
create or replace function simpres_private.verified_user()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until <= now())
  );
$function$;

-- The account list now reports block status and the total number of matches.
drop function if exists public.admin_list_accounts(text);
create function public.admin_list_accounts(p_query text default '')
returns table (
  user_id uuid,
  email text,
  full_name text,
  nim text,
  program_study text,
  email_confirmed boolean,
  blocked boolean,
  staff_role text,
  staff_active boolean,
  administrator_id text,
  created_at timestamptz,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_query text := '%' || replace(replace(replace(coalesce(trim(p_query), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  return query
    select u.id, u.email::text, p.full_name, s.nim, s.program_study,
      u.email_confirmed_at is not null,
      u.banned_until is not null and u.banned_until > now(),
      r.role, r.active, a.administrator_id, u.created_at,
      count(*) over ()
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    left join public.student_profiles s on s.user_id = u.id
    left join public.staff_roles r on r.user_id = u.id
    left join simpres_private.staff_administrator_ids a on a.user_id = u.id
    where u.email ilike v_query or p.full_name ilike v_query or s.nim ilike v_query
    order by (r.user_id is null), u.created_at desc
    limit 50;
end;
$function$;

-- Block or unblock an account (Super Admin only). Blocking ends its sessions.
create or replace function public.admin_set_account_blocked(p_user_id uuid, p_blocked boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if p_user_id is null or p_blocked is null then raise exception 'Data akun tidak valid'; end if;
  if p_user_id = auth.uid() then raise exception 'Tidak dapat menonaktifkan akun sendiri'; end if;
  if not exists (select 1 from auth.users where id = p_user_id) then raise exception 'Akun tidak ditemukan'; end if;

  if p_blocked
     and exists (select 1 from public.staff_roles where user_id = p_user_id and role = 'admin' and active)
     and not exists (
       select 1 from public.staff_roles r join auth.users u on u.id = r.user_id
       where r.role = 'admin' and r.active and r.user_id <> p_user_id
         and u.email_confirmed_at is not null
         and (u.banned_until is null or u.banned_until <= now())
     ) then
    raise exception 'Super Admin aktif terakhir tidak dapat dinonaktifkan';
  end if;

  update auth.users
    set banned_until = case when p_blocked then now() + interval '100 years' else null end,
        updated_at = now()
    where id = p_user_id;
  if p_blocked then
    delete from auth.sessions where user_id = p_user_id;
  end if;
end;
$function$;

-- Take the staff lock before reading staff rows (concurrent Super Admins).
create or replace function public.admin_make_staff(p_user_id uuid, p_administrator_id text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_id text := simpres_private.normalize_administrator_id(p_administrator_id);
  v_role public.staff_roles%rowtype;
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if v_id is null or v_id !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'ID login harus 3-32 karakter: huruf kecil, angka, titik, strip, atau garis bawah';
  end if;
  if p_user_id = auth.uid() then raise exception 'Tidak dapat mengubah peran akun sendiri'; end if;
  if exists (select 1 from public.student_profiles where user_id = p_user_id) then
    raise exception 'Akun mahasiswa tidak dapat dijadikan staf. Buat akun staf terpisah';
  end if;
  if exists (select 1 from simpres_private.staff_administrator_ids a where a.administrator_id = v_id and a.user_id <> p_user_id) then
    raise exception 'ID login sudah dipakai akun lain';
  end if;

  select * into v_role from public.staff_roles where user_id = p_user_id;
  if not found then
    perform public.create_staff_with_administrator_id(p_user_id, 'petugas', v_id);
    return;
  end if;
  if v_role.active then raise exception 'Akun ini sudah menjadi staf aktif'; end if;

  perform public.set_staff_role(p_user_id, 'petugas', true);
  if exists (select 1 from simpres_private.staff_administrator_ids where user_id = p_user_id) then
    perform public.set_staff_administrator_id(p_user_id, v_id);
  else
    insert into simpres_private.staff_administrator_ids(user_id, administrator_id) values (p_user_id, v_id);
  end if;
end;
$function$;

create or replace function public.admin_demote_staff(p_user_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare v_role public.staff_roles%rowtype;
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if p_user_id = auth.uid() then raise exception 'Tidak dapat mengubah peran akun sendiri'; end if;
  select * into v_role from public.staff_roles where user_id = p_user_id;
  if not found or not v_role.active then raise exception 'Akun ini bukan staf aktif'; end if;

  if p_action = 'to_staff' then
    if v_role.role <> 'admin' then raise exception 'Akun ini sudah berperan sebagai Staf'; end if;
    perform public.set_staff_role(p_user_id, 'petugas', true);
  elsif p_action = 'deactivate' then
    perform public.set_staff_role(p_user_id, v_role.role, false);
  else
    raise exception 'Aksi tidak valid';
  end if;
end;
$function$;

revoke all on function public.admin_list_accounts(text), public.admin_set_account_blocked(uuid, boolean) from public, anon;
grant execute on function public.admin_list_accounts(text), public.admin_set_account_blocked(uuid, boolean) to authenticated;
