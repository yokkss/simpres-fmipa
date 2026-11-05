import React, { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { useApp } from "../../context/AppContext"
import { ROUTES } from "../../routes/paths"
import { getCompetitionStatus } from "../../services/competitionDates"
import { useCompetitionClock } from "../../hooks/useCompetitionClock"

export const StatistikPage: React.FC = () => {
  const navigate = useNavigate()
  const { reviews, competitionsList, articlesList } = useApp()
  const competitionNow = useCompetitionClock(competitionsList)

  // Prestasi yang telah terverifikasi dan disetujui validator
  const verifiedAchievements = useMemo(() => {
    return reviews.filter((r) => r.status === "Disetujui")
  }, [reviews])

  // Total mahasiswa unik yang memiliki prestasi terverifikasi
  const uniqueStudentsCount = useMemo(() => {
    const studentsSet = new Set(
      verifiedAchievements.map((r) => r.nim || r.student),
    )
    return studentsSet.size
  }, [verifiedAchievements])

  // Distribusi Berdasarkan Kategori (Akademik vs Non-Akademik)
  const categoryStats = useMemo(() => {
    const akademik = verifiedAchievements.filter((r) => {
      const c = (r.category || "").toLowerCase()
      return (
        c === "akademik" ||
        c.includes("akademik") ||
        c.includes("ilmiah") ||
        c.includes("teknologi")
      )
    }).length
    const nonAkademik = Math.max(0, verifiedAchievements.length - akademik)
    const total = verifiedAchievements.length || 1

    return {
      akademik,
      nonAkademik,
      pctAkademik: Math.round((akademik / total) * 100),
      pctNonAkademik: Math.round((nonAkademik / total) * 100),
    }
  }, [verifiedAchievements])

  // Distribusi Berdasarkan Tingkat Kompetisi
  const levelStats = useMemo(() => {
    const counts: Record<string, number> = {
      Internasional: 0,
      Nasional: 0,
      Regional: 0,
      Universitas: 0,
    }

    verifiedAchievements.forEach((r) => {
      const lvl = (r.level || "").toLowerCase()
      if (lvl.includes("internasional")) {
        counts["Internasional"] += 1
      } else if (lvl.includes("nasional")) {
        counts["Nasional"] += 1
      } else if (
        lvl.includes("provinsi") ||
        lvl.includes("wilayah") ||
        lvl.includes("regional")
      ) {
        counts["Regional"] += 1
      } else {
        counts["Universitas"] += 1
      }
    })

    return counts
  }, [verifiedAchievements])

  // Distribusi Berdasarkan Program Studi di Lingkungan FMIPA
  const prodiStats = useMemo(() => {
    const defaultProdis = [
      "Informatika",
      "Matematika",
      "Kimia",
      "Fisika",
      "Biologi",
      "Farmasi",
    ]

    const counts: Record<string, number> = {}
    defaultProdis.forEach((p) => (counts[p] = 0))

    verifiedAchievements.forEach((r) => {
      const p = r.prodi || "Informatika"
      counts[p] = (counts[p] || 0) + 1
    })

    const maxCount = Math.max(...Object.values(counts), 1)

    return {
      list: Object.entries(counts).map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / maxCount) * 100),
      })),
      maxCount,
    }
  }, [verifiedAchievements])

  return (
    <div className="analytics-public-page">
      <PageHeader
        eyebrow="DATA & ANALITIK PUBLIK"
        title="Statistik SIMPRES FMIPA"
        description="Transparansi data capaian prestasi mahasiswa, rekapitulasi kejuaraan terverifikasi, dan sebaran produktivitas kompetisi di lingkungan Fakultas MIPA Universitas Udayana."
      />

      {/* 4 Kartu KPI Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Prestasi Terverifikasi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4 transition-all hover:shadow-md hover:border-blue-200">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
            <Icon name="award" size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Prestasi Terverifikasi
            </span>
            <strong className="text-2xl font-extrabold text-slate-900 leading-tight block">
              {verifiedAchievements.length}
            </strong>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
              ✓ Telah disahkan validator
            </span>
          </div>
        </div>

        {/* Total Mahasiswa Berprestasi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4 transition-all hover:shadow-md hover:border-amber-200">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
            <Icon name="user" size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Mahasiswa Berprestasi
            </span>
            <strong className="text-2xl font-extrabold text-slate-900 leading-tight block">
              {uniqueStudentsCount}
            </strong>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
              Civitas akademika aktif FMIPA
            </span>
          </div>
        </div>

        {/* Informasi Lomba Aktif */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4 transition-all hover:shadow-md hover:border-emerald-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
            <Icon name="calendar" size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Informasi Lomba Terbit
            </span>
            <strong className="text-2xl font-extrabold text-slate-900 leading-tight block">
              {competitionsList.filter((item) => getCompetitionStatus(item, competitionNow) === "active").length}
            </strong>
            <span className="text-[11px] text-blue-600 font-semibold block mt-0.5">
              Peluang kompetisi terbuka
            </span>
          </div>
        </div>

        {/* Berita Prestasi Diterbitkan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4 transition-all hover:shadow-md hover:border-purple-200">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
            <Icon name="news" size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Artikel Apresiasi Juara
            </span>
            <strong className="text-2xl font-extrabold text-slate-900 leading-tight block">
              {articlesList.length}
            </strong>
            <span className="text-[11px] text-purple-600 font-semibold block mt-0.5">
              Publikasi kabar inspiratif
            </span>
          </div>
        </div>
      </div>

      {/* Grid Grafik & Visualisasi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Distribusi Berdasarkan Kategori Prestasi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Distribusi Kategori Prestasi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan capaian kejuaraan bidang akademik dan non-akademik.
              </p>
            </div>
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Icon name="grid" size={17} />
            </span>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                  Prestasi Bidang Akademik
                </span>
                <span className="text-blue-700 font-mono">
                  {categoryStats.akademik} Prestasi ({categoryStats.pctAkademik}
                  %)
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${categoryStats.pctAkademik}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Prestasi Non-Akademik (Seni & Olahraga)
                </span>
                <span className="text-amber-700 font-mono">
                  {categoryStats.nonAkademik} Prestasi (
                  {categoryStats.pctNonAkademik}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${categoryStats.pctNonAkademik}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-semibold block">
                Akademik
              </span>
              <strong className="text-lg text-slate-800 font-bold">
                {categoryStats.akademik}
              </strong>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-semibold block">
                Non-Akademik
              </span>
              <strong className="text-lg text-slate-800 font-bold">
                {categoryStats.nonAkademik}
              </strong>
            </div>
          </div>
        </div>

        {/* Distribusi Berdasarkan Skala / Tingkat Kompetisi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Skala Tingkat Kompetisi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sebaran jangkauan prestasi dari tingkat lokal hingga
                internasional.
              </p>
            </div>
            <span className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Icon name="award" size={17} />
            </span>
          </div>

          <div className="space-y-4">
            {Object.entries(levelStats).map(([lvl, count]) => {
              const maxLvl = Math.max(...Object.values(levelStats), 1)
              const pct = Math.round((count / maxLvl) * 100)
              const colorClass =
                lvl === "Internasional"
                  ? "bg-purple-600 text-purple-700"
                  : lvl === "Nasional"
                    ? "bg-blue-600 text-blue-700"
                    : lvl === "Regional"
                      ? "bg-emerald-600 text-emerald-700"
                      : "bg-slate-600 text-slate-700"

              return (
                <div key={lvl}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Tingkat {lvl}</span>
                    <b className="font-mono text-slate-900">
                      {count} Kejuaraan
                    </b>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass.split(" ")[0]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-blue-800 flex items-center gap-2">
            <Icon name="sparkle" size={15} />
            <span>
              Prestasi tingkat <b>Nasional & Internasional</b> mendapatkan bobot
              SKPI utama di SIMPRES FMIPA.
            </span>
          </div>
        </div>
      </div>

      {/* Sebaran Prestasi Program Studi FMIPA */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs mb-8">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Sebaran Prestasi Berdasarkan Program Studi FMIPA
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Produktivitas kejuaraan terverifikasi dari setiap jurusan di
              lingkungan Fakultas MIPA Universitas Udayana.
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
            6 Program Studi
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prodiStats.list.map((item) => (
            <div
              key={item.name}
              className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-blue-200 hover:shadow-xs transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">
                  {item.name}
                </span>
                <span className="font-mono font-extrabold text-blue-700 text-base">
                  {item.count}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(item.pct, 8)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 mt-1.5 block">
                {item.count > 0
                  ? "Kejuaraan terverifikasi"
                  : "Belum ada catatan prestasi"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Showcase Capaian Prestasi Terbaru Publik */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs mb-8">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Koleksi Prestasi Terkini yang Telah Disahkan
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar capaian publik mahasiswa FMIPA yang telah melalui proses
              validasi validator fakultas.
            </p>
          </div>
          <button
            type="button"
            className="secondary text-xs py-1.5 px-3"
            onClick={() => navigate(ROUTES.NEWS)}
          >
            Baca Berita Lengkap →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {verifiedAchievements.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/70">
                    {item.category} • Tingkat {item.level}
                  </span>
                  <small className="text-[10px] text-slate-400">
                    {item.date}
                  </small>
                </div>
                <h4 className="font-bold text-slate-900 text-sm line-clamp-2 mb-1.5">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 font-medium mb-1">
                  <b>{item.student}</b>
                </p>
                <p className="text-[11px] text-slate-500">
                  Program Studi {item.prodi || "FMIPA"}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  ✓ Terverifikasi
                </span>
                <span className="text-slate-400">
                  {item.organizer
                    ? item.organizer.slice(0, 24)
                    : "Penyelenggara Resmi"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Info Banner Kebijakan Data */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
        <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
          <Icon name="check" size={14} />
        </div>
        <div>
          <strong className="text-slate-800 block mb-0.5">
            Transparansi & Keamanan Data SIMPRES
          </strong>
          <p className="leading-relaxed text-[11px] text-slate-500">
            Seluruh data statistik disinkronisasikan langsung dari data
            verifikasi resmi Fakultas Matematika dan Ilmu Pengetahuan Alam
            Universitas Udayana. Informasi data pribadi mahasiswa seperti nomor
            kontak dan email pengaju dirahasiakan sesuai standar perlindungan
            data akademik.
          </p>
        </div>
      </div>
    </div>
  )
}

export default StatistikPage
