-- Publish a manual competition atomically, using the existing admin checks.
create function public.admin_create_published_competition(
  p_title text, p_category text, p_organizer text, p_description text,
  p_deadline_at timestamptz, p_official_link text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if p_deadline_at is null or p_deadline_at <= now() then raise exception 'Tenggat harus berada di masa depan'; end if;
  insert into public.competitions(title, category, organizer, description, deadline_at, official_link)
  values (trim(p_title), p_category, trim(p_organizer), trim(p_description), p_deadline_at, nullif(trim(p_official_link), ''))
  returning id into v_id;
  perform public.publish_competition(v_id);
  return v_id;
end;
$$;

-- Approve the stored submission and publish its exact data in one transaction.
create function public.admin_approve_and_publish_competition(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_submission public.competition_submissions%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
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
$$;
revoke all on function public.admin_create_published_competition(text,text,text,text,timestamptz,text), public.admin_approve_and_publish_competition(uuid) from public, anon, authenticated;
grant execute on function public.admin_create_published_competition(text,text,text,text,timestamptz,text), public.admin_approve_and_publish_competition(uuid) to authenticated;
