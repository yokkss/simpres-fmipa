import React from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ReviewItem, AchievementStatus } from "../../types"

export interface DetailPrestasiProps {
  item: ReviewItem
  onBack?: () => void
  onEdit?: (item: ReviewItem) => void
}

export const DetailPrestasi: React.FC<DetailPrestasiProps> = ({
  item,
  onBack,
  onEdit,
}) => {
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
    <div className="detail-page-wrapper">
      <PageHeader
        eyebrow="DETAIL PRESTASI"
        title={item.title}
        description={`Informasi capaian ${item.student} (${item.nim}) - Program Studi ${item.prodi || "FMIPA"}`}
        action={
          onBack ? (
            <button className="secondary" onClick={onBack}>
              ← Kembali ke Daftar
            </button>
          ) : undefined
        }
      />

      {/* Status Alert Banner */}
      <div
        className="form-card-panel"
        style={{
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span className={`badge ${getStatusBadgeClass(item.status)}`}>
            {item.status}
          </span>
          <span style={{ fontSize: "14px", color: "var(--muted, #64748b)" }}>
            {item.status === "Disetujui" &&
              `Prestasi telah disahkan oleh tim validator. Menghasilkan +${item.skpiPoints || 30} poin SKPI.`}
            {item.status === "Menunggu" &&
              "Berkas sedang dalam antrean verifikasi oleh validator FMIPA."}
            {item.status === "Ditolak" &&
              (item.reviewNotes
                ? `Alasan Penolakan: ${item.reviewNotes}`
                : "Pengajuan tidak memenuhi ketentuan verifikasi FMIPA.")}
          </span>
        </div>
      </div>

      {/* Main 2-Col Layout */}
      <div className="submit-grid-layout">
        {/* Left Column: Data Detail */}
        <div className="submit-col-left">
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>01</span>
              <div>
                <h2>Informasi Lengkap Prestasi</h2>
                <p>Data rekam jejak dan detail pelaksanaan kompetisi.</p>
              </div>
            </div>

            <div className="form-fields-grid">
              <div className="col-span-2">
                <span className="form-label-title">Nama Prestasi</span>
                <p
                  style={{ fontWeight: 600, fontSize: "16px", margin: "4px 0" }}
                >
                  {item.title}
                </p>
              </div>

              <div>
                <span className="form-label-title">Kategori</span>
                <p style={{ margin: "4px 0" }}>{item.category}</p>
              </div>

              <div>
                <span className="form-label-title">Tingkat</span>
                <p style={{ margin: "4px 0" }}>{item.level}</p>
              </div>

              <div>
                <span className="form-label-title">Penyelenggara</span>
                <p style={{ margin: "4px 0" }}>
                  {item.organizer || "Kementerian / Lembaga Terkait"}
                </p>
              </div>

              <div>
                <span className="form-label-title">Tanggal Capaian</span>
                <p style={{ margin: "4px 0" }}>{item.date}</p>
              </div>

              <div>
                <span className="form-label-title">Poin SKPI</span>
                <p
                  style={{
                    margin: "4px 0",
                    fontWeight: 600,
                    color: "var(--primary, #2B5C92)",
                  }}
                >
                  {item.skpiPoints
                    ? `+${item.skpiPoints} Poin`
                    : "Belum ditentukan"}
                </p>
              </div>

              <div>
                <span className="form-label-title">Publikasi Berita</span>
                <p style={{ margin: "4px 0" }}>
                  {item.publishedAsNews
                    ? "Telah dipublikasikan di Berita"
                    : "Belum diterbitkan"}
                </p>
              </div>

              <div className="col-span-2">
                <span className="form-label-title">Deskripsi Capaian</span>
                <p
                  style={{
                    margin: "4px 0",
                    lineHeight: "1.6",
                    color: "var(--text, #334155)",
                  }}
                >
                  {item.description ||
                    "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana dalam mengharumkan nama almamater."}
                </p>
              </div>

              {item.quote && (
                <div className="col-span-2">
                  <span className="form-label-title">Kesan & Pesan</span>
                  <p
                    style={{
                      margin: "4px 0",
                      lineHeight: "1.6",
                      color: "var(--text, #334155)",
                      fontStyle: "italic",
                      background: "#f8fafc",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      borderLeft: "3px solid var(--primary, #2B5C92)",
                    }}
                  >
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Dokumen & Foto */}
        <div className="submit-col-right">
          {/* Dokumen Sertifikat */}
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>02</span>
              <div>
                <h2>Dokumen Sertifikat</h2>
                <p>Sertifikat resmi tanda bukti keabsahan prestasi.</p>
              </div>
            </div>

            <div className="verification-cert-card" style={{ padding: "16px" }}>
              <div className="cert-card-icon-box">
                <Icon name="award" size={28} />
              </div>
              <div className="cert-card-info">
                <span className="cert-type-tag">Dokumen Sertifikat Utama</span>
                <strong className="cert-file-name">{item.document}</strong>
                <p className="cert-file-desc">
                  Format dokumen PDF resmi terverifikasi panitia pelaksana.
                </p>
                <div style={{ marginTop: "12px" }}>
                  <button
                    className="secondary"
                    onClick={() => {
                      if (item.documentUrl) {
                        const w = window.open("")
                        if (w) {
                          if (item.documentUrl.startsWith("data:image/")) {
                            w.document.write(
                              `<img src="${item.documentUrl}" style="max-width:100%;height:auto;display:block;margin:auto;" />`,
                            )
                          } else {
                            w.location.href = item.documentUrl
                          }
                        }
                      } else {
                        alert(`Mengunduh dokumen: ${item.document}`)
                      }
                    }}
                  >
                    <Icon name="file" size={16} /> Buka / Unduh Sertifikat
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Foto Dokumentasi */}
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>03</span>
              <div>
                <h2>Foto Dokumentasi Penerima</h2>
                <p>Dokumentasi foto penerima penghargaan / piala.</p>
              </div>
            </div>

            {item.photo ? (
              <div className="photo-preview-box">
                <img
                  src={item.photo}
                  alt={item.title}
                  className="photo-preview-img"
                  style={{ maxHeight: "260px", objectFit: "cover" }}
                />
              </div>
            ) : (
              <div
                style={{
                  padding: "20px",
                  textAlign: "center",
                  color: "#64748b",
                }}
              >
                Foto dokumentasi tidak dilampirkan.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DetailPrestasi
