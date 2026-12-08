-- Older forms still call the two-argument function, where uploads stay private.
create function public.submit_achievement_with_files(
  p_id uuid, p_files jsonb, p_use_photo_as_news_cover boolean
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform public.submit_achievement_with_files(p_id, p_files);

  if p_use_photo_as_news_cover and exists (
    select 1 from public.achievement_attachments
    where achievement_id = p_id and kind = 'photo' and is_current
  ) then
    perform public.set_achievement_photo_consent(p_id, true);
  end if;
end;
$$;

revoke execute on function public.submit_achievement_with_files(uuid,jsonb,boolean)
  from public, anon, authenticated;
grant execute on function public.submit_achievement_with_files(uuid,jsonb,boolean)
  to authenticated;
