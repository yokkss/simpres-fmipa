-- A student's draft/revision may be submitted, but only staff review can approve it.
alter view public.admin_achievement_verifications set (security_invoker = true);

drop policy if exists achievements_update on public.achievements;
create policy achievements_update on public.achievements
for update to authenticated
using (
  (simpres_private.is_student() and student_id = (select auth.uid()) and status in ('draft','revision_requested'))
  or simpres_private.has_staff_role(array['admin','petugas'])
)
with check (
  (simpres_private.is_student() and student_id = (select auth.uid()) and status in ('draft','revision_requested','submitted'))
  or simpres_private.has_staff_role(array['admin','petugas'])
);

-- Reuse the audited review transaction; distinguish corrections from first approval
-- so a second staff member cannot accidentally overwrite an already reviewed item.
create or replace function public.review_achievement(
  p_id uuid, p_decision text, p_notes text default null, p_result text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.achievements%rowtype;
  points integer;
  decision text;
  review_notes text := p_notes;
begin
  if not simpres_private.has_staff_role(array['admin','petugas']) then
    raise exception 'Akses ditolak';
  end if;
  if p_decision is null or p_decision not in ('revision_requested','approved','rejected','adjust_skpi') then
    raise exception 'Keputusan tidak valid';
  end if;
  if p_decision in ('revision_requested','rejected') and coalesce(length(trim(p_notes)), 0) = 0 then
    raise exception 'Catatan wajib diisi';
  end if;
  select * into a from public.achievements where id = p_id for update;
  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;
  if p_decision = 'adjust_skpi' then
    if a.status <> 'approved' then raise exception 'Prestasi belum disetujui'; end if;
    decision := 'approved';
    if review_notes is null then
      select r.notes into review_notes from public.achievement_reviews r
      where r.achievement_id = p_id order by r.created_at desc, r.id desc limit 1;
    end if;
  else
    if a.status <> 'submitted' then raise exception 'Pengajuan tidak menunggu verifikasi'; end if;
    decision := p_decision;
  end if;
  if decision = 'approved' then
    points := simpres_private.skpi_points_v1(a.level, p_result);
    if points is null then raise exception 'Kategori hasil SKPI tidak valid'; end if;
  end if;
  insert into public.achievement_reviews(achievement_id, reviewer_id, previous_status, new_status, notes)
  values (p_id, auth.uid(), a.status, decision, review_notes);
  update public.achievements set
    status = decision,
    result_category = case when decision = 'approved' then p_result else result_category end,
    skpi_points = points,
    skpi_rule_version = case when decision = 'approved' then 'v1' else null end,
    updated_at = now()
  where id = p_id;
end;
$$;
revoke all on function public.review_achievement(uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.review_achievement(uuid,text,text,text) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'achievements'
  ) then
    alter publication supabase_realtime add table public.achievements;
  end if;
end;
$$;
