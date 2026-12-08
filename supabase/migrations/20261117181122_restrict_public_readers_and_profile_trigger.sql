-- Keep public projections available through PostgREST without granting clients
-- access to the underlying tables or using public SECURITY DEFINER views.
create view simpres_private.published_competitions_reader with (security_barrier = true) as
  select id, title, category, organizer, description, official_link, deadline_at, published_at
  from public.competitions
  where status = 'published' and now() <= deadline_at and now() <= published_until;

create view simpres_private.published_news_reader with (security_barrier = true) as
  select n.id, n.title, n.category, n.body, n.quote, n.public_student_name,
    n.public_program_study, n.public_entry_year, n.award, n.event_name,
    n.level, n.photo_credit, n.published_at,
    exists (
      select 1 from public.achievement_attachments a
      join public.achievements h on h.id = a.achievement_id and h.status = 'approved'
      join public.achievement_photo_consents c on c.achievement_id = h.id
        and c.student_id = h.student_id and c.consent
      join storage.objects o on o.bucket_id = 'achievement-photos' and o.name = a.storage_path
      where a.id = n.photo_attachment_id and a.achievement_id = n.achievement_id
        and a.kind = 'photo' and a.is_current
    ) as photo_available
  from public.news_articles n where n.status = 'published';

revoke all on simpres_private.published_competitions_reader, simpres_private.published_news_reader
  from public, anon, authenticated;
grant select on simpres_private.published_competitions_reader, simpres_private.published_news_reader
  to anon, authenticated;

create or replace view public.published_competitions with (security_barrier = true, security_invoker = true) as
  select * from simpres_private.published_competitions_reader;
create or replace view public.published_news with (security_barrier = true, security_invoker = true) as
  select * from simpres_private.published_news_reader;

-- This function is invoked by the auth.users trigger, never by an API client.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
