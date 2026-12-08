-- Public competition submissions (Ajukan Lomba) now carry a poster/pamphlet.
-- The poster is uploaded by the competition-otp Edge Function (service role)
-- into a PRIVATE bucket; staff can read it to review. On approval the admin
-- panel copies it into the public competition-posters bucket.

alter table public.competition_submissions
  add column if not exists poster_path text
  check (poster_path is null or poster_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('competition-submission-posters', 'competition-submission-posters', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Staff read submission posters (no client upload: only the Edge Function writes).
drop policy if exists competition_submission_posters_staff_read on storage.objects;
create policy competition_submission_posters_staff_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'competition-submission-posters'
    and (select simpres_private.has_staff_role(array['admin', 'petugas']))
  );

-- Carry the draft's poster_path into the submission when it is confirmed.
do $migration$
declare
  v_fn regprocedure := 'simpres_private.verify_competition_challenge(uuid,bytea)'::regprocedure;
  v_def text := pg_get_functiondef(v_fn);
begin
  if position('requirements, email_verified_at)' in v_def) = 0
     or position('d.payload->>''requirements'', t);' in v_def) = 0 then
    raise exception 'Expected insert not found in %', v_fn;
  end if;
  v_def := replace(v_def, 'requirements, email_verified_at)', 'requirements, poster_path, email_verified_at)');
  v_def := replace(v_def, 'd.payload->>''requirements'', t);', 'd.payload->>''requirements'', d.payload->>''poster_path'', t);');
  execute v_def;
end;
$migration$;
