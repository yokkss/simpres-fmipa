import React, { useEffect, useState } from "react"
import { PosterInput } from "../../components/common/PosterInput"
import { uploadPoster } from "../../services/competitionPosters"
import { submissionPosterFile } from "../../services/submissionPosters"
import { SubmissionPosterCard } from "./SubmissionPosterCard"
import Icon from "../../components/ui/Icon"
import { PAGE_SIZE, Pagination } from "./adminPanelShared"
import type { AdminPanelState } from "./useAdminPanel"

export const CompetitionSubmissionsTab: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    items,
    competitionSubmissions,
    tab,
    filter,
    compSubSearch,
    setCompSubSearch,
    compSubFilter,
    setCompSubFilter,
    compSubCategory,
    setCompSubCategory,
    setSelectedCompSub,
    isCompSubCategoryOpen,
    setIsCompSubCategoryOpen,
    compSubDropdownRef,
    setCompetitionPage,
    visibleCompetitionSubmissions,
    currentCompetitionPage,
  } = ctx
  return (
    <>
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
    </>
  )
}

export const CompetitionSubmissionModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    items,
    setCompetitionError,
    selectedCompSub,
    setSelectedCompSub,
    setConfirmApproveModal,
    setConfirmRejectModal,
    rejectReason,
    setRejectReason,
  } = ctx
  return (
    <>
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

                {/* Poster / Pamflet dari Pengaju */}
                <SubmissionPosterCard path={selectedCompSub.posterPath} title={selectedCompSub.title} />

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
                    setCompetitionError("")
                    setRejectReason("")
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
                    onClick={() => { setCompetitionError(""); setConfirmApproveModal(selectedCompSub) }}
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
    </>
  )
}

export const ApproveCompetitionModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    approveCompetitionSubmission,
    setToastMessage,
    savingCompetition,
    setSavingCompetition,
    competitionError,
    setCompetitionError,
    setSelectedCompSub,
    confirmApproveModal,
    setConfirmApproveModal,
  } = ctx
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [posterNote, setPosterNote] = useState("")
  // Start each approval with the submitter's own poster, if they sent one.
  useEffect(() => {
    setPosterFile(null)
    setPosterNote("")
    const path = confirmApproveModal?.posterPath
    if (!path) return
    let active = true
    setPosterNote("Memuat poster dari pengaju…")
    submissionPosterFile(path)
      .then((file) => { if (active) { setPosterFile(file); setPosterNote("Memakai poster dari pengaju. Pilih file lain untuk menggantinya.") } })
      .catch(() => { if (active) setPosterNote("Poster pengaju belum dapat dimuat. Unggah poster secara manual.") })
    return () => { active = false }
  }, [confirmApproveModal?.id, confirmApproveModal?.posterPath])
  return (
    <>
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
              <div style={{ marginTop: "16px" }}>
                <label htmlFor="approve-competition-poster" style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#0f172a", marginBottom: "8px" }}>
                  Poster lomba <span style={{ color: "#b91c1c" }}>*</span>
                </label>
                <PosterInput id="approve-competition-poster" file={posterFile} onChange={setPosterFile} />
                {posterNote && <small role="status" style={{ display: "block", marginTop: "6px", color: "#475569" }}>{posterNote}</small>}
              </div>
              {competitionError && <p role="alert" style={{ color: "#b91c1c" }}>{competitionError}</p>}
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
                disabled={savingCompetition || !posterFile}
                onClick={async () => {
                  if (savingCompetition || !posterFile) return
                  setSavingCompetition(true)
                  setCompetitionError("")
                  try {
                    const posterPath = await uploadPoster(posterFile)
                    await approveCompetitionSubmission(confirmApproveModal.id, posterPath)
                    setToastMessage(
                      `Informasi lomba "${confirmApproveModal.title}" berhasil disetujui dan dipublikasikan ke portal Informasi Lomba!`,
                    )
                    setConfirmApproveModal(null)
                    setSelectedCompSub(null)
                    setTimeout(() => setToastMessage(null), 5000)
                  } catch (error) {
                    setCompetitionError(error instanceof Error ? error.message : "Pengajuan gagal dipublikasikan.")
                  } finally {
                    setSavingCompetition(false)
                  }
                }}
              >
                Ya, Setujui & Terbitkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export const RejectCompetitionModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    rejectCompetitionSubmission,
    setToastMessage,
    savingCompetition,
    setSavingCompetition,
    competitionError,
    setCompetitionError,
    setSelectedCompSub,
    confirmRejectModal,
    setConfirmRejectModal,
    rejectReason,
    setRejectReason,
  } = ctx
  return (
    <>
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
              onSubmit={async (e) => {
                e.preventDefault()
                if (!rejectReason.trim() || savingCompetition) return
                setSavingCompetition(true)
                setCompetitionError("")
                try {
                  await rejectCompetitionSubmission(confirmRejectModal.id, rejectReason.trim())
                } catch (error) {
                  setCompetitionError(error instanceof Error ? error.message : "Penolakan gagal disimpan.")
                  return
                } finally {
                  setSavingCompetition(false)
                }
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
                {competitionError && <p role="alert" className="form-message">{competitionError}</p>}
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
                  disabled={savingCompetition || !rejectReason.trim()}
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
                  {savingCompetition ? "Menyimpan…" : "Tolak Pengajuan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
