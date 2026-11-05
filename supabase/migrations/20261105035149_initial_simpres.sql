-- Initial SIMPRES schema. Review and test locally before deployment.
-- No mock data, accounts, credentials, OTP delivery, or scheduled jobs are created.

create schema if not exists simpres_private;
revoke all on schema simpres_private from public, anon, authenticated;
grant usage on schema simpres_private to authenticated, service_role;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null check (length(trim(full_name)) between 1 and 200),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.student_profiles (
  user_id uuid primary key references public.profiles(user_id) on delete restrict,
  nim text not null unique check (nim ~ '^[0-9]{1,32}$'),
  program_study text not null check (length(trim(program_study)) > 0),
  entry_year smallint not null check (entry_year between 1900 and 2200)
);
create table public.staff_roles (
  user_id uuid primary key references public.profiles(user_id) on delete restrict,
  role text not null check (role in ('admin', 'petugas')),
  active boolean not null default true,
  granted_by uuid references public.profiles(user_id) on delete restrict,
  granted_at timestamptz not null default now()
);
create table simpres_private.staff_role_events (
  id bigint generated always as identity primary key,
  target_user_id uuid not null references public.profiles(user_id) on delete restrict,
  actor_id uuid not null references public.profiles(user_id) on delete restrict,
  role text not null check (role in ('admin', 'petugas')),
  active boolean not null,
  created_at timestamptz not null default now()
);

-- Helpers are not exposed as RPCs. They deliberately use empty search_path.
create function simpres_private.verified_user() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;
create function simpres_private.has_staff_role(p_roles text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select simpres_private.verified_user() and exists (
    select 1 from public.staff_roles s where s.user_id = auth.uid() and s.active and s.role = any(p_roles)
  );
$$;
create function simpres_private.is_student() returns boolean
language sql stable security definer set search_path = '' as $$
  select simpres_private.verified_user() and exists (select 1 from public.student_profiles s where s.user_id = auth.uid());
$$;
revoke all on function simpres_private.verified_user(), simpres_private.has_staff_role(text[]), simpres_private.is_student() from public, anon, authenticated;
grant execute on function simpres_private.verified_user(), simpres_private.has_staff_role(text[]), simpres_private.is_student() to authenticated;

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references public.student_profiles(user_id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 300),
  event_name text not null check (length(trim(event_name)) between 1 and 300),
  category text not null check (category in ('Akademik dan Ilmiah', 'Olahraga', 'Seni dan Budaya', 'Teknologi dan Inovasi', 'Kewirausahaan', 'Pengabdian dan Sosial')),
  level text not null check (level in ('Universitas', 'Regional', 'Nasional', 'Internasional')),
  organizer text not null, achievement_date date not null, location text not null,
  rank_description text not null, result_category text not null check (result_category in ('Juara 1', 'Juara 2', 'Juara 3', 'Finalis/Harapan', 'Peserta')),
  description text not null, quote text,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'revision_requested', 'approved', 'rejected')),
  skpi_points integer, skpi_rule_version text,
  submitted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check ((status = 'approved' and skpi_points is not null and skpi_rule_version is not null) or
         (status <> 'approved' and skpi_points is null and skpi_rule_version is null))
);
create index achievements_student_status_idx on public.achievements(student_id, status, created_at desc);
create index achievements_status_submitted_idx on public.achievements(status, submitted_at desc);

create table public.achievement_attachments (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null references public.achievements(id) on delete restrict,
  uploaded_by uuid not null default auth.uid() references public.profiles(user_id) on delete restrict,
  kind text not null check (kind in ('certificate', 'photo')),
  storage_path text not null unique check (length(storage_path) between 1 and 1024),
  original_name text not null, mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  is_current boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, achievement_id),
  check ((kind = 'certificate' and mime_type in ('application/pdf', 'image/jpeg', 'image/png') and size_bytes <= 10485760)
      or (kind = 'photo' and mime_type in ('image/jpeg', 'image/png', 'image/webp') and size_bytes <= 5242880))
);
create index achievement_attachments_achievement_idx on public.achievement_attachments(achievement_id);
create table public.achievement_photo_consents (
  achievement_id uuid primary key references public.achievements(id) on delete restrict,
  student_id uuid not null references public.student_profiles(user_id) on delete restrict,
  consent boolean not null default false,
  updated_at timestamptz not null default now()
);
create table simpres_private.achievement_photo_consent_events (
  id bigint generated always as identity primary key,
  achievement_id uuid not null references public.achievements(id) on delete restrict,
  student_id uuid not null references public.student_profiles(user_id) on delete restrict,
  consent boolean not null, recorded_at timestamptz not null default now()
);
create table public.achievement_reviews (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null references public.achievements(id) on delete restrict,
  reviewer_id uuid not null references public.profiles(user_id) on delete restrict,
  previous_status text not null, new_status text not null,
  notes text, created_at timestamptz not null default now()
);
create index achievement_reviews_achievement_idx on public.achievement_reviews(achievement_id, created_at);
create table public.achievement_revisions (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null references public.achievements(id) on delete restrict,
  revision_number integer not null check (revision_number > 0),
  submitted_by uuid not null references public.profiles(user_id) on delete restrict,
  snapshot jsonb not null, submitted_at timestamptz not null default now(),
  unique (achievement_id, revision_number)
);

