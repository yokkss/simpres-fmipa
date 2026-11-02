import React, { useMemo, useState } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ReviewItem, AchievementStatus } from "../../types"
import { initialReviews } from "../../services/mockData"

export interface DaftarPrestasiProps {
  items?: ReviewItem[]
  onViewDetail?: (item: ReviewItem) => void
  onAddNew?: () => void
}

export const DaftarPrestasi: React.FC<DaftarPrestasiProps> = ({
  items = initialReviews,
  onViewDetail,
  onAddNew,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>("Semua")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchStatus =
        statusFilter === "Semua" ? true : item.status === statusFilter
      const q = searchQuery.toLowerCase().trim()
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        (item.organizer && item.organizer.toLowerCase().includes(q))
      return matchStatus && matchSearch
    })
  }, [items, statusFilter, searchQuery])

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

  const statusCounts = useMemo(() => {
    return {
      all: items.length,
      approved: items.filter((i) => i.status === "Disetujui").length,
      pending: items.filter((i) => i.status === "Menunggu").length,
      rejected: items.filter((i) => i.status === "Ditolak").length,
    }
  }, [items])

  return (
    <div className="submissions-page-wrapper">
      <PageHeader
        eyebrow="REKAM JEJAK PRESTASI"
        title="Daftar Prestasi Mahasiswa"
        description="Kelola dan pantau seluruh status pengajuan prestasi akademik maupun non-akademik di lingkungan FMIPA."
        action={
          onAddNew ? (
            <button className="primary" onClick={onAddNew}>
              <Icon name="plus" size={17} /> Ajukan Prestasi
            </button>
          ) : undefined
        }
      />

      {/* Filter & Search Bar */}
      <div className="competitions-toolbar" style={{ marginBottom: "20px" }}>
        <div className="search-bar">
          <Icon name="search" size={18} />
          <input
            placeholder="Cari prestasi, tingkat, atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pill-group">
          {[
            { id: "Semua", label: `Semua (${statusCounts.all})` },
            { id: "Disetujui", label: `Disetujui (${statusCounts.approved})` },
            { id: "Menunggu", label: `Menunggu (${statusCounts.pending})` },
            { id: "Ditolak", label: `Ditolak (${statusCounts.rejected})` },
          ].map((f) => (
            <button
              key={f.id}
              className={`pill-btn ${statusFilter === f.id ? "active" : ""}`}
              onClick={() => setStatusFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Card */}
      <section className="card submissions">
        <div className="section-head">
          <div>
            <h2>Data Pengajuan ({filteredItems.length})</h2>
            <p>
              Daftar prestasi yang tersimpan dalam sistem informasi SIMPRES.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="submissions-table">
            <thead>
              <tr>
                <th>Nama Prestasi</th>
                <th>Kategori</th>
                <th>Tingkat</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Poin SKPI</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: "center", padding: "40px" }}
                  >
                    <div style={{ color: "var(--muted, #64748b)" }}>
                      Tidak ada prestasi yang cocok dengan kriteria
                      pencarian/filter.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="cell-name">
                      <b>{item.title}</b>
                      {item.organizer && <small>{item.organizer}</small>}
                    </td>
                    <td className="cell-category">
                      <span className="mobile-cell-label">Kategori:</span>
                      <span>{item.category}</span>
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
                    <td className="cell-skpi">
                      <span className="mobile-cell-label">SKPI:</span>
                      <b>{item.skpiPoints ? `+${item.skpiPoints}` : "-"}</b>
                    </td>
                    <td className="cell-action">
                      <button
                        className="detail-link"
                        onClick={() =>
                          onViewDetail
                            ? onViewDetail(item)
                            : alert(`Detail prestasi: ${item.title}`)
                        }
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
    </div>
  )
}

export default DaftarPrestasi
