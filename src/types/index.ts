import { ReactNode } from "react"

export type Page = "dashboard" | "submit" | "submitCompetition" | "portfolio" | "competitions" | "news" | "statistics" | "settings" | "admin" | "adminAnalytics" | "adminCompetitions" | "adminUsers" | "notFound"

export type Role = "student" | "admin" | null

export type IconName = "grid" | "plus" | "award" | "calendar" | "news" | "settings" | "bell" | "search" | "clock" | "check" | "alert" | "arrow" | "file" | "upload" | "user" | "logout" | "menu" | "close" | "sparkle"

export type AchievementStatus = "Menunggu" | "Disetujui" | "Perlu Perbaikan" | "Ditolak"

export type CompetitionSubmissionStatus = "pending" | "approved" | "rejected" | "published"

export type SubmitterOrigin = "Mahasiswa Unud" | "Organisasi Kampus" | "Penyelenggara Eksternal" | "Umum"

export interface CompetitionSubmissionItem {
  id: string
  submitterName: string
  submitterEmail: string
  submitterOrigin: SubmitterOrigin
  institutionName?: string
  title: string
  description: string
  category: string
  deadline: string
  officialLink: string
  requirements?: string
  createdAt: string
  status: CompetitionSubmissionStatus
  rejectionReason?: string
  reviewedAt?: string
  /** Poster sent by the submitter (private storage path). */
  posterPath?: string
}

export interface CompetitionItem {
  publishedAt?: string
  id?: number | string
  title: string
  category: string
  deadline: string
  deadlineAt?: string
  organizer: string
  color?: string
  description?: string
  link?: string
  /** Storage path of the poster (1080 x 1350); set when publishing. */
  posterPath?: string
  /** Public URL of the poster, for display. */
  posterUrl?: string
}

export interface ArticleItem {
  entryYear?: number
  id?: number | string
  reviewId?: number | string
  publishedAt?: string
  title: string
  date: string
  category: string
  student: string
  program: string
  award: string
  event: string
  level: string
  image: string
  credit?: string
  /** Profile photo of the submitting student (published news only). */
  studentPhoto?: string
  description: string
  quote?: string
}

export const ACHIEVEMENT_CATEGORIES = [
  "Olahraga",
  "Riset dan Inovasi; STEM",
  "Riset dan Inovasi; SSH",
  "Seni dan Budaya",
  "Minat Khusus",
]

export type AchievementCategory = "Olahraga" | "Riset dan Inovasi; STEM" | "Riset dan Inovasi; SSH" | "Seni dan Budaya" | "Minat Khusus"

export const ACHIEVEMENT_TYPES = ["Prestasi PDDIKTI", "Prestasi Non DIKTI"]
export const PARTICIPATION_TYPES = ["Individu", "Kelompok"]

export interface ReviewItem {
  id: number | string
  dbId?: string
  studentId?: string
  student: string
  nim: string
  prodi: string
  title: string
  category: AchievementCategory | string
  level: string
  date: string
  document: string
  documentUrl?: string
  photo?: string
  description?: string
  quote?: string
  organizer?: string
  supervisorName?: string
  achievementType?: string
  academicYear?: string
  assignmentLetterNumber?: string
  assignmentLetterDate?: string
  participationType?: string
  groupMembers?: string[]
  status: AchievementStatus
  publishedAsNews?: boolean
  skpiPoints?: number
  skpiResult?: string
  reviewNotes?: string
  event?: string
  rank?: string
  location?: string
  filesCount?: number
  createdAt?: string
}

export interface CurrentUser {
  id: string
  name: string
  email: string
  phone?: string
  notifications?: {
    notify_reviews: boolean
    notify_competitions: boolean
    notify_deadlines: boolean
  }
  nim?: string
  prodi?: string
  entryYear?: number
  role: Role
  /** Staff level for role "admin": "admin" is Super Admin, "petugas" is Staf. */
  staffRole?: "admin" | "petugas"
}

export interface StudentProfile {
  name: string
  nim: string
  prodi: string
  angkatan: string
  email: string
  phone?: string
  verifiedCount: number
  totalPoints: number
}

export interface StudentListItem {
  id: number
  nim: string
  name: string
  prodi: string
  angkatan: string
  achievementCount: number
  totalSkpi: number
  status: "Aktif" | "Cuti" | "Lulus"
}