-- Version v1 is the exact matrix in src/services/skpiPoints.ts.
create function simpres_private.skpi_points_v1(p_level text, p_result text) returns integer
language sql immutable set search_path = '' as $$
  select case p_level
    when 'Internasional' then case p_result when 'Juara 1' then 50 when 'Juara 2' then 45 when 'Juara 3' then 40 when 'Finalis/Harapan' then 30 when 'Peserta' then 15 end
    when 'Nasional' then case p_result when 'Juara 1' then 40 when 'Juara 2' then 35 when 'Juara 3' then 30 when 'Finalis/Harapan' then 20 when 'Peserta' then 10 end
    when 'Regional' then case p_result when 'Juara 1' then 30 when 'Juara 2' then 25 when 'Juara 3' then 20 when 'Finalis/Harapan' then 15 when 'Peserta' then 8 end
    when 'Universitas' then case p_result when 'Juara 1' then 20 when 'Juara 2' then 15 when 'Juara 3' then 10 when 'Finalis/Harapan' then 8 when 'Peserta' then 5 end
  end;
$$;
revoke all on function simpres_private.skpi_points_v1(text, text) from public, anon, authenticated;

create table public.competition_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null, submitter_email text not null,
  submitter_origin text not null check (submitter_origin in ('Mahasiswa Unud', 'Organisasi Kampus', 'Penyelenggara Eksternal', 'Umum')),
  institution_name text, title text not null, description text not null,
  category text not null check (category in ('Akademik', 'Non-akademik')),
  deadline_at timestamptz not null, official_link text not null check (official_link ~* '^https?://'), requirements text,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'rejected')),
  email_verified_at timestamptz not null, created_at timestamptz not null default now()
);
create index competition_submissions_status_idx on public.competition_submissions(status, created_at desc);
create table public.competition_submission_reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.competition_submissions(id) on delete restrict,
  reviewer_id uuid not null references public.profiles(user_id) on delete restrict,
  decision text not null check (decision in ('approved', 'rejected')),
  notes text, created_at timestamptz not null default now()
);
create index competition_submission_reviews_submission_idx on public.competition_submission_reviews(submission_id, created_at);

-- OTP records and RPCs are server-only. Email delivery, HMAC generation and abuse controls require a trusted server.
create table simpres_private.competition_submission_drafts (
  id uuid primary key default gen_random_uuid(), payload jsonb not null,
  email text not null, expires_at timestamptz not null,
  created_at timestamptz not null default now(), consumed_at timestamptz,
  check (expires_at > created_at)
);
create table simpres_private.competition_email_challenges (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references simpres_private.competition_submission_drafts(id) on delete restrict,
  code_hmac bytea not null, issued_at timestamptz not null default now(),
  expires_at timestamptz not null, failed_attempts integer not null default 0 check (failed_attempts between 0 and 3),
  consumed_at timestamptz, invalidated_at timestamptz,
  check (expires_at = issued_at + interval '5 minutes')
);
create index competition_email_challenges_draft_idx on simpres_private.competition_email_challenges(draft_id, issued_at desc);
create index competition_drafts_email_idx on simpres_private.competition_submission_drafts(lower(email), created_at desc);

