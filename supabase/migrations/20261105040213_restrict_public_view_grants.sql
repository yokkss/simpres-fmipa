-- Restrict both public views to read-only access for application roles.
revoke all privileges on public.published_competitions, public.published_news from public, anon, authenticated;
grant select on public.published_competitions, public.published_news to anon, authenticated;
