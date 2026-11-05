import type { CompetitionItem } from "../types"

const MONTHS: Record<string, number> = {
  januari: 0, jan: 0, februari: 1, feb: 1, maret: 2, mar: 2,
  april: 3, apr: 3, mei: 4, juni: 5, jun: 5, juli: 6, jul: 6,
  agustus: 7, agu: 7, agt: 7, september: 8, sep: 8,
  oktober: 9, okt: 9, november: 10, nov: 10, desember: 11, des: 11,
}

// Date-only deadlines remain open through the end of that local calendar day.
export function parseCompetitionDeadline(value: string): number | null {
  const text = value.trim()
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  const indonesianDate = /^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/i.exec(text)
  if (isoDate || indonesianDate) {
    const year = Number(isoDate ? isoDate[1] : indonesianDate![3])
    const month = isoDate ? Number(isoDate[2]) - 1 : MONTHS[indonesianDate![2].toLowerCase()]
    const day = Number(isoDate ? isoDate[3] : indonesianDate![1])
    if (month === undefined) return null
    const date = new Date(year, month, day, 23, 59, 59, 999)
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date.getTime() : null
  }
  if (!/^\d{4}-\d{2}-\d{2}T/.test(text)) return null
  const timestamp = Date.parse(text)
  return Number.isFinite(timestamp) ? timestamp : null
}

export function getCompetitionStatus(item: CompetitionItem, now = Date.now()): "active" | "archived" | "invalid" {
  const deadline = parseCompetitionDeadline(item.deadlineAt || item.deadline)
  if (deadline === null) return "invalid"
  return deadline < now ? "archived" : "active"
}
