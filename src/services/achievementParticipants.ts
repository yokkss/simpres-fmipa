import type { ReviewItem } from "../types"

export function normalizeGroupMembers(names: string[], submitter: string): string[] {
  const seen = new Set([submitter.trim().toLocaleLowerCase("id-ID")])
  const members: string[] = []
  for (const value of names) {
    const name = value.trim()
    if (!name) continue
    if (name.length > 200) throw new Error("Nama peserta maksimal 200 karakter.")
    const key = name.toLocaleLowerCase("id-ID")
    if (seen.has(key)) continue
    seen.add(key)
    members.push(name)
  }
  if (!members.length || members.length > 99) throw new Error("Isi 1 sampai 99 nama anggota kelompok lainnya.")
  return members
}

export function achievementParticipantNames(item: ReviewItem): string[] {
  return item.participationType === "Kelompok" ? [item.student, ...(item.groupMembers || [])] : [item.student]
}
