alter table public.student_profiles
  add column notify_reviews boolean not null default true,
  add column notify_competitions boolean not null default true,
  add column notify_deadlines boolean not null default false;

grant update (notify_reviews, notify_competitions, notify_deadlines)
  on public.student_profiles to authenticated;

create policy simpres_remove_draft_evidence on storage.objects
for delete to authenticated using (
  bucket_id in ('achievement-certificates', 'achievement-photos')
  and split_part(name, '/', 1) = (select auth.uid())::text
  and exists (
    select 1 from public.achievements a
    where a.id::text = split_part(objects.name, '/', 2)
      and a.student_id = (select auth.uid()) and a.status = 'draft'
    for update
  )
  and not exists (
    select 1 from public.achievement_attachments a where a.storage_path = objects.name
  )
);

grant delete on public.achievements to authenticated;
create policy achievements_delete_empty_draft on public.achievements
for delete to authenticated using (
  simpres_private.is_student() and student_id = (select auth.uid()) and status = 'draft'
  and not exists (select 1 from public.achievement_attachments f where f.achievement_id = achievements.id)
  and not exists (
    select 1 from storage.objects o
    where o.bucket_id in ('achievement-certificates', 'achievement-photos')
      and o.name like achievements.student_id::text || '/' || achievements.id::text || '/%'
  )
);

-- Save the file metadata and submit together. If either fails, the draft stays unsubmitted.
create function public.submit_achievement_with_files(p_id uuid, p_files jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  saved integer;
begin
  if not simpres_private.is_student() then raise exception 'Akses mahasiswa diperlukan'; end if;
  if jsonb_typeof(p_files) is distinct from 'array' then raise exception 'Lampiran tidak valid'; end if;
  if jsonb_array_length(p_files) not between 1 and 11 then raise exception 'Jumlah lampiran tidak valid'; end if;

  perform 1 from public.achievements a
  where a.id = p_id and a.student_id = (select auth.uid()) and a.status = 'draft'
  for update;
  if not found then raise exception 'Draf tidak tersedia'; end if;

  insert into public.achievement_attachments(achievement_id, kind, storage_path, original_name, mime_type, size_bytes)
  select p_id, f.kind, o.name, f.original_name, o.metadata->>'mimetype', (o.metadata->>'size')::bigint
  from jsonb_to_recordset(p_files) as f(kind text, storage_path text, original_name text)
  join storage.objects o on o.name = f.storage_path
    and o.bucket_id = case f.kind when 'certificate' then 'achievement-certificates' when 'photo' then 'achievement-photos' end
  where split_part(o.name, '/', 1) = (select auth.uid())::text
    and split_part(o.name, '/', 2) = p_id::text
    and length(trim(f.original_name)) between 1 and 255;
  get diagnostics saved = row_count;
  if saved <> jsonb_array_length(p_files) then raise exception 'Sebagian lampiran belum tersimpan'; end if;
  perform public.submit_achievement(p_id);
end;
$$;
revoke all on function public.submit_achievement_with_files(uuid,jsonb) from public, anon;
grant execute on function public.submit_achievement_with_files(uuid,jsonb) to authenticated;
