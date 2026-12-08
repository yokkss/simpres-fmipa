import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n")

test("Edge Function copy of the deadline parser matches the frontend version", () => {
  const frontend = read("src/services/competitionSubmissionDeadline.ts")
  const shared = read("supabase/functions/_shared/competitionSubmissionDeadline.ts")
  // The shared copy only adds a leading comment block.
  const sharedBody = shared.slice(shared.indexOf("export function"))
  assert.equal(sharedBody.trim(), frontend.trim())
})
