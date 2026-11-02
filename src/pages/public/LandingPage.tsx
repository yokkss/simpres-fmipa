import React, { useState } from "react"
import Icon from "../../components/ui/Icon"
import { AksiHero } from "../../components/common/AksiHero"
import {
  Role,
  CompetitionItem,
  ArticleItem,
  IconName,
  ReviewItem,
} from "../../types"
import {
  initialCompetitions,
  initialArticles,
  initialReviews,
} from "../../services/mockData"
import NewsCard from "../../components/common/NewsCard"
import NewsDetailModal from "../../components/common/NewsDetailModal"
import CompetitionDetailModal from "../../components/common/CompetitionDetailModal"

export interface LandingPageProps {
  onNavigate?: (page: string) => void
  newSubmission?: boolean
  loggedIn?: boolean
  role?: Role
  onLogin?: () => void
  onLogout?: () => void
  publicAchievements?: string[]
  competitions?: CompetitionItem[]
  articles?: ArticleItem[]
  reviews?: ReviewItem[]
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate = () => {},
  newSubmission = false,
  loggedIn = false,
  role = null,
  onLogin = () => {},
  publicAchievements = [
    "Juara 1 Kejuaraan Pencak Silat",
    "Juara 1 Lomba Inovasi Energi Terbarukan",
  ],
  competitions = initialCompetitions,
  articles = initialArticles,
  reviews = initialReviews,
}) => {
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(
    null,
  )
  const [selectedCompetition, setSelectedCompetition] =
    useState<CompetitionItem | null>(null)

  const studentReviews = reviews.filter(
    (r) =>
      r.nim === "2308561001" ||
      r.student.toLowerCase().includes("salomon") ||
      r.student.toLowerCase().includes("adi pratama"),
  )

  const totalCount = reviews.length
  const pendingCount = reviews.filter((r) => r.status === "Menunggu").length
  const approvedCount = reviews.filter((r) => r.status === "Disetujui").length
  const rejectedCount = reviews.filter((r) => r.status === "Ditolak").length

  const stats = [
    {
      label: "Total Prestasi",
      value: totalCount,
      icon: "award" as IconName,
      tone: "navy",
      note: "Seluruh pengajuan",
    },
    {
      label: "Menunggu Verifikasi",
      value: pendingCount,
      icon: "clock" as IconName,
      tone: "yellow",
      note: "Sedang diproses",
    },
    {
      label: "Prestasi Disetujui",
      value: approvedCount,
      icon: "check" as IconName,
      tone: "green",
      note: "Telah terverifikasi",
    },
    {
      label: "Pengajuan Ditolak",
      value: rejectedCount,
      icon: "close" as IconName,
      tone: "red",
      note: "Tidak memenuhi syarat",
    },
  ]

  return (
    <div className="index-page-wrapper">
      {/* 🌟 AksiLestari Inspired Hero with Floating 3D Assets */}
      <AksiHero
        onActionSubmitCompetition={() => onNavigate("submitCompetition")}
        onActionPrimary={() => (loggedIn ? onNavigate("submit") : onLogin())}
        onActionSecondary={() => onNavigate("competitions")}
        submitCompetitionLabel="Ajukan Informasi Lomba"
        primaryLabel={loggedIn ? "Ajukan Prestasi" : "Ajukan Prestasi"}
        secondaryLabel="Jelajahi Lomba"
      />

      <div className="index-content-container">
        {/* 4-Column Feature Bar across bottom of hero */}
        <div
          className="showcase-bottom-features"
          style={{
            borderRadius: "20px",
            marginBottom: "36px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 20px rgba(37, 99, 235, 0.04)",
          }}
        >
          <div className="showcase-feature-col">
            <span
              className="feature-col-icon"
              style={{ background: "#f0f5f9", color: "#2B5C92" }}
            >
              <Icon name="file" size={18} />
            </span>
            <div className="feature-col-text">
              <h4>Pencatatan Terpadu</h4>
              <p>
                Arsipkan riwayat prestasi, kompetisi, dan sertifikat mahasiswa
                secara terpusat.
              </p>
            </div>
          </div>
          <div className="showcase-feature-col">
            <span
              className="feature-col-icon"
              style={{ background: "#f0f5f9", color: "#2B5C92" }}
            >
              <Icon name="check" size={18} />
            </span>
            <div className="feature-col-text">
              <h4>Verifikasi Otentik</h4>
              <p>
                Validasi dokumen secara berjenjang oleh tim kemahasiswaan FMIPA
                Udayana.
              </p>
            </div>
          </div>
          <div className="showcase-feature-col">
            <span
              className="feature-col-icon"
              style={{ background: "#f0f5f9", color: "#2B5C92" }}
            >
              <Icon name="calendar" size={18} />
            </span>
            <div className="feature-col-text">
              <h4>Informasi Lomba</h4>
              <p>
                Akses informasi kompetisi nasional, internasional, dan pendanaan
                PKM terkini.
              </p>
            </div>
          </div>
          <div className="showcase-feature-col">
            <span
              className="feature-col-icon"
              style={{ background: "#f0f5f9", color: "#2B5C92" }}
            >
              <Icon name="award" size={18} />
            </span>
            <div className="feature-col-text">
              <h4>Portofolio Digital</h4>
              <p>
                Rekam jejak terstandarisasi untuk integrasi SKPI, rekomendasi
                beasiswa, dan karier.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Lower Sections */}
        <div className="index-lower-sections">
          {/* Student Stats or Guest Banner */}
          {role === "student" ? (
            <div className="stats-grid">
              {stats.map((s) => (
                <div className="stat-card" key={s.label}>
                  <span className={`stat-icon ${s.tone}`}>
                    <Icon name={s.icon} />
                  </span>
                  <div>
                    <small>{s.label}</small>
                    <strong>{s.value}</strong>
                    <p>{s.note}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !loggedIn && (
              <section className="guest-banner">
                <span>
                  <Icon name="alert" size={22} />
                </span>
                <div>
                  <b>Akses Pengajuan Mahasiswa</b>
                  <p>
                    Silakan masuk untuk mengajukan prestasi baru, memantau
                    verifikasi dokumen, dan mengunduh portofolio SKPI.
                  </p>
                </div>
                <button className="primary" onClick={onLogin}>
                  Masuk Sekarang
                </button>
              </section>
            )
          )}

          {/* Student Submissions & Quick Actions */}
          {role === "student" && (
            <div className="dashboard-grid">
              <section className="card submissions">
                <div className="section-head">
                  <div>
                    <h2>Pengajuan Prestasi Terbaru</h2>
                    <p>Pantau status verifikasi dan tanggapan admin FMIPA.</p>
                  </div>
                  <button
                    className="text-button text-sm sm:text-[15px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer group transition-all"
                    onClick={() => onNavigate("portfolio")}
                  >
                    <span>Lihat semua</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1 flex items-center">
                      <Icon name="arrow" size={16} />
                    </span>
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="submissions-table">
                    <thead>
                      <tr>
                        <th>Nama Prestasi</th>
                        <th>Tingkat</th>
                        <th>Tanggal Pengajuan</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentReviews.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            style={{
                              textAlign: "center",
                              padding: "24px",
                              color: "#64748b",
                            }}
                          >
                            Belum ada riwayat pengajuan prestasi. Klik "Ajukan
                            Prestasi" untuk memulai!
                          </td>
                        </tr>
                      ) : (
                        studentReviews.slice(0, 5).map((item) => (
                          <tr key={item.id}>
                            <td className="cell-name">
                              <b>{item.title}</b>
                              <small>{item.category}</small>
                            </td>
                            <td className="cell-level">
                              <span className="mobile-cell-label">
                                Tingkat:
                              </span>
                              <span>{item.level}</span>
                            </td>
                            <td className="cell-date">
                              <span className="mobile-cell-label">
                                Tanggal:
                              </span>
                              <span>{item.date}</span>
                            </td>
                            <td className="cell-status">
                              <span
                                className={`badge ${
                                  item.status === "Disetujui"
                                    ? "approved"
                                    : item.status === "Ditolak"
                                      ? "rejected"
                                      : "pending"
                                }`}
                              >
                                {item.status === "Menunggu"
                                  ? "Menunggu Verifikasi"
                                  : item.status}
                              </span>
                            </td>
                            <td className="cell-action">
                              <button
                                className="detail-link"
                                onClick={() => onNavigate("portfolio")}
                              >
                                Lihat Detail <Icon name="arrow" size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="card quick-actions">
                <div className="section-head">
                  <div>
                    <h2>Aksi Cepat</h2>
                    <p>Navigasi instan ke fitur utama.</p>
                  </div>
                </div>
                {[
                  {
                    icon: "plus" as IconName,
                    title: "Ajukan Prestasi Baru",
                    desc: "Unggah dokumen pencapaianmu",
                    page: "submit",
                  },
                  {
                    icon: "award" as IconName,
                    title: "Portofolio Saya",
                    desc: "Periksa data & unduh ringkasan",
                    page: "portfolio",
                  },
                  {
                    icon: "calendar" as IconName,
                    title: "Jelajahi Informasi Lomba",
                    desc: "Peluang kompetisi & riset",
                    page: "competitions",
                  },
                ].map((a) => (
                  <button
                    className="quick-item"
                    key={a.title}
                    onClick={() => onNavigate(a.page)}
                  >
                    <span>
                      <Icon name={a.icon} />
                    </span>
                    <div>
                      <b>{a.title}</b>
                      <small>{a.desc}</small>
                    </div>
                    <Icon name="arrow" size={18} />
                  </button>
                ))}
              </section>
            </div>
          )}

          {/* Guest Verified Achievements */}
          {!loggedIn && publicAchievements.length > 0 && (
            <section className="card public-achievements">
              <div className="section-head">
                <div>
                  <h2>Prestasi Terverifikasi</h2>
                  <p>
                    Prestasi mahasiswa FMIPA yang telah diverifikasi dan
                    disahkan oleh administrator.
                  </p>
                </div>
                <span className="verified-label">
                  <Icon name="check" size={14} /> Terverifikasi Resmi
                </span>
              </div>
              {publicAchievements.map((name) => (
                <div className="public-achievement" key={name}>
                  <span>
                    <Icon name="award" size={22} />
                  </span>
                  <div>
                    <b>{name}</b>
                    <p>
                      Dokumen dan sertifikat telah dinyatakan autentik oleh tim
                      kemahasiswaan FMIPA Universitas Udayana.
                    </p>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Rekomendasi Lomba */}
          <section className="section-block">
            <div className="section-head" style={{ paddingInline: 0 }}>
              <div>
                <h2>Rekomendasi Lomba Unggulan</h2>
                <p>
                  Peluang kompetisi terbaru yang relevan untuk civitas akademika
                  FMIPA.
                </p>
              </div>
              <button
                className="text-button text-[15px] sm:text-base font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer group transition-all"
                onClick={() => onNavigate("competitions")}
              >
                <span>Lihat semua lomba</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1 flex items-center">
                  <Icon name="arrow" size={18} />
                </span>
              </button>
            </div>
            <div className="competition-grid">
              {competitions.map((c, i) => {
                const isNonAcademic = (c.category || "").toLowerCase().includes("non")
                const categoryClass = isNonAcademic ? "non-akademik" : "akademik"
                return (
                  <div className={`competition-card ${categoryClass}`} key={c.title}>
                    <div className={`competition-visual ${categoryClass}`}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <Icon
                        name={i === 0 ? "file" : i === 1 ? "grid" : "award"}
                        size={36}
                      />
                    </div>
                    <div className="competition-content">
                      <span className="category">{c.category}</span>
                      <h3>{c.title}</h3>
                      <p>{c.organizer}</p>
                      <div className="deadline">
                        <Icon name="clock" size={16} />
                        <div>
                          <small>Batas pendaftaran</small>
                          <b>{c.deadline}</b>
                        </div>
                      </div>
                      <button
                        className="secondary"
                        onClick={() => setSelectedCompetition(c)}
                      >
                        Lihat Detail <Icon name="arrow" size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Berita Prestasi Terbaru */}
          <section
            className="card news-section"
            id="index-articles"
            style={{ padding: "28px" }}
          >
            <div className="section-head" style={{ marginBottom: "24px" }}>
              <div>
                <h2>Berita & Cerita Prestasi</h2>
                <p>
                  Kabar inspiratif dan dedikasi pencapaian dari mahasiswa FMIPA.
                </p>
              </div>
              <button
                className="text-button text-[15px] sm:text-base font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer group transition-all"
                onClick={() => onNavigate("news")}
              >
                <span>Lihat semua berita</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1 flex items-center">
                  <Icon name="arrow" size={18} />
                </span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.slice(0, 3).map((a, i) => (
                <NewsCard
                  key={a.title + i}
                  item={a}
                  onSelect={(item) => setSelectedArticle(item)}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Modal Detail Berita */}
      <NewsDetailModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      {/* Modal Detail Informasi Lomba Langsung di Beranda */}
      <CompetitionDetailModal
        competition={selectedCompetition}
        onClose={() => setSelectedCompetition(null)}
      />
    </div>
  )
}

export default LandingPage
