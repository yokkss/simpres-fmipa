-- Keep simpres_private.staff_login_limits small without pg_cron: each attempt
-- also removes rows whose window started more than a day ago. Windows last 15
-- minutes, so a day-old row can never affect a limit. Everything else is
-- unchanged from the previous definition.
create or replace function public.server_take_staff_login_attempt(p_id_hash text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare _current_time timestamptz; n integer;
begin
  if p_id_hash is null or p_id_hash !~ '^[0-9a-f]{64}$' then return false; end if;
  -- Read the time after waiting for the same key's transaction to complete.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('simpres-staff-login:' || p_id_hash, 0));
  _current_time := clock_timestamp();
  insert into simpres_private.staff_login_limits(id_hash, window_started_at, attempts)
    values (p_id_hash, _current_time, 1)
  on conflict (id_hash) do update set
    window_started_at = case when staff_login_limits.window_started_at <= _current_time - interval '15 minutes' then _current_time else staff_login_limits.window_started_at end,
    attempts = case when staff_login_limits.window_started_at <= _current_time - interval '15 minutes' then 1 else least(staff_login_limits.attempts + 1, 6) end
  returning attempts into n;
  delete from simpres_private.staff_login_limits
    where window_started_at < _current_time - interval '1 day'
      and id_hash <> p_id_hash;
  return n <= 5;
end $function$;
