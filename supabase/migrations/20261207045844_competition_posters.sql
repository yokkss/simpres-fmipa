-- Competition posters (1080 x 1350 px, 4:5), uploaded by Super Admin or Staf.
-- A poster is required to publish a NEW competition (create or approve);
-- competitions already published keep showing and can get one later.

alter table public.competitions
  add column if not exists poster_path text
  check (poster_path is null or poster_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$');

-- Posters are public content, so the bucket is public (read by URL only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('competition-posters', 'competition-posters', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists competition_posters_staff_insert on storage.objects;
create policy competition_posters_staff_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'competition-posters'
    and (select simpres_private.has_staff_role(array['admin', 'petugas']))
  );

-- The poster must be an uploaded object in the bucket with the expected name.
create or replace function simpres_private.assert_competition_poster(p_path text)
returns void
language plpgsql
stable
security definer
set search_path to ''
as $function$
begin
  if p_path is null or p_path !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$' then
    raise exception 'Poster lomba wajib diunggah (JPG, PNG, atau WebP 1080 x 1350 px)';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'competition-posters' and o.name = p_path) then
    raise exception 'Poster lomba belum terunggah. Coba unggah ulang';
  end if;
end;
$function$;
revoke all on function simpres_private.assert_competition_poster(text) from public, anon, authenticated;

-- Public views gain the poster path (appended, so existing columns keep their order).
create or replace view simpres_private.published_competitions_reader with (security_barrier = true) as
  select id, title, category, organizer, description, official_link, deadline_at, published_at, poster_path
  from public.competitions
  where status = 'published' and now() <= deadline_at and now() <= published_until;

create or replace view public.published_competitions with (security_barrier = true, security_invoker = true) as
  select id, title, category, organizer, description, official_link, deadline_at, published_at, poster_path
  from simpres_private.published_competitions_reader;

-- Creating and approving now require a poster: replace the old signatures.
drop function if exists public.admin_create_published_competition(text, text, text, text, timestamptz, text);
create function public.admin_create_published_competition(
  p_title text, p_category text, p_organizer text, p_description text,
  p_deadline_at timestamptz, p_official_link text, p_poster_path text
) returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare v_id uuid;
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  if p_deadline_at is null or p_deadline_at <= now() then raise exception 'Tenggat harus berada di masa depan'; end if;
  perform simpres_private.assert_competition_poster(p_poster_path);
  insert into public.competitions(title, category, organizer, description, deadline_at, official_link, poster_path)
  values (trim(p_title), p_category, trim(p_organizer), trim(p_description), p_deadline_at, nullif(trim(p_official_link), ''), p_poster_path)
  returning id into v_id;
  perform public.publish_competition(v_id);
  return v_id;
end;
$function$;

drop function if exists public.admin_approve_and_publish_competition(uuid);
create function public.admin_approve_and_publish_competition(p_id uuid, p_poster_path text)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare v_id uuid; v_submission public.competition_submissions%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  perform simpres_private.assert_competition_poster(p_poster_path);
  select * into v_submission from public.competition_submissions where id = p_id for update;
  if not found or v_submission.status <> 'submitted' then raise exception 'Pengajuan tidak menunggu verifikasi'; end if;
  if v_submission.deadline_at <= now() then raise exception 'Tenggat lomba telah lewat'; end if;
  perform public.review_competition_submission(p_id, 'approved', null);
  insert into public.competitions(submission_id, title, category, organizer, description, deadline_at, official_link, poster_path)
  values (v_submission.id, v_submission.title, v_submission.category,
    coalesce(nullif(trim(v_submission.institution_name), ''), v_submission.submitter_name),
    v_submission.description, v_submission.deadline_at, v_submission.official_link, p_poster_path)
  returning id into v_id;
  perform public.publish_competition(v_id);
  return v_id;
end;
$function$;

-- Add or replace the poster of an existing competition.
create or replace function public.admin_set_competition_poster(p_id uuid, p_poster_path text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  perform simpres_private.assert_competition_poster(p_poster_path);
  update public.competitions set poster_path = p_poster_path, updated_at = now() where id = p_id;
  if not found then raise exception 'Lomba tidak ditemukan'; end if;
end;
$function$;

revoke all on function
  public.admin_create_published_competition(text, text, text, text, timestamptz, text, text),
  public.admin_approve_and_publish_competition(uuid, text),
  public.admin_set_competition_poster(uuid, text)
  from public, anon;
grant execute on function
  public.admin_create_published_competition(text, text, text, text, timestamptz, text, text),
  public.admin_approve_and_publish_competition(uuid, text),
  public.admin_set_competition_poster(uuid, text)
  to authenticated;
