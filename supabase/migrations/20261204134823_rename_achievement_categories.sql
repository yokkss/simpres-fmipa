-- Tidy two achievement category names (no rows used them yet):
--   'Riset/ dan Inovasi; STEM' -> 'Riset dan Inovasi; STEM'
--   'Minat khusus'             -> 'Minat Khusus'
-- Legacy categories stay accepted for existing records.

alter table public.achievements drop constraint achievements_category_check;

update public.achievements set category = 'Riset dan Inovasi; STEM' where category = 'Riset/ dan Inovasi; STEM';
update public.achievements set category = 'Minat Khusus' where category = 'Minat khusus';
update public.news_articles set category = 'Riset dan Inovasi; STEM' where category = 'Riset/ dan Inovasi; STEM';
update public.news_articles set category = 'Minat Khusus' where category = 'Minat khusus';

alter table public.achievements add constraint achievements_category_check check (
  category in (
    'Akademik dan Ilmiah', 'Olahraga', 'Seni dan Budaya', 'Teknologi dan Inovasi',
    'Kewirausahaan', 'Pengabdian dan Sosial',
    'Riset dan Inovasi; STEM', 'Riset dan Inovasi; SSH', 'Minat Khusus'
  )
);

-- admin_publish_achievement_news validates the news category against the
-- same list; rename the two values inside its body and keep the rest as is.
do $migration$
declare
  v_fn regprocedure := 'public.admin_publish_achievement_news(uuid,text,text,text,integer)'::regprocedure;
  v_def text := pg_get_functiondef(v_fn);
begin
  if position('''Riset/ dan Inovasi; STEM''' in v_def) = 0 or position('''Minat khusus''' in v_def) = 0 then
    raise exception 'Expected category names not found in %', v_fn;
  end if;
  v_def := replace(v_def, '''Riset/ dan Inovasi; STEM''', '''Riset dan Inovasi; STEM''');
  v_def := replace(v_def, '''Minat khusus''', '''Minat Khusus''');
  execute v_def;
end;
$migration$;
