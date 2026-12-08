create function simpres_private.valid_group_members(names text[])
returns boolean language sql immutable security invoker set search_path = '' as $$
  select names is not null
    and coalesce(array_ndims(names),1) = 1
    and cardinality(names) <= 99
    and not exists (
      select 1 from unnest(names) as member(name)
      where name is null or length(trim(name)) not between 1 and 200
        or name <> trim(name)
    );
$$;
revoke execute on function simpres_private.valid_group_members(text[]) from public, anon, authenticated;
grant execute on function simpres_private.valid_group_members(text[]) to authenticated, service_role;

alter table public.achievements
  add column participation_type text check (participation_type in ('Individu','Kelompok')),
  add column group_members text[] not null default '{}',
  add constraint achievements_group_members_check check (
    simpres_private.valid_group_members(group_members)
    and (
      (coalesce(participation_type,'Individu') = 'Individu' and cardinality(group_members) = 0)
      or (participation_type is not null and participation_type = 'Kelompok' and cardinality(group_members) >= 1)
    )
  );
grant insert (participation_type,group_members), update (participation_type,group_members)
  on public.achievements to authenticated;

create or replace view public.admin_achievement_verifications with (security_invoker = true) as
select a.id, a.student_id,
  coalesce(p.full_name, 'Mahasiswa FMIPA') as student_name,
  coalesce(sp.nim, '—') as student_nim,
  coalesce(sp.program_study, '—') as student_prodi,
  a.title, a.event_name, a.category, a.level, a.organizer,
  a.achievement_date, a.location, a.rank_description, a.result_category,
  a.description, a.quote, a.status, a.skpi_points, a.skpi_rule_version,
  a.document_name, a.document_url, a.photo_url,
  a.submitted_at, a.created_at, a.updated_at, a.supervisor_name, a.achievement_type, a.academic_year, a.participation_type, a.group_members
from public.achievements a
left join public.profiles p on p.user_id = a.student_id
left join public.student_profiles sp on sp.user_id = a.student_id;

-- Save and publish an approved achievement as a single transaction.
create or replace function public.admin_publish_achievement_news(
  p_achievement_id uuid, p_title text, p_category text, p_body text, p_entry_year integer
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_achievement public.achievements%rowtype;
  v_name text;
  v_program text;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if length(trim(coalesce(p_title, ''))) not between 1 and 300
    or length(trim(coalesce(p_body, ''))) not between 1 and 20000
    or p_category is null or p_category not in ('Akademik dan Ilmiah','Olahraga','Seni dan Budaya','Teknologi dan Inovasi','Kewirausahaan','Pengabdian dan Sosial','Riset/ dan Inovasi; STEM','Riset dan Inovasi; SSH','Minat khusus')
    or p_entry_year is null or p_entry_year not between 1900 and 2200
  then raise exception 'Isi berita tidak valid'; end if;
  select * into v_achievement from public.achievements where id = p_achievement_id for update;
  if not found or v_achievement.status <> 'approved' then raise exception 'Prestasi belum disetujui di database'; end if;
  if exists (select 1 from public.news_articles where achievement_id = p_achievement_id) then
    raise exception 'Prestasi ini sudah memiliki berita';
  end if;
  select p.full_name, s.program_study into v_name, v_program
    from public.profiles p join public.student_profiles s on s.user_id = p.user_id
    where p.user_id = v_achievement.student_id;
  if v_name is null or v_program is null then raise exception 'Profil mahasiswa tidak tersedia'; end if;
  if v_achievement.participation_type = 'Kelompok' then
    select string_agg(names.name, ', ' order by names.position) into v_name
    from (
      select (array_agg(trim(entry.name) order by entry.position))[1] as name, min(entry.position) as position
      from unnest(array[v_name] || v_achievement.group_members) with ordinality as entry(name,position)
      group by lower(trim(entry.name))
    ) names;
  end if;

  insert into public.news_articles(achievement_id, title, category, body, quote,
    public_student_name, public_program_study, public_entry_year, award, event_name, level)
  values (v_achievement.id, trim(p_title), p_category, trim(p_body), v_achievement.quote,
    v_name, v_program, p_entry_year, v_achievement.title, v_achievement.event_name, v_achievement.level)
  returning id into v_id;
  perform public.publish_news(v_id, null);
  return v_id;
end;
$$;
