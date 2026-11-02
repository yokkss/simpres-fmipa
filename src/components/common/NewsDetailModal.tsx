import React, { useState } from "react"
import { createPortal } from "react-dom"
import Icon from "../ui/Icon"
import { ArticleItem } from "../../types"
import { getStudentInitials, formatPhotoCredit } from "./NewsCard"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"

export interface NewsDetailModalProps {
  article: ArticleItem | null
  onClose: () => void
}

export const NewsDetailModal: React.FC<NewsDetailModalProps> = ({
  article,
  onClose,
}) => {
  const [copied, setCopied] = useState(false)

  useBodyScrollLock(Boolean(article))

  if (!article) return null

  const initials = getStudentInitials(article.student)
  const photoCredit = formatPhotoCredit(article.credit)

  const defaultQuote =
    article.quote ||
    "Dukungan dosen pembimbing dan rekan-rekan menjadi energi terbesar selama proses persiapan kompetisi. Semoga capaian ini dapat memotivasi mahasiswa lain untuk terus berprestasi."

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const modalContent = (
    <div
      className="detail-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-modal-title"
    >
      <button
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Tutup detail berita"
      />

      <section className="detail-panel max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl relative z-10 max-h-[92vh] flex flex-col border border-slate-100">
        {/* Floating Close Button */}
        <button
          type="button"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md text-white flex items-center justify-center transition-colors cursor-pointer"
          onClick={onClose}
          aria-label="Tutup"
        >
          <Icon name="close" size={18} />
        </button>

        {/* Scrollable Container with Photo at top */}
        <div className="overflow-y-auto flex-1">
          {/* Top Photo Banner */}
          <div className="relative h-60 sm:h-80 w-full overflow-hidden bg-slate-100">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            {/* Top-Left FMIPA Badge */}
            <span className="absolute top-4 left-4 bg-[#0f172a]/80 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase shadow-sm">
              FMIPA UNUD
            </span>
            {/* Bottom-Right Photo Credit Badge */}
            <span className="absolute bottom-3 right-3 bg-[#0f172a]/70 backdrop-blur-sm text-white text-[10px] font-normal px-2.5 py-1 rounded-md shadow-sm">
              {photoCredit}
            </span>
          </div>

          {/* Content Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Category & Level Badges */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="bg-blue-50 text-blue-600 border border-blue-100 text-xs font-bold px-3.5 py-1 rounded-full uppercase tracking-wide">
                {article.category}
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-medium px-3.5 py-1 rounded-full flex items-center gap-1.5">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                </svg>
                Tingkat {article.level}
              </span>
            </div>

            {/* Title */}
            <h1
              id="news-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug"
            >
              {article.title}
            </h1>

            {/* Student Profile Card */}
            <div className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 bg-white shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-base font-bold text-slate-900 leading-tight">
                  {article.student}
                </span>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mt-1 flex-wrap">
                  <span>{article.program}</span>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Icon
                      name="calendar"
                      size={13}
                      className="text-slate-400"
                    />
                    {article.date}
                  </span>
                </div>
              </div>
            </div>

            {/* Two Highlight Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Pencapaian Prestasi */}
              <div className="border border-blue-100 bg-[#f8fbff] rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                  </svg>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                    PENCAPAIAN PRESTASI
                  </span>
                  <span className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    {article.award}
                  </span>
                </div>
              </div>

              {/* Card 2: Ajang Kompetisi */}
              <div className="border border-blue-100 bg-[#f8fbff] rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                    AJANG KOMPETISI
                  </span>
                  <span className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    {article.event}
                  </span>
                </div>
              </div>
            </div>

            {/* Description Paragraph */}
            <div className="text-slate-700 text-sm sm:text-[15px] leading-relaxed">
              <p>{article.description}</p>
            </div>

            {/* Kesan & Refleksi Quote Callout */}
            <div className="relative bg-[#f8fbff] border border-blue-100/90 rounded-2xl p-5 sm:p-6 pl-6 sm:pl-7 overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600 rounded-l-2xl" />
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2.5 block">
                KESAN &amp; PESAN
              </span>
              <blockquote className="text-slate-800 text-sm sm:text-[15px] leading-relaxed mb-3">
                &ldquo;{defaultQuote}&rdquo;
              </blockquote>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                — Catatan Prestasi Mahasiswa FMIPA Universitas Udayana
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-white shrink-0">
          <button
            type="button"
            className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
            onClick={onClose}
          >
            Tutup Berita
          </button>
          <button
            type="button"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
            onClick={handleShare}
          >
            {copied ? (
              <>Tautan Disalin! ✓</>
            ) : (
              <>
                Bagikan Berita
                <span className="text-base leading-none">→</span>
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  )

  if (typeof document === "undefined") return null
  return createPortal(modalContent, document.body)
}

export default NewsDetailModal
