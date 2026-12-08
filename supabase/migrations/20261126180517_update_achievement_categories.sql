-- Keep legacy categories valid for existing submissions and older clients.
alter table public.achievements drop constraint achievements_category_check;
alter table public.achievements add constraint achievements_category_check check (
  category in ('Akademik dan Ilmiah','Olahraga','Seni dan Budaya','Teknologi dan Inovasi','Kewirausahaan','Pengabdian dan Sosial','Riset/ dan Inovasi; STEM','Riset dan Inovasi; SSH','Minat khusus')
);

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
  insert into public.news_articles(achievement_id, title, category, body, quote,
    public_student_name, public_program_study, public_entry_year, award, event_name, level)
  values (v_achievement.id, trim(p_title), p_category, trim(p_body), v_achievement.quote,
    v_name, v_program, p_entry_year, v_achievement.title, v_achievement.event_name, v_achievement.level)
  returning id into v_id;
  perform public.publish_news(v_id, null);
  return v_id;
end;
$$;
