create function public.set_achievement_photo_consent(p_achievement_id uuid, p_consent boolean)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (
    select 1 from public.achievements
    where id = p_achievement_id and student_id = auth.uid()
  ) then raise exception 'Akses ditolak'; end if;

  if p_consent and not exists (
    select 1 from public.achievement_attachments
    where achievement_id = p_achievement_id and kind = 'photo' and is_current
  ) then raise exception 'Foto dokumentasi tidak tersedia'; end if;

  insert into public.achievement_photo_consents (achievement_id, student_id, consent)
  values (p_achievement_id, auth.uid(), p_consent)
  on conflict (achievement_id) do update set consent = excluded.consent;
end;
$$;

create function public.admin_publish_achievement_news(
  p_achievement_id uuid, p_title text, p_category text, p_body text,
  p_entry_year integer, p_photo_attachment_id uuid
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare article_id uuid;
begin
  article_id := public.admin_publish_achievement_news(
    p_achievement_id, p_title, p_category, p_body, p_entry_year
  );
  if p_photo_attachment_id is not null then
    perform public.publish_news(article_id, p_photo_attachment_id);
  end if;
  return article_id;
end;
$$;

create function public.admin_set_published_news_photo(p_achievement_id uuid, p_photo_attachment_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare article_id uuid;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;

  select id into article_id from public.news_articles
  where achievement_id = p_achievement_id and status = 'published'
  for update;
  if not found then raise exception 'Berita tidak sedang terbit'; end if;

  perform public.publish_news(article_id, p_photo_attachment_id);
  return article_id;
end;
$$;

create function public.server_published_news_photo_path(p_news_id uuid)
returns text language sql stable security invoker set search_path = '' as $$
  select a.storage_path
  from simpres_private.published_news_reader as p
  join public.news_articles as n on n.id = p.id
  join public.achievement_attachments as a on a.id = n.photo_attachment_id
  where p.id = p_news_id and p.photo_available;
$$;

revoke execute on function public.set_achievement_photo_consent(uuid,boolean),
  public.admin_publish_achievement_news(uuid,text,text,text,integer,uuid),
  public.admin_set_published_news_photo(uuid,uuid) from public, anon, authenticated;
grant execute on function public.set_achievement_photo_consent(uuid,boolean),
  public.admin_publish_achievement_news(uuid,text,text,text,integer,uuid),
  public.admin_set_published_news_photo(uuid,uuid) to authenticated;

revoke execute on function public.server_published_news_photo_path(uuid) from public, anon, authenticated;
grant select on simpres_private.published_news_reader to service_role;
grant execute on function public.server_published_news_photo_path(uuid) to service_role;
