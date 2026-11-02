import React from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ReviewItem, AchievementStatus } from "../../types"
import { initialReviews } from "../../services/mockData"
import { useApp } from "../../context/AppContext"

export interface DashboardAdminProps {
  items?: ReviewItem[]
  onNavigate?: (tabOrPage: string) => void
  onReviewItem?: (item: ReviewItem) => void
}

export const DashboardAdmin: React.FC<DashboardAdminProps> = ({
  items = initialReviews,
  onNavigate,
  onReviewItem,
}) => {
  const { competitionSubmissions } = useApp()
  const pendingCompSubCount = competitionSubmissions.filter(
    (s) => s.status === "pending",
  ).length
  const pendingItems = items.filter((i) => i.status === "Menunggu")
  const approvedItems = items.filter((i) => i.status === "Disetujui")
  const rejectedItems = items.filter((i) => i.status === "Ditolak")
  const revisionItems = items.filter((i) => i.status === "Perlu Perbaikan")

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
    <div>
      <PageHeader
        eyebrow="PANEL ADMINISTRATOR FMIPA"
        title="Dashboard Administrator"
        description="Ringkasan verifikasi prestasi mahasiswa, antrean validasi, dan status publikasi portal SIMPRES FMIPA."
        action={
          <button
            className="primary"
            onClick={() => onNavigate?.("verifikasi")}
          >
            <Icon name="check" size={17} /> Buka Antrean Verifikasi
          </button>
        }
      />

      {/* KPI Stats Grid */}
      <div className="admin-verification-kpis" style={{ marginTop: "16px" }}>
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
            <strong className="kpi-value">{pendingItems.length}</strong>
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
            <strong className="kpi-value">{approvedItems.length}</strong>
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
              {rejectedItems.length + revisionItems.length}
            </strong>
            <span className="kpi-subtext">Tidak memenuhi syarat</span>
          </div>
        </div>
      </div>

      {/* Quick Access Actions */}
      <div
        className="form-card-panel"
        style={{
          marginTop: "24px",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          padding: "16px 20px",
        }}
      >
        <span
          style={{
            fontWeight: 600,
            color: "var(--navy-dark, #0f172a)",
            alignSelf: "center",
            marginRight: "8px",
          }}
        >
          Menu Cepat:
        </span>
        <button
          className="secondary"
          onClick={() => onNavigate?.("verifikasi")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <Icon name="check" size={15} /> Verifikasi Prestasi (
          {pendingItems.length})
        </button>
        <button
          className="secondary"
          onClick={() => onNavigate?.("pengajuan-lomba")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <Icon name="calendar" size={15} /> Pengajuan Lomba (
          {pendingCompSubCount})
        </button>
        <button
          className="secondary"
          onClick={() => onNavigate?.("manajemen-mahasiswa")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <Icon name="user" size={15} /> Manajemen Mahasiswa
        </button>
        <button
          className="secondary"
          onClick={() => onNavigate?.("statistik")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <Icon name="award" size={15} /> Statistik & Analitik
        </button>
        <button
          className="secondary"
          onClick={() => onNavigate?.("laporan")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <Icon name="file" size={15} /> Unduh Laporan Resmi
        </button>
      </div>

      {/* Antrean Pengajuan Terbaru */}
      <div className="dashboard-grid" style={{ marginTop: "24px" }}>
        <section className="card submissions" style={{ gridColumn: "1 / -1" }}>
          <div className="section-head">
            <div>
              <h2>
                Antrean Pengajuan Menunggu Tindakan ({pendingItems.length})
              </h2>
              <p>
                Periksa berkas mahasiswa untuk persetujuan poin SKPI dan berita
                prestasi.
              </p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate?.("verifikasi")}
            >
              Lihat Semua Antrean <Icon name="arrow" size={16} />
            </button>
          </div>

          <div className="table-wrap">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>Mahasiswa</th>
                  <th>Nama Prestasi</th>
                  <th>Tingkat</th>
                  <th>Tanggal Diajukan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pendingItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        padding: "32px",
                        color: "#64748b",
                      }}
                    >
                      Tidak ada pengajuan yang sedang menunggu verifikasi.
                    </td>
                  </tr>
                ) : (
                  pendingItems.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td className="cell-name">
                        <b>{item.student}</b>
                        <small>
                          {item.nim} • {item.prodi || "FMIPA"}
                        </small>
                      </td>
                      <td className="cell-level">
                        <span className="mobile-cell-label">Prestasi:</span>
                        <span>{item.title}</span>
                      </td>
                      <td className="cell-level">
                        <span className="mobile-cell-label">Tingkat:</span>
                        <span>{item.level}</span>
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
                          onClick={() =>
                            onReviewItem
                              ? onReviewItem(item)
                              : onNavigate?.("verifikasi")
                          }
                        >
                          Tinjau Berkas <Icon name="arrow" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardAdmin
