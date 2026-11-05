import { useEffect, useState } from "react"
import type { CompetitionItem } from "../types"
import { parseCompetitionDeadline } from "../services/competitionDates"

// Refresh at the next deadline and when the user returns to the page.
export function useCompetitionClock(items: CompetitionItem[]): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const nextDeadline = items.reduce<number | null>((next, item) => {
      const deadline = parseCompetitionDeadline(item.deadlineAt || item.deadline)
      return deadline !== null && deadline >= now && (next === null || deadline < next) ? deadline : next
    }, null)
    const refresh = () => setNow(Date.now())
    const timer = nextDeadline === null ? undefined : window.setTimeout(refresh, Math.min(nextDeadline - now + 1, 2147483647))
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [items, now])

  return now
}
