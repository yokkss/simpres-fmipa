-- Published news show the submitting student's profile photo (instead of initials).
-- The photo bucket stays private: the news-photo Edge Function serves it only for
-- students whose achievement news is published (kind=avatar).

create or replace view simpres_private.published_news_reader with (security_barrier = true) as
select n.id, n.title, n.category, n.body, n.quote, n.public_student_name, n.public_program_study,
  n.public_entry_year, n.award, n.event_name, n.level, n.photo_credit, n.published_at,
  (exists (
    select 1
    from public.achievement_attachments a
    join public.achievements h on h.id = a.achievement_id and h.status = 'approved'
    join public.achievement_photo_consents c on c.achievement_id = h.id and c.student_id = h.student_id and c.consent
    join storage.objects o on o.bucket_id = 'achievement-photos' and o.name = a.storage_path
    where a.id = n.photo_attachment_id and a.achievement_id = n.achievement_id and a.kind = 'photo' and a.is_current
  )) as photo_available,
  (exists (
    select 1
    from public.achievements h
    join storage.objects o on o.bucket_id = 'student-profile-photos' and o.name = h.student_id::text || '/avatar'
    where h.id = n.achievement_id
  )) as student_photo_available
from public.news_articles n
where n.status = 'published';

create or replace view public.published_news with (security_barrier = true, security_invoker = true) as
select id, title, category, body, quote, public_student_name, public_program_study, public_entry_year,
  award, event_name, level, photo_credit, published_at, photo_available, student_photo_available
from simpres_private.published_news_reader;

create or replace function public.server_published_news_avatar_path(p_news_id uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select h.student_id::text || '/avatar'
  from simpres_private.published_news_reader as p
  join public.news_articles as n on n.id = p.id
  join public.achievements as h on h.id = n.achievement_id
  where p.id = p_news_id and p.student_photo_available;
$$;

revoke all on function public.server_published_news_avatar_path(uuid) from public, anon, authenticated;
grant execute on function public.server_published_news_avatar_path(uuid) to service_role;
