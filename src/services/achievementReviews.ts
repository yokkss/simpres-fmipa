import type { CurrentUser, ReviewItem } from "../types"
import type { Database } from "../types/database.types"
import { supabase } from "./supabase"

type AchievementRecord = Database["public"]["Tables"]["achievements"]["Row"] & {
  document_name?: string | null
  document_url?: string | null
  photo_url?: string | null
  student_name?: string | null
  student_nim?: string | null
  student_prodi?: string | null
}

export function mapAchievementReview(
  row: AchievementRecord,
  user: CurrentUser,
  notes?: string | null,
  publishedAsNews = false,
): ReviewItem {
  return {
    id: row.id, dbId: row.id, studentId: row.student_id,
    student: row.student_name || user.name,
    nim: row.student_nim || user.nim || "—",
    prodi: row.student_prodi || user.prodi || "—",
    title: row.title, event: row.event_name, category: row.category, level: row.level,
    date: row.achievement_date, document: row.document_name || "sertifikat.pdf",
    documentUrl: row.document_url || undefined, photo: row.photo_url || undefined,
    description: row.description, quote: row.quote || undefined,
    organizer: row.organizer, rank: row.rank_description, location: row.location,
    supervisorName: row.supervisor_name || undefined,
    achievementType: row.achievement_type || undefined,
    academicYear: row.academic_year || undefined,
    assignmentLetterNumber: row.assignment_letter_number || undefined,
    assignmentLetterDate: row.assignment_letter_date || undefined,
    participationType: row.participation_type || undefined,
    groupMembers: row.group_members || [],
    skpiResult: row.result_category, skpiPoints: row.skpi_points ?? undefined,
    status: row.status === "approved" ? "Disetujui"
      : row.status === "rejected" ? "Ditolak"
      : row.status === "revision_requested" ? "Perlu Perbaikan" : "Menunggu",
    reviewNotes: notes || undefined, createdAt: row.submitted_at || row.created_at, publishedAsNews,
  }
}

export async function fetchAchievementReviews(user: CurrentUser): Promise<ReviewItem[]> {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  const db = supabase as any
  let query = db.from(user.role === "admin" ? "admin_achievement_verifications" : "achievements")
    .select("*").neq("status", "draft").order("created_at", { ascending: false })
  if (user.role !== "admin") query = query.eq("student_id", user.id)
  const { data: rows, error } = await query
  if (error) throw error
  if (!rows?.length) return []

  const { data: history, error: historyError } = await supabase.from("achievement_reviews")
    .select("achievement_id,notes,created_at").in("achievement_id", rows.map((r: AchievementRecord) => r.id))
    .order("created_at", { ascending: false }).order("id", { ascending: false })
  if (historyError) throw historyError
  const notes = new Map<string, string | null>()
  for (const entry of history || []) {
    if (!notes.has(entry.achievement_id)) notes.set(entry.achievement_id, entry.notes)
  }
  const published = new Set<string>()
  if (user.role === "admin") {
    const { data, error: newsError } = await supabase.from("news_articles")
      .select("achievement_id").eq("status", "published")
    if (newsError) throw newsError
    for (const entry of data || []) if (entry.achievement_id) published.add(entry.achievement_id)
  }
  return rows.map((row: AchievementRecord) => mapAchievementReview(row, user, notes.get(row.id), published.has(row.id)))
}
