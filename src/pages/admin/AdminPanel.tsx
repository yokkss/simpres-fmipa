import React, { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import {
  ReviewItem,
  CompetitionItem,
  ArticleItem,
  CompetitionSubmissionItem,
} from "../../types"
import { useApp } from "../../context/AppContext"
import { ROUTES } from "../../routes/paths"
import { mockStudentsList } from "../../services/mockData"
import { getCompetitionStatus } from "../../services/competitionDates"
import { useCompetitionClock } from "../../hooks/useCompetitionClock"
import { calculateSkpiPoints, inferSkpiResult, SKPI_RESULTS } from "../../services/skpiPoints"

const PAGE_SIZE = 10

const Pagination: React.FC<{ page: number; total: number; onChange: (page: number) => void }> = ({ page, total, onChange }) => {
  const pages = Math.ceil(total / PAGE_SIZE)
  if (pages <= 1) return null
  return (
    <nav aria-label="Pilih halaman" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "8px", padding: "20px" }}>
      {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
        <button key={number} type="button" className={number === page ? "primary" : "secondary"} aria-current={number === page ? "page" : undefined} onClick={() => onChange(number)}>
          {number}
        </button>
      ))}
    </nav>
  )
}

export interface AdminPanelProps {
  items: ReviewItem[]
  updateStatus: (
    id: number,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ) => void
  competitions: CompetitionItem[]
  onAddCompetition: (item: CompetitionItem) => void
  articles: ArticleItem[]
  onPublishNews: (item: ArticleItem, reviewId: number) => boolean
  initialTab?: "verification" | "competitionSubmissions" | "publishNews" | "publishCompetition" | "analytics"
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  items,
  updateStatus,
  competitions,
  onAddCompetition,
  articles,
  onPublishNews,
  initialTab = "verification",
}) => {
  const navigate = useNavigate()
  const {
    competitionSubmissions,
    approveCompetitionSubmission,
    rejectCompetitionSubmission,
  } = useApp()

  const [tab, setTab] =
    useState<"verification" | "competitionSubmissions" | "publishNews" | "publishCompetition" | "analytics">(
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
  const [adminNote, setAdminNote] = useState("")
  const [reviewSkpiResult, setReviewSkpiResult] = useState("")
  const [confirmRejectReviewModal, setConfirmRejectReviewModal] = useState<ReviewItem | null>(null)
  const [reviewRejectReason, setReviewRejectReason] = useState("")

  useEffect(() => {
    if (selected) {
      setAdminNote(selected.reviewNotes || "")
      setReviewSkpiResult(selected.skpiResult || inferSkpiResult(selected.rank) || "")
    } else {
      setAdminNote("")
      setReviewSkpiResult("")
    }
  }, [selected])

  // Publikasi Berita State
  const [newsModalItem, setNewsModalItem] = useState<ReviewItem | null>(null)
  const [newsTitle, setNewsTitle] = useState("")
  const [newsCategory, setNewsCategory] = useState("Akademik")
  const [newsDesc, setNewsDesc] = useState("")
  const [newsPhoto, setNewsPhoto] = useState("")
  const [newsAngkatan, setNewsAngkatan] = useState("")
  const [previewPublishedArticle, setPreviewPublishedArticle] =
    useState<ArticleItem | null>(null)
  const [previewDocModal, setPreviewDocModal] = useState<{
    url: string
    name: string
  } | null>(null)

  // Publikasi Lomba State
  const [compModalOpen, setCompModalOpen] = useState(false)
  const [compSearchQuery, setCompSearchQuery] = useState("")
  const [compCategoryFilter, setCompCategoryFilter] = useState("Semua")
  const [compStatusFilter, setCompStatusFilter] = useState("Semua")
  const competitionNow = useCompetitionClock(competitions)
  const [previewCompItem, setPreviewCompItem] =
    useState<CompetitionItem | null>(null)
  const [compTitle, setCompTitle] = useState("")
  const [compCategory, setCompCategory] = useState("Teknologi")
  const [compOrganizer, setCompOrganizer] = useState("")
  const [compDeadline, setCompDeadline] = useState("")
  const [compColor, setCompColor] = useState("blue")
  const [compDesc, setCompDesc] = useState("")

  const [toastMessage, setToastMessage] = useState<string | null>(null)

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
    if (item.publishedAsNews) return
    setNewsModalItem(item)
    setNewsAngkatan(mockStudentsList.find((student) => student.nim === item.nim)?.angkatan || "")
    setNewsTitle(`Mahasiswa FMIPA ${item.student} Raih ${item.title}`)
    setNewsCategory(item.category || "Akademik dan Ilmiah")
    setNewsDesc(
      item.description ||
        `Selamat kepada ${item.student} dari program studi ${
          item.prodi || "Informatika"
        } yang telah berhasil meraih ${item.title} pada ajang tingkat ${
          item.level
        }. Prestasi membanggakan ini mengharumkan nama Fakultas MIPA Universitas Udayana.`,
    )
    setNewsPhoto(
      item.photo ||
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
    )
  }

  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsModalItem) return
    const publishedAt = new Date().toISOString()
    const newArticle: ArticleItem = {
      title: newsTitle,
      publishedAt,
      date: new Date(publishedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      category: newsCategory,
      student: newsModalItem.student,
      program: `${newsModalItem.prodi || "FMIPA"} • Angkatan ${newsAngkatan.trim()}`,
      award: newsModalItem.title,
      event: newsModalItem.title,
      level: newsModalItem.level,
      image: newsPhoto,
      credit: "Dokumentasi Pribadi Mahasiswa / FMIPA",
      description: newsDesc,
    }
    if (!onPublishNews(newArticle, newsModalItem.id)) {
      setToastMessage("Berita tidak dapat diterbitkan karena prestasi sudah terbit atau belum disetujui.")
      setNewsModalItem(null)
      setTimeout(() => setToastMessage(null), 4000)
      return
    }
    setToastMessage(
      `Berita prestasi "${newsTitle}" berhasil diterbitkan ke portal!`,
    )
    setNewsModalItem(null)
    setTab("publishNews")
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handleCompSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!compTitle || !compOrganizer || !compDeadline) return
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
    onAddCompetition(newComp)
    setToastMessage(`Informasi lomba "${compTitle}" berhasil dipublikasikan!`)
    setCompModalOpen(false)
    setCompTitle("")
    setCompOrganizer("")
    setCompDeadline("")
    setCompDesc("")
    setTimeout(() => setToastMessage(null), 4000)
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

  // Chart analytics 7 hari terakhir
  const uploads7Days = [14, 22, 18, 31, 27, 38, 41]
  const maxUpload = Math.max(...uploads7Days)
  const visitors7Days = [
    "1.420",
    "1.840",
    "1.690",
    "2.310",
    "2.150",
    "2.680",
    "2.730",
  ]

  const isAchievementDomain = tab === "verification" || tab === "publishNews"
  const isCompetitionDomain =
    tab === "competitionSubmissions" || tab === "publishCompetition"
  const isAnalyticsDomain = tab === "analytics"

  const getHeaderInfo = () => {
    if (isCompetitionDomain) {
      return {
        eyebrow: "PANEL ADMINISTRATOR FMIPA",
        title: "Verifikasi Pengajuan Lomba & Pengelolaan Publikasi",
        description:
          "Tinjau pengajuan informasi lomba dari mahasiswa atau pihak eksternal, verifikasi link dan kriteria resmi, serta kelola informasi lomba yang aktif dipublikasikan di portal.",
      }
    }
    if (isAnalyticsDomain) {
      return {
        eyebrow: "PANEL ADMINISTRATOR FMIPA",
        title: "Statistik & Analitik Portal SIMPRES",
        description:
          "Pantau statistik agregat capaian prestasi mahasiswa FMIPA, status verifikasi berkas, serta tren aktivitas pengunjung portal secara komprehensif.",
      }
    }
    return {
      eyebrow: "PANEL ADMINISTRATOR FMIPA",
      title: "Verifikasi Prestasi & Publikasi Berita",
      description:
        "Verifikasi berkas pengajuan prestasi mahasiswa secara cermat, berikan catatan validasi SKPI, dan kelola penerbitan berita prestasi resmi fakultas dari hasil verifikasi.",
    }
  }

  const headerInfo = getHeaderInfo()

  return (
    <>
      <PageHeader
        eyebrow={headerInfo.eyebrow}
        title={headerInfo.title}
        description={headerInfo.description}
      />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="admin-toast-banner">
          <Icon name="check" size={18} />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
          >
            ×
          </button>
        </div>
      )}

      {/* Subnav Tabs: Verifikasi Prestasi & Publikasi Berita */}
      {isAchievementDomain && (
        <div className="admin-subnav-tabs">
          <button
            className={`admin-subnav-btn ${
              tab === "verification" ? "active" : ""
            }`}
            onClick={() => setTab("verification")}
          >
            <Icon name="check" size={17} />
            <span>Antrean Verifikasi Prestasi</span>
            <span className="admin-subnav-badge">
              {items.filter((i) => i.status === "Menunggu").length}
            </span>
          </button>
          <button
            className={`admin-subnav-btn ${
              tab === "publishNews" ? "active" : ""
            }`}
            onClick={() => setTab("publishNews")}
          >
            <Icon name="news" size={17} />
            <span>Publikasi Berita Prestasi</span>
            <span className="admin-subnav-badge">{approvedItems.length}</span>
          </button>
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              style={{ fontSize: "12.5px" }}
              onClick={() => {
                setTab("analytics")
                navigate(ROUTES.ADMIN_ANALYTICS)
              }}
            >
              <Icon name="award" size={15} />
              <span>Analitik Portal</span>
            </button>
          </div>
        </div>
      )}

      {/* Subnav Tabs: Review Pengajuan Lomba & Kelola Publikasi Lomba */}
      {isCompetitionDomain && (
        <div className="admin-subnav-tabs">
          <button
            className={`admin-subnav-btn ${
              tab === "competitionSubmissions" ? "active" : ""
            }`}
            onClick={() => setTab("competitionSubmissions")}
          >
            <Icon name="calendar" size={17} />
            <span>Review Pengajuan Lomba</span>
            <span
              className="admin-subnav-badge"
              style={{
                backgroundColor: "#f59e0b",
                color: "#ffffff",
                fontWeight: 700,
              }}
            >
              {
                competitionSubmissions.filter((i) => i.status === "pending")
                  .length
              }
            </span>
          </button>
          <button
            className={`admin-subnav-btn ${
              tab === "publishCompetition" ? "active" : ""
            }`}
            onClick={() => setTab("publishCompetition")}
          >
            <Icon name="calendar" size={17} />
            <span>Kelola & Publikasi Informasi Lomba</span>
            <span className="admin-subnav-badge">{competitions.length}</span>
          </button>
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              style={{ fontSize: "12.5px" }}
              onClick={() => {
                setTab("analytics")
                navigate(ROUTES.ADMIN_ANALYTICS)
              }}
            >
              <Icon name="award" size={15} />
              <span>Analitik Portal</span>
            </button>
          </div>
        </div>
      )}

      {/* Subnav Tabs: Statistik & Analitik Portal */}
      {isAnalyticsDomain && (
        <div className="admin-subnav-tabs">
          <button className="admin-subnav-btn active">
            <Icon name="award" size={17} />
            <span>Statistik & Analitik Portal</span>
          </button>
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              onClick={() => {
                setTab("verification")
                navigate(ROUTES.ADMIN)
              }}
            >
              <Icon name="check" size={15} />
              <span>Ke Verifikasi Prestasi</span>
            </button>
            <button
              type="button"
              className="admin-subnav-btn"
              onClick={() => {
                setTab("competitionSubmissions")
                navigate(ROUTES.ADMIN_COMPETITIONS)
              }}
            >
              <Icon name="calendar" size={15} />
              <span>Ke Pengajuan Lomba</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: VERIFIKASI PRESTASI */}
      {tab === "verification" && (
        <>
          {/* Executive KPI Stats Cards */}
          <div className="admin-verification-kpis">
            <div className="admin-kpi-card">
              <div className="kpi-icon-wrap blue">
                <Icon name="award" size={24} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Total Pengajuan</span>
                <strong className="kpi-value">{items.length}</strong>
                <span className="kpi-subtext">Semua berkas masuk</span>
              </div>
            </div>

            <div className="admin-kpi-card">
              <div className="kpi-icon-wrap yellow">
                <Icon name="clock" size={24} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Menunggu Verifikasi</span>
                <strong className="kpi-value">
                  {items.filter((i) => i.status === "Menunggu").length}
                </strong>
                <span className="kpi-subtext highlight-yellow">
                  Perlu segera ditinjau
                </span>
              </div>
            </div>

            <div className="admin-kpi-card">
              <div className="kpi-icon-wrap green">
                <Icon name="check" size={24} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Prestasi Disetujui</span>
                <strong className="kpi-value">
                  {items.filter((i) => i.status === "Disetujui").length}
                </strong>
                <span className="kpi-subtext highlight-green">
                  Telah disahkan validator
                </span>
              </div>
            </div>

            <div className="admin-kpi-card">
              <div className="kpi-icon-wrap red">
                <Icon name="alert" size={24} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Pengajuan Ditolak</span>
                <strong className="kpi-value">
                  {items.filter((i) => i.status === "Ditolak").length}
                </strong>
                <span className="kpi-subtext">Tidak memenuhi syarat</span>
              </div>
            </div>
          </div>

          {/* Main Verification Card */}
          <section className="card admin-verification-section">
            <div className="verification-card-header">
              <div className="verification-title-area">
                <h2>Antrean Verifikasi Dokumen & Foto</h2>
                <p>
                  Periksa keabsahan berkas sertifikat dan dokumentasi foto
                  sebelum disahkan menjadi portofolio resmi mahasiswa.
                </p>
              </div>

              {/* Quick Search Box */}
              <div className="admin-search-box">
                <Icon name="search" size={16} />
                <input
                  type="text"
                  placeholder="Cari mahasiswa, NIM, judul lomba..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    className="search-clear-btn"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="verification-filter-toolbar">
              <div className="verification-status-filters">
                {[
                  { label: "Semua", count: items.length },
                  {
                    label: "Menunggu",
                    count: items.filter((i) => i.status === "Menunggu").length,
                  },
                  {
                    label: "Disetujui",
                    count: items.filter((i) => i.status === "Disetujui").length,
                  },
                  {
                    label: "Ditolak",
                    count: items.filter((i) => i.status === "Ditolak").length,
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    className={`status-filter-btn ${
                      filter === opt.label ? "active" : ""
                    }`}
                    onClick={() => setFilter(opt.label)}
                  >
                    <span>{opt.label}</span>
                    <span className="filter-count-badge">{opt.count}</span>
                  </button>
                ))}
              </div>

              <div className="verification-secondary-filters">
                <div className="category-filter-segmented">
                  {[
                    "Semua Kategori",
                    "Akademik dan Ilmiah",
                    "Olahraga",
                    "Seni dan Budaya",
                    "Teknologi dan Inovasi",
                    "Kewirausahaan",
                    "Pengabdian dan Sosial",
                  ].map((val) => (
                    <button
                      key={val}
                      className={`cat-filter-btn ${
                        categoryFilter === val ? "active" : ""
                      }`}
                      onClick={() => setCategoryFilter(val)}
                    >
                      {val}
                    </button>
                  ))}
                </div>

                {(filter !== "Semua" ||
                  categoryFilter !== "Semua Kategori" ||
                  searchQuery) && (
                  <button
                    className="reset-filters-btn"
                    onClick={() => {
                      setFilter("Semua")
                      setCategoryFilter("Semua Kategori")
                      setSearchQuery("")
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>

            {/* Table or Empty State Container */}
            <div className="verification-table-container">
              {visible.length === 0 ? (
                <div className="verification-empty-box">
                  <div className="empty-icon-circle">
                    <Icon name="search" size={30} />
                  </div>
                  <h3>Tidak Ada Pengajuan Ditemukan</h3>
                  <p>
                    Tidak ada berkas prestasi yang cocok dengan kriteria filter
                    atau kata kunci "{searchQuery}".
                  </p>
                  <button
                    className="reset-filters-btn"
                    style={{ marginTop: "14px" }}
                    onClick={() => {
                      setFilter("Semua")
                      setCategoryFilter("Semua Kategori")
                      setSearchQuery("")
                    }}
                  >
                    Kembalikan Semua Antrean
                  </button>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="verification-modern-table">
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: "56px" }}>No.</th>
                        <th style={{ width: "240px" }}>Mahasiswa</th>
                        <th>Prestasi & Tanggal</th>
                        <th style={{ width: "125px" }}>Kategori</th>
                        <th style={{ width: "115px" }}>Tingkat</th>
                        <th style={{ width: "160px" }}>Dokumen</th>
                        <th style={{ width: "130px" }}>Status</th>
                        <th style={{ width: "160px", textAlign: "right" }}>
                          Tindakan
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.slice((currentReviewPage - 1) * PAGE_SIZE, currentReviewPage * PAGE_SIZE).map((item, index) => (
                        <tr key={item.id} className="verification-item-row">
                          <td>{(currentReviewPage - 1) * PAGE_SIZE + index + 1}</td>
                          <td>
                            <div className="student-profile-cell">
                              <div className="student-avatar-wrap">
                                {item.photo ? (
                                  <img
                                    src={item.photo}
                                    alt={item.student}
                                    className="student-table-photo"
                                  />
                                ) : (
                                  <span className="student-avatar-initials">
                                    {item.student
                                      .split(" ")
                                      .map((n) => n[0])
                                      .slice(0, 2)
                                      .join("")}
                                  </span>
                                )}
                              </div>
                              <div className="student-detail-info">
                                <b className="student-name">{item.student}</b>
                                <div className="student-badge-row">
                                  <span className="nim-tag">{item.nim}</span>
                                  <span className="prodi-tag">
                                    {item.prodi || "FMIPA"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div
                              className="achievement-title-cell"
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                gap: "4px",
                              }}
                            >
                              <b className="achievement-heading">
                                {item.title}
                              </b>
                              {item.rank && (
                                <span
                                  style={{
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    color: "#2B5C92",
                                    background: "#f0f5f9",
                                    padding: "2px 7px",
                                    borderRadius: "4px",
                                    border: "1px solid #B3CDE0",
                                    display: "inline-block",
                                    width: "fit-content",
                                    lineHeight: 1.25,
                                  }}
                                >
                                  {item.rank}
                                </span>
                              )}
                              <span
                                className="achievement-date"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "5px",
                                  fontSize: "12px",
                                  color: "#64748b",
                                  lineHeight: 1.25,
                                }}
                              >
                                <Icon name="calendar" size={12} />
                                Diajukan {item.date}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`category-badge-pill ${
                                item.category === "Akademik" ||
                                item.category === "Akademik dan Ilmiah"
                                  ? "academic"
                                  : "non-academic"
                              }`}
                            >
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <span className="level-badge-pill">
                              {item.level}
                            </span>
                          </td>
                          <td>
                            <button
                              className="document-action-chip"
                              onClick={() => setSelected(item)}
                              title={`Periksa berkas: ${item.document}`}
                            >
                              <Icon name="file" size={14} />
                              <span className="doc-chip-name">
                                {item.document}
                              </span>
                            </button>
                          </td>
                          <td>
                            <span
                              className={`status-tag-badge ${
                                item.status === "Disetujui"
                                  ? "approved"
                                  : item.status === "Ditolak"
                                    ? "rejected"
                                    : item.status === "Perlu Perbaikan"
                                      ? "revision"
                                      : "pending"
                              }`}
                            >
                              <span className="status-tag-dot" />
                              {item.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="table-actions-group">
                              <button
                                className="action-review-btn"
                                onClick={() => {
                                  setSelected(item)
                                  setAdminNote(item.reviewNotes || "")
                                }}
                                title="Buka panel verifikasi & berkas"
                              >
                                <Icon name="file" size={14} />
                                <span>Tinjau</span>
                              </button>
                              {item.status === "Disetujui" && !item.publishedAsNews && (
                                <button
                                  className="action-publish-btn"
                                  onClick={() => openNewsPublishModal(item)}
                                  title="Publikasikan prestasi ini ke portal berita"
                                >
                                  <Icon name="news" size={13} />
                                  <span>Berita</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Pagination page={currentReviewPage} total={visible.length} onChange={setReviewPage} />
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* TAB: PENGAJUAN INFORMASI LOMBA */}
      {tab === "competitionSubmissions" && (
        <>
          {/* Main Submissions Card */}
          <section className="card admin-verification-section">
            <div className="verification-card-header">
              <div className="verification-title-area">
                <h2>Antrean Pengajuan Informasi Lomba</h2>
                <p>
                  Tinjau keabsahan informasi lomba dari mahasiswa, organisasi
                  kampus, atau pihak luar melalui link resmi sebelum
                  dipublikasikan.
                </p>
              </div>

              {/* Quick Search Box */}
              <div className="admin-search-box">
                <Icon name="search" size={16} />
                <input
                  type="text"
                  placeholder="Cari nama lomba, pengaju, instansi, atau email..."
                  value={compSubSearch}
                  onChange={(e) => setCompSubSearch(e.target.value)}
                />
                {compSubSearch && (
                  <button
                    className="search-clear-btn"
                    onClick={() => setCompSubSearch("")}
                    aria-label="Hapus pencarian"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Filter Toolbar */}
            <div
              className="verification-filter-toolbar"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <div className="verification-status-filters">
                {[
                  {
                    key: "Semua",
                    label: "Semua",
                    count: competitionSubmissions.length,
                  },
                  {
                    key: "pending",
                    label: "Menunggu",
                    count: competitionSubmissions.filter(
                      (i) => i.status === "pending",
                    ).length,
                  },
                  {
                    key: "approved",
                    label: "Disetujui",
                    count: competitionSubmissions.filter(
                      (i) =>
                        i.status === "approved" || i.status === "published",
                    ).length,
                  },
                  {
                    key: "rejected",
                    label: "Ditolak",
                    count: competitionSubmissions.filter(
                      (i) => i.status === "rejected",
                    ).length,
                  },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`status-filter-btn ${
                      compSubFilter === item.key ? "active" : ""
                    }`}
                    onClick={() => setCompSubFilter(item.key)}
                  >
                    <span>{item.label}</span>
                    <span className="filter-count-badge">{item.count}</span>
                  </button>
                ))}
              </div>

              {/* Custom Category Dropdown Filter matching CompetitionsPage */}
              <div className="relative" ref={compSubDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCompSubCategoryOpen((prev) => !prev)}
                  className={`w-full sm:w-auto inline-flex items-center justify-between gap-3 px-4 py-2 bg-white border rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs min-w-[175px] ${
                    isCompSubCategoryOpen || compSubCategory !== "Semua Kategori"
                      ? "border-blue-500 text-blue-600 ring-2 ring-blue-500/10"
                      : "border-slate-200/90 text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  }`}
                >
                  <span className="truncate">{compSubCategory}</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                      isCompSubCategoryOpen ? "rotate-180 text-blue-600" : "text-slate-400"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isCompSubCategoryOpen && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.08)] border border-slate-200/90 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Kategori Lomba
                    </div>
                    <div className="space-y-0.5">
                      {["Semua Kategori", "Akademik", "Non Akademik"].map((cat) => {
                        const isSelected = compSubCategory === cat
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setCompSubCategory(cat)
                              setIsCompSubCategoryOpen(false)
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 text-blue-600 font-semibold"
                                : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                          >
                            <span>{cat}</span>
                            {isSelected && (
                              <span className="text-blue-600">
                                <Icon name="check" size={15} />
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

                {(compSubFilter !== "Semua" ||
                  compSubCategory !== "Semua Kategori" ||
                  compSubSearch) && (
                  <button
                    type="button"
                    className="reset-filters-btn"
                    onClick={() => {
                      setCompSubFilter("Semua")
                      setCompSubCategory("Semua Kategori")
                      setCompSubSearch("")
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>

            {/* Submissions Table / Empty State */}
            {visibleCompetitionSubmissions.length === 0 ? (
              <div className="admin-empty-state">
                <div className="empty-icon-circle">
                  <Icon name="search" size={32} />
                </div>
                <h3>Tidak ada pengajuan lomba yang sesuai filter</h3>
                <p>
                  {compSubSearch
                    ? `Tidak ditemukan pengajuan dengan kata kunci "${compSubSearch}". Coba kata kunci lain atau bersihkan pencarian.`
                    : `Tidak ada data pengajuan dalam status filter ini.`}
                </p>
                {(compSubSearch ||
                  compSubFilter !== "Semua" ||
                  compSubCategory !== "Semua Kategori") && (
                  <button
                    type="button"
                    className="empty-reset-btn"
                    onClick={() => {
                      setCompSubSearch("")
                      setCompSubFilter("Semua")
                      setCompSubCategory("Semua Kategori")
                    }}
                  >
                    Kembalikan Semua Antrean
                  </button>
                )}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="verification-modern-table">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: "56px" }}>No.</th>
                      <th style={{ width: "240px" }}>Pengaju</th>
                      <th>Nama Lomba & Batas</th>
                      <th style={{ width: "135px" }}>Kategori</th>
                      <th style={{ width: "145px" }}>Tautan Resmi</th>
                      <th style={{ width: "135px" }}>Diajukan</th>
                      <th style={{ width: "130px" }}>Status</th>
                      <th style={{ width: "130px", textAlign: "right" }}>
                        Tindakan
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCompetitionSubmissions
                      .slice((currentCompetitionPage - 1) * PAGE_SIZE, currentCompetitionPage * PAGE_SIZE)
                      .map((sub, index) => (
                        <tr key={sub.id} className="verification-item-row">
                          <td>{(currentCompetitionPage - 1) * PAGE_SIZE + index + 1}</td>
                          <td>
                            <div className="student-profile-cell">
                              <div className="student-avatar-wrap">
                                <span className="student-avatar-initials">
                                  {sub.submitterName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")}
                                </span>
                              </div>
                              <div className="student-detail-info">
                                <b className="student-name">{sub.submitterName}</b>
                                <div className="student-badge-row">
                                  <span className="nim-tag">{sub.submitterOrigin}</span>
                                  {sub.institutionName && (
                                    <span className="prodi-tag">
                                      {sub.institutionName}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div
                              className="achievement-title-cell"
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                gap: "4px",
                              }}
                            >
                              <b className="achievement-heading">{sub.title}</b>
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  color: "#2B5C92",
                                  background: "#f0f5f9",
                                  padding: "2px 7px",
                                  borderRadius: "4px",
                                  border: "1px solid #B3CDE0",
                                  display: "inline-block",
                                  width: "fit-content",
                                  lineHeight: 1.25,
                                }}
                              >
                                {sub.category}
                              </span>
                              <span
                                className="achievement-date"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "5px",
                                  fontSize: "12px",
                                  color: "#64748b",
                                  lineHeight: 1.25,
                                }}
                              >
                                <Icon name="clock" size={12} />
                                Batas: {sub.deadline.replace("T", " ")}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`category-badge-pill ${
                                sub.category === "Akademik" ||
                                sub.category === "Sains & Matematika"
                                  ? "academic"
                                  : "non-academic"
                              }`}
                            >
                              {sub.category}
                            </span>
                          </td>
                          <td>
                            <a
                              href={sub.officialLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="document-action-chip"
                              title={`Buka tautan resmi: ${sub.officialLink}`}
                              style={{ textDecoration: "none" }}
                            >
                              <Icon name="arrow" size={13} />
                              <span className="doc-chip-name">Tautan Resmi</span>
                            </a>
                          </td>
                          <td>
                            <span style={{ fontSize: "12.5px", color: "#64748b" }}>
                              {new Date(sub.createdAt).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`status-tag-badge ${
                                sub.status === "approved" ||
                                sub.status === "published"
                                  ? "approved"
                                  : sub.status === "rejected"
                                    ? "rejected"
                                    : "pending"
                              }`}
                            >
                              <span className="status-tag-dot" />
                              {sub.status === "pending"
                                ? "Menunggu"
                                : sub.status === "approved" ||
                                    sub.status === "published"
                                  ? "Disetujui"
                                  : "Ditolak"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="table-actions-group">
                              <button
                                type="button"
                                className="action-review-btn"
                                onClick={() => setSelectedCompSub(sub)}
                                title="Tinjau Detail Pengajuan Lomba"
                              >
                                <Icon name="search" size={14} />
                                <span>Tinjau</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <Pagination page={currentCompetitionPage} total={visibleCompetitionSubmissions.length} onChange={setCompetitionPage} />
              </div>
            )}
          </section>
        </>
      )}

      {/* TAB 2: PUBLIKASI BERITA PRESTASI (DARI HASIL VERIFIKASI) */}
      {tab === "publishNews" && (
        <section className="card admin-publish-news-section">
          <div className="section-head">
            <div>
              <h2>Publikasi Berita Prestasi & Apresiasi Juara</h2>
              <p>
                Kelola artikel apresiasi prestasi mahasiswa. Terbitkan berita
                dari capaian terverifikasi atau kelola berita yang telah aktif
                tayang di portal publik.
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: "12px",
                  color: "#2B5C92",
                  fontWeight: 700,
                  background: "#f0f5f9",
                  padding: "6px 14px",
                  borderRadius: "9999px",
                  border: "1px solid #B3CDE0",
                }}
              >
                {approvedItems.length} Prestasi Terverifikasi
              </span>
              <span
                style={{
                  fontSize: "12px",
                  color: "#059669",
                  fontWeight: 700,
                  background: "#ecfdf5",
                  padding: "6px 14px",
                  borderRadius: "9999px",
                  border: "1px solid #a7f3d0",
                }}
              >
                {articles.length} Berita Aktif Tayang
              </span>
            </div>
          </div>

          {approvedItems.length === 0 ? (
                <div className="admin-empty-state">
                  <div className="empty-icon-circle">
                    <Icon name="award" size={32} />
                  </div>
                  <h3>Belum Ada Prestasi yang Disetujui</h3>
                  <p>
                    Lakukan verifikasi berkas pengajuan mahasiswa pada tab{" "}
                    <b>Verifikasi Prestasi</b> terlebih dahulu agar dapat
                    diterbitkan menjadi berita.
                  </p>
                </div>
              ) : (
                <div className="approved-news-grid">
                  {approvedItems.map((item) => (
                    <div className="approved-news-card" key={item.id}>
                      <div className="approved-news-photo-box">
                        <img
                          src={
                            item.photo ||
                            "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85"
                          }
                          alt={item.title}
                          className="approved-news-img"
                        />
                        <span className="approved-news-badge">
                          ✓ Terverifikasi
                        </span>
                      </div>
                      <div className="approved-news-content">
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: "10px",
                            marginBottom: "6px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              gap: "3px",
                              minWidth: 0,
                            }}
                          >
                            <span
                              className="category"
                              style={{
                                width: "fit-content",
                                fontSize: "10.5px",
                                padding: "2px 8px",
                                lineHeight: 1.25,
                              }}
                            >
                              {item.category}
                            </span>
                            <span
                              style={{
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#64748b",
                                lineHeight: 1.3,
                                paddingLeft: "1px",
                              }}
                            >
                              {item.level?.toLowerCase().startsWith("tingkat")
                                ? item.level
                                : `Tingkat ${item.level}`}
                            </span>
                          </div>
                          <small
                            style={{
                              fontSize: "11px",
                              color: "#64748b",
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                              fontWeight: 500,
                              paddingTop: "2px",
                            }}
                          >
                            {item.date}
                          </small>
                        </div>
                        <h3>{item.title}</h3>
                        <div
                          className="approved-news-student"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                            margin: "4px 0 10px",
                          }}
                        >
                          <b
                            style={{
                              fontSize: "13.5px",
                              color: "#0C1446",
                              fontWeight: 700,
                              lineHeight: 1.3,
                            }}
                          >
                            {item.student}
                          </b>
                          <span
                            style={{
                              fontSize: "12px",
                              color: "#2B5C92",
                              fontWeight: 600,
                              lineHeight: 1.3,
                            }}
                          >
                            {item.prodi || "FMIPA"} (NIM {item.nim})
                          </span>
                        </div>
                        <p className="approved-news-desc">
                          {item.description ||
                            "Telah memenuhi seluruh syarat autentisitas sertifikat dan verifikasi data."}
                        </p>

                        <div className="approved-news-footer">
                          {item.publishedAsNews ? (
                            <span className="badge-published-status">
                              <Icon name="check" size={15} /> Sudah Terbit di
                              Berita
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="primary-publish-btn"
                              onClick={() => openNewsPublishModal(item)}
                            >
                              <Icon name="news" size={16} /> Publikasikan ke
                              Berita
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
        </section>
      )}

      {/* TAB 3: PUBLIKASI INFORMASI LOMBA */}
      {tab === "publishCompetition" && (
        <section className="card admin-publish-comp-section">
          <div className="section-head">
            <div>
              <h2>Publikasi Informasi Lomba</h2>
              <p>
                Kelola informasi lomba yang telah disetujui dari antrean
                pengajuan maupun yang ditambahkan langsung oleh admin. Lomba
                yang melewati batas pendaftaran otomatis masuk arsip dan tidak
                ditampilkan di halaman publik.
              </p>
            </div>
            <button className="primary" onClick={() => setCompModalOpen(true)}>
              <Icon name="plus" size={17} /> Tambah Informasi Lomba
            </button>
          </div>

          {/* Filter & Search Bar for Competitions */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "16px",
              flexWrap: "wrap",
              padding: "0 24px 20px 24px",
            }}
          >
            <div
              className="admin-search-box"
              style={{ width: "320px", maxWidth: "100%" }}
            >
              <Icon name="search" size={16} />
              <input
                type="text"
                placeholder="Cari nama lomba, penyelenggara..."
                value={compSearchQuery}
                onChange={(e) => setCompSearchQuery(e.target.value)}
              />
              {compSearchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setCompSearchQuery("")}
                >
                  ×
                </button>
              )}
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span
                style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, whiteSpace: "nowrap" }}
              >
                Kategori:
              </span>
              <div style={{ minWidth: "160px" }}>
                <CustomDropdown
                  options={["Semua", "Akademik", "Non Akademik"]}
                  value={compCategoryFilter}
                  onChange={setCompCategoryFilter}
                  placeholder="Filter Kategori"
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>Status:</span>
              <div style={{ minWidth: "180px" }}>
                <CustomDropdown options={["Semua", "Aktif", "Arsip", "Tanggal perlu diperiksa"]} value={compStatusFilter} onChange={setCompStatusFilter} placeholder="Filter Status" />
              </div>
            </div>
          </div>

          <div className="table-wrap">
            {filteredCompetitions.length === 0 ? (
              <div className="admin-empty-state verification-empty-box">
                <div className="empty-icon-circle">
                  <Icon name="calendar" size={32} />
                </div>
                <h3>Tidak Ada Informasi Lomba yang Sesuai</h3>
                <p>
                  {compSearchQuery
                    ? `Tidak ditemukan hasil dengan kata kunci "${compSearchQuery}".`
                    : "Belum ada informasi lomba yang sesuai dengan filter ini."}
                </p>
                {(compSearchQuery || compCategoryFilter !== "Semua" || compStatusFilter !== "Semua") && (
                  <button
                    type="button"
                    className="secondary"
                    style={{ marginTop: "16px" }}
                    onClick={() => {
                      setCompSearchQuery("")
                      setCompCategoryFilter("Semua")
                      setCompStatusFilter("Semua")
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Nama Lomba / Kompetisi</th>
                    <th>Kategori</th>
                    <th>Penyelenggara</th>
                    <th>Batas Pendaftaran</th>
                    <th>Status Publikasi</th>
                    <th>Warna Tema</th>
                    <th style={{ textAlign: "right" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompetitions
                    .map((c, idx) => (
                      <tr key={c.title + idx}>
                        <td>
                          <b>{c.title}</b>
                        </td>
                        <td>
                          <span className="category">{c.category}</span>
                        </td>
                        <td>{c.organizer}</td>
                        <td>
                          <b>{c.deadline}</b>
                        </td>
                        <td>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              fontSize: "11px",
                              fontWeight: 700,
                              color: getCompetitionStatus(c, competitionNow) === "active" ? "#047857" : "#475569",
                              backgroundColor: getCompetitionStatus(c, competitionNow) === "active" ? "#ecfdf5" : "#f1f5f9",
                              border: "1px solid #cbd5e1",
                              padding: "3px 8px",
                              borderRadius: "6px",
                            }}
                          >
                            <span
                              style={{
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                backgroundColor: getCompetitionStatus(c, competitionNow) === "active" ? "#10b981" : "#64748b",
                              }}
                            />
                            {getCompetitionStatus(c, competitionNow) === "active" ? "Aktif Tayang" : getCompetitionStatus(c, competitionNow) === "archived" ? "Arsip" : "Tanggal perlu diperiksa"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`comp-color-tag ${c.color || "blue"}`}
                          >
                            {c.color || "blue"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            className="detail-link"
                            onClick={() => setPreviewCompItem(c)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            <Icon name="search" size={13} />
                            Pratinjau
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: STATISTIK & ANALITIK WEBSITE */}
      {tab === "analytics" && (
        <>
          <p role="note" style={{ marginBottom: "16px", color: "#475569" }}>
            Data kunjungan dan grafik pada bagian analitik ini merupakan data simulasi, bukan hasil pengukuran portal.
          </p>
          {/* Public Statistics Navigation Banner */}
          <div
            style={{
              background: "linear-gradient(135deg, #1e3a8a 0%, #2B5C92 100%)",
              color: "#ffffff",
              padding: "18px 24px",
              borderRadius: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
              marginBottom: "24px",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.15)",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  padding: "3px 8px",
                  borderRadius: "6px",
                  marginBottom: "6px",
                }}
              >
                <Icon name="award" size={12} />
                Portal Statistik Publik SIMPRES
              </div>
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  margin: "0 0 4px 0",
                }}
              >
                Halaman Statistik Prestasi
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  opacity: 0.9,
                  maxWidth: "600px",
                  lineHeight: 1.4,
                }}
              >
                Admin dapat melihat rekapitulasi prestasi terverifikasi,
                sebaran prodi FMIPA, dan total informasi lomba.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STATISTICS)}
              style={{
                backgroundColor: "#ffffff",
                color: "#1e3a8a",
                fontWeight: 700,
                fontSize: "13px",
                padding: "10px 18px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                transition: "all 0.2s ease",
              }}
            >
              <span>Kunjungi Halaman Statistik</span>
              <Icon name="arrow" size={15} />
            </button>
          </div>

          <div className="analytics-stats">
            <div>
              <span className="analytics-icon blue">
                <Icon name="user" />
              </span>
              <div>
                <small>Total Pengunjung Website</small>
                <strong>14.820</strong>
                <p className="trend up">
                  ↑ 15,4% <span>bulan ini</span>
                </p>
              </div>
            </div>
            <div>
              <span className="analytics-icon gold">
                <Icon name="grid" />
              </span>
              <div>
                <small>Pengunjung Unik (Hari Ini)</small>
                <strong>4.820</strong>
                <p className="trend up">
                  ↑ 8,2% <span>hari ini</span>
                </p>
              </div>
            </div>
            <div>
              <span className="analytics-icon green">
                <Icon name="upload" />
              </span>
              <div>
                <small>Pengajuan 7 Hari Terakhir</small>
                <strong>191</strong>
                <p className="trend up">
                  ↑ 22,6% <span>minggu ini</span>
                </p>
              </div>
            </div>
            <div>
              <span className="analytics-icon purple">
                <Icon name="check" />
              </span>
              <div>
                <small>Rasio Persetujuan SKPI</small>
                <strong>88,5%</strong>
                <p className="trend up">162 disetujui</p>
              </div>
            </div>
          </div>

          <div className="analytics-main-grid">
            {/* Analisis 7 Hari Terakhir */}
            <section className="card chart-card">
              <div className="section-head">
                <div>
                  <h2>Analisis 7 Hari Terakhir: Pengajuan Prestasi</h2>
                  <p>
                    Tren jumlah sertifikat prestasi yang diajukan mahasiswa per
                    hari beserta estimasi trafik pengunjung.
                  </p>
                </div>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#2B5C92",
                    fontWeight: 700,
                  }}
                >
                  Total 191 pengajuan (7 hari)
                </span>
              </div>

              <div className="bar-chart-enhanced">
                {uploads7Days.map((value, index) => (
                  <div className="bar-column-enhanced" key={index}>
                    <span className="bar-value-badge">{value}</span>
                    <div className="bar-track">
                      <span
                        style={{ height: `${(value / maxUpload) * 100}%` }}
                      />
                    </div>
                    <b>
                      {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][index]}
                    </b>
                    <small className="visitor-sub">
                      {visitors7Days[index]} hits
                    </small>
                  </div>
                ))}
              </div>
            </section>

            {/* Sumber Kunjungan */}
            <section className="card traffic-card">
              <div className="section-head">
                <div>
                  <h2>Saluran Sumber Pengunjung</h2>
                  <p>Distribusi rujukan pengguna portal SIMPRES.</p>
                </div>
              </div>
              <div className="donut-row">
                <div className="donut">
                  <div className="donut-center-info">
                    <b>14.820</b>
                    <small>Total Kunjungan</small>
                  </div>
                </div>
                <div className="traffic-legend">
                  <p>
                    <i className="navy" />
                    Portal SIMAK UNUD <b>45%</b>
                  </p>
                  <p>
                    <i className="blue" />
                    Akses Langsung <b>32%</b>
                  </p>
                  <p>
                    <i className="gold" />
                    Media Sosial Mahasiswa <b>16%</b>
                  </p>
                  <p>
                    <i className="gray" />
                    Kemahasiswaan FMIPA <b>7%</b>
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Distribusi per Program Studi & Tingkat Prestasi */}
          <div className="analytics-prodi-grid">
            {/* Card 1: Distribusi per Program Studi */}
            <section className="card prodi-distribution-card">
              <div className="section-head">
                <div>
                  <span className="analytics-section-tag">
                    <Icon name="grid" size={13} />
                    FAKULTAS MIPA
                  </span>
                  <h2>Distribusi Prestasi per Program Studi</h2>
                  <p>
                    Kontribusi capaian prestasi terverifikasi dari 6 prodi di
                    lingkungan FMIPA.
                  </p>
                </div>
                <span className="prodi-total-stat-pill">
                  Total <b>191</b> Prestasi
                </span>
              </div>

              <div className="prodi-stats-list-modern">
                {[
                  {
                    prodi: "Informatika",
                    count: 62,
                    percent: 32,
                    color: "blue",
                    grad: "linear-gradient(90deg, #60a5fa 0%, #2B5C92 100%)",
                  },
                  {
                    prodi: "Farmasi",
                    count: 41,
                    percent: 21,
                    color: "emerald",
                    grad: "linear-gradient(90deg, #34d399 0%, #059669 100%)",
                  },
                  {
                    prodi: "Matematika",
                    count: 35,
                    percent: 18,
                    color: "amber",
                    grad: "linear-gradient(90deg, #fbbf24 0%, #d97706 100%)",
                  },
                  {
                    prodi: "Kimia",
                    count: 24,
                    percent: 13,
                    color: "purple",
                    grad: "linear-gradient(90deg, #a78bfa 0%, #7c3aed 100%)",
                  },
                  {
                    prodi: "Biologi",
                    count: 17,
                    percent: 9,
                    color: "teal",
                    grad: "linear-gradient(90deg, #2dd4bf 0%, #0d9488 100%)",
                  },
                  {
                    prodi: "Fisika",
                    count: 12,
                    percent: 7,
                    color: "rose",
                    grad: "linear-gradient(90deg, #f43f5e 0%, #e11d48 100%)",
                  },
                ].map((p, idx) => (
                  <div className="prodi-stat-item-row" key={p.prodi}>
                    <div className="prodi-item-header">
                      <div className="prodi-name-box">
                        <span className={`prodi-dot ${p.color}`} />
                        <span className="prodi-rank-num">#{idx + 1}</span>
                        <b className="prodi-title">{p.prodi}</b>
                      </div>
                      <div className="prodi-metrics-box">
                        <span className="prodi-count-badge">
                          <b>{p.count}</b> prestasi
                        </span>
                        <span className="prodi-percent-badge">
                          {p.percent}%
                        </span>
                      </div>
                    </div>
                    <div className="prodi-track-container">
                      <div
                        className="prodi-track-fill"
                        style={{
                          width: `${Math.round((p.count / 75) * 100)}%`,
                          background: p.grad,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Card 2: Tingkat & Rasio Kategori Prestasi */}
            <section className="card level-category-card">
              <div className="section-head">
                <div>
                  <span className="analytics-section-tag">
                    <Icon name="award" size={13} />
                    SKALA & KATEGORI
                  </span>
                  <h2>Tingkat & Kategori Prestasi</h2>
                  <p>
                    Sebaran capaian berdasarkan skala kompetisi dan bidang
                    ajang.
                  </p>
                </div>
              </div>

              {/* 4 Skala Tingkat Tiles */}
              <div className="level-tiles-grid">
                <div className="level-tile-card">
                  <div className="tile-top-row">
                    <span className="tile-eyebrow">INTERNASIONAL</span>
                    <span className="tile-share-pill">18%</span>
                  </div>
                  <b className="tile-value">34 Prestasi</b>
                  <div className="tile-mini-track">
                    <div
                      className="tile-mini-fill"
                      style={{ width: "18%", background: "#6366f1" }}
                    />
                  </div>
                  <span className="tile-note">Ajang Dunia & Global</span>
                </div>

                <div className="level-tile-card highlight">
                  <div className="tile-top-row">
                    <span className="tile-eyebrow highlight-blue">
                      NASIONAL (DOMINAN)
                    </span>
                    <span className="tile-share-pill highlight-blue">58%</span>
                  </div>
                  <b className="tile-value highlight-blue">111 Prestasi</b>
                  <div className="tile-mini-track">
                    <div
                      className="tile-mini-fill"
                      style={{ width: "58%", background: "#2B5C92" }}
                    />
                  </div>
                  <span className="tile-note">Puspresnas, Kemdikbud, dll</span>
                </div>

                <div className="level-tile-card">
                  <div className="tile-top-row">
                    <span className="tile-eyebrow">REGIONAL / WILAYAH</span>
                    <span className="tile-share-pill">16%</span>
                  </div>
                  <b className="tile-value">31 Prestasi</b>
                  <div className="tile-mini-track">
                    <div
                      className="tile-mini-fill"
                      style={{ width: "16%", background: "#0ea5e9" }}
                    />
                  </div>
                  <span className="tile-note">Bali & Nusa Tenggara</span>
                </div>

                <div className="level-tile-card">
                  <div className="tile-top-row">
                    <span className="tile-eyebrow">UNIVERSITAS</span>
                    <span className="tile-share-pill">8%</span>
                  </div>
                  <b className="tile-value">15 Prestasi</b>
                  <div className="tile-mini-track">
                    <div
                      className="tile-mini-fill"
                      style={{ width: "8%", background: "#64748b" }}
                    />
                  </div>
                  <span className="tile-note">Internal Civitas UNUD</span>
                </div>
              </div>

              {/* Rasio Kategori Prestasi Showcase */}
              <div className="category-ratio-showcase">
                <div className="ratio-showcase-head">
                  <b className="ratio-title">Rasio Kategori Prestasi</b>
                  <span className="ratio-subtitle">
                    Perbandingan Akumulasi Capaian
                  </span>
                </div>

                {/* Segmented Dual Bar */}
                <div className="ratio-segmented-bar">
                  <div
                    className="ratio-segment academic"
                    style={{ width: "68%" }}
                    title="Akademik: 68%"
                  />
                  <div
                    className="ratio-segment non-academic"
                    style={{ width: "32%" }}
                    title="Non-akademik: 32%"
                  />
                </div>

                {/* 2 Detailed Breakdown Cards */}
                <div className="ratio-breakdown-grid">
                  <div className="ratio-item-pill academic">
                    <div className="ratio-item-top">
                      <span className="ratio-pill-indicator academic" />
                      <b>Akademik (68%)</b>
                    </div>
                    <strong className="ratio-count">130 Prestasi</strong>
                    <small className="ratio-desc">
                      Sains, Riset, Teknologi & PKM
                    </small>
                  </div>

                  <div className="ratio-item-pill non-academic">
                    <div className="ratio-item-top">
                      <span className="ratio-pill-indicator non-academic" />
                      <b>Non-akademik (32%)</b>
                    </div>
                    <strong className="ratio-count">61 Prestasi</strong>
                    <small className="ratio-desc">
                      Olahraga, Seni, Budaya & Minat
                    </small>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      )}

      {/* MODAL VERIFIKASI BERKAS & FOTO */}
      {selected && (
        <div
          className="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-title"
        >
          <button
            className="modal-backdrop"
            onClick={() => setSelected(null)}
            aria-label="Tutup verifikasi"
          />
          <section className="detail-panel review-modal-panel">
            {/* Modal Header */}
            <div className="verification-modal-header">
              <div className="modal-header-brand">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <span className="modal-header-badge" style={{ margin: 0 }}>
                    <Icon name="check" size={14} />
                    PANEL VALIDASI RESMI FMIPA
                  </span>
                  <span
                    className={`status-tag-badge ${
                      selected.status === "Disetujui"
                        ? "approved"
                        : selected.status === "Ditolak"
                          ? "rejected"
                          : selected.status === "Perlu Perbaikan"
                            ? "revision"
                            : "pending"
                    }`}
                  >
                    <span className="status-tag-dot" />
                    Status: {selected.status}
                  </span>
                </div>
                <h2 id="review-title" className="verification-modal-title">
                  {selected.title}
                </h2>
                <div className="verification-modal-meta">
                  <span className="modal-meta-pill student-name">
                    <Icon name="user" size={13} />
                    {selected.student}
                  </span>
                  <span className="modal-meta-pill">NIM: {selected.nim}</span>
                  <span className="modal-meta-pill">
                    {selected.prodi || "FMIPA"}
                  </span>
                  {selected.rank && (
                    <span className="modal-meta-pill" style={{ color: "#2B5C92", background: "#f0f5f9", borderColor: "#B3CDE0", fontWeight: 700 }}>
                      {selected.rank}
                    </span>
                  )}
                  <span className="modal-meta-pill level">
                    {selected.level}
                  </span>
                  <span className="modal-meta-pill category">
                    {selected.category}
                  </span>
                  <span className="modal-meta-pill date">
                    Diajukan: {selected.date}
                  </span>
                </div>
              </div>
              <button
                className="verification-modal-close"
                onClick={() => setSelected(null)}
                aria-label="Tutup dialog"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            {/* Modal Body - 2 Columns (or 1 Column if Disetujui) */}
            <div
              className="verification-modal-body"
              style={{
                gridTemplateColumns:
                  selected.status === "Disetujui" ? "1fr" : undefined,
                maxWidth: selected.status === "Disetujui" ? "820px" : undefined,
                margin: selected.status === "Disetujui" ? "0 auto" : undefined,
                width: "100%",
              }}
            >
              {/* Left Column: Dokumen, Data Pengajuan & Bukti Foto */}
              <div
                className="verification-evidence-column"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                {selected.status !== "Ditolak" && (
                  <div className="form-card-panel">
                    <label htmlFor="review-skpi-result" className="form-label-title">Kategori hasil untuk poin SKPI</label>
                    <CustomDropdown id="review-skpi-result" options={[...SKPI_RESULTS]} value={reviewSkpiResult} onChange={setReviewSkpiResult} placeholder="Pilih hasil sesuai bukti" />
                    <p style={{ marginTop: "8px", color: "#475569", fontSize: "13px" }}>
                      {calculateSkpiPoints(selected.level, reviewSkpiResult) !== null
                        ? `Bobot simulasi: ${calculateSkpiPoints(selected.level, reviewSkpiResult)} poin (${selected.level}).`
                        : "Pilih hasil yang sesuai. Tingkat yang tidak dikenali memerlukan pemeriksaan lebih lanjut."}
                    </p>
                    {selected.status === "Disetujui" && (
                      <button type="button" className="secondary" disabled={calculateSkpiPoints(selected.level, reviewSkpiResult) === null} onClick={() => {
                        updateStatus(selected.id, "Disetujui", undefined, reviewSkpiResult)
                        setSelected(null)
                        setToastMessage("Bobot SKPI berhasil diperbarui.")
                      }}>Simpan bobot SKPI</button>
                    )}
                  </div>
                )}
                {/* Banner Status Resmi jika Disetujui */}
                {selected.status === "Disetujui" && (
                  <div
                    style={{
                      backgroundColor: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "14px",
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                    }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "#dcfce7",
                        display: "grid",
                        placeItems: "center",
                        color: "#16a34a",
                        flexShrink: 0,
                      }}
                    >
                      <Icon name="check" size={22} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <strong
                        style={{
                          color: "#166534",
                          fontSize: "14px",
                          display: "block",
                          marginBottom: "2px",
                        }}
                      >
                        Prestasi Mahasiswa Telah Terverifikasi & Disetujui
                      </strong>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#15803d",
                          lineHeight: 1.5,
                        }}
                      >
                        Seluruh berkas dokumen dan bukti dokumentasi foto telah dinyatakan absah. Prestasi ini telah disahkan ke dalam sistem portofolio dan SKPI FMIPA.
                      </p>
                    </div>
                  </div>
                )}

                {/* Catatan Validasi jika ada (saat Disetujui) */}
                {selected.status === "Disetujui" && selected.reviewNotes && (
                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "12px 16px",
                    }}
                  >
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Catatan Validasi Verifikator
                    </small>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12.5px",
                        color: "#334155",
                      }}
                    >
                      {selected.reviewNotes}
                    </p>
                  </div>
                )}

                <h3 className="evidence-section-title" style={{ margin: 0 }}>
                  <Icon name="file" size={16} />
                  Informasi & Berkas Lampiran Mahasiswa
                </h3>

                {/* Detail Capaian & Penyelenggara */}
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "16px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                  }}
                >
                  <div style={{ gridColumn: "span 2" }}>
                    <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                      Nama Kegiatan / Kompetisi
                    </small>
                    <strong style={{ color: "#0C1446", fontSize: "13.5px" }}>
                      {selected.event || selected.title}
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                      Penyelenggara
                    </small>
                    <span style={{ color: "#1e293b", fontSize: "12.5px", fontWeight: 600 }}>
                      {selected.organizer || "Universitas Udayana"}
                    </span>
                  </div>
                  <div>
                    <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                      Tempat / Moda Pelaksanaan
                    </small>
                    <span style={{ color: "#1e293b", fontSize: "12.5px" }}>
                      {selected.location || "Kampus Sudirman / Online"}
                    </span>
                  </div>
                </div>

                {/* Card 1: Dokumen Sertifikat */}
                <div className="verification-cert-card" style={{ margin: 0 }}>
                  <div className="cert-card-icon-box">
                    <Icon name="award" size={30} />
                  </div>
                  <div className="cert-card-info" style={{ flex: 1 }}>
                    <span className="cert-type-tag">
                      Dokumen Sertifikat Pendukung
                    </span>
                    <strong className="cert-file-name">
                      {selected.document}
                    </strong>
                    <p className="cert-file-desc">
                      Berkas sertifikat resmi tanda bukti capaian prestasi mahasiswa.
                    </p>
                    <div className="cert-action-row">
                      <span className="cert-status-badge">
                        <Icon name="check" size={12} /> Berkas Tersedia
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const targetUrl = selected.documentUrl || selected.photo
                          if (targetUrl) {
                            setPreviewDocModal({
                              url: targetUrl,
                              name: selected.document,
                            })
                          } else {
                            alert(
                              `Berkas "${selected.document}" tercatat dalam antrean verifikasi mahasiswa.`,
                            )
                          }
                        }}
                        style={{
                          background: "#f0f5f9",
                          border: "1px solid #B3CDE0",
                          color: "#2B5C92",
                          padding: "3px 10px",
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Pratinjau Dokumen
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card 2: Foto Penerima Prestasi / Tim */}
                <div className="verification-photo-card">
                  <div className="photo-card-head">
                    <div className="photo-head-left">
                      <Icon name="user" size={16} />
                      <strong>Foto Penerima Prestasi / Tim</strong>
                    </div>
                    {selected.photo && (
                      <span className="photo-attached-tag">
                        <Icon name="check" size={11} /> Terlampir
                      </span>
                    )}
                  </div>
                  <div className="photo-card-preview-area">
                    {selected.photo ? (
                      <div className="photo-frame-container">
                        <img
                          src={selected.photo}
                          alt={`Dokumentasi ${selected.student}`}
                          className="photo-actual-img"
                        />
                      </div>
                    ) : (
                      <div className="photo-empty-container">
                        <Icon name="user" size={36} />
                        <p>Tidak ada foto dokumentasi pemenang yang diunggah</p>
                        <small>
                          Jika prestasi disetujui, berita dapat menggunakan
                          ilustrasi default FMIPA.
                        </small>
                      </div>
                    )}
                  </div>
                  <p className="photo-helper-text">
                    💡 Foto ini otomatis digunakan sebagai sampul saat prestasi
                    ini diterbitkan menjadi Berita Prestasi di portal.
                  </p>
                </div>

                {/* Card 3: Deskripsi & Peran Mahasiswa */}
                {selected.description && (
                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "14px 16px",
                    }}
                  >
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Deskripsi Prestasi & Peran
                    </small>
                    <p
                      style={{
                        fontSize: "12.5px",
                        color: "#334155",
                        margin: 0,
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selected.description}
                    </p>
                  </div>
                )}

                {/* Card 4: Kesan & Pesan */}
                {selected.quote && (
                  <div
                    style={{
                      backgroundColor: "#f0f5f9",
                      border: "1px solid #B3CDE0",
                      borderRadius: "14px",
                      padding: "14px 16px",
                    }}
                  >
                    <small
                      style={{
                        color: "#2B5C92",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Kesan & Pesan Mahasiswa
                    </small>
                    <p
                      style={{
                        fontSize: "12.5px",
                        color: "#1e40af",
                        margin: 0,
                        lineHeight: 1.5,
                        fontStyle: "italic",
                      }}
                    >
                      "{selected.quote}"
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Lembar Validasi Validator (Hanya untuk Menunggu & Ditolak) */}
              {selected.status !== "Disetujui" && (
                <div className="verification-checklist-column">
                  <h3 className="evidence-section-title">
                    <Icon
                      name={selected.status === "Ditolak" ? "alert" : "check"}
                      size={16}
                    />
                    {selected.status === "Ditolak"
                      ? "Hasil Pemeriksaan Verifikator"
                      : "Pemeriksaan Autentisitas Validator"}
                  </h3>

                  {/* Banner Catatan Kesalahan jika Ditolak */}
                  {selected.status === "Ditolak" ? (
                    <div
                      style={{
                        backgroundColor: "#fef2f2",
                        border: "1px solid #fecaca",
                        borderRadius: "12px",
                        padding: "14px 16px",
                        marginBottom: "16px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          color: "#dc2626",
                          fontWeight: 700,
                          fontSize: "13px",
                          marginBottom: "6px",
                        }}
                      >
                        <Icon name="close" size={16} />
                        <span>Status: Ditolak oleh Verifikator</span>
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12.5px",
                          color: "#991b1b",
                          lineHeight: 1.5,
                        }}
                      >
                        <strong>Catatan Kesalahan / Alasan Penolakan:</strong><br />
                        {selected.reviewNotes || "Berkas sertifikat atau dokumentasi tidak memenuhi standar verifikasi."}
                      </p>
                    </div>
                  ) : (
                    <div className="validator-guidelines-box">
                      <p>
                        Pastikan setiap butir verifikasi di bawah ini telah
                        diverifikasi keabsahannya dengan pangkalan data:
                      </p>
                    </div>
                  )}

                  <div className="validator-checklist-items">
                    <label
                      className="validator-check-row"
                      style={
                        selected.status === "Ditolak"
                          ? { cursor: "not-allowed", opacity: 0.75 }
                          : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        defaultChecked={selected.status !== "Ditolak"}
                        disabled={selected.status === "Ditolak"}
                        style={
                          selected.status === "Ditolak"
                            ? { cursor: "not-allowed" }
                            : undefined
                        }
                      />
                      <div className="check-text">
                        <strong>Identitas Mahasiswa & NIM Valid</strong>
                        <small>
                          Terdaftar aktif pada SIMAK UNUD ({selected.nim} -{" "}
                          {selected.prodi || "FMIPA"})
                        </small>
                      </div>
                    </label>

                    <label
                      className="validator-check-row"
                      style={
                        selected.status === "Ditolak"
                          ? { cursor: "not-allowed", opacity: 0.75 }
                          : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        defaultChecked={selected.status !== "Ditolak"}
                        disabled={selected.status === "Ditolak"}
                        style={
                          selected.status === "Ditolak"
                            ? { cursor: "not-allowed" }
                            : undefined
                        }
                      />
                      <div className="check-text">
                        <strong>
                          Legalitas Ajang & Penyelenggara Tervalidasi
                        </strong>
                        <small>
                          Penyelenggara kredibel dan tingkat ajang sesuai (
                          {selected.level})
                        </small>
                      </div>
                    </label>

                    <label
                      className="validator-check-row"
                      style={
                        selected.status === "Ditolak"
                          ? { cursor: "not-allowed", opacity: 0.75 }
                          : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        defaultChecked={selected.status !== "Ditolak"}
                        disabled={selected.status === "Ditolak"}
                        style={
                          selected.status === "Ditolak"
                            ? { cursor: "not-allowed" }
                            : undefined
                        }
                      />
                      <div className="check-text">
                        <strong>Nomor Sertifikat / Tautan Verifikasi Sah</strong>
                        <small>
                          Berkas {selected.document} asli dan tidak terdapat
                          manipulasi
                        </small>
                      </div>
                    </label>

                    <label
                      className="validator-check-row"
                      style={
                        selected.status === "Ditolak"
                          ? { cursor: "not-allowed", opacity: 0.75 }
                          : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        defaultChecked={selected.status !== "Ditolak"}
                        disabled={selected.status === "Ditolak"}
                        style={
                          selected.status === "Ditolak"
                            ? { cursor: "not-allowed" }
                            : undefined
                        }
                      />
                      <div className="check-text">
                        <strong>Foto Dokumentasi Memenuhi Ketentuan</strong>
                        <small>
                          Menampilkan wajah pemenang / tim dengan atribut formal /
                          almamater
                        </small>
                      </div>
                    </label>
                  </div>

                  {/* Catatan Validator */}
                  <div className="validator-note-section">
                    <label
                      htmlFor="admin-note-input"
                      className="validator-note-label"
                    >
                      Catatan Verifikator untuk Mahasiswa
                    </label>
                    <textarea
                      id="admin-note-input"
                      className="validator-textarea"
                      placeholder={
                        selected.status === "Ditolak"
                          ? "Pengajuan ini telah ditolak."
                          : "Tuliskan catatan verifikasi (opsional, akan dikirimkan pada notifikasi akun mahasiswa jika disetujui atau ditolak)..."
                      }
                      rows={3}
                      value={
                        selected.status === "Ditolak"
                          ? (selected.reviewNotes || "Pengajuan telah ditolak.")
                          : adminNote
                      }
                      onChange={
                        selected.status === "Ditolak"
                          ? undefined
                          : (e) => setAdminNote(e.target.value)
                      }
                      readOnly={selected.status === "Ditolak"}
                      disabled={selected.status === "Ditolak"}
                      style={
                        selected.status === "Ditolak"
                          ? {
                              backgroundColor: "#f8fafc",
                              color: "#475569",
                              cursor: "not-allowed",
                              borderColor: "#e2e8f0",
                            }
                          : undefined
                      }
                    />
                    <span
                      className="validator-note-hint"
                      style={
                        selected.status === "Ditolak"
                          ? { color: "#dc2626" }
                          : undefined
                      }
                    >
                      {selected.status === "Ditolak"
                        ? "🔒 Pengajuan ini berstatus ditolak sehingga tidak dapat diedit lagi."
                        : "Catatan ini akan tersimpan pada riwayat pengajuan dan SKPI mahasiswa."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer - Hanya tampil bila status masih Menunggu */}
            {selected.status === "Menunggu" && (
              <div className="verification-modal-footer">
                <button
                  type="button"
                  className="btn-modal-reject"
                  onClick={() => {
                    setConfirmRejectReviewModal(selected)
                    setReviewRejectReason(adminNote || "")
                  }}
                >
                  <Icon name="close" size={16} />
                  <span>Tolak Pengajuan</span>
                </button>

                <div className="modal-footer-right">
                  <button
                    type="button"
                    className="btn-modal-approve"
                    disabled={calculateSkpiPoints(selected.level, reviewSkpiResult) === null}
                    onClick={() => {
                      updateStatus(selected.id, "Disetujui", adminNote, reviewSkpiResult)
                      setSelected(null)
                      setToastMessage(`Pengajuan prestasi "${selected.title}" berhasil disetujui!`)
                    }}
                  >
                    <Icon name="check" size={16} />
                    <span>Setujui Prestasi</span>
                  </button>
                  <button
                    type="button"
                    className="btn-modal-approve-publish"
                    disabled={calculateSkpiPoints(selected.level, reviewSkpiResult) === null}
                    onClick={() => {
                      updateStatus(selected.id, "Disetujui", adminNote, reviewSkpiResult)
                      const approvedItem: ReviewItem = {
                        ...selected,
                        status: "Disetujui",
                        reviewNotes: adminNote,
                        skpiResult: reviewSkpiResult,
                      }
                      setSelected(null)
                      openNewsPublishModal(approvedItem)
                    }}
                  >
                    <Icon name="news" size={16} />
                    <span>Setujui & Buat Berita</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODAL PUBLIKASI BERITA PRESTASI */}
      {newsModalItem && (
        <div
          className="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-news-title"
        >
          <button
            className="modal-backdrop"
            onClick={() => setNewsModalItem(null)}
            aria-label="Tutup form publikasi"
          />
          <form
            className="detail-panel admin-publish-modal-panel"
            onSubmit={handleNewsSubmit}
          >
            <div className="admin-publish-modal-header">
              <div className="admin-publish-modal-brand">
                <span className="modal-header-badge">
                  <Icon name="news" size={14} />
                  PUBLIKASI BERITA PORTAL RESMI
                </span>
                <h2
                  id="publish-news-title"
                  className="admin-publish-modal-title"
                >
                  Terbitkan Berita Prestasi
                </h2>
                <p className="admin-publish-modal-subtitle">
                  Diambil otomatis dari pengajuan prestasi{" "}
                  {newsModalItem.student} ({newsModalItem.prodi || "FMIPA"})
                </p>
              </div>
              <button
                type="button"
                className="admin-publish-modal-close"
                onClick={() => setNewsModalItem(null)}
                aria-label="Tutup form publikasi"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="admin-modal-body">
              {/* Photo Preview Strip */}
              <div className="admin-modal-photo-preview-box">
                <img
                  src={newsPhoto}
                  alt="Pratinjau Foto Berita"
                  className="admin-modal-photo-thumb"
                />
                <div className="admin-modal-photo-info">
                  <b>Foto Sampul Berita Resmi</b>
                  <p>
                    Foto dokumentasi yang diunggah saat pengajuan prestasi oleh
                    mahasiswa.
                  </p>
                  <div className="photo-url-input-wrap">
                    <span className="photo-url-prefix">URL Foto:</span>
                    <input
                      type="text"
                      value={newsPhoto}
                      onChange={(e) => setNewsPhoto(e.target.value)}
                      placeholder="Masukkan URL foto..."
                      className="photo-url-input"
                    />
                  </div>
                </div>
              </div>

              <div
                className="form-fields-grid"
                style={{ marginTop: "18px" }}
              >
                <label className="col-span-2">
                  <span className="form-label-title">
                    Judul Berita Prestasi <span className="req-star">*</span>
                  </span>
                  <input
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Contoh: Mahasiswa FMIPA Raih Medali Emas ONMIPA 2026"
                  />
                </label>

                <label>
                  <span className="form-label-title">
                    Kategori Berita <span className="req-star">*</span>
                  </span>
                  <CustomDropdown
                    options={[
                      "Akademik dan Ilmiah",
                      "Olahraga",
                      "Seni dan Budaya",
                      "Teknologi dan Inovasi",
                      "Kewirausahaan",
                      "Pengabdian dan Sosial",
                    ]}
                    value={newsCategory}
                    onChange={setNewsCategory}
                    placeholder="Pilih kategori berita"
                    required
                  />
                </label>

                <label>
                  <span className="form-label-title">Mahasiswa / Tim</span>
                  <input value={newsModalItem.student} disabled />
                </label>

                <label>
                  <span className="form-label-title">Angkatan <span className="req-star">*</span></span>
                  <input required inputMode="numeric" pattern="[0-9]{4}" value={newsAngkatan} onChange={(e) => setNewsAngkatan(e.target.value)} placeholder="Contoh: 2023" />
                </label>

                <label className="col-span-2">
                  <span className="form-label-title">
                    Narasi & Deskripsi Berita{" "}
                    <span className="req-star">*</span>
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={newsDesc}
                    onChange={(e) => setNewsDesc(e.target.value)}
                    placeholder="Tuliskan narasi berita pencapaian prestasi mahasiswa..."
                  />
                </label>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setNewsModalItem(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn-modal-approve-publish">
                <Icon name="check" size={17} /> Terbitkan Berita Sekarang
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL PUBLIKASI INFORMASI LOMBA */}
      {compModalOpen && (
        <div
          className="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-comp-title"
        >
          <button
            className="modal-backdrop"
            onClick={() => setCompModalOpen(false)}
            aria-label="Tutup form lomba"
          />
          <form
            className="detail-panel admin-publish-modal-panel"
            onSubmit={handleCompSubmit}
          >
            <div className="admin-publish-modal-header">
              <div className="admin-publish-modal-brand">
                <span className="modal-header-badge">
                  <Icon name="calendar" size={14} />
                  PUBLIKASI INFORMASI LOMBA BARU
                </span>
                <h2
                  id="publish-comp-title"
                  className="admin-publish-modal-title"
                >
                  Tambah Informasi Lomba
                </h2>
                <p className="admin-publish-modal-subtitle">
                  Informasi ini akan langsung ditampilkan pada menu Informasi
                  Lomba untuk semua mahasiswa.
                </p>
              </div>
              <button
                type="button"
                className="admin-publish-modal-close"
                onClick={() => setCompModalOpen(false)}
                aria-label="Tutup form lomba"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="form-fields-grid">
                <label className="col-span-2">
                  <span className="form-label-title">
                    Nama Kompetisi / Lomba <span className="req-star">*</span>
                  </span>
                  <input
                    required
                    value={compTitle}
                    onChange={(e) => setCompTitle(e.target.value)}
                    placeholder="Contoh: Hackathon Nasional Inovasi AI 2026"
                  />
                </label>

                <label>
                  <span className="form-label-title">
                    Kategori Lomba <span className="req-star">*</span>
                  </span>
                  <CustomDropdown
                    options={["Akademik", "Non Akademik"]}
                    value={compCategory}
                    onChange={setCompCategory}
                    placeholder="Pilih kategori lomba"
                    required
                  />
                </label>

                <label>
                  <span className="form-label-title">
                    Tema Visual Kartu <span className="req-star">*</span>
                  </span>
                  <CustomDropdown
                    options={["blue", "softblue", "gold"]}
                    value={compColor}
                    onChange={setCompColor}
                    placeholder="Pilih warna tema"
                    required
                  />
                </label>

                <label>
                  <span className="form-label-title">
                    Penyelenggara <span className="req-star">*</span>
                  </span>
                  <input
                    required
                    value={compOrganizer}
                    onChange={(e) => setCompOrganizer(e.target.value)}
                    placeholder="Contoh: Kemendikbudristek / Universitas Airlangga"
                  />
                </label>

                <label>
                  <span className="form-label-title">
                    Batas Pendaftaran <span className="req-star">*</span>
                  </span>
                  <input
                    required
                    value={compDeadline}
                    onChange={(e) => setCompDeadline(e.target.value)}
                    placeholder="Contoh: 28 Oktober 2026"
                  />
                </label>

                <label className="col-span-2">
                  <span className="form-label-title">
                    Deskripsi & Ketentuan Lomba
                  </span>
                  <textarea
                    rows={4}
                    value={compDesc}
                    onChange={(e) => setCompDesc(e.target.value)}
                    placeholder="Jelaskan mengenai tema lomba, tahapan seleksi, dan peluang yang ditawarkan..."
                  />
                </label>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setCompModalOpen(false)}
              >
                Batal
              </button>
              <button type="submit" className="btn-modal-approve-publish">
                <Icon name="arrow" size={17} /> Publikasikan Informasi Lomba
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL DETAIL PENGAJUAN LOMBA */}
      {selectedCompSub && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comp-submission-modal-title"
        >
          <div
            className="admin-modal-backdrop"
            onClick={() => setSelectedCompSub(null)}
          />
          <section className="detail-panel review-modal-panel">
            {/* Modal Header */}
            <div className="verification-modal-header">
              <div className="modal-header-brand">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="modal-header-badge" style={{ margin: 0 }}>
                    <Icon name="award" size={14} />
                    PANEL KURASI LOMBA RESMI FMIPA
                  </span>
                  <span
                    className={`status-tag-badge ${
                      selectedCompSub.status === "approved" ||
                      selectedCompSub.status === "published"
                        ? "approved"
                        : selectedCompSub.status === "rejected"
                          ? "rejected"
                          : "pending"
                    }`}
                  >
                    <span className="status-tag-dot" />
                    Status:{" "}
                    {selectedCompSub.status === "pending"
                      ? "Menunggu Verifikasi"
                      : selectedCompSub.status === "approved" ||
                          selectedCompSub.status === "published"
                        ? "Disetujui"
                        : "Ditolak"}
                  </span>
                </div>
                <h2
                  id="comp-submission-modal-title"
                  className="verification-modal-title"
                >
                  {selectedCompSub.title}
                </h2>
                <div className="verification-modal-meta">
                  <span className="modal-meta-pill student-name">
                    <Icon name="user" size={13} />
                    {selectedCompSub.submitterName}
                  </span>
                  <span className="modal-meta-pill">
                    Asal: {selectedCompSub.submitterOrigin}
                  </span>
                  {selectedCompSub.institutionName && (
                    <span className="modal-meta-pill">
                      {selectedCompSub.institutionName}
                    </span>
                  )}
                  <span className="modal-meta-pill category">
                    {selectedCompSub.category}
                  </span>
                  <span className="modal-meta-pill date">
                    Batas: {selectedCompSub.deadline.replace("T", " ")}
                  </span>
                </div>
              </div>
              <button
                className="verification-modal-close"
                onClick={() => setSelectedCompSub(null)}
                aria-label="Tutup dialog"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div
              className="verification-modal-body"
              style={{
                gridTemplateColumns:
                  selectedCompSub.status === "approved" ||
                  selectedCompSub.status === "published"
                    ? "1fr"
                    : undefined,
                maxWidth:
                  selectedCompSub.status === "approved" ||
                  selectedCompSub.status === "published"
                    ? "820px"
                    : undefined,
                margin:
                  selectedCompSub.status === "approved" ||
                  selectedCompSub.status === "published"
                    ? "0 auto"
                    : undefined,
                width: "100%",
              }}
            >
              {/* Left Column: Dokumen, Data Pengajuan & Informasi Lomba */}
              <div
                className="verification-evidence-column"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                {/* Banner Status Resmi jika Disetujui */}
                {(selectedCompSub.status === "approved" ||
                  selectedCompSub.status === "published") && (
                  <div
                    style={{
                      backgroundColor: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "14px",
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                    }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "#dcfce7",
                        display: "grid",
                        placeItems: "center",
                        color: "#16a34a",
                        flexShrink: 0,
                      }}
                    >
                      <Icon name="check" size={22} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <strong
                        style={{
                          color: "#166534",
                          fontSize: "14px",
                          display: "block",
                          marginBottom: "2px",
                        }}
                      >
                        Informasi Lomba Telah Disetujui & Diterbitkan
                      </strong>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#15803d",
                          lineHeight: 1.5,
                        }}
                      >
                        Pengajuan lomba telah diverifikasi oleh tim kurator dan telah dipublikasikan ke laman Informasi Lomba Mahasiswa FMIPA UNUD.
                      </p>
                    </div>
                  </div>
                )}

                <h3 className="evidence-section-title" style={{ margin: 0 }}>
                  <Icon name="file" size={16} />
                  Informasi & Berkas Lampiran Pengajuan
                </h3>

                {/* Identitas Pengaju */}
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "16px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                  }}
                >
                  <div>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        display: "block",
                      }}
                    >
                      Nama Pengaju
                    </small>
                    <strong style={{ color: "#0C1446", fontSize: "13.5px" }}>
                      {selectedCompSub.submitterName}
                    </strong>
                  </div>
                  <div>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        display: "block",
                      }}
                    >
                      Email Kontak
                    </small>
                    <a
                      href={`mailto:${selectedCompSub.submitterEmail}`}
                      style={{
                        color: "#2B5C92",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      {selectedCompSub.submitterEmail}
                    </a>
                  </div>
                  <div>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        display: "block",
                      }}
                    >
                      Asal Pengaju
                    </small>
                    <span
                      style={{
                        color: "#1e293b",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      {selectedCompSub.submitterOrigin}
                    </span>
                  </div>
                  <div>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        display: "block",
                      }}
                    >
                      Instansi / Organisasi
                    </small>
                    <span style={{ color: "#1e293b", fontSize: "12.5px" }}>
                      {selectedCompSub.institutionName || "-"}
                    </span>
                  </div>
                </div>

                {/* Card Tautan Resmi Lomba */}
                <div className="verification-cert-card" style={{ margin: 0 }}>
                  <div className="cert-card-icon-box">
                    <Icon name="calendar" size={30} />
                  </div>
                  <div className="cert-card-info" style={{ flex: 1 }}>
                    <span className="cert-type-tag">
                      Tautan Resmi Pendaftaran
                    </span>
                    <strong
                      className="cert-file-name"
                      style={{ wordBreak: "break-all" }}
                    >
                      {selectedCompSub.officialLink}
                    </strong>
                    <p className="cert-file-desc">
                      Batas Pendaftaran:{" "}
                      <strong>
                        {selectedCompSub.deadline.replace("T", " ")}
                      </strong>{" "}
                      • Kategori: <strong>{selectedCompSub.category}</strong>
                    </p>
                    <div className="cert-action-row">
                      <span className="cert-status-badge">
                        <Icon name="check" size={12} /> Tautan URL Valid
                      </span>
                      <a
                        href={selectedCompSub.officialLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: "#f0f5f9",
                          border: "1px solid #B3CDE0",
                          color: "#2B5C92",
                          padding: "4px 12px",
                          borderRadius: "6px",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        Buka Laman Resmi <Icon name="arrow" size={12} />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Detail Deskripsi & Persyaratan Lomba */}
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Deskripsi Lomba
                    </small>
                    <p
                      style={{
                        fontSize: "12.5px",
                        color: "#334155",
                        margin: 0,
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedCompSub.description}
                    </p>
                  </div>
                  {selectedCompSub.requirements && (
                    <div
                      style={{
                        borderTop: "1px solid #e2e8f0",
                        paddingTop: "12px",
                      }}
                    >
                      <small
                        style={{
                          color: "#64748b",
                          fontSize: "11px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          display: "block",
                          marginBottom: "4px",
                        }}
                      >
                        Persyaratan Tambahan
                      </small>
                      <p
                        style={{
                          fontSize: "12.5px",
                          color: "#334155",
                          margin: 0,
                          lineHeight: 1.6,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {selectedCompSub.requirements}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Lembar Kurasi Tim Verifikator (Hanya untuk Menunggu & Ditolak) */}
              {selectedCompSub.status !== "approved" &&
                selectedCompSub.status !== "published" && (
                  <div className="verification-checklist-column">
                    <h3 className="evidence-section-title">
                      <Icon
                        name={
                          selectedCompSub.status === "rejected"
                            ? "alert"
                            : "check"
                        }
                        size={16}
                      />
                      {selectedCompSub.status === "rejected"
                        ? "Hasil Kurasi Tim Verifikator"
                        : "Lembar Kurasi Pengajuan Lomba"}
                    </h3>

                    {/* Banner Catatan Kesalahan jika Ditolak */}
                    {selectedCompSub.status === "rejected" ? (
                      <div
                        style={{
                          backgroundColor: "#fef2f2",
                          border: "1px solid #fecaca",
                          borderRadius: "12px",
                          padding: "14px 16px",
                          marginBottom: "16px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            color: "#dc2626",
                            fontWeight: 700,
                            fontSize: "13px",
                            marginBottom: "6px",
                          }}
                        >
                          <Icon name="close" size={16} />
                          <span>Status: Ditolak oleh Tim Kurator</span>
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: "12.5px",
                            color: "#991b1b",
                            lineHeight: 1.5,
                          }}
                        >
                          <strong>Catatan Kesalahan / Alasan Penolakan:</strong>
                          <br />
                          {selectedCompSub.rejectionReason ||
                            "Informasi atau tautan resmi tidak memenuhi kriteria publikasi FMIPA."}
                        </p>
                      </div>
                    ) : (
                      <div className="validator-guidelines-box">
                        <p>
                          Pastikan setiap kriteria kurasi lomba di bawah ini telah
                          diperiksa sebelum publikasi:
                        </p>
                      </div>
                    )}

                    <div className="validator-checklist-items">
                      <label
                        className="validator-check-row"
                        style={
                          selectedCompSub.status === "rejected"
                            ? { cursor: "not-allowed", opacity: 0.75 }
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          defaultChecked={selectedCompSub.status !== "rejected"}
                          disabled={selectedCompSub.status === "rejected"}
                          style={
                            selectedCompSub.status === "rejected"
                              ? { cursor: "not-allowed" }
                              : undefined
                          }
                        />
                        <div className="check-text">
                          <strong>Identitas Pengaju & Kontak Valid</strong>
                          <small>
                            Email dan nama pengaju dapat dihubungi untuk konfirmasi
                            ({selectedCompSub.submitterName})
                          </small>
                        </div>
                      </label>

                      <label
                        className="validator-check-row"
                        style={
                          selectedCompSub.status === "rejected"
                            ? { cursor: "not-allowed", opacity: 0.75 }
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          defaultChecked={selectedCompSub.status !== "rejected"}
                          disabled={selectedCompSub.status === "rejected"}
                          style={
                            selectedCompSub.status === "rejected"
                              ? { cursor: "not-allowed" }
                              : undefined
                          }
                        />
                        <div className="check-text">
                          <strong>Legalitas & Kredibilitas Penyelenggara</strong>
                          <small>
                            Ajang resmi dari instansi, perguruan tinggi, atau
                            lembaga kredibel
                          </small>
                        </div>
                      </label>

                      <label
                        className="validator-check-row"
                        style={
                          selectedCompSub.status === "rejected"
                            ? { cursor: "not-allowed", opacity: 0.75 }
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          defaultChecked={selectedCompSub.status !== "rejected"}
                          disabled={selectedCompSub.status === "rejected"}
                          style={
                            selectedCompSub.status === "rejected"
                              ? { cursor: "not-allowed" }
                              : undefined
                          }
                        />
                        <div className="check-text">
                          <strong>Tautan Pendaftaran Aktif & Sah</strong>
                          <small>
                            URL laman resmi dapat diakses dan memuat syarat yang
                            jelas
                          </small>
                        </div>
                      </label>

                      <label
                        className="validator-check-row"
                        style={
                          selectedCompSub.status === "rejected"
                            ? { cursor: "not-allowed", opacity: 0.75 }
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          defaultChecked={selectedCompSub.status !== "rejected"}
                          disabled={selectedCompSub.status === "rejected"}
                          style={
                            selectedCompSub.status === "rejected"
                              ? { cursor: "not-allowed" }
                              : undefined
                          }
                        />
                        <div className="check-text">
                          <strong>Batas Waktu Pendaftaran Belum Lewat</strong>
                          <small>
                            Deadline {selectedCompSub.deadline.replace("T", " ")}{" "}
                            masih relevan untuk mahasiswa
                          </small>
                        </div>
                      </label>
                    </div>

                    {/* Catatan Kurator */}
                    <div className="validator-note-section">
                      <label
                        htmlFor="comp-sub-reject-note"
                        className="validator-note-label"
                      >
                        Catatan / Alasan Kurator untuk Pengaju
                      </label>
                      <textarea
                        id="comp-sub-reject-note"
                        className="validator-textarea"
                        placeholder={
                          selectedCompSub.status === "rejected"
                            ? "Pengajuan ini telah ditolak."
                            : "Tuliskan catatan verifikasi atau alasan penolakan (catatan ini akan disimpan)..."
                        }
                        rows={3}
                        value={
                          selectedCompSub.status === "rejected"
                            ? selectedCompSub.rejectionReason ||
                              "Pengajuan telah ditolak."
                            : rejectReason
                        }
                        onChange={
                          selectedCompSub.status === "rejected"
                            ? undefined
                            : (e) => setRejectReason(e.target.value)
                        }
                        readOnly={selectedCompSub.status === "rejected"}
                        disabled={selectedCompSub.status === "rejected"}
                        style={
                          selectedCompSub.status === "rejected"
                            ? {
                                backgroundColor: "#f8fafc",
                                color: "#475569",
                                cursor: "not-allowed",
                                borderColor: "#e2e8f0",
                              }
                            : undefined
                        }
                      />
                      <span
                        className="validator-note-hint"
                        style={
                          selectedCompSub.status === "rejected"
                            ? { color: "#dc2626" }
                            : undefined
                        }
                      >
                        {selectedCompSub.status === "rejected"
                          ? "🔒 Pengajuan ini berstatus ditolak sehingga tidak dapat diedit lagi."
                          : "Catatan ini akan tersimpan pada riwayat kurasi lomba."}
                      </span>
                    </div>
                  </div>
                )}
            </div>

            {/* Modal Actions Footer - Hanya jika status pending */}
            {selectedCompSub.status === "pending" && (
              <div className="verification-modal-footer">
                <button
                  type="button"
                  className="btn-modal-reject"
                  onClick={() => {
                    setConfirmRejectModal(selectedCompSub)
                  }}
                >
                  <Icon name="close" size={16} />
                  <span>Tolak Pengajuan</span>
                </button>

                <div className="modal-footer-right">
                  <button
                    type="button"
                    className="btn-modal-approve"
                    onClick={() => setConfirmApproveModal(selectedCompSub)}
                  >
                    <Icon name="check" size={16} />
                    <span>Setujui & Publikasikan</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODAL KONFIRMASI PERSETUJUAN */}
      {confirmApproveModal && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-box" style={{ maxWidth: "480px" }}>
            <div className="admin-modal-header">
              <div className="modal-header-icon-wrap green">
                <Icon name="check" size={24} />
              </div>
              <div className="modal-header-text">
                <h3>Setujui Informasi Lomba?</h3>
                <p>Konfirmasi publikasi ke portal Informasi Lomba</p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setConfirmApproveModal(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="admin-modal-body" style={{ padding: "20px 24px" }}>
              <p
                style={{
                  fontSize: "14px",
                  color: "#334155",
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                Apakah Anda yakin ingin menyetujui dan mempublikasikan lomba{" "}
                <b>"{confirmApproveModal.title}"</b>?
              </p>
              <div
                style={{
                  marginTop: "12px",
                  padding: "12px",
                  backgroundColor: "#f0fdf4",
                  borderRadius: "10px",
                  border: "1px solid #bbf7d0",
                  fontSize: "12px",
                  color: "#166534",
                }}
              >
                ✓ Lomba akan langsung ditampilkan pada menu{" "}
                <b>Informasi Lomba</b> untuk seluruh pengunjung dan mahasiswa
                FMIPA tanpa memuat ulang halaman.
              </div>
            </div>

            <div
              className="admin-modal-footer"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                padding: "16px 24px",
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setConfirmApproveModal(null)}
              >
                Batal
              </button>
              <button
                type="button"
                style={{
                  padding: "9px 20px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 700,
                  backgroundColor: "#16a34a",
                  color: "#ffffff",
                  border: "none",
                  cursor: "pointer",
                }}
                onClick={() => {
                  approveCompetitionSubmission(confirmApproveModal.id)
                  setToastMessage(
                    `Informasi lomba "${confirmApproveModal.title}" berhasil disetujui dan dipublikasikan ke portal Informasi Lomba!`,
                  )
                  setConfirmApproveModal(null)
                  setSelectedCompSub(null)
                  setTimeout(() => setToastMessage(null), 5000)
                }}
              >
                Ya, Setujui & Terbitkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI PENOLAKAN */}
      {confirmRejectModal && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-box" style={{ maxWidth: "500px" }}>
            <div className="admin-modal-header">
              <div className="modal-header-icon-wrap red">
                <Icon name="alert" size={24} />
              </div>
              <div className="modal-header-text">
                <h3>Tolak Pengajuan Lomba</h3>
                <p>Sampaikan alasan penolakan</p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setConfirmRejectModal(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!rejectReason.trim()) return
                rejectCompetitionSubmission(
                  confirmRejectModal.id,
                  rejectReason.trim(),
                )
                setToastMessage(
                  `Pengajuan lomba "${confirmRejectModal.title}" telah ditolak.`,
                )
                setConfirmRejectModal(null)
                setSelectedCompSub(null)
                setRejectReason("")
                setTimeout(() => setToastMessage(null), 5000)
              }}
            >
              <div
                className="admin-modal-body"
                style={{ padding: "20px 24px" }}
              >
                <p
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    lineHeight: 1.5,
                    marginBottom: "14px",
                  }}
                >
                  Pengajuan <b>"{confirmRejectModal.title}"</b> oleh{" "}
                  <b>{confirmRejectModal.submitterName}</b> akan ditolak dan
                  tidak akan dipublikasikan ke halaman publik.
                </p>
                <label style={{ display: "block" }}>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "#1e293b",
                      marginBottom: "6px",
                      display: "block",
                    }}
                  >
                    Alasan Penolakan <span style={{ color: "#ef4444" }}>*</span>
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Contoh: Tautan pendaftaran tidak dapat diakses, kegiatan belum mendapatkan izin resmi fakultas/universitas, atau informasi tidak memenuhi kriteria FMIPA..."
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </label>
              </div>

              <div
                className="admin-modal-footer"
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  padding: "16px 24px",
                }}
              >
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setConfirmRejectModal(null)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!rejectReason.trim()}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: 700,
                    backgroundColor: "#dc2626",
                    color: "#ffffff",
                    border: "none",
                    cursor: rejectReason.trim() ? "pointer" : "not-allowed",
                    opacity: rejectReason.trim() ? 1 : 0.6,
                  }}
                >
                  Tolak Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI PENOLAKAN PRESTASI MAHASISWA DENGAN BAR CATATAN */}
      {confirmRejectReviewModal && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmRejectReviewModal(null)}
        >
          <div
            className="admin-modal-box"
            style={{ maxWidth: "520px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div className="modal-header-icon-wrap red">
                <Icon name="close" size={20} />
              </div>
              <div className="modal-header-text">
                <h3>Tolak Pengajuan Prestasi</h3>
                <p>Sertakan catatan/alasan penolakan untuk mahasiswa</p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setConfirmRejectReviewModal(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const reason = reviewRejectReason.trim()
                if (!reason) return
                updateStatus(confirmRejectReviewModal.id, "Ditolak", reason)
                setToastMessage(
                  `Pengajuan prestasi "${confirmRejectReviewModal.title}" telah ditolak dan catatan telah dikirim ke mahasiswa.`
                )
                setConfirmRejectReviewModal(null)
                setSelected(null)
                setReviewRejectReason("")
                setTimeout(() => setToastMessage(null), 5000)
              }}
            >
              <div
                className="admin-modal-body"
                style={{ padding: "20px 24px" }}
              >
                <p
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    lineHeight: 1.5,
                    marginBottom: "14px",
                  }}
                >
                  Pengajuan prestasi <b>"{confirmRejectReviewModal.title}"</b> oleh{" "}
                  <b>{confirmRejectReviewModal.student}</b> ({confirmRejectReviewModal.nim}) akan ditolak. Catatan yang Anda masukkan di bawah ini akan langsung tampil di akun mahasiswa pengaju.
                </p>

                <div style={{ marginBottom: "6px" }}>
                  <label
                    htmlFor="reject-review-reason-input"
                    style={{
                      display: "block",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      color: "#1e293b",
                      marginBottom: "6px",
                    }}
                  >
                    Alasan / Catatan Penolakan untuk Mahasiswa{" "}
                    <span style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <textarea
                    id="reject-review-reason-input"
                    required
                    rows={4}
                    value={reviewRejectReason}
                    onChange={(e) => setReviewRejectReason(e.target.value)}
                    placeholder="Contoh: Dokumen sertifikat tidak mencantumkan cap/tanda tangan basah pejabat terkait, bukti ajang tidak dapat diverifikasi..."
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      lineHeight: 1.5,
                      fontFamily: "inherit",
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                  />
                  <small
                    style={{
                      color: "#64748b",
                      fontSize: "11.5px",
                      marginTop: "4px",
                      display: "block",
                    }}
                  >
                    💡 Catatan ini akan langsung diterima dan dapat dibaca oleh mahasiswa di halaman portofolionya.
                  </small>
                </div>
              </div>

              <div
                className="admin-modal-footer"
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  padding: "16px 24px",
                }}
              >
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setConfirmRejectReviewModal(null)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!reviewRejectReason.trim()}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: 700,
                    backgroundColor: "#dc2626",
                    color: "#ffffff",
                    border: "none",
                    cursor: reviewRejectReason.trim() ? "pointer" : "not-allowed",
                    opacity: reviewRejectReason.trim() ? 1 : 0.6,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Icon name="close" size={16} /> Tolak & Kirim Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU BERITA APRESIASI YANG SUDAH TERBIT */}
      {previewPublishedArticle && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-box large" style={{ maxWidth: "680px" }}>
            <div className="admin-modal-header">
              <div className="modal-header-icon-wrap blue">
                <Icon name="news" size={24} />
              </div>
              <div className="modal-header-text">
                <h3>Pratinjau Berita Apresiasi Juara</h3>
                <p>
                  Tampilan artikel yang sedang aktif tayang di halaman publik
                  Berita Prestasi.
                </p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setPreviewPublishedArticle(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div
              className="admin-modal-body"
              style={{
                maxHeight: "70vh",
                overflowY: "auto",
                padding: "20px 24px",
              }}
            >
              {previewPublishedArticle.image && (
                <div
                  style={{
                    borderRadius: "12px",
                    overflow: "hidden",
                    marginBottom: "16px",
                    maxHeight: "260px",
                  }}
                >
                  <img
                    src={previewPublishedArticle.image}
                    alt={previewPublishedArticle.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    backgroundColor: "#f0f5f9",
                    color: "#2B5C92",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    border: "1px solid #B3CDE0",
                  }}
                >
                  {previewPublishedArticle.category}
                </span>
                <small style={{ color: "#64748b" }}>
                  {previewPublishedArticle.date}
                </small>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: getCompetitionStatus(previewCompItem, competitionNow) === "active" ? "#047857" : "#475569",
                    backgroundColor: getCompetitionStatus(previewCompItem, competitionNow) === "active" ? "#ecfdf5" : "#f1f5f9",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    marginLeft: "auto",
                  }}
                >
                  ✓ Aktif Tayang di Portal
                </span>
              </div>

              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#0C1446",
                  marginBottom: "12px",
                  lineHeight: 1.35,
                }}
              >
                {previewPublishedArticle.title}
              </h2>

              <div
                style={{
                  backgroundColor: "#f8fafd",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  marginBottom: "16px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 4px 0",
                    fontSize: "13px",
                    color: "#1e293b",
                  }}
                >
                  Penerima Prestasi: <b>{previewPublishedArticle.student}</b> (
                  {previewPublishedArticle.program})
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: "12px",
                    color: "#2B5C92",
                    fontWeight: 600,
                  }}
                >
                  Capaian: {previewPublishedArticle.award} • Tingkat{" "}
                  {previewPublishedArticle.level}
                </p>
              </div>

              <div
                style={{
                  fontSize: "14px",
                  color: "#334155",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {previewPublishedArticle.description ||
                  `Fakultas Matematika dan Ilmu Pengetahuan Alam Universitas Udayana mengucapkan selamat dan apresiasi setinggi-tingginya kepada ${previewPublishedArticle.student} atas raihan membanggakan ini.`}
              </div>
            </div>

            <div
              className="admin-modal-footer"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                padding: "16px 24px",
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setPreviewPublishedArticle(null)}
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU INFORMASI LOMBA */}
      {previewCompItem && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-box large" style={{ maxWidth: "640px" }}>
            <div className="admin-modal-header">
              <div className="modal-header-icon-wrap blue">
                <Icon name="calendar" size={24} />
              </div>
              <div className="modal-header-text">
                <h3>Pratinjau Informasi Lomba</h3>
                <p>
                  Informasi yang sedang aktif tayang pada menu publik Informasi
                  Lomba.
                </p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setPreviewCompItem(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div
              className="admin-modal-body"
              style={{
                maxHeight: "70vh",
                overflowY: "auto",
                padding: "20px 24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "14px",
                }}
              >
                <span className="category" style={{ fontSize: "12px" }}>
                  {previewCompItem.category}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#059669",
                    backgroundColor: "#ecfdf5",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    border: "1px solid #a7f3d0",
                  }}
                >
                  {getCompetitionStatus(previewCompItem, competitionNow) === "active" ? "Aktif di Portal" : getCompetitionStatus(previewCompItem, competitionNow) === "archived" ? "Arsip" : "Tanggal perlu diperiksa"}
                </span>
              </div>

              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#0C1446",
                  marginBottom: "8px",
                }}
              >
                {previewCompItem.title}
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                  backgroundColor: "#f8fafd",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "14px 16px",
                  marginBottom: "16px",
                }}
              >
                <div>
                  <small
                    style={{
                      color: "#64748b",
                      display: "block",
                      fontSize: "11px",
                    }}
                  >
                    Penyelenggara
                  </small>
                  <strong style={{ color: "#1e293b", fontSize: "13px" }}>
                    {previewCompItem.organizer}
                  </strong>
                </div>
                <div>
                  <small
                    style={{
                      color: "#64748b",
                      display: "block",
                      fontSize: "11px",
                    }}
                  >
                    Batas Pendaftaran
                  </small>
                  <strong style={{ color: "#d97706", fontSize: "13px" }}>
                    {previewCompItem.deadline}
                  </strong>
                </div>
              </div>

              <div>
                <small
                  style={{
                    color: "#64748b",
                    display: "block",
                    fontSize: "11px",
                    marginBottom: "6px",
                    fontWeight: 600,
                  }}
                >
                  Deskripsi & Ketentuan Kompetisi
                </small>
                <p
                  style={{
                    fontSize: "13px",
                    color: "#334155",
                    lineHeight: 1.6,
                    backgroundColor: "#fbfcfd",
                    padding: "14px",
                    borderRadius: "10px",
                    border: "1px solid #f1f5f9",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {previewCompItem.description ||
                    "Kompetisi terbuka untuk seluruh civitas akademika FMIPA Universitas Udayana guna mengembangkan inovasi dan daya saing nasional."}
                </p>
              </div>
            </div>

            <div
              className="admin-modal-footer"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                padding: "16px 24px",
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setPreviewCompItem(null)}
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU DOKUMEN SERTIFIKAT PRESTASI */}
      {previewDocModal && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDocModal(null)}
          style={{ zIndex: 9999 }}
        >
          <div
            className="admin-modal-box large"
            style={{
              maxWidth: "780px",
              background: "#ffffff",
              borderRadius: "16px",
              padding: "24px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Icon name="award" size={22} />
                <h3
                  style={{
                    margin: 0,
                    fontSize: "17px",
                    fontWeight: 700,
                    color: "#1e293b",
                  }}
                >
                  Berkas Sertifikat: {previewDocModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDocModal(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                maxHeight: "72vh",
                overflow: "auto",
                textAlign: "center",
                background: "#f8fafc",
                borderRadius: "10px",
                padding: "16px",
              }}
            >
              {previewDocModal.url.startsWith("data:image/") ||
              previewDocModal.url.match(/\.(png|jpg|jpeg|webp)$/i) ||
              !previewDocModal.url.startsWith("data:application/pdf") ? (
                <img
                  src={previewDocModal.url}
                  alt={previewDocModal.name}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "68vh",
                    objectFit: "contain",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
              ) : (
                <iframe
                  src={previewDocModal.url}
                  title={previewDocModal.name}
                  style={{
                    width: "100%",
                    height: "550px",
                    border: "none",
                    borderRadius: "8px",
                  }}
                />
              )}
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "16px",
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setPreviewDocModal(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AdminPanel
