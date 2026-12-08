-- Apply only at OTP cutover. Keep old rows and close the previous direct INSERT path.
drop policy if exists competition_submissions_insert on public.competition_submissions;
revoke insert on public.competition_submissions from anon, authenticated;
revoke insert (id, submitter_name, submitter_email, submitter_origin, institution_name, title, description,
  category, deadline_at, official_link, requirements, status, email_verified_at, created_at)
  on public.competition_submissions from anon, authenticated;

create or replace function simpres_private.verify_competition_challenge(p_challenge_id uuid, p_candidate_hmac bytea) returns text
language plpgsql security definer set search_path = '' as $$
declare c simpres_private.competition_email_challenges%rowtype; d simpres_private.competition_submission_drafts%rowtype; t timestamptz;
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  select * into c from simpres_private.competition_email_challenges where id = p_challenge_id for update;
  if not found then return 'invalid'; end if;
  select * into d from simpres_private.competition_submission_drafts where id = c.draft_id for update;
  if not found then return 'invalid'; end if;
  -- The lock wait may cross the expiry boundary; never reuse a pre-lock timestamp.
  t := clock_timestamp();
  if c.consumed_at is not null and c.code_hmac = p_candidate_hmac
     and c.expires_at > t and exists(select 1 from public.competition_submissions s where s.id = c.id) then
    return 'success';
  end if;
  if c.consumed_at is not null or c.invalidated_at is not null or c.expires_at <= t or c.failed_attempts >= 3
     or d.consumed_at is not null or d.expires_at <= t then return 'invalid'; end if;
  if p_candidate_hmac is null or c.code_hmac <> p_candidate_hmac then
    update simpres_private.competition_email_challenges set failed_attempts = failed_attempts + 1 where id = c.id;
    return 'invalid';
  end if;
  insert into public.competition_submissions(id, submitter_name, submitter_email, submitter_origin, institution_name, title, description, category, deadline_at, official_link, requirements, email_verified_at)
    values (c.id, d.payload->>'submitter_name', d.email, d.payload->>'submitter_origin', d.payload->>'institution_name', d.payload->>'title', d.payload->>'description', d.payload->>'category', (d.payload->>'deadline_at')::timestamptz, d.payload->>'official_link', d.payload->>'requirements', t);
  update simpres_private.competition_email_challenges set consumed_at = t where id = c.id;
  update simpres_private.competition_submission_drafts set consumed_at = t where id = d.id;
  return 'success';
end;
$$;
