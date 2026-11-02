import React, { useMemo, useState } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { StudentListItem } from "../../types"
import { mockStudentsList } from "../../services/mockData"

export interface ManajemenMahasiswaProps {
  students?: StudentListItem[]
  onSelectStudent?: (student: StudentListItem) => void
}

export const ManajemenMahasiswa: React.FC<ManajemenMahasiswaProps> = ({
  students = mockStudentsList,
  onSelectStudent,
}) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [prodiFilter, setProdiFilter] = useState("Semua Prodi")
  const [statusFilter, setStatusFilter] = useState("Semua Status")

  const prodiOptions = [
    "Semua Prodi",
    "Informatika",
    "Matematika",
    "Kimia",
    "Fisika",
    "Biologi",
    "Farmasi",
  ]

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchProdi =
        prodiFilter === "Semua Prodi" ? true : s.prodi === prodiFilter
      const matchStatus =
        statusFilter === "Semua Status" ? true : s.status === statusFilter
      const q = searchQuery.toLowerCase().trim()
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q) ||
        s.prodi.toLowerCase().includes(q)
      return matchProdi && matchStatus && matchSearch
    })
  }, [students, prodiFilter, statusFilter, searchQuery])

  const totalPoints = useMemo(() => {
    return students.reduce((acc, curr) => acc + curr.totalSkpi, 0)
  }, [students])

  const totalAchievements = useMemo(() => {
    return students.reduce((acc, curr) => acc + curr.achievementCount, 0)
  }, [students])

  return (
    <div className="admin-students-page">
      <PageHeader
        eyebrow="ADMINISTRASI KEMAHASISWAAN"
        title="Manajemen Mahasiswa Berprestasi"
        description="Basis data mahasiswa FMIPA Universitas Udayana, riwayat capaian sertifikat, dan akumulasi poin SKPI."
      />

      {/* KPI Stats */}
      <div className="admin-verification-kpis" style={{ marginTop: "16px" }}>
        <div className="admin-kpi-card">
          <div className="kpi-icon-wrap blue">
            <Icon name="user" size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Mahasiswa Terdata</span>
            <strong className="kpi-value">{students.length}</strong>
            <span className="kpi-subtext">Mahasiswa aktif berprestasi</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="kpi-icon-wrap green">
            <Icon name="award" size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Prestasi Dicatat</span>
            <strong className="kpi-value">{totalAchievements}</strong>
            <span className="kpi-subtext highlight-green">Seluruh bidang</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="kpi-icon-wrap yellow">
            <Icon name="sparkle" size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Akumulasi Poin SKPI</span>
            <strong className="kpi-value">{totalPoints}</strong>
            <span className="kpi-subtext highlight-yellow">
              Poin terverifikasi
            </span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="kpi-icon-wrap red">
            <Icon name="check" size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Rata-rata Capaian</span>
            <strong className="kpi-value">
              {students.length > 0
                ? (totalAchievements / students.length).toFixed(1)
                : "0"}
            </strong>
            <span className="kpi-subtext">Prestasi / mahasiswa</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="competitions-toolbar" style={{ margin: "20px 0" }}>
        <div className="search-bar">
          <Icon name="search" size={18} />
          <input
            placeholder="Cari nama, NIM, atau program studi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pill-group">
          {prodiOptions.map((p) => (
            <button
              key={p}
              className={`pill-btn ${prodiFilter === p ? "active" : ""}`}
              onClick={() => setProdiFilter(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Main Student Table */}
      <section className="card submissions">
        <div className="section-head">
          <div>
            <h2>Data Mahasiswa ({filteredStudents.length})</h2>
            <p>
              Daftar mahasiswa yang telah mengajukan dan memiliki data prestasi.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="submissions-table admin-table">
            <thead>
              <tr>
                <th>Mahasiswa & NIM</th>
                <th>Program Studi</th>
                <th>Angkatan</th>
                <th>Jumlah Prestasi</th>
                <th>Poin SKPI</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: "#64748b",
                    }}
                  >
                    Tidak ada data mahasiswa yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td className="cell-name">
                      <b>{s.name}</b>
                      <small>NIM: {s.nim}</small>
                    </td>
                    <td className="cell-level">
                      <span className="mobile-cell-label">Prodi:</span>
                      <span>{s.prodi}</span>
                    </td>
                    <td className="cell-date">
                      <span className="mobile-cell-label">Angkatan:</span>
                      <span>{s.angkatan}</span>
                    </td>
                    <td className="cell-skpi">
                      <span className="mobile-cell-label">Prestasi:</span>
                      <span
                        className="badge approved"
                        style={{ fontWeight: 600 }}
                      >
                        {s.achievementCount} Prestasi
                      </span>
                    </td>
                    <td className="cell-skpi">
                      <span className="mobile-cell-label">SKPI:</span>
                      <b style={{ color: "var(--primary, #2B5C92)" }}>
                        {s.totalSkpi} Poin
                      </b>
                    </td>
                    <td className="cell-status">
                      <span
                        className={`badge ${
                          s.status === "Aktif" ? "approved" : "pending"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="cell-action">
                      <button
                        className="detail-link"
                        onClick={() =>
                          onSelectStudent
                            ? onSelectStudent(s)
                            : alert(`Detail profil mahasiswa: ${s.name}`)
                        }
                      >
                        Portofolio <Icon name="arrow" size={14} />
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

export default ManajemenMahasiswa
