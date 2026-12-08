-- Super Admin manages staff from the "Kelola Pengguna" tab.
-- These wrappers reuse set_staff_role / create_staff_with_administrator_id,
-- which already lock, audit, block self-changes, and protect the last
-- active Super Admin.

-- Search accounts by email, name, or NIM (Super Admin only).
create or replace function public.admin_list_accounts(p_query text default '')
returns table (
  user_id uuid,
  email text,
  full_name text,
  nim text,
  program_study text,
  email_confirmed boolean,
  staff_role text,
  staff_active boolean,
  administrator_id text,
  created_at timestamptz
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
      u.email_confirmed_at is not null, r.role, r.active, a.administrator_id, u.created_at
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

-- Make an account Staf (petugas), or reactivate a deactivated staff account.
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
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if v_id is null or v_id !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'ID login harus 3-32 karakter: huruf kecil, angka, titik, strip, atau garis bawah';
  end if;
  if p_user_id = auth.uid() then raise exception 'Tidak dapat mengubah peran akun sendiri'; end if;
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

-- Demote a Super Admin to Staf ('to_staff') or turn off staff access ('deactivate').
create or replace function public.admin_demote_staff(p_user_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare v_role public.staff_roles%rowtype;
begin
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

revoke all on function public.admin_list_accounts(text), public.admin_make_staff(uuid, text), public.admin_demote_staff(uuid, text) from public, anon;
grant execute on function public.admin_list_accounts(text), public.admin_make_staff(uuid, text), public.admin_demote_staff(uuid, text) to authenticated;
