import { ReactNode } from "react"

export type Page = "dashboard" | "submit" | "submitCompetition" | "portfolio" | "competitions" | "news" | "statistics" | "settings" | "admin" | "adminAnalytics" | "adminCompetitions" | "notFound"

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
}

export interface CompetitionItem {
  id?: number | string
  title: string
  category: string
  deadline: string
  deadlineAt?: string
  organizer: string
  color?: string
  description?: string
  link?: string
}

export interface ArticleItem {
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
  description: string
  quote?: string
}

export type AchievementCategory = "Akademik dan Ilmiah" | "Olahraga" | "Seni dan Budaya" | "Teknologi dan Inovasi" | "Kewirausahaan" | "Pengabdian dan Sosial"

export interface ReviewItem {
  id: number | string
  dbId?: string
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
  nim?: string
  prodi?: string
  entryYear?: number
  role: Role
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
