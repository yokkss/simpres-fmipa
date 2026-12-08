-- Reject a save if another tab switched the signed-in account while it was pending.
drop function public.update_my_student_profile(text,text,integer,text);
create function public.update_my_student_profile(
  p_user_id uuid, p_full_name text, p_program_study text, p_entry_year integer, p_phone text
) returns table (
  user_id uuid, full_name text, phone text, nim text, program_study text, entry_year smallint
)
language plpgsql security invoker set search_path = '' as $$
begin
  if p_user_id is distinct from (select auth.uid()) then raise exception 'Sesi akun berubah. Silakan muat ulang halaman'; end if;
  if not simpres_private.is_student() then raise exception 'Akses mahasiswa diperlukan'; end if;
  if p_full_name is null or length(trim(p_full_name)) not between 1 and 200 then
    raise exception 'Nama lengkap harus berisi 1–200 karakter';
  end if;
  if p_program_study is null or p_program_study not in ('Informatika','Matematika','Kimia','Fisika','Biologi','Farmasi') then
    raise exception 'Program studi tidak valid';
  end if;
  if p_entry_year is null or p_entry_year not between 1900 and 2200 then
    raise exception 'Tahun angkatan tidak valid';
  end if;
  if p_phone is null or p_phone !~ '^\+?[0-9]{8,15}$' then
    raise exception 'Nomor HP harus berisi 8–15 digit, boleh diawali +';
  end if;
  update public.profiles p set full_name = trim(p_full_name), phone = p_phone
    where p.user_id = (select auth.uid());
  if not found then raise exception 'Profil akun tidak ditemukan'; end if;
  update public.student_profiles s set program_study = p_program_study, entry_year = p_entry_year::smallint
    where s.user_id = (select auth.uid());
  if not found then raise exception 'Profil mahasiswa tidak ditemukan'; end if;
  return query select p.user_id, p.full_name, p.phone, s.nim, s.program_study, s.entry_year
    from public.profiles p join public.student_profiles s on s.user_id = p.user_id
    where p.user_id = (select auth.uid());
end;
$$;
revoke all on function public.update_my_student_profile(uuid,text,text,integer,text) from public, anon, authenticated;
grant execute on function public.update_my_student_profile(uuid,text,text,integer,text) to authenticated;
