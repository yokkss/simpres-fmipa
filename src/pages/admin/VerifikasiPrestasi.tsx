import React, { useMemo, useState } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ReviewItem, AchievementStatus, ArticleItem } from "../../types"
import { initialReviews } from "../../services/mockData"

export interface VerifikasiPrestasiProps {
  items?: ReviewItem[]
  updateStatus?: (id: number | string, status: AchievementStatus, notes?: string) => void
  onPublishNews?: (item: ArticleItem, reviewId?: number | string) => void
}

export const VerifikasiPrestasi: React.FC<VerifikasiPrestasiProps> = ({
  items = initialReviews,
  updateStatus,
  onPublishNews,
}) => {
  const [filter, setFilter] = useState("Semua")
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori")
  const [searchQuery, setSearchQuery] = useState("")
  const [selected, setSelected] = useState<ReviewItem | null>(null)
  const [adminNote, setAdminNote] = useState("")
  const [confirmRejectModal, setConfirmRejectModal] = useState<ReviewItem | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Publikasi Berita State (jika verifikator langsung klik Setujui & Buat Berita)
  const [newsModalItem, setNewsModalItem] = useState<ReviewItem | null>(null)
  const [newsTitle, setNewsTitle] = useState("")
  const [newsCategory, setNewsCategory] = useState("Akademik")
  const [newsDesc, setNewsDesc] = useState("")
  const [newsPhoto, setNewsPhoto] = useState("")

  const visible = useMemo(() => {
    return items.filter((item) => {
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
  }, [items, filter, categoryFilter, searchQuery])

  const openNewsPublishModal = (item: ReviewItem) => {
    setNewsModalItem(item)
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
    const newArticle: ArticleItem = {
      title: newsTitle,
      date: "Hari ini",
      category: newsCategory,
      student: newsModalItem.student,
      program: `${newsModalItem.prodi || "Informatika"} • Angkatan 2023`,
      award: newsModalItem.title,
      event: newsModalItem.title,
      level: newsModalItem.level,
      image: newsPhoto,
      credit: "Dokumentasi Pribadi Mahasiswa / FMIPA",
      description: newsDesc,
    }
    onPublishNews?.(newArticle, newsModalItem.id)
    setToastMessage(
      `Berita prestasi "${newsTitle}" berhasil diterbitkan ke portal!`,
    )
    setNewsModalItem(null)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handleUpdateStatus = (id: number | string, status: AchievementStatus, notes?: string) => {
    if (updateStatus) {
      updateStatus(id, status, notes)
    }
  }

  const getStatusBadgeClass = (status: AchievementStatus) => {
    switch (status) {
      case "Disetujui":
        return "approved"
      case "Menunggu":
        return "pending"
      case "Perlu Perbaikan":
        return "need-revision"
      case "Ditolak":
        return "rejected"
      default:
        return ""
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="PANEL VALIDASI DOKUMEN"
        title="Verifikasi Prestasi Mahasiswa"
        description="Periksa keabsahan berkas sertifikat dan dokumentasi foto sebelum disahkan menjadi portofolio resmi mahasiswa FMIPA."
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

      {/* Main Verification Section */}
      <section className="card admin-verification-section">
        <div className="verification-card-header">
          <div className="verification-title-area">
            <h2>Antrean Verifikasi Dokumen & Foto</h2>
            <p>
              Periksa keabsahan berkas sertifikat dan dokumentasi foto sebelum
              disahkan menjadi portofolio resmi mahasiswa.
            </p>
          </div>

          <div className="verification-filter-controls">
            <div className="search-bar">
              <Icon name="search" size={18} />
              <input
                placeholder="Cari mahasiswa, NIM, atau lomba..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="category-select-wrapper">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="category-filter-select"
              >
                <option value="Semua Kategori">Semua Kategori</option>
                <option value="Akademik dan Ilmiah">Akademik dan Ilmiah</option>
                <option value="Olahraga">Olahraga</option>
                <option value="Seni dan Budaya">Seni dan Budaya</option>
                <option value="Teknologi dan Inovasi">
                  Teknologi dan Inovasi
                </option>
                <option value="Kewirausahaan">Kewirausahaan</option>
                <option value="Pengabdian dan Sosial">
                  Pengabdian dan Sosial
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div
          className="filter-pill-group"
          style={{ padding: "0 24px 16px 24px" }}
        >
          {["Semua", "Menunggu", "Disetujui", "Ditolak"].map(
            (s) => (
              <button
                key={s}
                className={`pill-btn ${filter === s ? "active" : ""}`}
                onClick={() => setFilter(s)}
              >
                {s} (
                {s === "Semua"
                  ? items.length
                  : items.filter((i) => i.status === s).length}
                )
              </button>
            ),
          )}
        </div>

        <div className="table-wrap">
          <table className="submissions-table admin-table">
            <thead>
              <tr>
                <th>Mahasiswa</th>
                <th>Prestasi & Ajang</th>
                <th>Tingkat</th>
                <th>Dokumen & Foto</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: "#64748b",
                    }}
                  >
                    Tidak ada berkas yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                visible.map((item) => (
                  <tr key={item.id}>
                    <td className="cell-name">
                      <b>{item.student}</b>
                      <small>
                        NIM {item.nim} • {item.prodi || "FMIPA"}
                      </small>
                    </td>
                    <td className="cell-name">
                      <b>{item.title}</b>
                      <small>{item.category}</small>
                    </td>
                    <td className="cell-level">
                      <span className="mobile-cell-label">Tingkat:</span>
                      <span>{item.level}</span>
                    </td>
                    <td className="cell-file">
                      <span className="file-chip">
                        <Icon name="file" size={13} />
                        {item.document}
                      </span>
                    </td>
                    <td className="cell-date">
                      <span className="mobile-cell-label">Tanggal:</span>
                      <span>{item.date}</span>
                    </td>
                    <td className="cell-status">
                      <span
                        className={`badge ${getStatusBadgeClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="cell-action">
                      <button
                        className="detail-link"
                        onClick={() => setSelected(item)}
                      >
                        Tinjau & Validasi <Icon name="arrow" size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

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
                <span className="modal-header-badge">
                  <Icon name="check" size={14} />
                  PANEL VALIDASI RESMI FMIPA
                </span>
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

            {/* Modal Body - 2 Columns */}
            <div className="verification-modal-body">
              {/* Left Column: Dokumen & Bukti Foto */}
              <div className="verification-evidence-column">
                <h3 className="evidence-section-title">
                  <Icon name="file" size={16} />
                  Berkas & Bukti Lampiran
                </h3>

                {/* Card 1: Dokumen Sertifikat */}
                <div className="verification-cert-card">
                  <div className="cert-card-icon-box">
                    <Icon name="award" size={30} />
                  </div>
                  <div className="cert-card-info">
                    <span className="cert-type-tag">
                      Dokumen Sertifikat Utama
                    </span>
                    <strong className="cert-file-name">
                      {selected.document}
                    </strong>
                    <p className="cert-file-desc">
                      Format dokumen PDF resmi. Dilengkapi nomor verifikasi
                      panitia pelaksana ajang {selected.level}.
                    </p>
                    <div className="cert-action-row">
                      <span className="cert-status-badge">
                        <Icon name="check" size={12} /> Berkas PDF Valid
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Foto Penerima Prestasi */}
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
                    💡 Foto ini otomatis digunakan sebagai cover saat prestasi
                    ini diterbitkan menjadi Berita Prestasi di portal.
                  </p>
                </div>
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
                      Catatan / Alasan Verifikator untuk Mahasiswa
                    </label>
                    <textarea
                      id="admin-note-input"
                      className="validator-textarea"
                      placeholder={
                        selected.status === "Ditolak"
                          ? "Pengajuan ini telah ditolak."
                          : "Tuliskan catatan verifikasi atau alasan penolakan (catatan ini akan langsung tampil di akun mahasiswa)..."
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
                        : "Catatan ini akan tersimpan pada riwayat SKPI mahasiswa."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer - Hanya jika status Menunggu */}
            {selected.status === "Menunggu" && (
              <div className="verification-modal-footer">
                <button
                  type="button"
                  className="btn-modal-reject"
                  onClick={() => {
                    setConfirmRejectModal(selected)
                    setRejectReason(adminNote || "")
                  }}
                >
                  <Icon name="close" size={16} />
                  <span>Tolak Pengajuan</span>
                </button>

                <div className="modal-footer-right">
                  <button
                    type="button"
                    className="btn-modal-approve"
                    onClick={() => {
                      handleUpdateStatus(selected.id, "Disetujui", adminNote)
                      setSelected(null)
                      setToastMessage("Pengajuan prestasi berhasil disetujui!")
                    }}
                  >
                    <Icon name="check" size={16} />
                    <span>Setujui Prestasi</span>
                  </button>
                  <button
                    type="button"
                    className="btn-modal-approve-publish"
                    onClick={() => {
                      handleUpdateStatus(selected.id, "Disetujui", adminNote)
                      const approvedItem = {
                        ...selected,
                        status: "Disetujui" as const,
                        reviewNotes: adminNote,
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

      {/* MODAL KONFIRMASI TOLAK PRESTASI DENGAN BAR CATATAN */}
      {confirmRejectModal && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmRejectModal(null)}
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
                onClick={() => setConfirmRejectModal(null)}
                aria-label="Tutup"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const reason = rejectReason.trim()
                if (!reason) return
                handleUpdateStatus(confirmRejectModal.id, "Ditolak", reason)
                setToastMessage(
                  `Pengajuan prestasi "${confirmRejectModal.title}" telah ditolak dan catatan telah dikirim ke mahasiswa.`
                )
                setConfirmRejectModal(null)
                setSelected(null)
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
                  Pengajuan prestasi <b>"{confirmRejectModal.title}"</b> oleh{" "}
                  <b>{confirmRejectModal.student}</b> ({confirmRejectModal.nim}) akan ditolak. Catatan di bawah ini akan langsung tampil di akun mahasiswa pengaju.
                </p>

                <div style={{ marginBottom: "6px" }}>
                  <label
                    htmlFor="reject-verif-reason-input"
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
                    id="reject-verif-reason-input"
                    required
                    rows={4}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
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
                    💡 Catatan ini akan otomatis terbaca oleh mahasiswa di halaman portofolionya.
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

              <div className="admin-modal-fields-grid">
                <label className="col-span-2">
                  <span className="form-label-title">
                    Judul Berita Prestasi
                  </span>
                  <input
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Contoh: Mahasiswa FMIPA Raih Medali Emas..."
                  />
                </label>

                <label>
                  <span className="form-label-title">Kategori Berita</span>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value)}
                    className="category-filter-select"
                  >
                    <option value="Akademik dan Ilmiah">
                      Akademik dan Ilmiah
                    </option>
                    <option value="Olahraga">Olahraga</option>
                    <option value="Seni dan Budaya">Seni dan Budaya</option>
                    <option value="Teknologi dan Inovasi">
                      Teknologi dan Inovasi
                    </option>
                    <option value="Kewirausahaan">Kewirausahaan</option>
                    <option value="Pengabdian dan Sosial">
                      Pengabdian dan Sosial
                    </option>
                  </select>
                </label>

                <label>
                  <span className="form-label-title">Nama Penerima / Tim</span>
                  <input
                    value={newsModalItem.student}
                    readOnly
                    style={{ background: "#f8fafc" }}
                  />
                </label>

                <label className="col-span-2">
                  <span className="form-label-title">
                    Isi / Ringkasan Berita
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={newsDesc}
                    onChange={(e) => setNewsDesc(e.target.value)}
                    placeholder="Tuliskan ulasan capaian prestasi ini untuk dipublikasikan..."
                  />
                </label>
              </div>
            </div>

            <div className="admin-publish-modal-footer">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setNewsModalItem(null)}
              >
                Batal
              </button>
              <button type="submit" className="primary">
                <Icon name="upload" size={16} />
                <span>Terbitkan Berita Sekarang</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export default VerifikasiPrestasi