-- HMAC must be computed by the trusted server over challenge ID, draft ID and OTP,
-- using a secret held outside the database. Neither plaintext OTP nor secret is persisted here.
create function simpres_private.issue_competition_challenge(p_draft_id uuid, p_challenge_id uuid, p_email text, p_payload jsonb, p_code_hmac bytea) returns void
language plpgsql security definer set search_path = '' as $$
declare t timestamptz; normalized_email text := lower(trim(p_email));
begin
  -- The checks below rely on a fresh snapshot after waiting for the lock.
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  if p_draft_id is null or p_challenge_id is null or normalized_email is null or length(normalized_email) = 0 or p_payload is null or octet_length(p_code_hmac) <> 32 or p_code_hmac is null then
    raise exception 'Data verifikasi tidak valid';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(normalized_email, 0));
  t := clock_timestamp();
  if exists (select 1 from simpres_private.competition_email_challenges c join simpres_private.competition_submission_drafts d on d.id = c.draft_id where lower(d.email) = normalized_email and c.issued_at > t - interval '60 seconds') then
    raise exception 'Tunggu sebelum meminta kode baru';
  end if;
  update simpres_private.competition_email_challenges c set invalidated_at = clock_timestamp()
    from simpres_private.competition_submission_drafts d where c.draft_id = d.id and lower(d.email) = normalized_email and c.consumed_at is null and c.invalidated_at is null;
  -- Invalidation may have waited for verification of an earlier challenge.
  t := clock_timestamp();
  insert into simpres_private.competition_submission_drafts(id, payload, email, expires_at, created_at)
    values (p_draft_id, p_payload, normalized_email, t + interval '5 minutes', t);
  insert into simpres_private.competition_email_challenges(id, draft_id, code_hmac, issued_at, expires_at)
    values (p_challenge_id, p_draft_id, p_code_hmac, t, t + interval '5 minutes');
end;
$$;

-- A wrong attempt returns normally so its increment is committed; callers must commit even on 'invalid'.
create function simpres_private.verify_competition_challenge(p_challenge_id uuid, p_candidate_hmac bytea) returns text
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
  if c.consumed_at is not null or c.invalidated_at is not null or c.expires_at <= t or c.failed_attempts >= 3
     or d.consumed_at is not null or d.expires_at <= t then return 'invalid'; end if;
  if p_candidate_hmac is null or c.code_hmac <> p_candidate_hmac then
    update simpres_private.competition_email_challenges set failed_attempts = failed_attempts + 1 where id = c.id;
    return 'invalid';
  end if;
  insert into public.competition_submissions(submitter_name, submitter_email, submitter_origin, institution_name, title, description, category, deadline_at, official_link, requirements, email_verified_at)
    values (d.payload->>'submitter_name', d.email, d.payload->>'submitter_origin', d.payload->>'institution_name', d.payload->>'title', d.payload->>'description', d.payload->>'category', (d.payload->>'deadline_at')::timestamptz, d.payload->>'official_link', d.payload->>'requirements', t);
  update simpres_private.competition_email_challenges set consumed_at = t where id = c.id;
  update simpres_private.competition_submission_drafts set consumed_at = t where id = d.id;
  return 'success';
end;
$$;
revoke all on function simpres_private.issue_competition_challenge(uuid,uuid,text,jsonb,bytea), simpres_private.verify_competition_challenge(uuid,bytea) from public, anon, authenticated;
grant execute on function simpres_private.issue_competition_challenge(uuid,uuid,text,jsonb,bytea), simpres_private.verify_competition_challenge(uuid,bytea) to service_role;

-- PostgREST exposes public RPCs, not the simpres_private schema. These wrappers are service-only.
create function public.server_issue_competition_challenge(p_draft_id uuid, p_challenge_id uuid, p_email text, p_payload jsonb, p_code_hmac bytea) returns void
language sql security invoker set search_path = '' as $$
  select simpres_private.issue_competition_challenge(p_draft_id, p_challenge_id, p_email, p_payload, p_code_hmac);
$$;
create function public.server_verify_competition_challenge(p_challenge_id uuid, p_candidate_hmac bytea) returns text
language sql security invoker set search_path = '' as $$
  select simpres_private.verify_competition_challenge(p_challenge_id, p_candidate_hmac);
$$;
revoke all on function public.server_issue_competition_challenge(uuid,uuid,text,jsonb,bytea), public.server_verify_competition_challenge(uuid,bytea) from public, anon, authenticated;
grant execute on function public.server_issue_competition_challenge(uuid,uuid,text,jsonb,bytea), public.server_verify_competition_challenge(uuid,bytea) to service_role;

create table public.competitions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid unique references public.competition_submissions(id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 300), category text not null check (category in ('Akademik', 'Non-akademik')),
  organizer text not null check (length(trim(organizer)) between 1 and 300),
  description text not null check (length(trim(description)) between 1 and 10000),
  official_link text check (official_link is null or (length(official_link) <= 2048 and official_link ~* '^https?://[^[:space:]/]+[^[:space:]]*$')),
  deadline_at timestamptz not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  published_at timestamptz, published_until timestamptz,
  created_by uuid not null default auth.uid() references public.profiles(user_id) on delete restrict,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (status <> 'published' or (published_at is not null and published_until is not null))
);
create index competitions_publication_idx on public.competitions(status, published_until, deadline_at);
create table public.competition_publication_events (
  id uuid primary key default gen_random_uuid(), competition_id uuid not null references public.competitions(id) on delete restrict,
  actor_id uuid not null references public.profiles(user_id) on delete restrict,
  action text not null check (action in ('publish', 'republish', 'extend_deadline', 'withdraw')),
  old_deadline_at timestamptz, new_deadline_at timestamptz, created_at timestamptz not null default now()
);
create index competition_publication_events_competition_idx on public.competition_publication_events(competition_id, created_at);

