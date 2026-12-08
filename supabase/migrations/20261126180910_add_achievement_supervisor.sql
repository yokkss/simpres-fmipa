alter table public.achievements add column supervisor_name text
  check (supervisor_name is null or length(trim(supervisor_name)) between 1 and 200);
grant insert (supervisor_name), update (supervisor_name) on public.achievements to authenticated;

create or replace view public.admin_achievement_verifications with (security_invoker = true) as
select a.id, a.student_id,
  coalesce(p.full_name, 'Mahasiswa FMIPA') as student_name,
  coalesce(sp.nim, '—') as student_nim,
  coalesce(sp.program_study, '—') as student_prodi,
  a.title, a.event_name, a.category, a.level, a.organizer,
  a.achievement_date, a.location, a.rank_description, a.result_category,
  a.description, a.quote, a.status, a.skpi_points, a.skpi_rule_version,
  a.document_name, a.document_url, a.photo_url,
  a.submitted_at, a.created_at, a.updated_at, a.supervisor_name
from public.achievements a
left join public.profiles p on p.user_id = a.student_id
left join public.student_profiles sp on sp.user_id = a.student_id;
