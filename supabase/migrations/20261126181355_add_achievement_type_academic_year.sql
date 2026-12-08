alter table public.achievements
  add column achievement_type text check (
    achievement_type is null or achievement_type in ('Prestasi PDDIKTI', 'Prestasi Non DIKTI')
  ),
  add column academic_year text check (
    academic_year is null or case
      when academic_year ~ '^[0-9]{4}/[0-9]{4}$' then
        left(academic_year,4)::integer >= 1900
        and right(academic_year,4)::integer <= 2200
        and right(academic_year,4)::integer = left(academic_year,4)::integer + 1
      else false
    end
  );
grant insert (achievement_type,academic_year), update (achievement_type,academic_year)
  on public.achievements to authenticated;

create or replace view public.admin_achievement_verifications with (security_invoker = true) as
select a.id, a.student_id,
  coalesce(p.full_name, 'Mahasiswa FMIPA') as student_name,
  coalesce(sp.nim, '—') as student_nim,
  coalesce(sp.program_study, '—') as student_prodi,
  a.title, a.event_name, a.category, a.level, a.organizer,
  a.achievement_date, a.location, a.rank_description, a.result_category,
  a.description, a.quote, a.status, a.skpi_points, a.skpi_rule_version,
  a.document_name, a.document_url, a.photo_url,
  a.submitted_at, a.created_at, a.updated_at, a.supervisor_name, a.achievement_type, a.academic_year
from public.achievements a
left join public.profiles p on p.user_id = a.student_id
left join public.student_profiles sp on sp.user_id = a.student_id;