create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null unique references public.achievements(id) on delete restrict,
  title text not null, category text not null, body text not null, quote text,
  public_student_name text not null, public_program_study text not null, public_entry_year smallint,
  award text not null, event_name text not null, level text not null, photo_credit text,
  photo_attachment_id uuid,
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  published_at timestamptz, published_by uuid references public.profiles(user_id) on delete restrict,
  created_by uuid not null default auth.uid() references public.profiles(user_id) on delete restrict,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (photo_attachment_id, achievement_id) references public.achievement_attachments(id, achievement_id) on delete restrict,
  check (status <> 'published' or (published_at is not null and published_by is not null))
);
create index news_articles_status_published_idx on public.news_articles(status, published_at desc);

-- RLS is enabled even on server-only tables; no anonymous writes are permitted.
alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.staff_roles enable row level security;
alter table public.achievements enable row level security;
alter table public.achievement_attachments enable row level security;
alter table public.achievement_photo_consents enable row level security;
alter table public.achievement_reviews enable row level security;
alter table public.achievement_revisions enable row level security;
alter table public.competition_submissions enable row level security;
alter table public.competition_submission_reviews enable row level security;
alter table public.competitions enable row level security;
alter table public.competition_publication_events enable row level security;
alter table public.news_articles enable row level security;
alter table simpres_private.staff_role_events enable row level security;
alter table simpres_private.achievement_photo_consent_events enable row level security;
alter table simpres_private.competition_submission_drafts enable row level security;
alter table simpres_private.competition_email_challenges enable row level security;

revoke all on public.profiles, public.student_profiles, public.staff_roles, public.achievements,
  public.achievement_attachments, public.achievement_photo_consents, public.achievement_reviews,
  public.achievement_revisions, public.competition_submissions, public.competition_submission_reviews,
  public.competitions, public.competition_publication_events, public.news_articles from public, anon, authenticated;
grant select, insert, update, delete on public.profiles, public.student_profiles, public.staff_roles, public.achievements,
  public.achievement_attachments, public.achievement_photo_consents, public.achievement_reviews,
  public.achievement_revisions, public.competition_submissions, public.competition_submission_reviews,
  public.competitions, public.competition_publication_events, public.news_articles to service_role;
-- Staff role changes must go through the serialized function; initial bootstrap is a trusted operator task.
revoke all on public.staff_roles from service_role;
grant select on public.staff_roles to service_role;
-- Service-only RPCs own the write path; do not let service_role bypass OTP or role audit by direct DML.
revoke all on public.competition_submissions from service_role;
grant select on public.competition_submissions to service_role;
revoke all on simpres_private.staff_role_events, simpres_private.achievement_photo_consent_events, simpres_private.competition_submission_drafts, simpres_private.competition_email_challenges from public, anon, authenticated;
revoke all on simpres_private.staff_role_events, simpres_private.achievement_photo_consent_events, simpres_private.competition_submission_drafts, simpres_private.competition_email_challenges from service_role;
grant select on simpres_private.staff_role_events, simpres_private.achievement_photo_consent_events, simpres_private.competition_submission_drafts, simpres_private.competition_email_challenges to service_role;

create function simpres_private.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
create trigger profiles_touch before update on public.profiles for each row execute function simpres_private.touch_updated_at();
create trigger achievements_touch before update on public.achievements for each row execute function simpres_private.touch_updated_at();
create trigger photo_consents_touch before update on public.achievement_photo_consents for each row execute function simpres_private.touch_updated_at();
create trigger competitions_touch before update on public.competitions for each row execute function simpres_private.touch_updated_at();
create trigger news_articles_touch before update on public.news_articles for each row execute function simpres_private.touch_updated_at();
revoke all on function simpres_private.touch_updated_at() from public, anon, authenticated;
create function simpres_private.record_photo_consent() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into simpres_private.achievement_photo_consent_events(achievement_id, student_id, consent) values (new.achievement_id, new.student_id, new.consent);
  elsif old.consent is distinct from new.consent then
    insert into simpres_private.achievement_photo_consent_events(achievement_id, student_id, consent) values (new.achievement_id, new.student_id, new.consent);
  end if;
  return new;
