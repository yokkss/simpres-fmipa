import React from "react"
import Icon from "../../components/ui/Icon"
import { PosterInput } from "../../components/common/PosterInput"
import { CompetitionPosterButton } from "./CompetitionPosterButton"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { getCompetitionStatus } from "../../services/competitionDates"
import type { AdminPanelState } from "./useAdminPanel"

export const PublishCompetitionTab: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    tab,
    filter,
    setCompModalOpen,
    compSearchQuery,
    setCompSearchQuery,
    compCategoryFilter,
    setCompCategoryFilter,
    compStatusFilter,
    setCompStatusFilter,
    competitionNow,
    setPreviewCompItem,
    setCompetitionError,
    filteredCompetitions,
  } = ctx
  return (
    <>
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
            <button className="primary" onClick={() => { setCompetitionError(""); setCompModalOpen(true) }}>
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
                          <CompetitionPosterButton competition={c} />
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
    </>
  )
}

export const CompetitionFormModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    compPosterFile,
    setCompPosterFile,
    compModalOpen,
    setCompModalOpen,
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
    savingCompetition,
    competitionError,
    handleCompSubmit,
  } = ctx
  return (
    <>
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

                <div className="col-span-2">
                  <label htmlFor="new-competition-poster" className="form-label-title">
                    Poster Lomba <span className="req-star">*</span>
                  </label>
                  <PosterInput id="new-competition-poster" file={compPosterFile} onChange={setCompPosterFile} />
                </div>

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

            {competitionError && <p role="alert" style={{ color: "#b91c1c", padding: "0 24px" }}>{competitionError}</p>}
            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setCompModalOpen(false)}
              >
                Batal
              </button>
              <button type="submit" className="btn-modal-approve-publish" disabled={savingCompetition}>
                <Icon name="arrow" size={17} /> Publikasikan Informasi Lomba
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export const CompetitionPreviewModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    competitionNow,
    previewCompItem,
    setPreviewCompItem,
  } = ctx
  return (
    <>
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
    </>
  )
}
