// Text checks only. This does not execute SQL or prove permissions/concurrency.
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"

const sql = readFileSync(new URL("../migrations/20261105052709_bootstrap_first_admin.sql", import.meta.url), "utf8")
function before(a, b) {
  const first = sql.indexOf(a)
  const second = sql.indexOf(b)
  assert.ok(first >= 0 && second > first, `Expected ${a} before ${b}`)
}
assert.match(sql, /security invoker set search_path = ''/i)
assert.match(sql, /revoke all on function simpres_private\.bootstrap_first_admin\(uuid,text,text,text\) from public, anon, authenticated, service_role/i)
assert.match(sql, /alter table simpres_private\.admin_bootstrap_events enable row level security/i)
assert.match(sql, /auth\.uid\(\) is not null/)
assert.match(sql, /transaction_isolation.*read committed/)
before("pg_advisory_xact_lock(1397312848, 1)", "where s.role = 'admin' and s.active")
before("where s.role = 'admin' and s.active", "insert into public.profiles")
before("u.email_confirmed_at is not null for update", "insert into public.staff_roles")
before("from public.student_profiles", "insert into public.staff_roles")
before("insert into public.staff_roles", "insert into simpres_private.staff_administrator_ids")
before("insert into simpres_private.staff_administrator_ids", "insert into simpres_private.admin_bootstrap_events")
assert.match(sql, /on conflict \(user_id\) do nothing/)
assert.doesNotMatch(sql, /password/i)
console.log("Static bootstrap migration checks passed; PostgreSQL tests are still required")