end;
$$;
create trigger photo_consents_audit after insert or update on public.achievement_photo_consents for each row execute function simpres_private.record_photo_consent();
revoke all on function simpres_private.record_photo_consent() from public, anon, authenticated;
create policy profiles_read on public.profiles for select to authenticated using (simpres_private.verified_user() and (user_id = auth.uid() or simpres_private.has_staff_role(array['admin','petugas'])));
create policy profiles_update_own on public.profiles for update to authenticated using (simpres_private.verified_user() and user_id = auth.uid()) with check (user_id = auth.uid());
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
create policy students_read on public.student_profiles for select to authenticated using (simpres_private.verified_user() and (user_id = auth.uid() or simpres_private.has_staff_role(array['admin','petugas'])));
grant select on public.student_profiles to authenticated;
create policy staff_roles_read on public.staff_roles for select to authenticated using (simpres_private.has_staff_role(array['admin']) or (simpres_private.verified_user() and user_id = auth.uid()));
grant select on public.staff_roles to authenticated;

create policy achievements_read on public.achievements for select to authenticated using (simpres_private.verified_user() and (student_id = auth.uid() or simpres_private.has_staff_role(array['admin','petugas'])));
create policy achievements_insert on public.achievements for insert to authenticated with check (simpres_private.is_student() and student_id = auth.uid() and status = 'draft');
create policy achievements_update on public.achievements for update to authenticated using (simpres_private.is_student() and student_id = auth.uid() and status in ('draft','revision_requested')) with check (student_id = auth.uid() and status in ('draft','revision_requested'));
grant select on public.achievements to authenticated;
grant insert (title, event_name, category, level, organizer, achievement_date, location, rank_description, result_category, description, quote) on public.achievements to authenticated;
grant update (title, event_name, category, level, organizer, achievement_date, location, rank_description, result_category, description, quote) on public.achievements to authenticated;

create policy attachments_read on public.achievement_attachments for select to authenticated using (simpres_private.verified_user() and (uploaded_by = auth.uid() or simpres_private.has_staff_role(array['admin','petugas'])));
create policy attachments_insert on public.achievement_attachments for insert to authenticated with check (simpres_private.is_student() and uploaded_by = auth.uid() and storage_path like auth.uid()::text || '/' || achievement_id::text || '/%' and exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid() and a.status in ('draft','revision_requested')));
create policy attachments_update on public.achievement_attachments for update to authenticated using (simpres_private.is_student() and uploaded_by = auth.uid() and exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid() and a.status in ('draft','revision_requested'))) with check (uploaded_by = auth.uid() and exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid() and a.status in ('draft','revision_requested')));
grant select on public.achievement_attachments to authenticated;
grant insert (achievement_id, kind, storage_path, original_name, mime_type, size_bytes) on public.achievement_attachments to authenticated;
grant update (is_current) on public.achievement_attachments to authenticated;
create policy photo_consent_read on public.achievement_photo_consents for select to authenticated using (simpres_private.verified_user() and (student_id = auth.uid() or simpres_private.has_staff_role(array['admin','petugas'])));
create policy photo_consent_insert on public.achievement_photo_consents for insert to authenticated with check (simpres_private.is_student() and student_id = auth.uid() and exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid()));
create policy photo_consent_update on public.achievement_photo_consents for update to authenticated using (simpres_private.is_student() and student_id = auth.uid()) with check (student_id = auth.uid());
grant select on public.achievement_photo_consents to authenticated;
grant insert (achievement_id, student_id, consent) on public.achievement_photo_consents to authenticated;
grant update (consent) on public.achievement_photo_consents to authenticated;
create policy achievement_reviews_read on public.achievement_reviews for select to authenticated using (simpres_private.verified_user() and (simpres_private.has_staff_role(array['admin','petugas']) or exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid())));
create policy achievement_revisions_read on public.achievement_revisions for select to authenticated using (simpres_private.verified_user() and (simpres_private.has_staff_role(array['admin','petugas']) or exists (select 1 from public.achievements a where a.id = achievement_id and a.student_id = auth.uid())));
grant select on public.achievement_reviews, public.achievement_revisions to authenticated;
create policy competition_submissions_read on public.competition_submissions for select to authenticated using (simpres_private.has_staff_role(array['admin','petugas']));
create policy competition_reviews_read on public.competition_submission_reviews for select to authenticated using (simpres_private.has_staff_role(array['admin','petugas']));
grant select on public.competition_submissions, public.competition_submission_reviews to authenticated;
create policy competitions_staff_read on public.competitions for select to authenticated using (simpres_private.has_staff_role(array['admin','petugas']));
create policy competitions_admin_insert on public.competitions for insert to authenticated with check (simpres_private.has_staff_role(array['admin']) and created_by = auth.uid() and status = 'draft');
create policy competitions_admin_update on public.competitions for update to authenticated
  using (simpres_private.has_staff_role(array['admin']))
  with check (simpres_private.has_staff_role(array['admin']));
