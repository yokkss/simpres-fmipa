alter table public.achievements
  add column assignment_letter_number text check (
    assignment_letter_number is null or length(trim(assignment_letter_number)) between 1 and 200
  ),
  add column assignment_letter_date date;
grant insert (assignment_letter_number,assignment_letter_date), update (assignment_letter_number,assignment_letter_date)
  on public.achievements to authenticated;

alter table public.achievement_attachments drop constraint achievement_attachments_kind_check;
alter table public.achievement_attachments drop constraint achievement_attachments_check;
alter table public.achievement_attachments
  add constraint achievement_attachments_kind_check check (kind in ('certificate','photo','assignment_letter')),
  add constraint achievement_attachments_check check (
    (kind in ('certificate','assignment_letter') and mime_type in ('application/pdf','image/jpeg','image/png') and size_bytes <= 10485760)
    or (kind='photo' and mime_type in ('image/jpeg','image/png','image/webp') and size_bytes <= 5242880)
  );
create unique index achievement_current_assignment_letter_idx
  on public.achievement_attachments(achievement_id) where kind='assignment_letter' and is_current;

create or replace view public.admin_achievement_verifications with (security_invoker = true) as
select a.id, a.student_id,
  coalesce(p.full_name, 'Mahasiswa FMIPA') as student_name,
  coalesce(sp.nim, '—') as student_nim,
  coalesce(sp.program_study, '—') as student_prodi,
  a.title, a.event_name, a.category, a.level, a.organizer,
  a.achievement_date, a.location, a.rank_description, a.result_category,
  a.description, a.quote, a.status, a.skpi_points, a.skpi_rule_version,
  a.document_name, a.document_url, a.photo_url,
  a.submitted_at, a.created_at, a.updated_at, a.supervisor_name, a.achievement_type, a.academic_year, a.participation_type, a.group_members, a.assignment_letter_number, a.assignment_letter_date
from public.achievements a
left join public.profiles p on p.user_id = a.student_id
left join public.student_profiles sp on sp.user_id = a.student_id;


create or replace function public.submit_achievement(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.achievements%rowtype; next_revision integer;
begin
  if not simpres_private.is_student() then raise exception 'Akses ditolak'; end if;
  select * into a from public.achievements where id = p_id and student_id = auth.uid() for update;
  if not found or a.status not in ('draft','revision_requested') then raise exception 'Pengajuan tidak dapat dikirim'; end if;
  if a.achievement_type = 'Prestasi PDDIKTI' and (
    nullif(trim(a.assignment_letter_number),'') is null or a.assignment_letter_date is null
    or not exists (
      select 1 from public.achievement_attachments x
      join storage.objects o on o.bucket_id='achievement-certificates' and o.name=x.storage_path
      where x.achievement_id=a.id and x.kind='assignment_letter' and x.is_current
    )
  ) then raise exception 'Lengkapi nomor, tanggal, dan file surat tugas / SK untuk Prestasi PDDIKTI'; end if;
  if a.achievement_type is distinct from 'Prestasi PDDIKTI' and exists (
    select 1 from public.achievement_attachments where achievement_id=a.id and kind='assignment_letter' and is_current
  ) then raise exception 'Surat tugas / SK hanya untuk Prestasi PDDIKTI'; end if;
  if not exists (select 1 from public.achievement_attachments x join storage.objects o on o.name = x.storage_path and o.bucket_id = 'achievement-certificates' where x.achievement_id = a.id and x.kind = 'certificate' and x.is_current) then
    raise exception 'Sertifikat wajib dilampirkan';
  end if;
  select coalesce(max(revision_number), 0) + 1 into next_revision from public.achievement_revisions where achievement_id = a.id;
  insert into public.achievement_revisions(achievement_id, revision_number, submitted_by, snapshot)
  values (a.id, next_revision, auth.uid(), to_jsonb(a) || jsonb_build_object(
    'attachments', (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), '[]'::jsonb) from public.achievement_attachments x where x.achievement_id = a.id)
  ));
  update public.achievements set status = 'submitted', submitted_at = now(), updated_at = now() where id = a.id;
end;
$$;


create or replace function public.submit_achievement_with_files(p_id uuid, p_files jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  saved integer;
begin
  if not simpres_private.is_student() then raise exception 'Akses mahasiswa diperlukan'; end if;
  if jsonb_typeof(p_files) is distinct from 'array' then raise exception 'Lampiran tidak valid'; end if;
  if jsonb_array_length(p_files) not between 1 and 12 then raise exception 'Jumlah lampiran tidak valid'; end if;

  perform 1 from public.achievements a
  where a.id = p_id and a.student_id = (select auth.uid()) and a.status = 'draft'
  for update;
  if not found then raise exception 'Draf tidak tersedia'; end if;

  insert into public.achievement_attachments(achievement_id, kind, storage_path, original_name, mime_type, size_bytes)
  select p_id, f.kind, o.name, f.original_name, o.metadata->>'mimetype', (o.metadata->>'size')::bigint
  from jsonb_to_recordset(p_files) as f(kind text, storage_path text, original_name text)
  join storage.objects o on o.name = f.storage_path
    and o.bucket_id = case f.kind when 'certificate' then 'achievement-certificates' when 'assignment_letter' then 'achievement-certificates' when 'photo' then 'achievement-photos' end
  where split_part(o.name, '/', 1) = (select auth.uid())::text
    and split_part(o.name, '/', 2) = p_id::text
    and length(trim(f.original_name)) between 1 and 255;
  get diagnostics saved = row_count;
  if saved <> jsonb_array_length(p_files) then raise exception 'Sebagian lampiran belum tersimpan'; end if;
  perform public.submit_achievement(p_id);
end;
$$;
