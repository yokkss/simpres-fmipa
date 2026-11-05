-- Auto-provision profiles and student_profiles on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_name text := coalesce(trim(new.raw_user_meta_data->>'full_name'), split_part(new.email, '@', 1));
  v_nim text := trim(new.raw_user_meta_data->>'nim');
  v_prodi text := coalesce(trim(new.raw_user_meta_data->>'prodi'), 'Informatika');
  v_year smallint;
begin
  -- 1. Insert or update profile
  insert into public.profiles (user_id, full_name)
  values (new.id, v_name)
  on conflict (user_id) do update set full_name = excluded.full_name;

  -- 2. If NIM is provided and valid, create or update student_profile
  if v_nim is not null and v_nim ~ '^[0-9]{1,32}$' then
    if length(v_nim) >= 2 and substring(v_nim from 1 for 2) ~ '^[0-9]{2}$' then
      v_year := (2000 + substring(v_nim from 1 for 2)::smallint);
    else
      v_year := extract(year from now())::smallint;
    end if;

    insert into public.student_profiles (user_id, nim, program_study, entry_year)
    values (new.id, v_nim, v_prodi, v_year)
    on conflict (user_id) do update set
      nim = excluded.nim,
      program_study = excluded.program_study,
      entry_year = excluded.entry_year;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

