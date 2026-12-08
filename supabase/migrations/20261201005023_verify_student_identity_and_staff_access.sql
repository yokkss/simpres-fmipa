-- Student sign-up only creates a student profile for a campus email that
-- contains the submitted NIM. Combined with "Confirm email" in Supabase Auth,
-- this ties each NIM to the owner of that mailbox. Other sign-ups get a plain
-- profile and no student rights (simpres_private.is_student() stays false).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_email text := lower(coalesce(new.email, ''));
  v_local text := split_part(lower(coalesce(new.email, '')), '@', 1);
  v_name text := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1));
  v_nim text := trim(new.raw_user_meta_data->>'nim');
  v_prodi text := nullif(trim(new.raw_user_meta_data->>'prodi'), '');
  v_year smallint;
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, v_name)
  on conflict (user_id) do update set full_name = excluded.full_name;

  if v_email like '%@student.unud.ac.id'
     and v_nim ~ '^[0-9]{6,20}$'
     and position(v_nim in v_local) > 0
     and v_prodi is not null then
    v_year := 2000 + substring(v_nim from 1 for 2)::smallint;

    insert into public.student_profiles (user_id, nim, program_study, entry_year)
    values (new.id, v_nim, v_prodi, v_year)
    on conflict (user_id) do update set
      nim = excluded.nim,
      program_study = excluded.program_study,
      entry_year = excluded.entry_year;
  end if;

  return new;
end;
$function$;

-- Staff (petugas) verify achievements, so they need the student's profile
-- photo that the verification screen shows, as administrators already can.
drop policy if exists student_profile_photo_admin_read on storage.objects;
create policy student_profile_photo_admin_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'student-profile-photos'
    and (select simpres_private.has_staff_role(array['admin', 'petugas']))
  );

-- Staf (petugas) may approve competition submissions and publish competitions.
-- News publication and statistics stay Super Admin ("admin") only.
create or replace function public.publish_competition(p_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.competitions%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  select * into c from public.competitions where id = p_id for update;
  if not found or c.deadline_at <= now() then raise exception 'Lomba tidak tersedia atau tenggat telah lewat'; end if;
  if c.submission_id is not null and not exists (select 1 from public.competition_submissions s where s.id = c.submission_id and s.status = 'approved') then raise exception 'Pengajuan lomba belum disetujui'; end if;
  update public.competitions set status = 'published', published_at = now(), published_until = c.deadline_at, updated_at = now() where id = p_id;
  insert into public.competition_publication_events(competition_id, actor_id, action, new_deadline_at)
    values (p_id, auth.uid(), case when c.published_at is null then 'publish' else 'republish' end, c.deadline_at);
end;
$function$;

create or replace function public.admin_create_published_competition(
  p_title text, p_category text, p_organizer text, p_description text,
  p_deadline_at timestamptz, p_official_link text default null
) returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare v_id uuid;
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  if p_deadline_at is null or p_deadline_at <= now() then raise exception 'Tenggat harus berada di masa depan'; end if;
  insert into public.competitions(title, category, organizer, description, deadline_at, official_link)
  values (trim(p_title), p_category, trim(p_organizer), trim(p_description), p_deadline_at, nullif(trim(p_official_link), ''))
  returning id into v_id;
  perform public.publish_competition(v_id);
  return v_id;
end;
$function$;

create or replace function public.admin_approve_and_publish_competition(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare v_id uuid; v_submission public.competition_submissions%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin', 'petugas']) then raise exception 'Akses ditolak'; end if;
  select * into v_submission from public.competition_submissions where id = p_id for update;
  if not found or v_submission.status <> 'submitted' then raise exception 'Pengajuan tidak menunggu verifikasi'; end if;
  if v_submission.deadline_at <= now() then raise exception 'Tenggat lomba telah lewat'; end if;
  perform public.review_competition_submission(p_id, 'approved', null);
  insert into public.competitions(submission_id, title, category, organizer, description, deadline_at, official_link)
  values (v_submission.id, v_submission.title, v_submission.category,
    coalesce(nullif(trim(v_submission.institution_name), ''), v_submission.submitter_name),
    v_submission.description, v_submission.deadline_at, v_submission.official_link)
  returning id into v_id;
  perform public.publish_competition(v_id);
  return v_id;
end;
$function$;

-- Staf may also publish and manage news and competitions. Each function keeps
-- its own body; only the admin-only role check is widened. Statistics and
-- staff-account management (admin_statistics, create_staff_with_administrator_id,
-- set_staff_administrator_id, set_staff_role) stay Super Admin only, so staff
-- cannot promote themselves.
do $migration$
declare
  v_fn regprocedure;
  v_def text;
begin
  foreach v_fn in array array[
    'public.admin_publish_achievement_news(uuid,text,text,text,integer)',
    'public.admin_set_published_news_photo(uuid,uuid)',
    'public.publish_news(uuid,uuid)',
    'public.withdraw_news(uuid)',
    'public.withdraw_competition(uuid)',
    'public.set_competition_deadline(uuid,timestamptz)'
  ]::regprocedure[] loop
    v_def := pg_get_functiondef(v_fn);
    if position('has_staff_role(array[''admin''])' in v_def) = 0 then
      raise exception 'Expected admin-only check not found in %', v_fn;
    end if;
    execute replace(v_def, 'has_staff_role(array[''admin''])', 'has_staff_role(array[''admin'', ''petugas''])');
  end loop;
end;
$migration$;

-- Row-level rules used by the functions above when they run as the caller.
alter policy news_admin_insert on public.news_articles
  with check (
    simpres_private.has_staff_role(array['admin', 'petugas'])
    and created_by = (select auth.uid())
    and status = 'draft'
    and exists (select 1 from public.achievements a where a.id = news_articles.achievement_id and a.status = 'approved')
  );
alter policy news_admin_update on public.news_articles
  using (simpres_private.has_staff_role(array['admin', 'petugas']))
  with check (simpres_private.has_staff_role(array['admin', 'petugas']));
alter policy competitions_admin_insert on public.competitions
  with check (
    simpres_private.has_staff_role(array['admin', 'petugas'])
    and created_by = (select auth.uid())
    and status = 'draft'
  );
alter policy competitions_admin_update on public.competitions
  using (simpres_private.has_staff_role(array['admin', 'petugas']))
  with check (simpres_private.has_staff_role(array['admin', 'petugas']));
