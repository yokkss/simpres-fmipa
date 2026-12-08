-- Temporary testing mode: keep unverified email distinct from verified records.
alter table public.competition_submissions alter column email_verified_at drop not null;
drop policy if exists competition_submissions_insert on public.competition_submissions;
create policy competition_submissions_insert on public.competition_submissions
  for insert to anon, authenticated
  with check (status = 'submitted' and email_verified_at is null);
