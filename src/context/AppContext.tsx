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
} from "../types"
import {
  initialCompetitions,
  initialArticles,
  initialReviews,
  initialCompetitionSubmissions,
} from "../services/mockData"

const REVIEWS_STORAGE_KEY = "simpres_reviews_v2"
const COMPETITIONS_STORAGE_KEY = "simpres_competitions_v2"
const ARTICLES_STORAGE_KEY = "simpres_articles_v2"
const COMP_SUBMISSIONS_STORAGE_KEY = "simpres_comp_submissions_v2"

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
    location?: string
    description?: string
    quote?: string
    photo?: string
    document?: string
    filesCount?: number
    studentName?: string
    nim?: string
    prodi?: string
  }) => ReviewItem
  updateReviewStatus: (
    id: number,
    status: ReviewItem["status"],
    notes?: string,
  ) => void
  onAddCompetition: (item: CompetitionItem) => void
  onPublishNews: (item: ArticleItem, reviewId?: number) => void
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
  const [role, setRole] = useState<Role>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [loginRole, setLoginRole] = useState<"student" | "admin">("student")
  const [newSubmission, setNewSubmission] = useState(false)

  const [competitionsList, setCompetitionsList] = useState<CompetitionItem[]>(
    () => loadFromStorage(COMPETITIONS_STORAGE_KEY, initialCompetitions),
  )
  const [articlesList, setArticlesList] = useState<ArticleItem[]>(() =>
    loadFromStorage(ARTICLES_STORAGE_KEY, initialArticles),
  )
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    const raw = loadFromStorage<ReviewItem[]>(
      REVIEWS_STORAGE_KEY,
      initialReviews,
    )
    return raw.map((item) =>
      item.status === "Perlu Perbaikan"
        ? {
            ...item,
            status: "Ditolak" as const,
            reviewNotes:
              item.reviewNotes ||
              "Berkas sertifikat tidak memenuhi ketentuan verifikasi FMIPA.",
          }
        : item,
    )
  })
  const [competitionSubmissions, setCompetitionSubmissions] = useState<
    CompetitionSubmissionItem[]
  >(() =>
    loadFromStorage(COMP_SUBMISSIONS_STORAGE_KEY, initialCompetitionSubmissions),
  )

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews))
    } catch (e) {
      console.error(e)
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

  const loggedIn = role !== null

  const logout = () => {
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
    location?: string
    description?: string
    quote?: string
    photo?: string
    document?: string
    filesCount?: number
    studentName?: string
    nim?: string
    prodi?: string
  }): ReviewItem => {
    setNewSubmission(true)
    const newItem: ReviewItem = {
      id: Date.now(),
      student: data.studentName || "Salomon",
      nim: data.nim || "2308561001",
      prodi: data.prodi || "Informatika",
      title: data.title,
      event: data.event || data.title,
      category: data.category,
      level: data.level,
      date: data.date || "Hari ini",
      document: data.document || "sertifikat-prestasi.pdf",
      photo:
        data.photo ||
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
      description:
        data.description ||
        "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana.",
      quote: data.quote || "",
      organizer: data.organizer || "Universitas Udayana",
      rank: data.rank || "Penerima Penghargaan",
      location: data.location || "Kampus Sudirman / Online",
      status: "Menunggu",
      filesCount: data.filesCount || 1,
      createdAt: new Date().toISOString(),
    }
    setReviews((prev) => [newItem, ...prev])
    return newItem
  }

  const updateReviewStatus = (
    id: number,
    status: ReviewItem["status"],
    notes?: string,
  ) => {
    setReviews((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        const updated: ReviewItem = { ...item, status }
        if (notes !== undefined) {
          updated.reviewNotes = notes
        }
        if (status === "Disetujui" && !item.skpiPoints) {
          updated.skpiPoints =
            item.level === "Internasional"
              ? 50
              : item.level === "Nasional"
                ? 35
                : item.level === "Regional"
                  ? 25
                  : 20
        }
        return updated
      }),
    )
  }

  const onAddCompetition = (item: CompetitionItem) => {
    setCompetitionsList((prev) => [item, ...prev])
  }

  const onPublishNews = (newArticle: ArticleItem, reviewId?: number) => {
    setArticlesList((prev) => [newArticle, ...prev])
    if (reviewId) {
      setReviews((current) =>
        current.map((item) =>
          item.id === reviewId ? { ...item, publishedAsNews: true } : item,
        ),
      )
    }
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

    // Simulasikan publikasi otomatis ke competitionsList jika belum ada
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
  }

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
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
