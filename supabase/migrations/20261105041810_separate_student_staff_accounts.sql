-- Apply as one transaction. Stop if existing accounts need a human decision.
-- Keep this order whenever acquiring both table locks.
do $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Migrasi memerlukan transaksi READ COMMITTED';
  end if;
end;
$$;
lock table public.student_profiles, public.staff_roles in share row exclusive mode;

do $$
begin
  if exists (
    select 1 from public.student_profiles s
    join public.staff_roles r on r.user_id = s.user_id
  ) then
    raise exception 'Akun memiliki profil mahasiswa dan staf; minta arahan sebelum migrasi';
  end if;
end;
$$;

-- A single trigger function serializes both insert paths for the same Auth ID.
-- A fresh READ COMMITTED snapshot after acquiring the lock is required.
create function simpres_private.enforce_separate_account_types() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Pemisahan akun memerlukan transaksi READ COMMITTED';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('simpres-account-type:' || new.user_id::text, 0)
  );
  if tg_table_schema = 'public' and tg_table_name = 'student_profiles' then
    if exists (select 1 from public.staff_roles r where r.user_id = new.user_id) then
      raise exception 'Akun staf tidak dapat memiliki profil mahasiswa';
    end if;
  elsif tg_table_schema = 'public' and tg_table_name = 'staff_roles' then
    if exists (select 1 from public.student_profiles s where s.user_id = new.user_id) then
      raise exception 'Akun mahasiswa tidak dapat memiliki peran staf';
    end if;
  else
    raise exception 'Tabel pemicu tidak diizinkan';
  end if;
  return new;
end;
$$;
revoke all on function simpres_private.enforce_separate_account_types() from public, anon, authenticated, service_role;

create trigger separate_student_account
before insert or update of user_id on public.student_profiles
for each row execute function simpres_private.enforce_separate_account_types();

create trigger separate_staff_account
before insert or update of user_id on public.staff_roles
for each row execute function simpres_private.enforce_separate_account_types();
