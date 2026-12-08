import React, { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { AchievementFiles } from "../../components/common/AchievementFiles"
import { PageHeader } from "../../components/common/PageHeader"
import { ROUTES } from "../../routes/paths"
import { useApp } from "../../context/AppContext"
import { ReviewItem } from "../../types"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"
import { achievementParticipantNames } from "../../services/achievementParticipants"
import { getStudentAccount } from "../../services/accountSettings"
import { fetchAchievementReviews } from "../../services/achievementReviews"

export const PortfolioPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { reviews, currentUser, reviewsSyncError, avatarUrl } = useApp()

  const currentNim = currentUser?.nim
  const myReviews = reviews.filter((r) => r.nim === currentNim || (!r.nim && currentUser?.name && r.student === currentUser.name))
  const requestedId = (location.state as { submissionId?: number | string } | null)?.submissionId
  const requestedItem = myReviews.find((item) => item.id === requestedId) ?? null
  const [activeTab, setActiveTab] = useState<"approved" | "queue">(
    requestedItem && requestedItem.status !== "Disetujui" ? "queue" : "approved",
  )
  const [selectedItem, setSelectedItem] = useState<ReviewItem | null>(requestedItem)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState("")

  const downloadPortfolio = async () => {
    if (downloading || !currentUser || currentUser.role !== "student") return
    setDownloading(true)
    setDownloadError("")
    try {
      const account = await getStudentAccount(currentUser.id)
      const [latestReviews, { createPortfolioPdf }] = await Promise.all([
        fetchAchievementReviews({ ...currentUser, ...account }),
        import("../../services/portfolioPdf"),
      ])
      const pdf = await createPortfolioPdf(account, latestReviews)
      await pdf.save(`portofolio-prestasi-${account.nim}.pdf`, { returnPromise: true })
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Portofolio belum dapat diunduh. Coba lagi.")
    } finally {
      setDownloading(false)
    }
  }

  // Keep an open detail modal in sync with the same persisted achievement.
  useEffect(() => {
    setSelectedItem((previous) => previous ? reviews.find((item) => item.id === previous.id) || null : null)
  }, [reviews])

  useEffect(() => {
    if (!requestedId) return
    const item = reviews.find((review) => review.id === requestedId)
    if (item) {
      setActiveTab(item.status === "Disetujui" ? "approved" : "queue")
      setSelectedItem(item)
    }
  }, [requestedId])

  useBodyScrollLock(Boolean(selectedItem))

  // Tutup modal dengan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null)
      }
    }
    if (selectedItem) {
      window.addEventListener("keydown", handleKeyDown)
    }
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedItem])

  const approvedList = myReviews.filter((r) => r.status === "Disetujui")
  const queueList = myReviews.filter((r) => r.status !== "Disetujui")

  const totalPoints = approvedList.reduce(
    (acc, c) => acc + (c.skpiPoints ?? 0),
    0,
  )

  return (
    <>
      <PageHeader
        eyebrow="PORTOFOLIO MAHASISWA"
        title="Portofolio Saya"
        description="Kumpulan prestasi terverifikasi dan antrean validasi berkas selama masa studi di FMIPA."
        action={
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              className="primary"
              onClick={() => navigate(ROUTES.SUBMIT)}
            >
              <Icon name="plus" size={17} /> Ajukan Prestasi
            </button>
            <button
              className="secondary"
              onClick={() => navigate(ROUTES.SETTINGS)}
            >
              <Icon name="user" size={17} /> Edit Profil
            </button>
          </div>
        }
      />

      {reviewsSyncError && <p role="status" className="form-message">{reviewsSyncError}</p>}

      <section className="profile-card">
        <div className="large-avatar">
          {avatarUrl ? <img src={avatarUrl} alt="Foto profil mahasiswa" className="profile-avatar-image" /> : currentUser?.name
            ? currentUser.name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0].toUpperCase())
                .join("")
            : "MH"}
        </div>
        <div className="profile-main">
          <h2>{currentUser?.name || "Profil Mahasiswa"}</h2>
          {approvedList.some((item) => item.skpiPoints == null) && (
            <p>Poin sebagian prestasi belum ditentukan dan menunggu peninjauan admin.</p>
          )}
          <div className="profile-meta-block">
            <p>{currentUser?.prodi ? `Program Studi ${currentUser.prodi}` : "Fakultas MIPA"}</p>
            <p>{currentUser?.entryYear ? `Angkatan ${currentUser.entryYear}` : "Universitas Udayana"}</p>
          </div>
          <div className="profile-info-row">
            <span>
              NIM <b>{currentUser?.nim || "—"}</b>
            </span>
            <span>
              Email <b>{currentUser?.email || "—"}</b>
            </span>
            <span>
              Poin SKPI <b>{totalPoints} Poin</b>
            </span>
          </div>
        </div>
        <div className="profile-score">
          <strong>{approvedList.length}</strong>
          <span>
            Prestasi
            <br />
            Terverifikasi
          </span>
        </div>
      </section>

      {/* Tabs Switcher: Prestasi Disetujui vs Antrean Verifikasi */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginTop: "28px",
          borderBottom: "1px solid #e2e8f0",
          paddingBottom: "12px",
        }}
      >
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            className={`status-filter-btn ${
              activeTab === "approved" ? "active" : ""
            }`}
            onClick={() => setActiveTab("approved")}
            style={{ fontSize: "14px", padding: "8px 16px" }}
          >
            <Icon name="check" size={16} />
            <span>Prestasi Disetujui (SKPI)</span>
            <span className="filter-count-badge">{approvedList.length}</span>
          </button>
          <button
            type="button"
            className={`status-filter-btn ${
              activeTab === "queue" ? "active" : ""
            }`}
            onClick={() => setActiveTab("queue")}
            style={{ fontSize: "14px", padding: "8px 16px" }}
          >
            <Icon name="clock" size={16} />
            <span>Pengajuan Menunggu & Ditolak</span>
            <span
              className="filter-count-badge"
              style={{
                backgroundColor: queueList.length > 0 ? "#fef3c7" : "#e2e8f0",
                color: queueList.length > 0 ? "#b45309" : "#475569",
              }}
            >
              {queueList.length}
            </span>
          </button>
        </div>

        {activeTab === "approved" && (
          <button
            type="button"
            className="secondary"
            disabled={downloading || !approvedList.length}
            aria-busy={downloading}
            onClick={() => void downloadPortfolio()}
          >
            <Icon name="file" size={17} /> {downloading ? "Menyiapkan PDF…" : "Unduh Portofolio SKPI"}
          </button>
        )}
      </div>

      {downloadError && <p role="alert" className="form-message">{downloadError}</p>}

      {/* TAB 1: PRESTASI DISETUJUI */}
      {activeTab === "approved" && (
        <div style={{ marginTop: "20px" }}>
          {approvedList.length === 0 ? (
            <div className="verification-empty-box" style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <div className="empty-icon-circle">
                <Icon name="award" size={30} />
              </div>
              <h3>Belum Ada Prestasi Disetujui</h3>
              <p>
                Prestasi yang telah diverifikasi dan disahkan oleh admin akan
                ditampilkan di sini dan tercatat pada transkrip SKPI.
              </p>
              <button
                className="primary"
                style={{ marginTop: "16px" }}
                onClick={() => navigate(ROUTES.SUBMIT)}
              >
                Ajukan Prestasi Sekarang
              </button>
            </div>
          ) : (
            <div className="portfolio-list">
              {approvedList.map((a, i) => (
                <div className="portfolio-card" key={a.id}>
                  <span className={`achievement-medal m${i % 3}`}>
                    <Icon name="award" size={25} />
                  </span>
                  <div className="portfolio-info">
                    <div style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "4px" }}>
                      <span className="category">{a.category}</span>
                      {a.skpiPoints && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            color: "#16a34a",
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            padding: "2px 7px",
                            borderRadius: "6px",
                          }}
                        >
                          +{a.skpiPoints} Poin SKPI
                        </span>
                      )}
                      {a.skpiPoints == null && <span>Poin SKPI belum ditentukan</span>}
                    </div>
                    <h3>{a.title}</h3>
                    <p>
                      <span>
                        <Icon name="calendar" size={15} />
                        {a.date}
                      </span>
                      <span>{a.level}</span>
                      {a.organizer && <span>• {a.organizer}</span>}
                    </p>
                    {(a.achievementType || a.academicYear || a.participationType) && <p className="mt-2 flex-wrap">
                      {a.achievementType && <span>{a.achievementType}</span>}
                      {a.academicYear && <span>Tahun ajaran {a.academicYear}</span>}
                      {a.participationType && <span>{a.participationType}</span>}
                    </p>}
                  </div>
                  <button
                    className="certificate"
                    onClick={() => setSelectedItem(a)}
                  >
                    <Icon name="file" size={20} />
                    <div>
                      <b>Sertifikat</b>
                      <small>{a.document || "Lihat dokumen"}</small>
                    </div>
                    <Icon name="arrow" size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ANTREAN VERIFIKASI */}
      {activeTab === "queue" && (
        <div style={{ marginTop: "20px" }}>
          {queueList.length === 0 ? (
            <div className="verification-empty-box" style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <div className="empty-icon-circle">
                <Icon name="check" size={30} />
              </div>
              <h3>Semua Pengajuan Telah Selesai Diproses</h3>
              <p>
                Tidak ada pengajuan prestasi yang sedang menunggu verifikasi atau ditolak.
              </p>
              <button
                className="primary"
                style={{ marginTop: "16px" }}
                onClick={() => navigate(ROUTES.SUBMIT)}
              >
                Ajukan Prestasi Baru
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {queueList.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    boxShadow: "0 2px 8px rgba(15, 39, 74, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
                        <span
                          className={`status-tag-badge ${
                            item.status === "Ditolak"
                              ? "rejected"
                              : item.status === "Perlu Perbaikan"
                                ? "revision"
                                : "pending"
                          }`}
                        >
                          <span className="status-tag-dot" />
                          {item.status === "Menunggu"
                            ? "Menunggu Verifikasi Admin"
                            : item.status}
                        </span>
                        <span className="category" style={{ fontSize: "11px" }}>
                          {item.category}
                        </span>
                        <span style={{ fontSize: "11.5px", color: "#64748b" }}>
                          Tingkat {item.level}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#0C1446", margin: "0 0 4px" }}>
                        {item.title}
                      </h3>
                      <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                        Ajang: <b>{item.event || item.title}</b> • Diajukan:{" "}
                        <b>{item.date}</b>
                        {item.organizer ? ` • Oleh: ${item.organizer}` : ""}
                      </p>
                      {(item.achievementType || item.academicYear || item.participationType) && <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        {item.achievementType && <span>{item.achievementType}</span>}
                        {item.academicYear && <span>Tahun ajaran {item.academicYear}</span>}
                        {item.participationType && <span>{item.participationType}</span>}
                      </div>}
                    </div>

                    <button
                      type="button"
                      className="secondary"
                      style={{ padding: "8px 14px", fontSize: "12.5px" }}
                      onClick={() => setSelectedItem(item)}
                    >
                      <Icon name="search" size={15} /> Lihat Berkas & Detail
                    </button>
                  </div>

                  {/* Dokumen Chip */}
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#2B5C92",
                        background: "#f0f5f9",
                        padding: "5px 12px",
                        borderRadius: "8px",
                        border: "1px solid #B3CDE0",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <Icon name="file" size={14} /> Berkas: {item.document}
                    </span>
                    {item.photo && (
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#16a34a",
                          background: "#f0fdf4",
                          padding: "5px 12px",
                          borderRadius: "8px",
                          border: "1px solid #bbf7d0",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <Icon name="check" size={14} /> Foto Dokumentasi Terlampir
                      </span>
                    )}
                  </div>

                  {/* Catatan Penolakan / Validator jika ada */}
                  {item.reviewNotes && (
                    <div
                      style={{
                        backgroundColor:
                          item.status === "Ditolak"
                            ? "#fef2f2"
                            : "#f8fafc",
                        border: `1px solid ${
                          item.status === "Ditolak"
                            ? "#fecaca"
                            : "#e2e8f0"
                        }`,
                        borderRadius: "10px",
                        padding: "12px 14px",
                        fontSize: "12.5px",
                        color:
                          item.status === "Ditolak"
                            ? "#991b1b"
                            : "#334155",
                      }}
                    >
                      <strong style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                        <Icon name={item.status === "Ditolak" ? "close" : "alert"} size={15} />
                        {item.status === "Ditolak"
                          ? "Alasan Penolakan dari Admin / Tim Verifikator FMIPA:"
                          : "Catatan dari Tim Verifikator FMIPA:"}
                      </strong>
                      <p style={{ margin: 0, lineHeight: 1.5 }}>
                        {item.reviewNotes}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DETAIL MODAL PREVIEW (POPUP) */}
      {selectedItem && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-detail-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="admin-modal-box large portfolio-detail-dialog"
            style={{ maxWidth: "680px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div
                className={`modal-header-icon-wrap ${
                  selectedItem.status === "Disetujui"
                    ? "green"
                    : selectedItem.status === "Ditolak"
                      ? "red"
                      : "blue"
                }`}
              >
                <Icon
                  name={
                    selectedItem.status === "Disetujui"
                      ? "award"
                      : selectedItem.status === "Ditolak"
                        ? "close"
                        : "clock"
                  }
                  size={24}
                />
              </div>
              <div className="modal-header-text">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "3px",
                    flexWrap: "wrap",
                  }}
                >
                  <h3 id="portfolio-detail-title" style={{ margin: 0 }}>Detail Pengajuan Prestasi</h3>
                  <span
                    className={`status-tag-badge ${
                      selectedItem.status === "Ditolak"
                        ? "rejected"
                        : selectedItem.status === "Disetujui"
                          ? "approved"
                          : "pending"
                    }`}
                    style={{ fontSize: "11px", padding: "2px 8px" }}
                  >
                    <span className="status-tag-dot" />
                    {selectedItem.status === "Menunggu"
                      ? "Menunggu Verifikasi"
                      : selectedItem.status}
                  </span>
                </div>
                <p>
                  Ajang: <b>{selectedItem.event || selectedItem.title}</b> • Diajukan {selectedItem.date}
                </p>
              </div>
            </div>

            <div
              className="admin-modal-body"
              style={{ maxHeight: "70vh", overflowY: "auto", padding: "20px 24px" }}
            >
              {/* Catatan Penolakan / Validator jika ada */}
              {selectedItem.reviewNotes && (
                <div
                  style={{
                    backgroundColor:
                      selectedItem.status === "Ditolak"
                        ? "#fef2f2"
                        : "#f8fafc",
                    border: `1px solid ${
                      selectedItem.status === "Ditolak"
                        ? "#fecaca"
                        : "#e2e8f0"
                    }`,
                    borderRadius: "12px",
                    padding: "14px 16px",
                    fontSize: "13px",
                    color:
                      selectedItem.status === "Ditolak"
                        ? "#991b1b"
                        : "#334155",
                    marginBottom: "16px",
                  }}
                >
                  <strong style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <Icon name={selectedItem.status === "Ditolak" ? "close" : "alert"} size={16} />
                    {selectedItem.status === "Ditolak"
                      ? "Alasan Penolakan dari Admin / Tim Verifikator FMIPA:"
                      : "Catatan dari Tim Verifikator FMIPA:"}
                  </strong>
                  <p style={{ margin: 0, lineHeight: 1.5 }}>
                    {selectedItem.reviewNotes}
                  </p>
                </div>
              )}

              <h2 style={{ fontSize: "19px", fontWeight: 800, color: "#0C1446", marginBottom: "12px" }}>
                {selectedItem.title}
              </h2>

              <div className="portfolio-detail-summary">
                <div>
                  <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                    Kategori & Tingkat
                  </small>
                  <strong style={{ color: "#1e293b", fontSize: "13.5px" }}>
                    {selectedItem.category} • {selectedItem.level}
                  </strong>
                </div>
                <div>
                  <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                    Capaian / Peringkat
                  </small>
                  <strong style={{ color: "#2B5C92", fontSize: "13.5px" }}>
                    {selectedItem.rank || "Juara / Penerima Penghargaan"}
                  </strong>
                </div>
                <div>
                  <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                    Penyelenggara
                  </small>
                  <span style={{ color: "#1e293b", fontSize: "13.5px", fontWeight: 600 }}>
                    {selectedItem.organizer || "Universitas Udayana"}
                  </span>
                </div>
                <div>
                  <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                    Dosen Pembimbing
                  </small>
                  <span style={{ color: "#1e293b", fontSize: "13.5px", fontWeight: 600 }}>
                    {selectedItem.supervisorName || "Belum diisi"}
                  </span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Tipe Prestasi</small>
                  <span className="text-sm font-semibold">{selectedItem.achievementType || "Belum diisi"}</span>
                </div>
                {selectedItem.achievementType === "Prestasi PDDIKTI" && (
                  <>
                    <div>
                      <small className="block text-xs text-slate-500">Nomor Surat Tugas / SK</small>
                      <span className="text-sm font-semibold">{selectedItem.assignmentLetterNumber || "Belum diisi"}</span>
                    </div>
                    <div>
                      <small className="block text-xs text-slate-500">Tanggal SK/ST</small>
                      <span className="text-sm font-semibold">{selectedItem.assignmentLetterDate || "Belum diisi"}</span>
                    </div>
                  </>
                )}
                <div>
                  <small className="block text-xs text-slate-500">Tahun Ajaran</small>
                  <span className="text-sm font-semibold">{selectedItem.academicYear || "Belum diisi"}</span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Kepesertaan</small>
                  <span className="text-sm font-semibold">{selectedItem.participationType || "Belum diisi"}</span>
                  {selectedItem.participationType === "Kelompok" && (
                    <ul className="mt-2 list-disc pl-5 text-sm">
                      {achievementParticipantNames(selectedItem).map((name, index) => <li key={index}>{name}</li>)}
                    </ul>
                  )}
                </div>
                {selectedItem.skpiPoints && (
                  <div>
                    <small style={{ color: "#64748b", fontSize: "11px", display: "block" }}>
                      Poin Bobot SKPI
                    </small>
                    <span style={{ color: "#16a34a", fontSize: "13.5px", fontWeight: 700 }}>
                      +{selectedItem.skpiPoints} Poin
                    </span>
                  </div>
                )}
              </div>

              <section className="portfolio-detail-attachments" aria-labelledby="portfolio-attachments-title">
                <h3 id="portfolio-attachments-title">Lampiran Prestasi</h3>
                <AchievementFiles key={selectedItem.id} item={selectedItem} allowPhotoConsent />
              </section>

              {selectedItem.photo && (
                <div style={{ marginBottom: "16px" }}>
                  <small style={{ color: "#64748b", fontSize: "11.5px", fontWeight: 700, display: "block", marginBottom: "6px" }}>
                    Foto Dokumentasi Pemenang
                  </small>
                  <div style={{ borderRadius: "12px", overflow: "hidden", maxHeight: "240px", border: "1px solid #e2e8f0" }}>
                    <img
                      src={selectedItem.photo}
                      alt={selectedItem.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>
                </div>
              )}

              {selectedItem.description && (
                <div style={{ marginBottom: "14px" }}>
                  <small style={{ color: "#64748b", fontSize: "11.5px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                    Deskripsi Prestasi
                  </small>
                  <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: 1.6 }}>
                    {selectedItem.description}
                  </p>
                </div>
              )}

              {selectedItem.quote && (
                <div style={{ backgroundColor: "#f0f5f9", padding: "12px 16px", borderRadius: "12px", border: "1px solid #B3CDE0" }}>
                  <small style={{ color: "#2B5C92", fontSize: "11px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                    Kesan & Pesan
                  </small>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "#1e40af", fontStyle: "italic" }}>
                    "{selectedItem.quote}"
                  </p>
                </div>
              )}
            </div>

            <div
              className="admin-modal-footer"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                padding: "16px 24px",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setSelectedItem(null)}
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

export default PortfolioPage
