export const SKPI_RESULTS = ["Juara 1", "Juara 2", "Juara 3", "Finalis/Harapan", "Peserta"] as const
export type SkpiResult = typeof SKPI_RESULTS[number]

const POINTS: Record<string, readonly number[]> = {
  internasional: [50, 45, 40, 30, 15],
  nasional: [40, 35, 30, 20, 10],
  regional: [30, 25, 20, 15, 8],
  universitas: [20, 15, 10, 8, 5],
}

export function inferSkpiResult(rank?: string): SkpiResult | null {
  if (!rank) return null
  const value = rank.trim().toLowerCase()
  if (/\b(finalis|harapan)\b/.test(value)) return "Finalis/Harapan"
  if (/\bjuara\s*1\b/.test(value)) return "Juara 1"
  if (/\bjuara\s*2\b/.test(value)) return "Juara 2"
  if (/\bjuara\s*3\b/.test(value)) return "Juara 3"
  if (value === "peserta") return "Peserta"
  return null
}

export function calculateSkpiPoints(level: string, result?: string | null): number | null {
  const normalized = level.trim().toLowerCase()
  const key = normalized === "provinsi" || normalized === "regional/provinsi" ? "regional" :
    normalized === "lokal" || normalized === "universitas/lokal" ? "universitas" : normalized
  const index = SKPI_RESULTS.findIndex((entry) => entry === result)
  return POINTS[key] && index >= 0 ? POINTS[key][index] : null
}