grant select on public.competitions to authenticated;
grant insert (submission_id, title, category, organizer, description, official_link, deadline_at) on public.competitions to authenticated;
grant update (title, description, organizer, official_link) on public.competitions to authenticated;
create policy competition_events_read on public.competition_publication_events for select to authenticated using (simpres_private.has_staff_role(array['admin','petugas']));
grant select on public.competition_publication_events to authenticated;
create policy news_staff_read on public.news_articles for select to authenticated using (simpres_private.has_staff_role(array['admin','petugas']));
create policy news_admin_insert on public.news_articles for insert to authenticated with check (simpres_private.has_staff_role(array['admin']) and created_by = auth.uid() and status = 'draft' and exists (select 1 from public.achievements a where a.id = achievement_id and a.status = 'approved'));
create policy news_admin_update on public.news_articles for update to authenticated using (simpres_private.has_staff_role(array['admin'])) with check (simpres_private.has_staff_role(array['admin']));
grant select on public.news_articles to authenticated;
grant insert (achievement_id, title, category, body, quote, public_student_name, public_program_study, public_entry_year, award, event_name, level, photo_credit) on public.news_articles to authenticated;
grant update (title, category, body, quote, public_student_name, public_program_study, public_entry_year, award, event_name, level, photo_credit) on public.news_articles to authenticated;

-- Explicit public projections: never expose simpres_private emails, NIM, storage paths or internal notes.
create view public.published_competitions with (security_barrier = true) as
  select id, title, category, organizer, description, official_link, deadline_at, published_at
  from public.competitions where status = 'published' and now() <= deadline_at and now() <= published_until;
create view public.published_news with (security_barrier = true) as
  select n.id, n.title, n.category, n.body, n.quote, n.public_student_name, n.public_program_study, n.public_entry_year, n.award, n.event_name, n.level, n.photo_credit, n.published_at,
    exists (
      select 1 from public.achievement_attachments a
      join public.achievements h on h.id = a.achievement_id and h.status = 'approved'
      join public.achievement_photo_consents c on c.achievement_id = h.id and c.student_id = h.student_id and c.consent
      join storage.objects o on o.bucket_id = 'achievement-photos' and o.name = a.storage_path
      where a.id = n.photo_attachment_id and a.achievement_id = n.achievement_id and a.kind = 'photo' and a.is_current
    ) as photo_available
  from public.news_articles n where n.status = 'published';
revoke all on public.published_competitions, public.published_news from public;
grant select on public.published_competitions, public.published_news to anon, authenticated;

-- Private objects only. Public photos require a server endpoint that rechecks published status and current consent on every request.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('achievement-certificates', 'achievement-certificates', false, 10485760, array['application/pdf','image/jpeg','image/png']),
  ('achievement-photos', 'achievement-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy simpres_evidence_upload on storage.objects for insert to authenticated with check (
  bucket_id in ('achievement-certificates','achievement-photos') and simpres_private.is_student()
  and split_part(name, '/', 1) = auth.uid()::text
  and exists (select 1 from public.achievements a where a.id::text = split_part(name, '/', 2) and a.student_id = auth.uid() and a.status in ('draft','revision_requested'))
);
create policy simpres_evidence_read on storage.objects for select to authenticated using (
  bucket_id in ('achievement-certificates','achievement-photos') and simpres_private.verified_user()
  and (split_part(name, '/', 1) = auth.uid()::text or simpres_private.has_staff_role(array['admin','petugas']))
);

-- Sensitive state changes are only available through narrowly scoped RPCs below.
create function public.submit_achievement(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.achievements%rowtype; next_revision integer;
begin
  if not simpres_private.is_student() then raise exception 'Akses ditolak'; end if;
  select * into a from public.achievements where id = p_id and student_id = auth.uid() for update;
  if not found or a.status not in ('draft','revision_requested') then raise exception 'Pengajuan tidak dapat dikirim'; end if;
  if not exists (select 1 from public.achievement_attachments x join storage.objects o on o.name = x.storage_path and o.bucket_id = 'achievement-certificates' where x.achievement_id = a.id and x.kind = 'certificate' and x.is_current) then
    raise exception 'Sertifikat wajib dilampirkan';
  end if;
  select coalesce(max(revision_number), 0) + 1 into next_revision from public.achievement_revisions where achievement_id = a.id;
  insert into public.achievement_revisions(achievement_id, revision_number, submitted_by, snapshot)
  values (a.id, next_revision, auth.uid(), to_jsonb(a) || jsonb_build_object(
    'attachments', (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), '[]'::jsonb) from public.achievement_attachments x where x.achievement_id = a.id)
  ));
  update public.achievements set status = 'submitted', submitted_at = now(), updated_at = now() where id = a.id;
