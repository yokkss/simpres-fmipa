-- Performance only; no behaviour change. Follows the Supabase linter:
--   0001 unindexed_foreign_keys: add a covering index for each foreign key.
--   0003 auth_rls_initplan: evaluate auth.uid() once per query, not per row.

create index if not exists achievement_attachments_uploaded_by_idx on public.achievement_attachments (uploaded_by);
create index if not exists achievement_photo_consents_student_id_idx on public.achievement_photo_consents (student_id);
create index if not exists achievement_reviews_reviewer_id_idx on public.achievement_reviews (reviewer_id);
create index if not exists achievement_revisions_submitted_by_idx on public.achievement_revisions (submitted_by);
create index if not exists competition_publication_events_actor_id_idx on public.competition_publication_events (actor_id);
create index if not exists competition_submission_reviews_reviewer_id_idx on public.competition_submission_reviews (reviewer_id);
create index if not exists competitions_created_by_idx on public.competitions (created_by);
create index if not exists news_articles_created_by_idx on public.news_articles (created_by);
create index if not exists news_articles_photo_attachment_achievement_idx on public.news_articles (photo_attachment_id, achievement_id);
create index if not exists news_articles_published_by_idx on public.news_articles (published_by);
create index if not exists staff_roles_granted_by_idx on public.staff_roles (granted_by);
create index if not exists achievement_photo_consent_events_student_id_idx on simpres_private.achievement_photo_consent_events (student_id);
create index if not exists achievement_photo_consent_events_achievement_id_idx on simpres_private.achievement_photo_consent_events (achievement_id);
create index if not exists admin_bootstrap_events_target_user_id_idx on simpres_private.admin_bootstrap_events (target_user_id);
create index if not exists staff_administrator_id_events_target_user_id_idx on simpres_private.staff_administrator_id_events (target_user_id);
create index if not exists staff_administrator_id_events_actor_id_idx on simpres_private.staff_administrator_id_events (actor_id);
create index if not exists staff_role_events_actor_id_idx on simpres_private.staff_role_events (actor_id);
create index if not exists staff_role_events_target_user_id_idx on simpres_private.staff_role_events (target_user_id);

-- Rewrite every public policy that calls auth.uid() directly so it uses
-- (select auth.uid()). Only that call changes; the rest of each rule is kept.
do $migration$
declare
  p record;
  v_using text;
  v_check text;
  v_sql text;
begin
  for p in
    select tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') ~ '(?<!SELECT )auth\.uid\(\)' or coalesce(with_check, '') ~ '(?<!SELECT )auth\.uid\(\)')
  loop
    v_using := regexp_replace(p.qual, '(?<!SELECT )auth\.uid\(\)', '(SELECT auth.uid())', 'g');
    v_check := regexp_replace(p.with_check, '(?<!SELECT )auth\.uid\(\)', '(SELECT auth.uid())', 'g');
    v_sql := format('alter policy %I on public.%I', p.policyname, p.tablename);
    if v_using is not null then v_sql := v_sql || format(' using (%s)', v_using); end if;
    if v_check is not null then v_sql := v_sql || format(' with check (%s)', v_check); end if;
    execute v_sql;
  end loop;
end;
$migration$;
