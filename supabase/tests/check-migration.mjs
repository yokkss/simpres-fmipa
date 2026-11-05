// Static checks only: these do not execute SQL or replace PostgreSQL/RLS tests.
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"

const sql = readFileSync(new URL("../migrations/20261105035149_initial_simpres.sql", import.meta.url), "utf8")
const source = readFileSync(new URL("../../src/services/skpiPoints.ts", import.meta.url), "utf8")
const outcomes = ["Juara 1", "Juara 2", "Juara 3", "Finalis/Harapan", "Peserta"]
for (const level of ["Internasional", "Nasional", "Regional", "Universitas"]) {
  const tsRow = source.match(new RegExp(`\\b${level.toLowerCase()}: \\[([^\\]]+)\\]`))
  const sqlRow = sql.match(new RegExp(`when '${level}' then case p_result(.*?) end`, "s"))
  assert.ok(tsRow && sqlRow, `Missing SKPI row: ${level}`)
  const expected = tsRow[1].split(",").map(Number)
  const actual = outcomes.map((result) => {
    const match = sqlRow[1].match(new RegExp(`when '${result}' then (\\d+)`))
    assert.ok(match, `Missing ${level} / ${result}`)
    return Number(match[1])
  })
  assert.deepEqual(actual, expected, `SKPI mismatch: ${level}`)
}
for (const table of ["profiles", "student_profiles", "staff_roles", "achievements", "achievement_attachments", "achievement_photo_consents", "achievement_reviews", "achievement_revisions", "competition_submissions", "competition_submission_reviews", "competitions", "competition_publication_events", "news_articles"]) {
  assert.ok(sql.includes(`alter table public.${table} enable row level security;`), `Missing RLS: ${table}`)
}
assert.match(sql, /failed_attempts between 0 and 3/)
assert.match(sql, /interval '60 seconds'/)
assert.match(sql, /expires_at = issued_at \+ interval '5 minutes'/)
assert.match(sql, /achievement_id uuid not null unique references public\.achievements/)
assert.match(sql, /now\(\) <= deadline_at and now\(\) <= published_until/)
assert.match(sql, /at time zone 'Asia\/Makassar'/)
assert.match(sql, /create policy competitions_admin_update[\s\S]*?using \(simpres_private\.has_staff_role\(array\['admin'\]\)\)[\s\S]*?with check \(simpres_private\.has_staff_role\(array\['admin'\]\)\)/)
assert.match(sql, /grant update \(title, description, organizer, official_link\) on public\.competitions to authenticated/)
assert.match(sql, /length\(trim\(title\)\) between 1 and 300/)
assert.match(sql, /description text not null check \(length\(trim\(description\)\) between 1 and 10000\)/)
assert.match(sql, /length\(official_link\) <= 2048/)
const newsView = sql.slice(sql.indexOf("create view public.published_news"), sql.indexOf("revoke all on public.published_competitions"))
assert.match(newsView, /c\.consent/)
assert.match(newsView, /a\.id = n\.photo_attachment_id/)
assert.match(newsView, /as photo_available/)
assert.match(newsView, /where n\.status = 'published'/)
assert.match(sql, /create table public\.student_profiles \([\s\S]*?references public\.profiles\(user_id\)/)
assert.match(sql, /create table public\.staff_roles \([\s\S]*?references public\.profiles\(user_id\)/)
assert.ok(!/revoke all on all tables in schema public/i.test(sql), "Do not revoke privileges on unrelated public tables")

// These checks detect missing guards/order in the migration text only; PostgreSQL
// must still execute multi-session tests to establish concurrency behavior.
function body(name) {
  const start = sql.indexOf(`create function ${name}(`)
  assert.notEqual(start, -1, `Missing function ${name}`)
  const end = sql.indexOf("\n$$;", start)
  assert.notEqual(end, -1, `Missing function terminator: ${name}`)
  return sql.slice(start, end)
}
function before(text, first, second) {
  const a = text.indexOf(first)
  const b = text.indexOf(second)
  assert.ok(a >= 0 && b > a, `Expected ${first} before ${second}`)
}
const issue = body("simpres_private.issue_competition_challenge")
before(issue, "pg_advisory_xact_lock", "t := clock_timestamp()")
before(issue, "update simpres_private.competition_email_challenges", "t := clock_timestamp();\n  insert into")
assert.match(issue, /transaction_isolation.*read committed/)
const verify = body("simpres_private.verify_competition_challenge")
before(verify, "from simpres_private.competition_email_challenges where id = p_challenge_id for update", "t := clock_timestamp()")
before(verify, "from simpres_private.competition_submission_drafts where id = c.draft_id for update", "t := clock_timestamp()")
before(verify, "t := clock_timestamp()", "c.expires_at <= t")
before(verify, "c.failed_attempts >= 3", "failed_attempts = failed_attempts + 1")
before(verify, "c.consumed_at is not null", "insert into public.competition_submissions")
before(verify, "insert into public.competition_submissions", "set consumed_at = t")
assert.match(verify, /transaction_isolation.*read committed/)
const staff = body("public.set_staff_role")
before(staff, "pg_advisory_xact_lock(1397312848, 1)", "where s.user_id = auth.uid()")
before(staff, "where s.user_id = auth.uid()", "insert into public.staff_roles")
assert.match(staff, /transaction_isolation.*read committed/)
assert.match(staff, /count\(\*\).*?<= 1/s)
assert.match(staff, /p_user_id = auth\.uid\(\)/)
assert.match(sql, /revoke all on public\.staff_roles from service_role/)
assert.match(sql, /revoke all on public\.competition_submissions from service_role/)
assert.match(sql, /revoke all on simpres_private\.staff_role_events, simpres_private\.achievement_photo_consent_events, simpres_private\.competition_submission_drafts, simpres_private\.competition_email_challenges from service_role/)
console.log("Static checks passed: SKPI matrix, RLS declarations, OTP/admin guard order, publication and WITA rules")
