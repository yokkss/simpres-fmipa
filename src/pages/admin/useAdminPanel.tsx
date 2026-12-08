import React, { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { ReviewItem, ACHIEVEMENT_CATEGORIES, CompetitionItem, ArticleItem, CompetitionSubmissionItem } from "../../types"
import { useApp } from "../../context/AppContext"
import { getCompetitionStatus } from "../../services/competitionDates"
import { useCompetitionClock } from "../../hooks/useCompetitionClock"
import { useStudentProfilePhotos } from "../../hooks/useStudentProfilePhotos"
import { inferSkpiResult } from "../../services/skpiPoints"
import { defaultNewsCover } from "../../services/newsCovers"
import { achievementParticipantNames } from "../../services/achievementParticipants"
import { supabase } from "../../services/supabase"
import { uploadPoster } from "../../services/competitionPosters"
import { PAGE_SIZE } from "./adminPanelShared"
import type { AdminPanelProps } from "./adminPanelShared"

/** All state and handlers of the admin panel, shared by its tab sections. */
export function useAdminPanel({
  items,
  updateStatus,
  competitions,
  onAddCompetition,
  articles,
  onPublishNews,
  initialTab = "verification",
}: AdminPanelProps) {
  const navigate = useNavigate()
  const {
    reviewsSyncError,
    competitionSubmissions,
    approveCompetitionSubmission,
    rejectCompetitionSubmission,
    onUpdateNewsPhoto,
    isSuperAdmin,
  } = useApp()

  const [tab, setTab] =
    useState<"verification" | "competitionSubmissions" | "publishNews" | "publishCompetition" | "analytics" | "users">(
      initialTab,
    )

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab)
    }
  }, [initialTab])
  const [filter, setFilter] = useState("Semua")
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori")
  const [selected, setSelected] = useState<ReviewItem | null>(null)
  const [savingReview, setSavingReview] = useState(false)
  const [reviewError, setReviewError] = useState("")
  const [adminNote, setAdminNote] = useState("")
  const [reviewSkpiResult, setReviewSkpiResult] = useState("")
  const [confirmRejectReviewModal, setConfirmRejectReviewModal] = useState<ReviewItem | null>(null)
  const [reviewRejectReason, setReviewRejectReason] = useState("")

  useEffect(() => {
    setReviewError("")
    if (selected) {
      setAdminNote(selected.reviewNotes || "")
      setReviewSkpiResult(selected.skpiResult || inferSkpiResult(selected.rank) || "")
    } else {
      setAdminNote("")
      setReviewSkpiResult("")
    }
  }, [selected])

  const saveReview = async (item: ReviewItem, status: ReviewItem["status"], notes?: string) => {
    if (savingReview) return false
    setSavingReview(true)
    setReviewError("")
    try {
      await updateStatus(item.id, status, notes, reviewSkpiResult)
      return true
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : "Keputusan gagal disimpan. Coba lagi.")
      return false
    } finally {
      setSavingReview(false)
    }
  }

  // Publikasi Berita State
  const [newsModalItem, setNewsModalItem] = useState<ReviewItem | null>(null)
  const [newsPhotoAttachmentId, setNewsPhotoAttachmentId] = useState<string | null>()
  const [newsTitle, setNewsTitle] = useState("")
  const [newsCategory, setNewsCategory] = useState("")
  const [newsDesc, setNewsDesc] = useState("")
  const [savingNews, setSavingNews] = useState(false)
  const [newsError, setNewsError] = useState("")
  const [newsAngkatan, setNewsAngkatan] = useState("")
  // "loading" while reading the submitter's entry year, "profile" once filled from it.
  const [newsAngkatanSource, setNewsAngkatanSource] = useState<"loading" | "profile" | "manual">("manual")
  const newsModalRequest = useRef(0)
  const [previewPublishedArticle, setPreviewPublishedArticle] =
    useState<ArticleItem | null>(null)

  // Publikasi Lomba State
  const [compModalOpen, setCompModalOpen] = useState(false)
  const [compSearchQuery, setCompSearchQuery] = useState("")
  const [compCategoryFilter, setCompCategoryFilter] = useState("Semua")
  const [compStatusFilter, setCompStatusFilter] = useState("Semua")
  const competitionNow = useCompetitionClock(competitions)
  const [previewCompItem, setPreviewCompItem] =
    useState<CompetitionItem | null>(null)
  const [compTitle, setCompTitle] = useState("")
  const [compCategory, setCompCategory] = useState("")
  const [compOrganizer, setCompOrganizer] = useState("")
  const [compDeadline, setCompDeadline] = useState("")
  const [compColor, setCompColor] = useState("blue")
  const [compDesc, setCompDesc] = useState("")
  const [compPosterFile, setCompPosterFile] = useState<File | null>(null)

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [savingCompetition, setSavingCompetition] = useState(false)
  const [competitionError, setCompetitionError] = useState("")

  // State Tab Pengajuan Informasi Lomba
  const [compSubSearch, setCompSubSearch] = useState("")
  const [compSubFilter, setCompSubFilter] = useState("Semua")
  const [compSubCategory, setCompSubCategory] = useState("Semua Kategori")
  const [selectedCompSub, setSelectedCompSub] =
    useState<CompetitionSubmissionItem | null>(null)
  const [confirmApproveModal, setConfirmApproveModal] =
    useState<CompetitionSubmissionItem | null>(null)
  const [confirmRejectModal, setConfirmRejectModal] =
    useState<CompetitionSubmissionItem | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [isCompSubCategoryOpen, setIsCompSubCategoryOpen] = useState(false)
  const compSubDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        compSubDropdownRef.current &&
        !compSubDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCompSubCategoryOpen(false)
      }
    }
    if (isCompSubCategoryOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isCompSubCategoryOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCompSubCategoryOpen) {
        setIsCompSubCategoryOpen(false)
      }
    }
    if (isCompSubCategoryOpen) {
      document.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isCompSubCategoryOpen])

  const openNewsPublishModal = (item: ReviewItem) => {
    if (!item.dbId) return
    setNewsModalItem(item)
    setNewsPhotoAttachmentId(undefined)
    setNewsAngkatan("")
    // Angkatan comes from the submitting student's profile, so admins do not type it.
    const request = ++newsModalRequest.current
    if (supabase && item.studentId) {
      setNewsAngkatanSource("loading")
      void supabase.from("student_profiles").select("entry_year").eq("user_id", item.studentId).maybeSingle()
        .then(({ data }) => {
          if (request !== newsModalRequest.current) return
          if (data?.entry_year) {
            setNewsAngkatan(String(data.entry_year))
            setNewsAngkatanSource("profile")
          } else {
            setNewsAngkatanSource("manual")
          }
        }, () => { if (request === newsModalRequest.current) setNewsAngkatanSource("manual") })
    } else {
      setNewsAngkatanSource("manual")
    }
    setNewsError("")
    setNewsTitle(item.participationType === "Kelompok" ? `Tim FMIPA Raih ${item.title}` : `Mahasiswa FMIPA ${item.student} Raih ${item.title}`)
    setNewsCategory(ACHIEVEMENT_CATEGORIES.includes(item.category) ? item.category : "")
    setNewsDesc(
      item.description ||
        `Selamat kepada ${achievementParticipantNames(item).join(", ")} dari program studi ${
          item.prodi || "Informatika"
        } yang telah berhasil meraih ${item.title} pada ajang tingkat ${
          item.level
        }. Prestasi membanggakan ini mengharumkan nama Fakultas MIPA Universitas Udayana.`,
    )
  }

  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsModalItem?.dbId || savingNews || newsPhotoAttachmentId === undefined) return
    if (!newsModalItem.publishedAsNews && !ACHIEVEMENT_CATEGORIES.includes(newsCategory)) {
      setNewsError("Pilih kategori berita dari daftar yang tersedia.")
      return
    }
    const publishedAt = new Date().toISOString()
    const newArticle: ArticleItem = {
      title: newsTitle,
      publishedAt,
      date: new Date(publishedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      category: newsCategory,
      student: achievementParticipantNames(newsModalItem).join(", "),
      program: `${newsModalItem.prodi || "FMIPA"} • Angkatan ${newsAngkatan.trim()}`,
      award: newsModalItem.title,
      event: newsModalItem.event || newsModalItem.title,
      level: newsModalItem.level,
      image: defaultNewsCover,
      credit: "Unsplash",
      description: newsDesc,
      entryYear: Number(newsAngkatan),
    }
    setSavingNews(true)
    setNewsError("")
    try {
      if (newsModalItem.publishedAsNews) {
        await onUpdateNewsPhoto(newsModalItem.dbId, newsPhotoAttachmentId)
        setToastMessage("Sampul berita berhasil diperbarui.")
      } else {
        await onPublishNews(newArticle, newsModalItem.id, newsPhotoAttachmentId)
        setToastMessage(`Berita prestasi "${newsTitle}" berhasil diterbitkan ke portal!`)
      }
      setNewsModalItem(null)
      setTab("publishNews")
      setTimeout(() => setToastMessage(null), 4000)
    } catch (error) {
      setNewsError(error instanceof Error ? error.message : "Berita gagal diterbitkan.")
    } finally {
      setSavingNews(false)
    }
  }

  const handleCompSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!compTitle || !compOrganizer || !compDeadline) return
    if (!compPosterFile) {
      setCompetitionError("Poster lomba wajib diunggah.")
      return
    }
    const newComp: CompetitionItem = {
      title: compTitle,
      category: compCategory,
      deadline: compDeadline,
      deadlineAt: compDeadline,
      organizer: compOrganizer,
      color: compColor,
      description:
        compDesc ||
        "Kompetisi terbaru untuk mengembangkan inovasi dan potensi mahasiswa FMIPA.",
    }
    if (savingCompetition) return
    setSavingCompetition(true)
    setCompetitionError("")
    try {
      const posterPath = await uploadPoster(compPosterFile)
      await onAddCompetition({ ...newComp, posterPath })
      setToastMessage(`Informasi lomba "${compTitle}" berhasil dipublikasikan!`)
      setCompModalOpen(false)
      setCompTitle("")
      setCompOrganizer("")
      setCompDeadline("")
      setCompDesc("")
      setCompPosterFile(null)
      setTimeout(() => setToastMessage(null), 4000)
    } catch (error) {
      setCompetitionError(error instanceof Error ? error.message : "Lomba gagal dipublikasikan.")
    } finally {
      setSavingCompetition(false)
    }
  }

  const [searchQuery, setSearchQuery] = useState("")
  const [reviewPage, setReviewPage] = useState(1)
  const [competitionPage, setCompetitionPage] = useState(1)

  useEffect(() => { setReviewPage(1) }, [searchQuery, filter, categoryFilter])
  useEffect(() => { setCompetitionPage(1) }, [compSubSearch, compSubFilter, compSubCategory])

  const visible = items.filter((item) => {
    const matchesStatus = filter === "Semua" || item.status === filter
    const matchesCategory =
      categoryFilter === "Semua Kategori" || item.category === categoryFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      item.student.toLowerCase().includes(q) ||
      item.nim.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      (item.prodi && item.prodi.toLowerCase().includes(q))
    return matchesStatus && matchesCategory && matchesSearch
  })

  const visibleCompetitionSubmissions = competitionSubmissions.filter((s) => {
    const q = compSubSearch.toLowerCase().trim()
    const matchesSearch = !q || s.title.toLowerCase().includes(q) || s.submitterName.toLowerCase().includes(q) || s.submitterEmail.toLowerCase().includes(q) || (s.institutionName && s.institutionName.toLowerCase().includes(q))
    if (!matchesSearch) return false
    const matchesStatus = compSubFilter === "Semua" || (compSubFilter === "pending" && s.status === "pending") || (compSubFilter === "approved" && (s.status === "approved" || s.status === "published")) || (compSubFilter === "rejected" && s.status === "rejected")
    const matchesCat = compSubCategory === "Semua Kategori" || (s.category && (compSubCategory === "Akademik" ? s.category.toLowerCase() === "akademik" : s.category.toLowerCase().includes("non")))
    return matchesStatus && matchesCat
  })
  const currentReviewPage = Math.min(reviewPage, Math.max(1, Math.ceil(visible.length / PAGE_SIZE)))
  const currentCompetitionPage = Math.min(competitionPage, Math.max(1, Math.ceil(visibleCompetitionSubmissions.length / PAGE_SIZE)))
  const reviewPageItems = visible.slice((currentReviewPage - 1) * PAGE_SIZE, currentReviewPage * PAGE_SIZE)
  const studentPhotos = useStudentProfilePhotos(tab === "verification"
    ? reviewPageItems.flatMap((item) => item.studentId ? [item.studentId] : [])
    : [])

  const approvedItems = items.filter((item) => item.status === "Disetujui")
  const filteredCompetitions = competitions.filter((c) => {
    const q = compSearchQuery.toLowerCase().trim()
    const matchesQuery = !q || c.title.toLowerCase().includes(q) || c.organizer.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    const matchesCategory = compCategoryFilter === "Semua" || c.category.toLowerCase() === compCategoryFilter.toLowerCase()
    const status = getCompetitionStatus(c, competitionNow)
    const matchesStatus = compStatusFilter === "Semua" ||
      (compStatusFilter === "Aktif" && status === "active") ||
      (compStatusFilter === "Arsip" && status === "archived") ||
      (compStatusFilter === "Tanggal perlu diperiksa" && status === "invalid")
    return matchesQuery && matchesCategory && matchesStatus
  })

  const isAchievementDomain = tab === "verification" || tab === "publishNews"
  const isCompetitionDomain =
    tab === "competitionSubmissions" || tab === "publishCompetition"
  const isAnalyticsDomain = tab === "analytics"
  const isUsersDomain = tab === "users"

  const getHeaderInfo = () => {
    if (isCompetitionDomain) {
      return {
        eyebrow: "PANEL ADMINISTRATOR FMIPA",
        title: "Verifikasi Pengajuan Lomba & Pengelolaan Publikasi",
        description:
          "Tinjau pengajuan informasi lomba dari mahasiswa atau pihak eksternal, verifikasi link dan kriteria resmi, serta kelola informasi lomba yang aktif dipublikasikan di portal.",
      }
    }
    if (isUsersDomain) {
      return {
        eyebrow: "PANEL SUPER ADMIN FMIPA",
        title: "Kelola Pengguna & Role",
        description:
          "Nonaktifkan atau aktifkan kembali akun mahasiswa maupun staf, dan turunkan Super Admin menjadi Staf.",
      }
    }
    if (isAnalyticsDomain) {
      return {
        eyebrow: "PANEL ADMINISTRATOR FMIPA",
        title: "Statistik & Analitik Portal SIMPRES",
        description:
          "Pantau aktivitas pengajuan dan statistik prestasi mahasiswa FMIPA.",
      }
    }
    return {
      eyebrow: "PANEL ADMINISTRATOR FMIPA",
      title: "Verifikasi Prestasi & Publikasi Berita",
      description:
        "Verifikasi berkas pengajuan prestasi mahasiswa secara cermat, berikan catatan validasi SKPI, dan kelola penerbitan berita prestasi resmi fakultas dari hasil verifikasi.",
    }
  }

  const activityDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar", dateStyle: "short" })
  const activityLabel = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short" })
  // shortcut: the chart uses the loaded review queue; use database aggregates when the queue is paginated.
  const activity = tab === "analytics" ? Array.from({ length: 7 }, (_, index) => {
    const day = new Date(Date.now() - (6 - index) * 86400000)
    const date = activityDate.format(day)
    const count = items.filter((item) => item.createdAt && activityDate.format(new Date(item.createdAt)) === date).length
    return { date, label: activityLabel.format(day), count }
  }) : []
  const maxActivity = Math.max(1, ...activity.map((day) => day.count))

  const headerInfo = getHeaderInfo()

  return {
    isSuperAdmin,
    isUsersDomain,
    items,
    updateStatus,
    competitions,
    onAddCompetition,
    articles,
    onPublishNews,
    initialTab,
    navigate,
    reviewsSyncError,
    competitionSubmissions,
    approveCompetitionSubmission,
    rejectCompetitionSubmission,
    onUpdateNewsPhoto,
    tab,
    setTab,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    selected,
    setSelected,
    savingReview,
    setSavingReview,
    reviewError,
    setReviewError,
    adminNote,
    setAdminNote,
    reviewSkpiResult,
    setReviewSkpiResult,
    confirmRejectReviewModal,
    setConfirmRejectReviewModal,
    reviewRejectReason,
    setReviewRejectReason,
    saveReview,
    newsModalItem,
    setNewsModalItem,
    newsPhotoAttachmentId,
    setNewsPhotoAttachmentId,
    newsTitle,
    setNewsTitle,
    newsCategory,
    setNewsCategory,
    newsDesc,
    setNewsDesc,
    savingNews,
    setSavingNews,
    newsError,
    setNewsError,
    newsAngkatan,
    setNewsAngkatan,
    newsAngkatanSource,
    previewPublishedArticle,
    setPreviewPublishedArticle,
    compModalOpen,
    setCompModalOpen,
    compSearchQuery,
    setCompSearchQuery,
    compCategoryFilter,
    setCompCategoryFilter,
    compStatusFilter,
    setCompStatusFilter,
    competitionNow,
    previewCompItem,
    setPreviewCompItem,
    compTitle,
    setCompTitle,
    compCategory,
    setCompCategory,
    compOrganizer,
    setCompOrganizer,
    compDeadline,
    setCompDeadline,
    compColor,
    setCompColor,
    compDesc,
    setCompDesc,
    toastMessage,
    setToastMessage,
    savingCompetition,
    setSavingCompetition,
    competitionError,
    setCompetitionError,
    compSubSearch,
    setCompSubSearch,
    compSubFilter,
    setCompSubFilter,
    compSubCategory,
    setCompSubCategory,
    selectedCompSub,
    setSelectedCompSub,
    confirmApproveModal,
    setConfirmApproveModal,
    confirmRejectModal,
    setConfirmRejectModal,
    rejectReason,
    setRejectReason,
    isCompSubCategoryOpen,
    setIsCompSubCategoryOpen,
    compSubDropdownRef,
    openNewsPublishModal,
    handleNewsSubmit,
    handleCompSubmit,
    compPosterFile,
    setCompPosterFile,
    searchQuery,
    setSearchQuery,
    reviewPage,
    setReviewPage,
    competitionPage,
    setCompetitionPage,
    visible,
    visibleCompetitionSubmissions,
    currentReviewPage,
    currentCompetitionPage,
    reviewPageItems,
    studentPhotos,
    approvedItems,
    filteredCompetitions,
    isAchievementDomain,
    isCompetitionDomain,
    isAnalyticsDomain,
    getHeaderInfo,
    activityDate,
    activityLabel,
    activity,
    maxActivity,
    headerInfo,
  }
}

export type AdminPanelState = ReturnType<typeof useAdminPanel>
