import React from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"

export const StatistikPrestasi: React.FC = () => {
  const uploads7Days = [14, 22, 18, 31, 27, 38, 41]
  const maxUpload = Math.max(...uploads7Days)
  const visitors7Days = [
    "1.420",
    "1.840",
    "1.690",
    "2.310",
    "2.150",
    "2.680",
    "2.730",
  ]

  return (
    <div className="admin-analytics-page">
      <PageHeader
        eyebrow="STATISTIK & ANALITIK FMIPA"
        title="Statistik Capaian & Trafik Portal"
        description="Analisis sebaran prestasi mahasiswa berdasarkan program studi, skala kejuaraan, dan tren pengajuan berkas."
      />

      {/* Top Analytics Stats */}
      <div className="analytics-stats">
        <div>
          <span className="analytics-icon blue">
            <Icon name="user" />
          </span>
          <div>
            <small>Total Pengunjung Website</small>
            <strong>14.820</strong>
            <p className="trend up">
              ↑ 15,4% <span>bulan ini</span>
            </p>
          </div>
        </div>
        <div>
          <span className="analytics-icon gold">
            <Icon name="grid" />
          </span>
          <div>
            <small>Pengunjung Unik (Hari Ini)</small>
            <strong>4.820</strong>
            <p className="trend up">
              ↑ 8,2% <span>hari ini</span>
            </p>
          </div>
        </div>
        <div>
          <span className="analytics-icon green">
            <Icon name="upload" />
          </span>
          <div>
            <small>Pengajuan 7 Hari Terakhir</small>
            <strong>191</strong>
            <p className="trend up">
              ↑ 22,6% <span>minggu ini</span>
            </p>
          </div>
        </div>
        <div>
          <span className="analytics-icon purple">
            <Icon name="check" />
          </span>
          <div>
            <small>Rasio Persetujuan SKPI</small>
            <strong>88,5%</strong>
            <p className="trend up">162 disetujui</p>
          </div>
        </div>
      </div>

      <div className="analytics-main-grid">
        {/* Analisis 7 Hari Terakhir */}
        <section className="card chart-card">
          <div className="section-head">
            <div>
              <h2>Analisis 7 Hari Terakhir: Pengajuan Prestasi</h2>
              <p>
                Tren jumlah sertifikat prestasi yang diajukan mahasiswa per hari
                beserta estimasi trafik pengunjung.
              </p>
            </div>
            <span
              style={{ fontSize: "12px", color: "#2B5C92", fontWeight: 700 }}
            >
              Total 191 pengajuan (7 hari)
            </span>
          </div>

          <div className="bar-chart-enhanced">
            {uploads7Days.map((value, index) => (
              <div className="bar-column-enhanced" key={index}>
                <span className="bar-value-badge">{value}</span>
                <div className="bar-track">
                  <span style={{ height: `${(value / maxUpload) * 100}%` }} />
                </div>
                <b>
                  {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][index]}
                </b>
                <small className="visitor-sub">
                  {visitors7Days[index]} hits
                </small>
              </div>
            ))}
          </div>
        </section>

        {/* Sumber Kunjungan */}
        <section className="card traffic-card">
          <div className="section-head">
            <div>
              <h2>Saluran Sumber Pengunjung</h2>
              <p>Distribusi rujukan pengguna portal SIMPRES.</p>
            </div>
          </div>
          <div className="donut-row">
            <div className="donut">
              <div className="donut-center-info">
                <b>14.820</b>
                <small>Total Kunjungan</small>
              </div>
            </div>
            <div className="traffic-legend">
              <p>
                <i className="navy" />
                Portal SIMAK UNUD <b>45%</b>
              </p>
              <p>
                <i className="blue" />
                Akses Langsung <b>32%</b>
              </p>
              <p>
                <i className="gold" />
                Media Sosial Mahasiswa <b>16%</b>
              </p>
              <p>
                <i className="gray" />
                Kemahasiswaan FMIPA <b>7%</b>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Distribusi per Program Studi & Tingkat Prestasi */}
      <div className="analytics-prodi-grid">
        {/* Card 1: Distribusi per Program Studi */}
        <section className="card prodi-distribution-card">
          <div className="section-head">
            <div>
              <span className="analytics-section-tag">
                <Icon name="grid" size={13} />
                FAKULTAS MIPA
              </span>
              <h2>Distribusi Prestasi per Program Studi</h2>
              <p>
                Kontribusi capaian prestasi terverifikasi dari 6 prodi di
                lingkungan FMIPA.
              </p>
            </div>
            <span className="prodi-total-stat-pill">
              Total <b>191</b> Prestasi
            </span>
          </div>

          <div className="prodi-stats-list-modern">
            {[
              {
                prodi: "Informatika",
                count: 62,
                percent: 32,
                color: "blue",
                grad: "linear-gradient(90deg, #60a5fa 0%, #2B5C92 100%)",
              },
              {
                prodi: "Farmasi",
                count: 41,
                percent: 21,
                color: "emerald",
                grad: "linear-gradient(90deg, #34d399 0%, #059669 100%)",
              },
              {
                prodi: "Matematika",
                count: 35,
                percent: 18,
                color: "amber",
                grad: "linear-gradient(90deg, #fbbf24 0%, #d97706 100%)",
              },
              {
                prodi: "Kimia",
                count: 24,
                percent: 13,
                color: "purple",
                grad: "linear-gradient(90deg, #a78bfa 0%, #7c3aed 100%)",
              },
              {
                prodi: "Biologi",
                count: 17,
                percent: 9,
                color: "teal",
                grad: "linear-gradient(90deg, #2dd4bf 0%, #0d9488 100%)",
              },
              {
                prodi: "Fisika",
                count: 12,
                percent: 7,
                color: "rose",
                grad: "linear-gradient(90deg, #f43f5e 0%, #e11d48 100%)",
              },
            ].map((p, idx) => (
              <div className="prodi-stat-item-row" key={p.prodi}>
                <div className="prodi-item-header">
                  <div className="prodi-name-box">
                    <span className={`prodi-dot ${p.color}`} />
                    <span className="prodi-rank-num">#{idx + 1}</span>
                    <b className="prodi-title">{p.prodi}</b>
                  </div>
                  <div className="prodi-metrics-box">
                    <span className="prodi-count-badge">
                      <b>{p.count}</b> prestasi
                    </span>
                    <span className="prodi-percent-badge">{p.percent}%</span>
                  </div>
                </div>
                <div className="prodi-track-container">
                  <div
                    className="prodi-track-fill"
                    style={{
                      width: `${Math.round((p.count / 75) * 100)}%`,
                      background: p.grad,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Card 2: Tingkat & Rasio Kategori Prestasi */}
        <section className="card level-category-card">
          <div className="section-head">
            <div>
              <span className="analytics-section-tag">
                <Icon name="award" size={13} />
                SKALA & KATEGORI
              </span>
              <h2>Tingkat & Kategori Prestasi</h2>
              <p>
                Sebaran capaian berdasarkan skala kompetisi dan bidang ajang.
              </p>
            </div>
          </div>

          {/* 4 Skala Tingkat Tiles */}
          <div className="level-tiles-grid">
            <div className="level-tile-card">
              <div className="tile-top-row">
                <span className="tile-eyebrow">INTERNASIONAL</span>
                <span className="tile-share-pill">18%</span>
              </div>
              <b className="tile-value">34 Prestasi</b>
              <div className="tile-mini-track">
                <div
                  className="tile-mini-fill"
                  style={{ width: "18%", background: "#6366f1" }}
                />
              </div>
              <span className="tile-note">Ajang Dunia & Global</span>
            </div>

            <div className="level-tile-card highlight">
              <div className="tile-top-row">
                <span className="tile-eyebrow highlight-blue">
                  NASIONAL (DOMINAN)
                </span>
                <span className="tile-share-pill highlight-blue">58%</span>
              </div>
              <b className="tile-value highlight-blue">111 Prestasi</b>
              <div className="tile-mini-track">
                <div
                  className="tile-mini-fill"
                  style={{ width: "58%", background: "#2B5C92" }}
                />
              </div>
              <span className="tile-note">Puspresnas, Kemdikbud, dll</span>
            </div>

            <div className="level-tile-card">
              <div className="tile-top-row">
                <span className="tile-eyebrow">REGIONAL / WILAYAH</span>
                <span className="tile-share-pill">16%</span>
              </div>
              <b className="tile-value">31 Prestasi</b>
              <div className="tile-mini-track">
                <div
                  className="tile-mini-fill"
                  style={{ width: "16%", background: "#0ea5e9" }}
                />
              </div>
              <span className="tile-note">Bali & Nusa Tenggara</span>
            </div>

            <div className="level-tile-card">
              <div className="tile-top-row">
                <span className="tile-eyebrow">UNIVERSITAS</span>
                <span className="tile-share-pill">8%</span>
              </div>
              <b className="tile-value">15 Prestasi</b>
              <div className="tile-mini-track">
                <div
                  className="tile-mini-fill"
                  style={{ width: "8%", background: "#64748b" }}
                />
              </div>
              <span className="tile-note">Internal Civitas UNUD</span>
            </div>
          </div>

          {/* Rasio Kategori Prestasi Showcase */}
          <div className="category-ratio-showcase">
            <div className="ratio-showcase-head">
              <b className="ratio-title">Rasio Kategori Prestasi</b>
              <span className="ratio-subtitle">
                Perbandingan Akumulasi Capaian
              </span>
            </div>

            {/* Segmented Dual Bar */}
            <div className="ratio-segmented-bar">
              <div
                className="ratio-segment academic"
                style={{ width: "68%" }}
                title="Akademik: 68%"
              />
              <div
                className="ratio-segment non-academic"
                style={{ width: "32%" }}
                title="Non-akademik: 32%"
              />
            </div>

            {/* 2 Detailed Breakdown Cards */}
            <div className="ratio-breakdown-grid">
              <div className="ratio-item-pill academic">
                <div className="ratio-item-top">
                  <span className="ratio-pill-indicator academic" />
                  <b>Akademik (68%)</b>
                </div>
                <strong className="ratio-count">130 Prestasi</strong>
                <small className="ratio-desc">
                  Sains, Riset, Teknologi & PKM
                </small>
              </div>

              <div className="ratio-item-pill non-academic">
                <div className="ratio-item-top">
                  <span className="ratio-pill-indicator non-academic" />
                  <b>Non-akademik (32%)</b>
                </div>
                <strong className="ratio-count">61 Prestasi</strong>
                <small className="ratio-desc">
                  Olahraga, Seni, Budaya & Minat
                </small>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default StatistikPrestasi
