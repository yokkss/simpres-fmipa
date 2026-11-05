import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ROUTES } from "../../routes/paths"

export const NotFoundPage: React.FC<{ forbidden?: boolean }> = ({ forbidden = false }) => {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = forbidden ? "Akses Ditolak" : "404"
    return () => {
      document.title = "SIMPRES FMIPA • Universitas Udayana"
    }
  }, [forbidden])

  return (
    <section className="relative w-full min-h-[calc(100vh-140px)] flex items-center justify-center bg-transparent overflow-hidden px-4 py-16 sm:py-24">
      {/* Angka Raksasa 404 Layar Penuh di Latar Belakang (Sesuai Referensi Gambar) */}
      {!forbidden && <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <span className="not-found-giant-num text-[200px] sm:text-[320px] md:text-[440px] lg:text-[540px] xl:text-[620px] font-black tracking-tighter leading-none opacity-95">
          404
        </span>
      </div>}

      {/* Konten Terpusat di Bagian Depan */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto px-4">
        {/* Judul Halaman */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-slate-900 tracking-tight mb-3 sm:mb-4">
          {forbidden ? "Akses Ditolak" : "Oops! Halaman Tidak Ditemukan"}
        </h1>

        {/* Deskripsi */}
        <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed max-w-md mx-auto mb-6 sm:mb-8 font-normal">
          {forbidden
            ? "Halaman ini hanya dapat diakses oleh administrator SIMPRES FMIPA."
            : "Maaf, halaman yang kamu cari tidak ditemukan. Periksa kembali alamat yang dimasukkan atau kembali ke halaman utama."}
        </p>

        {/* Satu Button Tunggal Sesuai Gambar Referensi (Pill Gelap Tanpa Border Biru) */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#0b1329] hover:bg-slate-800 text-white font-medium text-xs sm:text-sm shadow-md shadow-slate-900/15 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    </section>
  )
}

export default NotFoundPage
