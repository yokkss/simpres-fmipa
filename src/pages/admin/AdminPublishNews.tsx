import React from "react"
import Icon from "../../components/ui/Icon"
import { AchievementPhotoPreview } from "../../components/common/AchievementPhotoPreview"
import { NewsCoverPicker } from "../../components/common/NewsCoverPicker"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { ACHIEVEMENT_CATEGORIES } from "../../types"
import { achievementParticipantNames } from "../../services/achievementParticipants"
import type { AdminPanelState } from "./useAdminPanel"

export const PublishNewsTab: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    items,
    articles,
    tab,
    openNewsPublishModal,
    approvedItems,
  } = ctx
  return (
    <>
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
                    <AchievementPhotoPreview achievementId={item.dbId} title={item.title} legacyPhoto={item.photo} />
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="badge-published-status">
                            <Icon name="check" size={15} /> Sudah Terbit di Berita
                          </span>
                          <button type="button" className="secondary" onClick={() => openNewsPublishModal(item)}>
                            Ganti Sampul
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="primary-publish-btn"
                          onClick={() => openNewsPublishModal(item)}
                        >
                          <Icon name="news" size={16} /> Publikasikan ke Berita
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
    </>
  )
}

export const PublishNewsModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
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
    newsError,
    newsAngkatan,
    setNewsAngkatan,
    newsAngkatanSource,
    handleNewsSubmit,
  } = ctx
  return (
    <>
      {/* MODAL PUBLIKASI BERITA PRESTASI */}
      {newsModalItem?.dbId && (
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
                  {newsModalItem.publishedAsNews ? "Ganti Sampul Berita" : "Terbitkan Berita Prestasi"}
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
              <NewsCoverPicker key={newsModalItem.dbId} achievementId={newsModalItem.dbId}
                published={!!newsModalItem.publishedAsNews} value={newsPhotoAttachmentId}
                onChange={setNewsPhotoAttachmentId} />

              {!newsModalItem.publishedAsNews && <div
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
                    options={ACHIEVEMENT_CATEGORIES}
                    value={newsCategory}
                    onChange={setNewsCategory}
                    placeholder="Pilih kategori berita"
                    required
                  />
                </label>

                <label>
                  <span className="form-label-title">Mahasiswa / Tim</span>
                  <textarea value={achievementParticipantNames(newsModalItem).join("\n")} rows={newsModalItem.participationType === "Kelompok" ? 4 : 1} disabled />
                </label>

                <label>
                  <span className="form-label-title">Angkatan <span className="req-star">*</span></span>
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    value={newsAngkatan}
                    onChange={(e) => setNewsAngkatan(e.target.value)}
                    readOnly={newsAngkatanSource !== "manual"}
                    placeholder={newsAngkatanSource === "loading" ? "Memuat angkatan mahasiswa…" : "Contoh: 2023"}
                  />
                  <small style={{ display: "block", marginTop: "6px", color: "#64748b" }}>
                    {newsAngkatanSource === "profile"
                      ? "Diambil otomatis dari profil mahasiswa yang mengajukan."
                      : newsAngkatanSource === "manual"
                        ? "Angkatan tidak ditemukan di profil mahasiswa. Isi secara manual."
                        : ""}
                  </small>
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
              </div>}
            </div>

            {newsError && <p role="alert" style={{ color: "#b91c1c", padding: "0 24px" }}>{newsError}</p>}
            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setNewsModalItem(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn-modal-approve-publish" disabled={savingNews || newsPhotoAttachmentId === undefined}>
                <Icon name="check" size={17} /> {savingNews ? "Menyimpan…" : newsModalItem.publishedAsNews ? "Simpan Sampul" : "Terbitkan Berita Sekarang"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export const PublishedArticlePreviewModal: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    previewPublishedArticle,
    setPreviewPublishedArticle,
  } = ctx
  return (
    <>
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
                    color: "#047857",
                    backgroundColor: "#ecfdf5",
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
    </>
  )
}
