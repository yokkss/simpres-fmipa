import React, { useMemo, useState } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ReviewItem } from "../../types"
import { initialReviews } from "../../services/mockData"

export interface LaporanPrestasiProps {
  items?: ReviewItem[]
}

export const LaporanPrestasi: React.FC<LaporanPrestasiProps> = ({
  items = initialReviews,
}) => {
  const [prodiFilter, setProdiFilter] = useState("Semua Prodi")
  const [levelFilter, setLevelFilter] = useState("Semua Tingkat")

  const approvedItems = useMemo(() => {
    return items.filter((i) => {
      const isApproved = i.status === "Disetujui"
      const matchProdi =
        prodiFilter === "Semua Prodi" ? true : i.prodi === prodiFilter
      const matchLevel =
        levelFilter === "Semua Tingkat" ? true : i.level === levelFilter
      return isApproved && matchProdi && matchLevel
    })
  }, [items, prodiFilter, levelFilter])

  const totalPoints = useMemo(() => {
    return approvedItems.reduce((acc, curr) => acc + (curr.skpiPoints || 30), 0)
  }, [approvedItems])

  const handlePrint = () => {
    window.print()
  }

  const handleExport = (format: string) => {
    alert(
      `Mengekspor laporan prestasi mahasiswa FMIPA dalam format ${format}...`,
    )
  }

  return (
    <div className="admin-reports-page">
      <PageHeader
        eyebrow="LAPORAN & AKREDITASI"
        title="Laporan Prestasi & Rekapitulasi SKPI"
        description="Cetak rekapitulasi capaian prestasi mahasiswa FMIPA untuk keperluan akreditasi, evaluasi kinerja, dan laporan dekanat."
        action={
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className="secondary"
              onClick={() => handleExport("Excel (.xlsx)")}
            >
              <Icon name="file" size={16} /> Export Excel
            </button>
            <button className="primary" onClick={handlePrint}>
              <Icon name="award" size={16} /> Cetak Laporan Resmi
            </button>
          </div>
        }
      />

      {/* Filter Toolbar */}
      <div className="competitions-toolbar" style={{ margin: "20px 0" }}>
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600, color: "#334155" }}>
            Filter Laporan:
          </span>
          <select
            value={prodiFilter}
            onChange={(e) => setProdiFilter(e.target.value)}
            className="category-filter-select"
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
            }}
          >
            <option value="Semua Prodi">Semua Program Studi</option>
            <option value="Informatika">Informatika</option>
            <option value="Matematika">Matematika</option>
            <option value="Kimia">Kimia</option>
            <option value="Fisika">Fisika</option>
            <option value="Biologi">Biologi</option>
            <option value="Farmasi">Farmasi</option>
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="category-filter-select"
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
            }}
          >
            <option value="Semua Tingkat">Semua Tingkat Kejuaraan</option>
            <option value="Internasional">Internasional</option>
            <option value="Nasional">Nasional</option>
            <option value="Regional">Regional</option>
            <option value="Universitas">Universitas</option>
          </select>
        </div>
      </div>

      {/* Official Report Document Container */}
      <div
        className="form-card-panel"
        style={{
          background: "#ffffff",
          padding: "36px",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        }}
      >
        {/* Kop Surat Dokumen Resmi */}
        <div
          style={{
            textAlign: "center",
            borderBottom: "2px solid #0f172a",
            paddingBottom: "20px",
            marginBottom: "24px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              letterSpacing: "1.5px",
              fontWeight: 700,
              color: "#64748b",
            }}
          >
            KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI
          </span>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "#0f172a",
              margin: "4px 0",
            }}
          >
            UNIVERSITAS UDAYANA • FAKULTAS MATEMATIKA DAN ILMU PENGETAHUAN ALAM
          </h2>
          <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>
            Kampus Bukit Jimbaran, Badung - Bali | Surel: fmipa@unud.ac.id |
            Laman: fmipa.unud.ac.id
          </p>
        </div>

        {/* Judul Laporan */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <h3
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#1e293b",
              margin: "0 0 6px 0",
            }}
          >
            REKAPITULASI PRESTASI MAHASISWA & POIN SKPI
          </h3>
          <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
            Periode Tahun Akademik 2025/2026 • Status: Terverifikasi Validator
          </p>
        </div>

        {/* Ringkasan Angka */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
            padding: "16px",
            background: "#f8fafc",
            borderRadius: "10px",
          }}
        >
          <div>
            <small style={{ color: "#64748b", fontSize: "12px" }}>
              Prestasi Terverifikasi
            </small>
            <div
              style={{ fontSize: "20px", fontWeight: 700, color: "#0f172a" }}
            >
              {approvedItems.length} Capaian
            </div>
          </div>
          <div>
            <small style={{ color: "#64748b", fontSize: "12px" }}>
              Akumulasi Poin SKPI
            </small>
            <div
              style={{ fontSize: "20px", fontWeight: 700, color: "#2B5C92" }}
            >
              {totalPoints} Poin
            </div>
          </div>
          <div>
            <small style={{ color: "#64748b", fontSize: "12px" }}>
              Program Studi
            </small>
            <div
              style={{ fontSize: "20px", fontWeight: 700, color: "#0f172a" }}
            >
              {prodiFilter}
            </div>
          </div>
          <div>
            <small style={{ color: "#64748b", fontSize: "12px" }}>
              Tingkat
            </small>
            <div
              style={{ fontSize: "20px", fontWeight: 700, color: "#059669" }}
            >
              {levelFilter}
            </div>
          </div>
        </div>

        {/* Tabel Data Rekapitulasi */}
        <div className="table-wrap">
          <table
            className="submissions-table admin-table"
            style={{ width: "100%" }}
          >
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={{ width: "40px" }}>No</th>
                <th>Nama Mahasiswa / NIM</th>
                <th>Program Studi</th>
                <th>Nama Prestasi & Kegiatan</th>
                <th>Tingkat</th>
                <th>Tanggal</th>
                <th>Poin SKPI</th>
              </tr>
            </thead>
            <tbody>
              {approvedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "32px",
                      color: "#64748b",
                    }}
                  >
                    Tidak ada data prestasi terverifikasi pada filter ini.
                  </td>
                </tr>
              ) : (
                approvedItems.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>
                      <b>{item.student}</b>
                      <small style={{ display: "block", color: "#64748b" }}>
                        {item.nim}
                      </small>
                    </td>
                    <td>{item.prodi || "Informatika"}</td>
                    <td>
                      <b>{item.title}</b>
                      {item.organizer && (
                        <small style={{ display: "block", color: "#64748b" }}>
                          {item.organizer}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className="badge approved">{item.level}</span>
                    </td>
                    <td>{item.date}</td>
                    <td>
                      <b style={{ color: "#2B5C92" }}>
                        +{item.skpiPoints || 35}
                      </b>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Tanda Tangan Pengesahan */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "40px",
            paddingTop: "20px",
          }}
        >
          <div style={{ textAlign: "center", minWidth: "220px" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
              Bukit Jimbaran, 13 Oktober 2026
            </p>
            <p
              style={{
                margin: "4px 0 60px 0",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              Wakil Dekan Bidang Kemahasiswaan & Informasi
            </p>
            <b
              style={{
                display: "block",
                fontSize: "14px",
                textDecoration: "underline",
              }}
            >
              Dr. I Wayan Santiyasa, M.Si.
            </b>
            <span style={{ fontSize: "12px", color: "#64748b" }}>
              NIP. 19740512 199903 1 002
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LaporanPrestasi
