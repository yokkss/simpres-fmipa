import { test } from "node:test"
import assert from "node:assert/strict"
import { isValidAcademicYear } from "../src/services/academicYear.ts"
import { parseCompetitionSubmissionDeadline } from "../src/services/competitionSubmissionDeadline.ts"

test("academic year must be two consecutive years", () => {
  assert.equal(isValidAcademicYear("2026/2027"), true)
  assert.equal(isValidAcademicYear("2026/2028"), false)
  assert.equal(isValidAcademicYear("2026-2027"), false)
  assert.equal(isValidAcademicYear("26/27"), false)
})

test("competition deadline without a time ends at 23:59:59 WITA", () => {
  assert.equal(parseCompetitionSubmissionDeadline("2026-12-31"), Date.parse("2026-12-31T23:59:59+08:00"))
  assert.equal(parseCompetitionSubmissionDeadline("2026-12-31T10:30"), Date.parse("2026-12-31T10:30:00+08:00"))
})

test("invalid deadlines are rejected", () => {
  assert.equal(parseCompetitionSubmissionDeadline("2026-02-30"), null)
  assert.equal(parseCompetitionSubmissionDeadline("31-12-2026"), null)
  assert.equal(parseCompetitionSubmissionDeadline(""), null)
})
