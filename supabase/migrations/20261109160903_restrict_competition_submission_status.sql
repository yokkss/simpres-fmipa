-- Public submissions must enter the admin queue, never self-approve.
drop policy if exists competition_submissions_insert on public.competition_submissions;
create policy competition_submissions_insert on public.competition_submissions
  for insert to anon, authenticated with check (status = 'submitted');