end;
$$;

create function public.review_achievement(p_id uuid, p_decision text, p_notes text default null, p_result text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.achievements%rowtype; points integer;
begin
  if not simpres_private.has_staff_role(array['admin','petugas']) then raise exception 'Akses ditolak'; end if;
  if p_decision is null or p_decision not in ('revision_requested','approved','rejected') then raise exception 'Keputusan tidak valid'; end if;
  if p_decision in ('revision_requested','rejected') and coalesce(length(trim(p_notes)), 0) = 0 then raise exception 'Catatan wajib diisi'; end if;
  select * into a from public.achievements where id = p_id for update;
  if not found or a.status <> 'submitted' then raise exception 'Pengajuan tidak menunggu verifikasi'; end if;
  if p_decision = 'approved' then
    points := simpres_private.skpi_points_v1(a.level, p_result);
    if points is null then raise exception 'Kategori hasil SKPI tidak valid'; end if;
  end if;
  insert into public.achievement_reviews(achievement_id, reviewer_id, previous_status, new_status, notes) values (p_id, auth.uid(), a.status, p_decision, p_notes);
  update public.achievements set status = p_decision, result_category = case when p_decision = 'approved' then p_result else result_category end,
    skpi_points = points, skpi_rule_version = case when p_decision = 'approved' then 'v1' else null end, updated_at = now() where id = p_id;
end;
$$;

create function public.review_competition_submission(p_id uuid, p_decision text, p_notes text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare current_status text;
begin
  if not simpres_private.has_staff_role(array['admin','petugas']) then raise exception 'Akses ditolak'; end if;
  if p_decision is null or p_decision not in ('approved','rejected') then raise exception 'Keputusan tidak valid'; end if;
  if p_decision = 'rejected' and coalesce(length(trim(p_notes)), 0) = 0 then raise exception 'Alasan penolakan wajib diisi'; end if;
  select status into current_status from public.competition_submissions where id = p_id for update;
  if not found or current_status <> 'submitted' then raise exception 'Pengajuan tidak menunggu verifikasi'; end if;
  insert into public.competition_submission_reviews(submission_id, reviewer_id, decision, notes) values (p_id, auth.uid(), p_decision, p_notes);
  update public.competition_submissions set status = p_decision where id = p_id;
end;
$$;

create function public.publish_news(p_id uuid, p_photo_attachment_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare n public.news_articles%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  select * into n from public.news_articles where id = p_id for update;
  if not found or not exists (select 1 from public.achievements a where a.id = n.achievement_id and a.status = 'approved') then raise exception 'Prestasi belum disetujui'; end if;
  if p_photo_attachment_id is not null and not exists (
    select 1 from public.achievement_attachments a join public.achievement_photo_consents c on c.achievement_id = a.achievement_id
    join public.achievements h on h.id = a.achievement_id and h.student_id = c.student_id
    join storage.objects o on o.bucket_id = 'achievement-photos' and o.name = a.storage_path
    where a.id = p_photo_attachment_id and a.achievement_id = n.achievement_id and a.kind = 'photo' and a.is_current and c.consent
  ) then raise exception 'Foto tidak tersedia atau belum disetujui mahasiswa'; end if;
  update public.news_articles set status = 'published', photo_attachment_id = p_photo_attachment_id,
    published_at = coalesce(published_at, now()), published_by = auth.uid(), updated_at = now() where id = p_id;
end;
$$;
create function public.withdraw_news(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  update public.news_articles set status = 'withdrawn', updated_at = now() where id = p_id and status = 'published';
  if not found then raise exception 'Berita tidak sedang terbit'; end if;
end;
$$;

create function public.set_competition_deadline(p_id uuid, p_deadline_at timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
declare old_deadline timestamptz;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  if p_deadline_at is null or p_deadline_at <= now() then raise exception 'Tenggat harus di masa depan'; end if;
  select deadline_at into old_deadline from public.competitions where id = p_id for update;
  if not found or p_deadline_at <= old_deadline then raise exception 'Tenggat baru harus lebih lambat'; end if;
  update public.competitions set deadline_at = p_deadline_at, updated_at = now() where id = p_id;
  insert into public.competition_publication_events(competition_id, actor_id, action, old_deadline_at, new_deadline_at)
    values (p_id, auth.uid(), 'extend_deadline', old_deadline, p_deadline_at);
end;
$$;
create function public.publish_competition(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.competitions%rowtype;
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  select * into c from public.competitions where id = p_id for update;
  if not found or c.deadline_at <= now() then raise exception 'Lomba tidak tersedia atau tenggat telah lewat'; end if;
  if c.submission_id is not null and not exists (select 1 from public.competition_submissions s where s.id = c.submission_id and s.status = 'approved') then raise exception 'Pengajuan lomba belum disetujui'; end if;
  update public.competitions set status = 'published', published_at = now(), published_until = c.deadline_at, updated_at = now() where id = p_id;
  insert into public.competition_publication_events(competition_id, actor_id, action, new_deadline_at)
    values (p_id, auth.uid(), case when c.published_at is null then 'publish' else 'republish' end, c.deadline_at);
end;
$$;
create function public.withdraw_competition(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  update public.competitions set status = 'withdrawn', updated_at = now() where id = p_id and status = 'published';
  if not found then raise exception 'Lomba tidak sedang diterbitkan'; end if;
  insert into public.competition_publication_events(competition_id, actor_id, action) values (p_id, auth.uid(), 'withdraw');
end;
$$;

create function public.set_staff_role(p_user_id uuid, p_role text, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Transaksi harus menggunakan READ COMMITTED'; end if;
  -- Global, transaction-scoped staff-role lock. Two-int advisory keys use a
  -- separate key space from the bigint lock used for OTP email addresses.
  perform pg_catalog.pg_advisory_xact_lock(1397312848, 1);
  -- Recheck the actor *after* the lock: another admin may have revoked access while waiting.
  if not exists (
    select 1 from public.staff_roles s join auth.users u on u.id = s.user_id
    where s.user_id = auth.uid() and s.role = 'admin' and s.active and u.email_confirmed_at is not null
  ) then raise exception 'Akses ditolak'; end if;
  if p_user_id = auth.uid() or p_user_id is null or p_role is null or p_role not in ('admin','petugas') or p_active is null then raise exception 'Penetapan peran tidak valid'; end if;
  if not exists (select 1 from public.profiles p join auth.users u on u.id = p.user_id where p.user_id = p_user_id and u.email_confirmed_at is not null) then raise exception 'Akun tidak tersedia atau email belum terverifikasi'; end if;
  if exists (select 1 from public.staff_roles s where s.user_id = p_user_id and s.role = 'admin' and s.active)
     and (p_role <> 'admin' or not p_active)
     and (select count(*) from public.staff_roles s join auth.users u on u.id = s.user_id
          where s.role = 'admin' and s.active and u.email_confirmed_at is not null) <= 1 then
    raise exception 'Admin aktif terakhir tidak dapat dinonaktifkan atau diubah perannya';
  end if;
  insert into public.staff_roles(user_id, role, active, granted_by, granted_at) values (p_user_id, p_role, p_active, auth.uid(), now())
    on conflict (user_id) do update set role = excluded.role, active = excluded.active, granted_by = excluded.granted_by, granted_at = excluded.granted_at;
  insert into simpres_private.staff_role_events(target_user_id, actor_id, role, active) values (p_user_id, auth.uid(), p_role, p_active);
end;
$$;

-- The application must use this for date-only inputs; explicit times must also be converted from Asia/Makassar server-side.
create function public.wita_end_of_day(p_date date) returns timestamptz
language sql immutable strict set search_path = '' as $$
  select (p_date + time '23:59:59') at time zone 'Asia/Makassar';
$$;
create function public.admin_statistics() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not simpres_private.has_staff_role(array['admin']) then raise exception 'Akses ditolak'; end if;
  return jsonb_build_object(
    'approved_achievements', (select count(*) from public.achievements where status = 'approved'),
    'students_with_achievements', (select count(distinct student_id) from public.achievements where status = 'approved'),
    'active_competitions', (select count(*) from public.competitions where status = 'published' and now() <= deadline_at and now() <= published_until),
    'published_articles', (select count(*) from public.news_articles where status = 'published')
  );
end;
$$;

revoke all on function public.submit_achievement(uuid), public.review_achievement(uuid,text,text,text), public.review_competition_submission(uuid,text,text), public.publish_news(uuid,uuid), public.withdraw_news(uuid), public.set_competition_deadline(uuid,timestamptz), public.publish_competition(uuid), public.withdraw_competition(uuid), public.set_staff_role(uuid,text,boolean), public.wita_end_of_day(date), public.admin_statistics() from public, anon, authenticated;
grant execute on function public.submit_achievement(uuid), public.review_achievement(uuid,text,text,text), public.review_competition_submission(uuid,text,text), public.publish_news(uuid,uuid), public.withdraw_news(uuid), public.set_competition_deadline(uuid,timestamptz), public.publish_competition(uuid), public.withdraw_competition(uuid), public.set_staff_role(uuid,text,boolean), public.wita_end_of_day(date), public.admin_statistics() to authenticated;
