// Copy of src/services/competitionSubmissionDeadline.ts for Edge Functions, so a
// function deploy does not depend on the frontend folder. tests/sharedCode.test.ts
// fails if the two copies drift apart.

export function parseCompetitionSubmissionDeadline(value: string): number | null {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?$/.exec(value)
  if (!match) return null

  const localDateTime = `${match[1]}T${match[2] ? `${match[2]}:00` : "23:59:59"}`
  const timestamp = Date.parse(`${localDateTime}+08:00`)
  if (!Number.isFinite(timestamp)) return null

  const normalized = new Date(timestamp + 8 * 60 * 60 * 1000).toISOString().slice(0, 19)
  return normalized === localDateTime ? timestamp : null
}
