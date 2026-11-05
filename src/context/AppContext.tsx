import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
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
import { calculateSkpiPoints, inferSkpiResult } from "../services/skpiPoints"
import { supabase } from "../services/supabase"
import { initialCompetitions, initialArticles } from "../services/mockData"

// Start with a separate prototype namespace; leave the previous browser data intact.
const REVIEWS_STORAGE_KEY = "simpres_reviews_empty_v1"
const COMPETITIONS_STORAGE_KEY = "simpres_competitions_empty_v1"
const ARTICLES_STORAGE_KEY = "simpres_articles_empty_v1"
const COMP_SUBMISSIONS_STORAGE_KEY = "simpres_comp_submissions_empty_v1"
const CURRENT_USER_STORAGE_KEY = "simpres_current_user_v1"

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
  loggedIn: boolean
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
  setCompetitionsList: React.Dispatch<React.SetStateAction<CompetitionItem[]>>
  articlesList: ArticleItem[]
  setArticlesList: React.Dispatch<React.SetStateAction<ArticleItem[]>>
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
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    photo?: string
    document?: string
    documentUrl?: string
    filesCount?: number
    studentName?: string
    nim?: string
    prodi?: string
  }) => ReviewItem
  updateReviewStatus: (
    id: number | string,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ) => void
  onAddCompetition: (item: CompetitionItem) => void
  onPublishNews: (item: ArticleItem, reviewId: number | string) => boolean
  addCompetitionSubmission: (
    data: Omit<CompetitionSubmissionItem, "id" | "createdAt" | "status">,
  ) => CompetitionSubmissionItem
  approveCompetitionSubmission: (id: string) => void
  rejectCompetitionSubmission: (id: string, reason: string) => void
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

  const [competitionsList, setCompetitionsList] = useState<CompetitionItem[]>(
    () => {
      const stored = loadFromStorage<CompetitionItem[]>(COMPETITIONS_STORAGE_KEY, [])
      return stored && stored.length > 0 ? stored : initialCompetitions
    },
  )
  const [articlesList, setArticlesList] = useState<ArticleItem[]>(() => {
    const stored = loadFromStorage<ArticleItem[]>(ARTICLES_STORAGE_KEY, [])
    return stored && stored.length > 0 ? stored : initialArticles
  })
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    const raw = loadFromStorage<ReviewItem[]>(
      REVIEWS_STORAGE_KEY,
      [],
    )
    return raw.map((item) => {
      const normalized = item.status === "Perlu Perbaikan"
        ? {
            ...item,
            status: "Ditolak" as const,
            reviewNotes:
              item.reviewNotes ||
              "Berkas sertifikat tidak memenuhi ketentuan verifikasi FMIPA.",
          }
        : item
      if (normalized.status !== "Disetujui") return normalized
      const result = normalized.skpiResult || inferSkpiResult(normalized.rank)
      return { ...normalized, skpiResult: result || undefined, skpiPoints: calculateSkpiPoints(normalized.level, result) ?? undefined }
    })
  })
  const publishedReviewIds = useRef(new Set<number | string>())
  const [competitionSubmissions, setCompetitionSubmissions] = useState<
    CompetitionSubmissionItem[]
  >(() =>
    loadFromStorage(COMP_SUBMISSIONS_STORAGE_KEY, []),
  )

  useEffect(() => {
    try {
      // Hilangkan payload base64 raksasa agar tidak menabrak batas kuota 5MB browser localStorage
      const safeReviews = reviews.map((r) => ({
        ...r,
        documentUrl: r.documentUrl?.startsWith("data:") && r.documentUrl.length > 50000 ? undefined : r.documentUrl,
        photo: r.photo?.startsWith("data:") && r.photo.length > 50000 ? undefined : r.photo,
      }))
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(safeReviews))
    } catch (e) {
      console.error("Gagal menyimpan reviews ke storage:", e)
    }
  }, [reviews])

  useEffect(() => {
    try {
      localStorage.setItem(
        COMPETITIONS_STORAGE_KEY,
        JSON.stringify(competitionsList),
      )
    } catch (e) {
      console.error(e)
    }
  }, [competitionsList])

  useEffect(() => {
    try {
      localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articlesList))
    } catch (e) {
      console.error(e)
    }
  }, [articlesList])

  useEffect(() => {
    try {
      localStorage.setItem(
        COMP_SUBMISSIONS_STORAGE_KEY,
        JSON.stringify(competitionSubmissions),
      )
    } catch (e) {
      console.error(e)
    }
  }, [competitionSubmissions])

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

    const syncUserProfile = async (user: {
      id: string
      email?: string
      user_metadata?: Record<string, unknown>
    }) => {
      const meta = user.user_metadata || {}
      const userEmail = user.email || ""
      const detectedRole: Role =
        meta.role === "admin" || userEmail.toLowerCase().includes("admin")
          ? "admin"
          : "student"

      let name = (meta.full_name as string) || (meta.name as string) || (userEmail.split("@")[0] || "")
      let nim = (meta.nim as string) || (/^\d+$/.test(userEmail.split("@")[0]) ? userEmail.split("@")[0] : "")
      let prodi = (meta.prodi as string) || ""
      let entryYear = meta.entry_year ? Number(meta.entry_year) : undefined

      if (supabase) {
        try {
          const { data: prof } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("user_id", user.id)
            .maybeSingle()
          if (prof?.full_name) {
            name = prof.full_name
          }

          if (detectedRole === "student") {
            const { data: std } = await supabase
              .from("student_profiles")
              .select("nim, program_study, entry_year")
              .eq("user_id", user.id)
              .maybeSingle()
            if (std) {
              nim = std.nim
              prodi = std.program_study
              entryYear = std.entry_year
            }
          }
        } catch (err) {
          console.error("Failed to query profile:", err)
        }
      }

      const resolvedUser: CurrentUser = {
        id: user.id,
        name: name || (detectedRole === "admin" ? "Administrator FMIPA" : "Mahasiswa FMIPA"),
        email: userEmail,
        nim,
        prodi,
        entryYear,
        role: detectedRole,
      }

      setCurrentUser(resolvedUser)
      setRole(detectedRole)

      if (detectedRole === "admin" && supabase) {
        try {
          const db = supabase as any
          const { data: verifs } = await db
            .from("admin_achievement_verifications")
            .select("*")
            .order("created_at", { ascending: false })

          if (verifs && verifs.length > 0) {
            const mapped: ReviewItem[] = verifs.map((v: any) => ({
              id: v.id,
              dbId: v.id,
              student: v.student_name || "Mahasiswa FMIPA",
              nim: v.student_nim || "—",
              prodi: v.student_prodi || "—",
              title: v.title,
              event: v.event_name || v.title,
              category: v.category,
              level: v.level,
              date: v.achievement_date || "Hari ini",
              document: v.document_name || "sertifikat.pdf",
              documentUrl: v.document_url || undefined,
              photo: v.photo_url || undefined,
              description: v.description || "",
              quote: v.quote || "",
              organizer: v.organizer || "Universitas Udayana",
              rank: v.rank_description || "Penerima Penghargaan",
              skpiResult: v.result_category || undefined,
              skpiPoints: v.skpi_points || undefined,
              location: v.location || "Kampus Sudirman",
              status: v.status === "approved"
                ? "Disetujui"
                : v.status === "rejected" || v.status === "revision_requested"
                  ? "Ditolak"
                  : "Menunggu",
              createdAt: v.created_at,
            }))
            setReviews(mapped)
          }

          // Sinkronkan antrean pengajuan informasi lomba dari Supabase
          const { data: compSubs } = await db
            .from("competition_submissions")
            .select("*")
            .order("created_at", { ascending: false })

          if (compSubs && compSubs.length > 0) {
            const mappedSubs: CompetitionSubmissionItem[] = compSubs.map((s: any) => ({
              id: s.id,
              submitterName: s.submitter_name,
              submitterEmail: s.submitter_email,
              submitterOrigin: s.submitter_origin,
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
              createdAt: s.created_at,
              status: s.status === "approved" ? "approved" : s.status === "rejected" ? "rejected" : "pending",
            }))
            setCompetitionSubmissions(mappedSubs)
          }
        } catch (err) {
          console.error("Gagal mengambil data antrean admin:", err)
        }
      } else if (detectedRole === "student" && supabase) {
        try {
          const db = supabase as any
          const { data: myAch } = await db
            .from("achievements")
            .select("*")
            .eq("student_id", user.id)
            .order("created_at", { ascending: false })

          if (myAch && myAch.length > 0) {
            const mapped: ReviewItem[] = myAch.map((v: any) => ({
              id: v.id,
              dbId: v.id,
              student: name || "Mahasiswa FMIPA",
              nim: nim || "—",
              prodi: prodi || "—",
              title: v.title,
              event: v.event_name || v.title,
              category: v.category,
              level: v.level,
              date: v.achievement_date || "Hari ini",
              document: v.document_name || "sertifikat.pdf",
              documentUrl: v.document_url || undefined,
              photo: v.photo_url || undefined,
              description: v.description || "",
              quote: v.quote || "",
              organizer: v.organizer || "Universitas Udayana",
              rank: v.rank_description || "Penerima Penghargaan",
              skpiResult: v.result_category || undefined,
              skpiPoints: v.skpi_points || undefined,
              location: v.location || "Kampus Sudirman",
              status: v.status === "approved"
                ? "Disetujui"
                : v.status === "rejected" || v.status === "revision_requested"
                  ? "Ditolak"
                  : "Menunggu",
              createdAt: v.created_at,
            }))
            setReviews((prev) => {
              const ids = new Set(mapped.map((m) => m.id))
              return [...mapped, ...prev.filter((p) => !ids.has(p.id))]
            })
          }
        } catch (err) {
          console.error("Gagal mengambil data prestasi mahasiswa:", err)
        }
      }
    }

    // Sinkronkan status Auth Supabase saat inisialisasi
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        syncUserProfile(session.user)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        syncUserProfile(session.user)
      } else {
        setCurrentUser(null)
        setRole(null)
      }
    })

    // Ambil data kompetisi publik dari Supabase jika tersedia
    supabase
      .from("published_competitions")
      .select("*")
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          const mapped: CompetitionItem[] = data.map((c) => ({
            id: c.id ?? undefined,
            title: c.title || "Kompetisi Mahasiswa",
            category: c.category || "Umum",
            deadline: c.deadline_at
              ? new Date(c.deadline_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Batas waktu segera",
            deadlineAt: c.deadline_at || undefined,
            organizer: c.organizer || "Universitas Udayana",
            description: c.description || undefined,
            link: c.official_link || undefined,
          }))
          setCompetitionsList((prev) => {
            const mappedTitles = new Set(
              mapped.map((m) => m.title.trim().toLowerCase()),
            )
            const remaining = prev.filter(
              (p) => !mappedTitles.has(p.title.trim().toLowerCase()),
            )
            return [...mapped, ...remaining]
          })
        }
      })

    // Ambil data warta berita prestasi dari Supabase jika tersedia
    supabase
      .from("published_news")
      .select("*")
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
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
            program: n.public_program_study || "",
            award: n.award || "",
            event: n.event_name || "",
            level: n.level || "",
            image:
              "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
            credit: n.photo_credit || undefined,
            description: n.body || "",
            quote: n.quote || undefined,
          }))
          setArticlesList((prev) => {
            const mappedTitles = new Set(
              mapped.map((m) => m.title.trim().toLowerCase()),
            )
            const remaining = prev.filter(
              (p) => !mappedTitles.has(p.title.trim().toLowerCase()),
            )
            return [...mapped, ...remaining]
          })
        }
      })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loggedIn = role !== null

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
  }

  const handleNewSubmission = (data: {
    title: string
    event?: string
    category: AchievementCategory | string
    level: string
    organizer?: string
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    photo?: string
    document?: string
    documentUrl?: string
    filesCount?: number
    studentName?: string
    nim?: string
    prodi?: string
  }): ReviewItem => {
    setNewSubmission(true)
    const newItem: ReviewItem = {
      id: Date.now(),
      student: data.studentName || currentUser?.name || "Mahasiswa FMIPA",
      nim: data.nim || currentUser?.nim || "—",
      prodi: data.prodi || currentUser?.prodi || "—",
      title: data.title,
      event: data.event || data.title,
      category: data.category,
      level: data.level,
      date: data.date || "Hari ini",
      document: data.document || "sertifikat-prestasi.pdf",
      documentUrl: data.documentUrl,
      photo:
        data.photo ||
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
      description:
        data.description ||
        "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana.",
      quote: data.quote || "",
      organizer: data.organizer || "Universitas Udayana",
      rank: data.rank || "Penerima Penghargaan",
      skpiResult: data.skpiResult,
      location: data.location || "Kampus Sudirman / Online",
      status: "Menunggu",
      filesCount: data.filesCount ?? 1,
      createdAt: new Date().toISOString(),
    }
    setReviews((prev) => [newItem, ...prev])

    // Sinkronkan ke database Supabase secara real-time
    if (supabase && currentUser?.id) {
      const validCategories = [
        "Akademik dan Ilmiah",
        "Olahraga",
        "Seni dan Budaya",
        "Teknologi dan Inovasi",
        "Kewirausahaan",
        "Pengabdian dan Sosial",
      ]
      const validLevels = [
        "Universitas",
        "Regional",
        "Nasional",
        "Internasional",
      ]
      const validResults = [
        "Juara 1",
        "Juara 2",
        "Juara 3",
        "Finalis/Harapan",
        "Peserta",
      ]

      const safeCategory = validCategories.includes(data.category)
        ? data.category
        : "Akademik dan Ilmiah"
      const safeLevel = validLevels.includes(data.level)
        ? data.level
        : "Universitas"
      const safeResult = validResults.includes(data.skpiResult || "")
        ? data.skpiResult!
        : "Peserta"

      let safeDate = new Date().toISOString().split("T")[0]
      if (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
        safeDate = data.date
      }

      const db = supabase as any
      db
        .from("achievements")
        .insert({
          student_id: currentUser.id,
          title: data.title,
          event_name: data.event || data.title,
          category: safeCategory,
          level: safeLevel,
          organizer: data.organizer || "Universitas Udayana",
          achievement_date: safeDate,
          location: data.location || "Kampus Sudirman / Online",
          rank_description: data.rank || "Penerima Penghargaan",
          result_category: safeResult,
          description:
            data.description ||
            "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana.",
          quote: data.quote || null,
          status: "submitted",
          submitted_at: new Date().toISOString(),
          document_name: data.document || "sertifikat.pdf",
          document_url: data.documentUrl || null,
          photo_url: data.photo || null,
        })
        .select()
        .single()
        .then(({ data: inserted, error }: any) => {
          if (error) {
            console.error("Gagal menyimpan prestasi ke Supabase:", error.message)
          } else if (inserted) {
            console.log("Prestasi berhasil dikirim ke Supabase:", inserted.id)
            setReviews((prev) =>
              prev.map((r) =>
                r.id === newItem.id
                  ? { ...r, id: inserted.id, dbId: inserted.id }
                  : r,
              ),
            )
          }
        })
    }

    return newItem
  }

  const updateReviewStatus = (
    id: number | string,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ) => {
    setReviews((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        const updated: ReviewItem = { ...item, status }
        if (notes !== undefined) {
          updated.reviewNotes = notes
        }
        if (status === "Disetujui") {
          const result = skpiResult || item.skpiResult || inferSkpiResult(item.rank)
          updated.skpiResult = result || undefined
          updated.skpiPoints = calculateSkpiPoints(item.level, result) ?? undefined
        }
        return updated
      }),
    )

    if (supabase) {
      const db = supabase as any
      const item = reviews.find((r) => r.id === id)
      const targetId = item?.dbId || id

      if (typeof targetId === "string" && targetId.includes("-")) {
        const dbStatus =
          status === "Disetujui"
            ? "approved"
            : status === "Ditolak"
              ? "rejected"
              : "submitted"

        const updatePayload: Record<string, unknown> = {
          status: dbStatus,
          updated_at: new Date().toISOString(),
        }

        if (status === "Disetujui") {
          const res = skpiResult || item?.skpiResult || inferSkpiResult(item?.rank)
          const pts = calculateSkpiPoints(item?.level || "Universitas", res)
          if (pts !== null) {
            updatePayload.skpi_points = pts
            updatePayload.skpi_rule_version = "v1"
          }
        }

        db
          .from("achievements")
          .update(updatePayload)
          .eq("id", targetId)
          .then(({ error }: any) => {
            if (error) {
              console.error("Gagal sinkronisasi update prestasi ke Supabase:", error.message)
            }
          })
      }
    }
  }

  const onAddCompetition = (item: CompetitionItem) => {
    setCompetitionsList((prev) => [item, ...prev])

    if (supabase) {
      const db = supabase as any
      let deadlineIso = new Date().toISOString()
      try {
        if (item.deadlineAt) {
          deadlineIso = new Date(item.deadlineAt).toISOString()
        } else if (item.deadline) {
          const parsed = new Date(item.deadline)
          if (!isNaN(parsed.getTime())) deadlineIso = parsed.toISOString()
        }
      } catch {}

      const safeCategory =
        item.category && item.category.toLowerCase().includes("non")
          ? "Non-akademik"
          : "Akademik"

      let safeLink = (item.link || "").trim()
      if (safeLink && !/^https?:\/\//i.test(safeLink)) {
        safeLink = `https://${safeLink}`
      }

      db.from("competitions")
        .insert({
          title: item.title,
          category: safeCategory,
          organizer: item.organizer || "Universitas Udayana",
          description:
            item.description ||
            "Informasi lomba resmi mahasiswa FMIPA Universitas Udayana.",
          official_link: safeLink || null,
          deadline_at: deadlineIso,
          status: "published",
          published_at: new Date().toISOString(),
          published_until: deadlineIso,
          created_by: currentUser?.id || "74db2c27-4405-473d-b045-d967c7f8a993",
        })
        .then(({ error }: any) => {
          if (error) {
            console.error("Gagal sinkronisasi lomba ke Supabase:", error.message)
          } else {
            console.log("Lomba berhasil dipublikasikan ke Supabase secara global.")
          }
        })
    }
  }

  const onPublishNews = (newArticle: ArticleItem, reviewId: number | string): boolean => {
    const review = reviews.find((item) => item.id === reviewId)
    if (!review || review.status !== "Disetujui" || review.publishedAsNews ||
        articlesList.some((article) => article.reviewId === reviewId) ||
        publishedReviewIds.current.has(reviewId)) return false
    publishedReviewIds.current.add(reviewId)
    setArticlesList((prev) => [{ ...newArticle, reviewId }, ...prev])
    setReviews((current) =>
      current.map((item) =>
        item.id === reviewId ? { ...item, publishedAsNews: true } : item,
      ),
    )

    if (supabase) {
      const db = supabase as any
      const targetAchievementId =
        typeof review.id === "string" && review.id.includes("-")
          ? review.id
          : review.dbId && typeof review.dbId === "string" && review.dbId.includes("-")
            ? review.dbId
            : null

      if (targetAchievementId) {
        db.from("news_articles")
          .insert({
            achievement_id: targetAchievementId,
            title: newArticle.title,
            category: newArticle.category || "Umum",
            body: newArticle.description,
            quote: newArticle.quote || review.quote || null,
            public_student_name: newArticle.student || review.student,
            public_program_study: review.prodi || "FMIPA",
            award: newArticle.award || review.title,
            event_name: newArticle.event || review.event || review.title,
            level: newArticle.level || review.level,
            status: "published",
            published_at: new Date().toISOString(),
            published_by: currentUser?.id || "74db2c27-4405-473d-b045-d967c7f8a993",
            created_by: currentUser?.id || "74db2c27-4405-473d-b045-d967c7f8a993",
          })
          .then(({ error }: any) => {
            if (error) {
              console.error("Gagal sinkronisasi warta berita ke Supabase:", error.message)
            } else {
              console.log("Berita prestasi berhasil dipublikasikan ke Supabase secara global.")
            }
          })
      }
    }

    return true
  }

  const addCompetitionSubmission = (
    data: Omit<CompetitionSubmissionItem, "id" | "createdAt" | "status">,
  ): CompetitionSubmissionItem => {
    const newItem: CompetitionSubmissionItem = {
      ...data,
      id: `SUBM-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: "pending",
    }
    setCompetitionSubmissions((prev) => [newItem, ...prev])

    if (supabase) {
      const db = supabase as any
      let safeDeadline = new Date().toISOString()
      try {
        if (data.deadline) {
          const parsed = new Date(data.deadline)
          if (!isNaN(parsed.getTime())) safeDeadline = parsed.toISOString()
        }
      } catch {}

      const safeCategory =
        data.category && data.category.toLowerCase().includes("non")
          ? "Non-akademik"
          : "Akademik"

      const safeOrigin = [
        "Mahasiswa Unud",
        "Organisasi Kampus",
        "Penyelenggara Eksternal",
        "Umum",
      ].includes(data.submitterOrigin)
        ? data.submitterOrigin
        : "Umum"

      let safeLink = (data.officialLink || "").trim()
      if (!/^https?:\/\//i.test(safeLink)) {
        safeLink = `https://${safeLink || "unud.ac.id"}`
      }

      db.from("competition_submissions")
        .insert({
          submitter_name: data.submitterName,
          submitter_email: data.submitterEmail,
          submitter_origin: safeOrigin,
          institution_name: data.institutionName || null,
          title: data.title,
          description: data.description,
          category: safeCategory,
          deadline_at: safeDeadline,
          official_link: safeLink,
          requirements: data.requirements || null,
          status: "submitted",
          email_verified_at: new Date().toISOString(),
        })
        .then(({ error }: any) => {
          if (error) {
            console.error("Gagal menyimpan pengajuan lomba ke Supabase:", error.message)
          } else {
            console.log("Pengajuan informasi lomba berhasil terkirim ke antrean admin.")
          }
        })
    }

    return newItem
  }

  const approveCompetitionSubmission = (id: string) => {
    const target = competitionSubmissions.find((s) => s.id === id)
    if (!target) return

    setCompetitionSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === id
          ? {
              ...sub,
              status: "approved",
              reviewedAt: new Date().toISOString(),
            }
          : sub,
      ),
    )

    if (supabase && id.includes("-")) {
      const db = supabase as any
      db.from("competition_submissions")
        .update({ status: "approved" })
        .eq("id", id)
        .then(({ error }: any) => {
          if (error) {
            console.error(
              "Gagal memperbarui status persetujuan lomba di Supabase:",
              error.message,
            )
          }
        })

      let deadlineIso = new Date().toISOString()
      try {
        if (target.deadline) {
          const parsed = new Date(target.deadline)
          if (!isNaN(parsed.getTime())) deadlineIso = parsed.toISOString()
        }
      } catch {}

      const safeCategory =
        target.category && target.category.toLowerCase().includes("non")
          ? "Non-akademik"
          : "Akademik"

      let safeLink = (target.officialLink || "").trim()
      if (safeLink && !/^https?:\/\//i.test(safeLink)) {
        safeLink = `https://${safeLink}`
      }

      db.from("competitions")
        .insert({
          submission_id: target.id,
          title: target.title,
          category: safeCategory,
          organizer: target.institutionName || target.submitterName,
          description: target.description || "Informasi lomba mahasiswa FMIPA.",
          official_link: safeLink || null,
          deadline_at: deadlineIso,
          status: "published",
          published_at: new Date().toISOString(),
          published_until: deadlineIso,
          created_by: currentUser?.id || "74db2c27-4405-473d-b045-d967c7f8a993",
        })
        .then(({ error }: any) => {
          if (error) {
            console.error(
              "Gagal mempublikasikan lomba ke tabel competitions Supabase:",
              error.message,
            )
          } else {
            console.log(
              "Lomba dari submission berhasil dipublikasikan ke Supabase secara global.",
            )
          }
        })
    }

    // Publikasikan otomatis ke competitionsList jika belum ada
    setCompetitionsList((prev) => {
      const alreadyExists = prev.some(
        (c) =>
          c.title.trim().toLowerCase() === target.title.trim().toLowerCase(),
      )
      if (alreadyExists) return prev

      let formattedDeadline = target.deadline
      try {
        const d = new Date(target.deadline)
        if (!isNaN(d.getTime())) {
          formattedDeadline = d.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        }
      } catch {
        formattedDeadline = target.deadline
      }

      const colors = ["blue", "softblue", "gold", "purple"]
      const randomColor = colors[Math.floor(Math.random() * colors.length)]

      const newComp: CompetitionItem = {
        title: target.title,
        category: target.category,
        deadline: formattedDeadline,
        deadlineAt: target.deadline,
        organizer: target.institutionName || target.submitterName,
        color: randomColor,
        description: target.description,
        link: target.officialLink,
      }
      return [newComp, ...prev]
    })
  }

  const rejectCompetitionSubmission = (id: string, reason: string) => {
    setCompetitionSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === id
          ? {
              ...sub,
              status: "rejected",
              rejectionReason: reason,
              reviewedAt: new Date().toISOString(),
            }
          : sub,
      ),
    )

    if (supabase && id.includes("-")) {
      const db = supabase as any
      db.from("competition_submissions")
        .update({ status: "rejected" })
        .eq("id", id)
        .then(({ error }: any) => {
          if (error) {
            console.error("Gagal memperbarui status penolakan lomba di Supabase:", error.message)
          }
        })
    }
  }

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        currentUser,
        setCurrentUser,
        loggedIn,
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
        setCompetitionsList,
        articlesList,
        setArticlesList,
        reviews,
        setReviews,
        competitionSubmissions,
        setCompetitionSubmissions,
        logout,
        handleNewSubmission,
        updateReviewStatus,
        onAddCompetition,
        onPublishNews,
        addCompetitionSubmission,
        approveCompetitionSubmission,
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
