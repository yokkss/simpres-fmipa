import React from "react"
import Icon from "../../components/ui/Icon"
import { AchievementFiles } from "../../components/common/AchievementFiles"
import { isAcademicCategory } from "../../services/achievementCategories"
import { useAchievementPhoto } from "../../components/common/AchievementPhotoPreview"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { ReviewItem, ACHIEVEMENT_CATEGORIES } from "../../types"
import { calculateSkpiPoints, SKPI_RESULTS } from "../../services/skpiPoints"
import { achievementParticipantNames } from "../../services/achievementParticipants"
import { PAGE_SIZE, Pagination } from "./adminPanelShared"
import type { AdminPanelState } from "./useAdminPanel"

export const VerificationTab: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    items,
    tab,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    setSelected,
    setAdminNote,
    openNewsPublishModal,
    searchQuery,
    setSearchQuery,
    setReviewPage,
    visible,
    currentReviewPage,
    reviewPageItems,
    studentPhotos,
  } = ctx
  return (
    <>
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
            <div className="verification-filter-toolbar achievement-filter-toolbar">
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
                  // Only shown when such items exist; no review action produces them yet.
                  ...(items.some((i) => i.status === "Perlu Perbaikan")
                    ? [{ label: "Perlu Perbaikan", count: items.filter((i) => i.status === "Perlu Perbaikan").length }]
                    : []),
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
                <div className="achievement-category-filter">
                  <label htmlFor="achievement-category-filter" className="sr-only">
                    Kategori Prestasi
                  </label>
                  <CustomDropdown
                    id="achievement-category-filter"
                    options={["Semua Kategori", ...ACHIEVEMENT_CATEGORIES]}
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                  />
                </div>

                  <button
                    className="reset-filters-btn"
                    disabled={filter === "Semua" && categoryFilter === "Semua Kategori" && !searchQuery}
                    onClick={() => {
                      setFilter("Semua")
                      setCategoryFilter("Semua Kategori")
                      setSearchQuery("")
                    }}
                  >
                    Reset Filter
                  </button>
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
                      {reviewPageItems.map((item, index) => (
                        <tr key={item.id} className="verification-item-row">
                          <td>{(currentReviewPage - 1) * PAGE_SIZE + index + 1}</td>
                          <td>
                            <div className="student-profile-cell">
                              <div className="student-avatar-wrap student-profile-avatar">
                                <span className="student-avatar-initials">
                                  {item.student
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")}
                                </span>
                                {item.studentId && studentPhotos[item.studentId] && (
                                  <img
                                    key={studentPhotos[item.studentId]}
                                    src={studentPhotos[item.studentId]}
                                    alt={`Foto profil ${item.student}`}
                                    className="student-table-photo"
                                    onError={(event) => { event.currentTarget.style.visibility = "hidden" }}
                                  />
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
                                isAcademicCategory(item.category)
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
    </>
  )
}

export const ReviewModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    items,
    selected,
    setSelected,
    savingReview,
    reviewError,
    setReviewError,
    adminNote,
    setAdminNote,
    reviewSkpiResult,
    setReviewSkpiResult,
    setConfirmRejectReviewModal,
    setReviewRejectReason,
    saveReview,
    setToastMessage,
    openNewsPublishModal,
  } = ctx
  const reviewPhoto = useAchievementPhoto(selected?.dbId, selected?.photo)
  return (
    <>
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
                        ? `Perkiraan bobot: ${calculateSkpiPoints(selected.level, reviewSkpiResult)} poin (${selected.level}).`
                        : "Pilih hasil yang sesuai. Tingkat yang tidak dikenali memerlukan pemeriksaan lebih lanjut."}
                    </p>
                    {selected.status === "Disetujui" && (
                      <button type="button" className="secondary" disabled={savingReview || calculateSkpiPoints(selected.level, reviewSkpiResult) === null} onClick={async () => {
                        if (!await saveReview(selected, "Disetujui")) return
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
                      Dosen Pembimbing
                    </small>
                    <span style={{ color: "#1e293b", fontSize: "12.5px", fontWeight: 600 }}>
                      {selected.supervisorName || "Belum diisi"}
                    </span>
                  </div>
                  <div>
                    <small className="block text-xs text-slate-500">Tipe Prestasi</small>
                    <span className="text-sm font-semibold">{selected.achievementType || "Belum diisi"}</span>
                  </div>
                  {selected.achievementType === "Prestasi PDDIKTI" && (
                    <>
                      <div>
                        <small className="block text-xs text-slate-500">Nomor Surat Tugas / SK</small>
                        <span className="text-sm font-semibold">{selected.assignmentLetterNumber || "Belum diisi"}</span>
                      </div>
                      <div>
                        <small className="block text-xs text-slate-500">Tanggal SK/ST</small>
                        <span className="text-sm font-semibold">{selected.assignmentLetterDate || "Belum diisi"}</span>
                      </div>
                    </>
                  )}
                  <div>
                    <small className="block text-xs text-slate-500">Tahun Ajaran</small>
                    <span className="text-sm font-semibold">{selected.academicYear || "Belum diisi"}</span>
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <small className="block text-xs text-slate-500">Kepesertaan</small>
                    <span className="text-sm font-semibold">{selected.participationType || "Belum diisi"}</span>
                    {selected.participationType === "Kelompok" && (
                      <ul className="mt-2 list-disc pl-5 text-sm">
                        {achievementParticipantNames(selected).map((name, index) => <li key={index}>{name}</li>)}
                      </ul>
                    )}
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
                    <AchievementFiles key={selected.id} item={selected} excludePhotos />
                  </div>
                </div>

                {/* Card 2: Foto Penerima Prestasi / Tim */}
                <div className="verification-photo-card">
                  <div className="photo-card-head">
                    <div className="photo-head-left">
                      <Icon name="user" size={16} />
                      <strong>Foto Penerima Prestasi / Tim</strong>
                    </div>
                    {reviewPhoto.photo && (
                      <span className="photo-attached-tag">
                        <Icon name="check" size={11} /> Terlampir
                      </span>
                    )}
                  </div>
                  <div className="photo-card-preview-area">
                    {reviewPhoto.photo ? (
                      <div className="photo-frame-container">
                        <img
                          src={reviewPhoto.photo}
                          alt={`Dokumentasi ${selected.student}`}
                          className="photo-actual-img"
                        />
                      </div>
                    ) : reviewPhoto.loading ? (
                      <div className="photo-empty-container">
                        <p role="status">Memuat foto…</p>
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
                    Foto dokumentasi bisa dipilih sebagai sampul setelah mahasiswa memberi izin publikasi.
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
                          Berkas sertifikat asli dan tidak terdapat manipulasi.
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

            {reviewError && <p role="alert" className="form-message" style={{ margin: "16px 24px", color: "#b91c1c" }}>{reviewError}</p>}
            {savingReview && <p role="status" style={{ margin: "16px 24px" }}>Menyimpan keputusan...</p>}

            {/* Modal Actions Footer - Hanya tampil bila status masih Menunggu */}
            {selected.status === "Menunggu" && (
              <div className="verification-modal-footer">
                <button
                  type="button"
                  className="btn-modal-reject"
                  disabled={savingReview}
                  onClick={() => {
                    setReviewError("")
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
                    disabled={savingReview || calculateSkpiPoints(selected.level, reviewSkpiResult) === null}
                    onClick={async () => {
                      if (!await saveReview(selected, "Disetujui", adminNote)) return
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
                    disabled={savingReview || calculateSkpiPoints(selected.level, reviewSkpiResult) === null}
                    onClick={async () => {
                      if (!await saveReview(selected, "Disetujui", adminNote)) return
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
    </>
  )
}

export const RejectReviewModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    setSelected,
    savingReview,
    reviewError,
    confirmRejectReviewModal,
    setConfirmRejectReviewModal,
    reviewRejectReason,
    setReviewRejectReason,
    saveReview,
    setToastMessage,
  } = ctx
  return (
    <>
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
              onSubmit={async (e) => {
                e.preventDefault()
                const reason = reviewRejectReason.trim()
                if (!reason || !await saveReview(confirmRejectReviewModal, "Ditolak", reason)) return
                setToastMessage(
                  `Pengajuan prestasi "${confirmRejectReviewModal.title}" telah ditolak dan catatan telah dikirim ke mahasiswa.`
                )
                setConfirmRejectReviewModal(null)
                setSelected(null)
                setReviewRejectReason("")
                setTimeout(() => setToastMessage(null), 5000)
              }}
            >
              {reviewError && <p role="alert" className="form-message" style={{ margin: "16px 24px", color: "#b91c1c" }}>{reviewError}</p>}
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
                  disabled={savingReview || !reviewRejectReason.trim()}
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
                  <Icon name="close" size={16} /> {savingReview ? "Menyimpan..." : "Tolak & Kirim Catatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
