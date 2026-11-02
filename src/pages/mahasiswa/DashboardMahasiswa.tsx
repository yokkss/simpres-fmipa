import React from "react"
import Icon from "../../components/ui/Icon"
import { ReviewItem } from "../../types"
import { initialReviews } from "../../services/mockData"

export interface DashboardMahasiswaProps {
  onNavigate?: (page: string) => void
  reviews?: ReviewItem[]
  newSubmission?: boolean
}

export const DashboardMahasiswa: React.FC<DashboardMahasiswaProps> = ({
  onNavigate,
  reviews = initialReviews,
  newSubmission = false,
}) => {
  const stats = [
    {
      label: "Total Prestasi",
      value: newSubmission ? 9 : 8,
      icon: "award" as const,
      tone: "navy",
      note: "Seluruh pengajuan",
    },
    {
      label: "Menunggu Verifikasi",
      value: newSubmission ? 3 : 2,
      icon: "clock" as const,
      tone: "yellow",
      note: "Sedang diproses",
    },
    {
      label: "Prestasi Disetujui",
      value: 5,
      icon: "check" as const,
      tone: "green",
      note: "Telah terverifikasi",
    },
    {
      label: "Pengajuan Ditolak",
      value: 0,
      icon: "close" as const,
      tone: "red",
      note: "Periksa catatan admin",
    },
  ]

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PORTAL MAHASISWA</span>
          <h1>Dashboard Mahasiswa</h1>
          <p>
            Pantau status verifikasi berkas dan ringkasan capaian akademikmu.
          </p>
        </div>
      </div>

      {/* Student Stats */}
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

      {/* Submissions & Quick Actions Grid */}
      <div className="dashboard-grid" style={{ marginTop: "24px" }}>
        <section className="card submissions">
          <div className="section-head">
            <div>
              <h2>Pengajuan Prestasi Terbaru</h2>
              <p>Pantau status verifikasi dan tanggapan admin FMIPA.</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate?.("portfolio")}
            >
              Lihat semua <Icon name="arrow" size={16} />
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
                {newSubmission && (
                  <tr>
                    <td className="cell-name">
                      <b>Pengajuan Prestasi Baru</b>
                      <small>Kompetisi mahasiswa</small>
                    </td>
                    <td className="cell-level">
                      <span className="mobile-cell-label">Tingkat:</span>
                      <span>Nasional</span>
                    </td>
                    <td className="cell-date">
                      <span className="mobile-cell-label">Tanggal:</span>
                      <span>Hari ini</span>
                    </td>
                    <td className="cell-status">
                      <span className="badge pending">Menunggu Verifikasi</span>
                    </td>
                    <td className="cell-action">
                      <button
                        className="detail-link"
                        onClick={() => onNavigate?.("portfolio")}
                      >
                        Lihat Detail <Icon name="arrow" size={14} />
                      </button>
                    </td>
                  </tr>
                )}
                {reviews.slice(0, 4).map((item) => (
                  <tr key={item.id}>
                    <td className="cell-name">
                      <b>{item.title}</b>
                      <small>{item.category}</small>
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
                        className={`badge ${
                          item.status === "Disetujui"
                            ? "approved"
                            : item.status === "Ditolak"
                              ? "rejected"
                              : "pending"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="cell-action">
                      <button
                        className="detail-link"
                        onClick={() => onNavigate?.("portfolio")}
                      >
                        Lihat Detail <Icon name="arrow" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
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
              icon: "plus" as const,
              title: "Ajukan Prestasi Baru",
              desc: "Unggah dokumen pencapaianmu",
              page: "submit",
            },
            {
              icon: "award" as const,
              title: "Portofolio Saya",
              desc: "Periksa data & unduh ringkasan",
              page: "portfolio",
            },
            {
              icon: "calendar" as const,
              title: "Jelajahi Informasi Lomba",
              desc: "Peluang kompetisi & riset",
              page: "competitions",
            },
          ].map((a) => (
            <button
              className="quick-item"
              key={a.title}
              onClick={() => onNavigate?.(a.page)}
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
    </div>
  )
}

export default DashboardMahasiswa
