import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react"
import {
  Role,
  CompetitionItem,
  ArticleItem,
  ReviewItem,
  CompetitionSubmissionItem,
  AchievementCategory,
  CurrentUser,
} from "../types"
import { inferSkpiResult } from "../services/skpiPoints"
import { mapAchievementReview } from "../services/achievementReviews"
import { useAchievementReviews } from "../hooks/useAchievementReviews"
import { supabase } from "../services/supabase"
import { submitAchievementFiles, validateEvidence } from "../services/achievementFiles"
import { getStudentAvatar } from "../services/accountSettings"
import { parseCompetitionDeadline } from "../services/competitionDates"
import { publishedNewsCover, publishedNewsStudentPhoto } from "../services/newsCovers"
import { posterPublicUrl } from "../services/competitionPosters"
import { ACHIEVEMENT_TYPES, PARTICIPATION_TYPES } from "../types"
import { normalizeGroupMembers } from "../services/achievementParticipants"
import { isValidAcademicYear } from "../services/academicYear"

const CURRENT_USER_STORAGE_KEY = "simpres_current_user_v1"

export type PublicFeedStatus = "loading" | "ready" | "error"

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.error(`Failed to load ${key} from storage:`, e)
  }
  return fallback
}

export interface AppContextType {
  role: Role
  setRole: React.Dispatch<React.SetStateAction<Role>>
  currentUser: CurrentUser | null
  setCurrentUser: React.Dispatch<React.SetStateAction<CurrentUser | null>>
  avatarUrl: string
  setAvatarUrl: React.Dispatch<React.SetStateAction<string>>
  loggedIn: boolean
  /** True only for Super Admin. Staf (petugas) can do everything except statistics and analytics. */
  isSuperAdmin: boolean
  mobileNav: boolean
  setMobileNav: React.Dispatch<React.SetStateAction<boolean>>
  loginOpen: boolean
  setLoginOpen: React.Dispatch<React.SetStateAction<boolean>>
  authMode: "login" | "register"
  setAuthMode: React.Dispatch<React.SetStateAction<"login" | "register">>
  loginRole: "student" | "admin"
  setLoginRole: React.Dispatch<React.SetStateAction<"student" | "admin">>
  newSubmission: boolean
  setNewSubmission: React.Dispatch<React.SetStateAction<boolean>>
  competitionsList: CompetitionItem[]
  competitionsStatus: PublicFeedStatus
  setCompetitionsList: React.Dispatch<React.SetStateAction<CompetitionItem[]>>
  articlesList: ArticleItem[]
  articlesStatus: PublicFeedStatus
  setArticlesList: React.Dispatch<React.SetStateAction<ArticleItem[]>>
  reviewsSyncError: string
  reviews: ReviewItem[]
  setReviews: React.Dispatch<React.SetStateAction<ReviewItem[]>>
  competitionSubmissions: CompetitionSubmissionItem[]
  setCompetitionSubmissions: React.Dispatch<
    React.SetStateAction<CompetitionSubmissionItem[]>
  >
  logout: () => void
  handleNewSubmission: (data: {
    title: string
    event?: string
    category: AchievementCategory | string
    level: string
    organizer?: string
    supervisorName?: string
    achievementType: string
    academicYear: string
    assignmentLetterNumber?: string
    assignmentLetterDate?: string
    assignmentLetter?: File
    participationType: string
    groupMembers: string[]
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    certificates: File[]
    photo?: File
  }) => Promise<ReviewItem>
  updateReviewStatus: (
    id: number | string,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ) => Promise<void>
  onAddCompetition: (item: CompetitionItem) => Promise<void>
  onPublishNews: (item: ArticleItem, reviewId: number | string, photoAttachmentId: string | null) => Promise<void>
  onUpdateNewsPhoto: (achievementId: string, photoAttachmentId: string | null) => Promise<void>
  approveCompetitionSubmission: (id: string, posterPath: string) => Promise<void>
  setCompetitionPoster: (id: string, posterPath: string) => Promise<void>
  rejectCompetitionSubmission: (id: string, reason: string) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() =>
    loadFromStorage(CURRENT_USER_STORAGE_KEY, null),
  )
  const [role, setRole] = useState<Role>(() => {
    const saved = loadFromStorage<CurrentUser | null>(CURRENT_USER_STORAGE_KEY, null)
    return saved?.role || null
  })
  const [mobileNav, setMobileNav] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [loginRole, setLoginRole] = useState<"student" | "admin">("student")
  const [newSubmission, setNewSubmission] = useState(false)

  const [competitionsList, setCompetitionsList] = useState<CompetitionItem[]>([])
  const [articlesList, setArticlesList] = useState<ArticleItem[]>([])
  const [competitionsStatus, setCompetitionsStatus] = useState<PublicFeedStatus>(supabase ? "loading" : "error")
  const [articlesStatus, setArticlesStatus] = useState<PublicFeedStatus>(supabase ? "loading" : "error")
  const [authReady, setAuthReady] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState("")
  const { reviews, setReviews, reviewsSyncError } = useAchievementReviews(currentUser, authReady)
  const [competitionSubmissions, setCompetitionSubmissions] = useState<
    CompetitionSubmissionItem[]
  >([])

  useEffect(() => {
    const id = currentUser?.role === "student" ? currentUser.id : undefined
    setAvatarUrl("")
    if (!authReady || !id) return
    let active = true
    void getStudentAvatar(id).then((photo) => {
      if (active && photo) setAvatarUrl(URL.createObjectURL(photo))
    }).catch(() => {})
    return () => { active = false }
  }, [authReady, currentUser?.id, currentUser?.role])

  useEffect(() => {
    return () => { if (avatarUrl) URL.revokeObjectURL(avatarUrl) }
  }, [avatarUrl])

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser))
      } else {
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
      }
    } catch (e) {
      console.error(e)
    }
  }, [currentUser])

  useEffect(() => {
    if (!supabase) return
    let active = true
    let authVersion = 0

    const syncUserProfile = async (user: {
      id: string
      email?: string
      user_metadata?: Record<string, unknown>
    }) => {
      const version = ++authVersion
      const meta = user.user_metadata || {}
      const userEmail = user.email || ""
      let detectedRole: Role = "student"
      let staffRole: CurrentUser["staffRole"]

      let name = (meta.full_name as string) || (meta.name as string) || (userEmail.split("@")[0] || "")
      let nim = (meta.nim as string) || (/^\d+$/.test(userEmail.split("@")[0]) ? userEmail.split("@")[0] : "")
      let prodi = (meta.prodi as string) || ""
      let entryYear = meta.entry_year ? Number(meta.entry_year) : undefined
      let phone: string | undefined
      let notifications: CurrentUser["notifications"]

      if (supabase) {
        try {
          const { data: staff, error: staffError } = await supabase
            .from("staff_roles")
            .select("role, active")
            .eq("user_id", user.id)
            .maybeSingle()
          // Both Super Admin ("admin") and Staf ("petugas") use the admin panel.
          if (!staffError && staff?.active && (staff.role === "admin" || staff.role === "petugas")) {
            detectedRole = "admin"
            staffRole = staff.role
          }
          const { data: prof } = await supabase
            .from("profiles")
            .select("full_name,phone")
            .eq("user_id", user.id)
            .maybeSingle()
          if (prof?.full_name) {
            name = prof.full_name
          }
          phone = prof?.phone || undefined

          if (detectedRole === "student") {
            const { data: std } = await supabase
              .from("student_profiles")
              .select("nim, program_study, entry_year, notify_reviews, notify_competitions, notify_deadlines")
              .eq("user_id", user.id)
              .maybeSingle()
            if (std) {
              nim = std.nim
              prodi = std.program_study
              entryYear = std.entry_year
              const { notify_reviews, notify_competitions, notify_deadlines } = std
              notifications = { notify_reviews, notify_competitions, notify_deadlines }
            }
          }
        } catch (err) {
          console.error("Failed to query profile:", err)
        }
      }

      const resolvedUser: CurrentUser = {
        id: user.id,
        name: name || (staffRole === "admin" ? "Administrator FMIPA" : staffRole === "petugas" ? "Staf FMIPA" : "Mahasiswa FMIPA"),
        email: userEmail,
        phone,
        notifications,
        nim: detectedRole === "admin" ? undefined : nim,
        prodi,
        entryYear,
        role: detectedRole,
        staffRole,
      }

      if (!active || version !== authVersion) return
      setCurrentUser(resolvedUser)
      setRole(detectedRole)

      if (detectedRole === "admin" && supabase) {
        try {
          const { data: compSubs } = await supabase
            .from("competition_submissions")
            .select("*, competition_submission_reviews(decision, notes, created_at)")
            .order("created_at", { ascending: false })

          if (active && version === authVersion && compSubs) {
            const mappedSubs: CompetitionSubmissionItem[] = compSubs.map((s) => ({
              id: s.id,
              submitterName: s.submitter_name,
              submitterEmail: s.submitter_email,
              submitterOrigin: s.submitter_origin as CompetitionSubmissionItem["submitterOrigin"],
              institutionName: s.institution_name || undefined,
              title: s.title,
              description: s.description,
              category: s.category,
              deadline: s.deadline_at
                ? new Date(s.deadline_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "Batas waktu segera",
              officialLink: s.official_link,
              requirements: s.requirements || undefined,
              posterPath: s.poster_path || undefined,
              rejectionReason: s.competition_submission_reviews.find((review) => review.decision === "rejected")?.notes ?? undefined,
              createdAt: s.created_at,
              status: s.status === "approved" ? "approved" : s.status === "rejected" ? "rejected" : "pending",
            }))
            setCompetitionSubmissions(mappedSubs)
          }
        } catch (err) {
          console.error("Gagal mengambil data antrean admin:", err)
        }
      }
      if (active && version === authVersion) setAuthReady(true)
    }

    // Sinkronkan status Auth Supabase saat inisialisasi
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (active && session?.user) {
        void syncUserProfile(session.user)
      } else if (active) {
        setCurrentUser(null)
        setRole(null)
        setAuthReady(true)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (session?.user) {
        void syncUserProfile(session.user)
      } else {
        authVersion++
        setAuthReady(true)
        setReviews([])
        setCompetitionSubmissions([])
        setNewSubmission(false)
        setCurrentUser(null)
        setRole(null)
      }
    })

    const publicFeedRequest = new AbortController()
    const publicFeedTimeout = window.setTimeout(() => publicFeedRequest.abort(), 15000)

    // Ambil data kompetisi publik dari Supabase jika tersedia
    void Promise.resolve(supabase
      .from("published_competitions")
      .select("*")
      .abortSignal(publicFeedRequest.signal))
      .then(({ data, error }) => {
        if (!active) return
        if (error || !data) {
          setCompetitionsStatus("error")
        } else {
          const mapped: CompetitionItem[] = data.map((c) => ({
            id: c.id ?? undefined,
            title: c.title || "Kompetisi Mahasiswa",
            category: c.category === "Non-akademik" ? "Non Akademik" : c.category || "Umum",
            deadline: c.deadline_at
              ? new Date(c.deadline_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Batas waktu segera",
            deadlineAt: c.deadline_at || undefined,
            publishedAt: c.published_at || undefined,
            organizer: c.organizer || "Universitas Udayana",
            description: c.description || undefined,
            link: c.official_link || undefined,
            posterPath: c.poster_path || undefined,
            posterUrl: posterPublicUrl(c.poster_path),
          }))
          setCompetitionsList(mapped)
          setCompetitionsStatus("ready")
        }
      })
      .catch(() => { if (active) setCompetitionsStatus("error") })

    // Ambil data warta berita prestasi dari Supabase jika tersedia
    void Promise.resolve(supabase
      .from("published_news")
      .select("*")
      .abortSignal(publicFeedRequest.signal))
      .then(({ data, error }) => {
        if (!active) return
        if (error || !data) {
          setArticlesStatus("error")
        } else {
          const mapped: ArticleItem[] = data.map((n) => ({
            id: n.id ?? undefined,
            title: n.title || "Berita Prestasi",
            date: n.published_at
              ? new Date(n.published_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Hari ini",
            category: n.category || "Umum",
            student: n.public_student_name || "Mahasiswa FMIPA",
            program: (n.public_program_study || "") + (n.public_entry_year ? ` • Angkatan ${n.public_entry_year}` : ""),
            award: n.award || "",
            event: n.event_name || "",
            level: n.level || "",
            ...publishedNewsCover(n.id, n.photo_available, n.photo_credit),
            studentPhoto: publishedNewsStudentPhoto(n.id, n.student_photo_available),
            description: n.body || "",
            quote: n.quote || undefined,
          }))
          setArticlesList(mapped)
          setArticlesStatus("ready")
        }
      })
      .catch(() => { if (active) setArticlesStatus("error") })

    return () => {
      active = false
      window.clearTimeout(publicFeedTimeout)
      publicFeedRequest.abort()
      authVersion++
      subscription.unsubscribe()
    }
  }, [])

  const loggedIn = role !== null
  const isSuperAdmin = role === "admin" && currentUser?.staffRole === "admin"

  const logout = () => {
    try {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    } catch (e) {
      console.error(e)
    }
    if (supabase) {
      supabase.auth.signOut().catch(() => {})
    }
    setCurrentUser(null)
    setRole(null)
    setReviews([])
    setCompetitionSubmissions([])
    setNewSubmission(false)
  }

  const handleNewSubmission = async (data: {
    title: string
    event?: string
    category: AchievementCategory | string
    level: string
    organizer?: string
    supervisorName?: string
    achievementType: string
    academicYear: string
    assignmentLetterNumber?: string
    assignmentLetterDate?: string
    assignmentLetter?: File
    participationType: string
    groupMembers: string[]
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    certificates: File[]
    photo?: File
  }): Promise<ReviewItem> => {
    if (!supabase || !currentUser?.id || currentUser.role !== "student") {
      throw new Error("Silakan masuk sebagai mahasiswa sebelum mengirim pengajuan.")
    }
    if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      throw new Error("Tanggal prestasi tidak valid.")
    }
    if (!data.certificates.length || data.certificates.length > 10) throw new Error("Sertakan 1 sampai 10 berkas sertifikat.")
    for (const file of data.certificates) validateEvidence(file, "certificate")
    if (data.photo) validateEvidence(data.photo, "photo")
    const supervisorName = data.supervisorName?.trim() || null
    if (supervisorName && supervisorName.length > 200) throw new Error("Nama dosen pembimbing maksimal 200 karakter.")
    const academicYear = data.academicYear.trim()
    if (!ACHIEVEMENT_TYPES.includes(data.achievementType)) throw new Error("Pilih tipe prestasi yang tersedia.")
    if (!isValidAcademicYear(academicYear)) throw new Error("Tahun ajaran harus berurutan, misalnya 2026/2027.")
    const isPddikti = data.achievementType === "Prestasi PDDIKTI"
    const letterNumber = isPddikti ? data.assignmentLetterNumber?.trim() || null : null
    const letterDate = isPddikti ? data.assignmentLetterDate || null : null
    const assignmentLetter = isPddikti ? data.assignmentLetter : undefined
    if (isPddikti) {
      if (!letterNumber || letterNumber.length > 200 || !letterDate || !/^\d{4}-\d{2}-\d{2}$/.test(letterDate) || !assignmentLetter) {
        throw new Error("Lengkapi nomor, tanggal, dan file surat tugas / SK untuk Prestasi PDDIKTI.")
      }
      validateEvidence(assignmentLetter, "assignment_letter")
    }
    if (!PARTICIPATION_TYPES.includes(data.participationType)) throw new Error("Pilih kepesertaan Individu atau Kelompok.")
    const groupMembers = data.participationType === "Kelompok"
      ? normalizeGroupMembers(data.groupMembers, currentUser.name) : []
    const { data: inserted, error } = await supabase.from("achievements").insert({
      student_id: currentUser.id, title: data.title, event_name: data.event || data.title,
      category: data.category, level: data.level,
      organizer: data.organizer || "Universitas Udayana", achievement_date: data.date,
      supervisor_name: supervisorName,
      achievement_type: data.achievementType, academic_year: academicYear,
      assignment_letter_number: letterNumber, assignment_letter_date: letterDate,
      participation_type: data.participationType, group_members: groupMembers,
      location: data.location || "Kampus Sudirman / Online",
      rank_description: data.rank || "Penerima Penghargaan", result_category: data.skpiResult || "",
      description: data.description || "", quote: data.quote || null,
      status: "draft",
    }).select().single()
    if (error || !inserted) throw new Error("Pengajuan belum tersimpan. Periksa koneksi dan isian, lalu coba lagi.")
    await submitAchievementFiles(inserted, data.certificates, data.photo, assignmentLetter)
    const item = mapAchievementReview({ ...inserted, status: "submitted", document_name: data.certificates[0].name }, currentUser)
    setReviews((prev) => [item, ...prev.filter((entry) => entry.id !== item.id)])
    setNewSubmission(true)
    return item
  }

  const updateReviewStatus = async (
    id: number | string,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ): Promise<void> => {
    if (!supabase || currentUser?.role !== "admin") throw new Error("Akses admin diperlukan.")
    const item = reviews.find((r) => r.id === id)
    const targetId = item?.dbId || id
    if (typeof targetId !== "string" || !targetId.includes("-") || !item) {
      throw new Error("Pengajuan tidak ditemukan di database. Muat ulang halaman.")
    }
    if (status !== "Disetujui" && status !== "Ditolak") throw new Error("Keputusan tidak valid.")
    const { error } = await supabase.rpc("review_achievement", {
      p_id: targetId,
      p_decision: status === "Disetujui" ? (item.status === "Disetujui" ? "adjust_skpi" : "approved") : "rejected",
      p_notes: notes ?? item.reviewNotes,
      p_result: skpiResult || item.skpiResult || inferSkpiResult(item.rank) || undefined,
    })
    if (error) throw new Error(error.message || "Keputusan belum tersimpan. Coba lagi.")
    const { data: saved, error: readError } = await supabase.from("achievements")
      .select("*").eq("id", targetId).single()
    if (readError || !saved) throw new Error("Keputusan tersimpan, tetapi status belum dapat dimuat. Muat ulang halaman.")
    const updated = mapAchievementReview(saved, currentUser, notes ?? item.reviewNotes, item.publishedAsNews)
    setReviews((prev) => prev.map((entry) => entry.id === id ? {
      ...updated, student: item.student, nim: item.nim, prodi: item.prodi,
    } : entry))
  }

  const addPublishedCompetition = async (id: string) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const { data, error } = await supabase.from("published_competitions").select("*").eq("id", id).single()
    if (error || !data) throw new Error("Lomba diterbitkan, tetapi daftar publik belum dapat dimuat. Silakan muat ulang halaman.")
    const item: CompetitionItem = {
      id: data.id ?? undefined, title: data.title || "Kompetisi Mahasiswa", category: data.category === "Non-akademik" ? "Non Akademik" : data.category || "Akademik",
      organizer: data.organizer || "", deadline: data.deadline_at ? new Date(data.deadline_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }) : "",
      deadlineAt: data.deadline_at || undefined, publishedAt: data.published_at || undefined, description: data.description || undefined, link: data.official_link || undefined,
      posterPath: data.poster_path || undefined, posterUrl: posterPublicUrl(data.poster_path),
    }
    setCompetitionsList((prev) => [item, ...prev.filter((entry) => entry.id !== id)])
  }

  const onAddCompetition = async (item: CompetitionItem) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const timestamp = parseCompetitionDeadline(item.deadlineAt || item.deadline)
    if (timestamp === null) throw new Error("Format tenggat tidak valid. Gunakan contoh 28 Oktober 2026.")
    const parsed = new Date(timestamp)
    const day = [parsed.getFullYear(), String(parsed.getMonth() + 1).padStart(2, "0"), String(parsed.getDate()).padStart(2, "0")].join("-")
    const deadline = new Date(day + "T23:59:59+08:00")
    if (deadline.getTime() <= Date.now()) throw new Error("Tenggat lomba harus berada di masa depan.")
    if (!["Akademik", "Non Akademik", "Non-akademik"].includes(item.category)) throw new Error("Pilih kategori lomba yang tersedia.")
    if (!item.posterPath) throw new Error("Poster lomba wajib diunggah.")
    const { data, error } = await supabase.rpc("admin_create_published_competition", {
      p_title: item.title.trim(), p_category: item.category === "Akademik" ? "Akademik" : "Non-akademik",
      p_organizer: item.organizer.trim(), p_description: (item.description || "").trim(),
      p_deadline_at: deadline.toISOString(), p_official_link: item.link?.trim() || null,
      p_poster_path: item.posterPath,
    })
    if (error || !data) throw new Error(error?.message || "Lomba gagal dipublikasikan.")
    await addPublishedCompetition(data)
  }

  const onPublishNews = async (newArticle: ArticleItem, reviewId: number | string, photoAttachmentId: string | null): Promise<void> => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const review = reviews.find((item) => item.id === reviewId)
    if (!review || review.status !== "Disetujui" || review.publishedAsNews) throw new Error("Prestasi belum disetujui atau beritanya sudah diterbitkan.")
    const achievementId = review.dbId || review.id
    if (typeof achievementId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(achievementId)) throw new Error("Prestasi ini belum tersimpan di database.")
    const { data, error } = await supabase.rpc("admin_publish_achievement_news", {
      p_achievement_id: achievementId, p_title: newArticle.title, p_category: newArticle.category,
      p_body: newArticle.description, p_entry_year: Number(newArticle.entryYear),
      p_photo_attachment_id: photoAttachmentId,
    })
    if (error || !data) throw new Error(error?.message || "Berita gagal diterbitkan.")
    setReviews((prev) => prev.map((item) => item.id === reviewId ? { ...item, publishedAsNews: true } : item))
    const { data: published } = await supabase.from("published_news").select("*").eq("id", data).maybeSingle()
    setArticlesList((prev) => [{
      ...newArticle, id: data, reviewId,
      ...publishedNewsCover(data, published?.photo_available ?? Boolean(photoAttachmentId), published?.photo_credit),
      title: published?.title || newArticle.title, description: published?.body || newArticle.description,
      student: published?.public_student_name || newArticle.student,
      program: published?.public_program_study ? published.public_program_study + (published.public_entry_year ? " • Angkatan " + published.public_entry_year : "") : newArticle.program,
      event: published?.event_name || newArticle.event, quote: published?.quote || undefined,
    }, ...prev.filter((item) => item.id !== data)])
  }

  const onUpdateNewsPhoto = async (achievementId: string, photoAttachmentId: string | null) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const { data: articleId, error } = await supabase.rpc("admin_set_published_news_photo", {
      p_achievement_id: achievementId, p_photo_attachment_id: photoAttachmentId,
    })
    if (error || !articleId) throw new Error(error?.message || "Sampul berita gagal disimpan.")
    const cover = publishedNewsCover(articleId, Boolean(photoAttachmentId))
    setArticlesList((prev) => prev.map((item) => item.id === articleId ? { ...item, ...cover } : item))
  }

  const approveCompetitionSubmission = async (id: string, posterPath: string) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const { data, error } = await supabase.rpc("admin_approve_and_publish_competition", { p_id: id, p_poster_path: posterPath })
    if (error || !data) throw new Error(error?.message || "Pengajuan gagal dipublikasikan.")
    setCompetitionSubmissions((prev) => prev.map((sub) => sub.id === id ? { ...sub, status: "approved", reviewedAt: new Date().toISOString() } : sub))
    await addPublishedCompetition(data)
  }

  const setCompetitionPoster = async (id: string, posterPath: string) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const { error } = await supabase.rpc("admin_set_competition_poster", { p_id: id, p_poster_path: posterPath })
    if (error) throw new Error(error.message || "Poster gagal disimpan.")
    setCompetitionsList((prev) => prev.map((item) => item.id === id
      ? { ...item, posterPath, posterUrl: posterPublicUrl(posterPath) }
      : item))
  }

  const rejectCompetitionSubmission = async (id: string, reason: string) => {
    if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
    const { error } = await supabase.rpc("review_competition_submission", {
      p_id: id, p_decision: "rejected", p_notes: reason.trim(),
    })
    if (error) throw new Error("Penolakan belum tersimpan. Muat ulang antrean, lalu coba lagi.")
    setCompetitionSubmissions((previous) => previous.map((item) => item.id === id
      ? { ...item, status: "rejected", rejectionReason: reason.trim(), reviewedAt: new Date().toISOString() }
      : item))
  }

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        currentUser,
        setCurrentUser,
        avatarUrl,
        setAvatarUrl,
        loggedIn,
        isSuperAdmin,
        mobileNav,
        setMobileNav,
        loginOpen,
        setLoginOpen,
        authMode,
        setAuthMode,
        loginRole,
        setLoginRole,
        newSubmission,
        setNewSubmission,
        competitionsList,
        competitionsStatus,
        setCompetitionsList,
        articlesList,
        articlesStatus,
        setArticlesList,
        reviews,
        reviewsSyncError,
        setReviews,
        competitionSubmissions,
        setCompetitionSubmissions,
        logout,
        handleNewSubmission,
        updateReviewStatus,
        onAddCompetition,
        onPublishNews,
        onUpdateNewsPhoto,
        approveCompetitionSubmission,
        setCompetitionPoster,
        rejectCompetitionSubmission,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
