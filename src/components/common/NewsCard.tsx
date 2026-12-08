import React, { useState } from "react"
import { ArticleItem } from "../../types"
import { defaultNewsCover } from "../../services/newsCovers"

export interface NewsCardProps {
  item: ArticleItem
  onSelect?: (item: ArticleItem) => void
  separateStudentDetails?: boolean
}

export const getStudentInitials = (name: string): string => {
  if (!name) return "MA"
  const cleaned = name.replace(/&.*/, "").trim()
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return "MA"
}

export const formatPhotoCredit = (credit?: string): string => {
  if (!credit) return "Foto: Humas FMIPA / Unsplash"
  return credit.startsWith("Foto:") ? credit : `Foto: ${credit}`
}

/** Student profile photo, falling back to initials when there is none or it fails to load. */
export const StudentAvatar: React.FC<{ name: string; photo?: string; className: string }> = ({ name, photo, className }) => {
  const [failed, setFailed] = useState("")
  if (photo && failed !== photo) {
    return (
      <img
        src={photo}
        alt={`Foto profil ${name}`}
        loading="lazy"
        onError={() => setFailed(photo)}
        className={`${className} object-cover bg-slate-100`}
      />
    )
  }
  return (
    <div className={`${className} bg-blue-600 text-white font-bold flex items-center justify-center`}>
      {getStudentInitials(name)}
    </div>
  )
}

export const NewsCard: React.FC<NewsCardProps> = ({ item, onSelect, separateStudentDetails = false }) => {
  const [failedImage, setFailedImage] = useState("")
  const useDefault = failedImage === item.image
  const photoCredit = formatPhotoCredit(useDefault ? "Unsplash" : item.credit)

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-xl hover:border-blue-200 transition-all duration-200 overflow-hidden flex flex-col h-full">
      {/* Image Container with Badges */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        <img
          src={useDefault ? defaultNewsCover : item.image}
          onError={() => setFailedImage(item.image)}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {/* Top-Left Badge */}
        <span className="absolute top-3 left-3 bg-[#0f172a]/80 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase shadow-sm">
          FMIPA UNUD
        </span>
        {/* Bottom-Right Photo Credit Badge */}
        <span className="absolute bottom-2.5 right-2.5 bg-[#0f172a]/70 backdrop-blur-sm text-white text-[10px] font-normal px-2.5 py-1 rounded-md shadow-sm">
          {photoCredit}
        </span>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Category Badge */}
        <span className="inline-block self-start bg-blue-50 text-blue-600 text-[11px] font-bold tracking-wide px-3 py-0.5 rounded-full mb-3 border border-blue-100/70 uppercase">
          {item.category}
        </span>

        {/* Title */}
        <h2
          onClick={() => onSelect?.(item)}
          className="text-slate-900 font-bold text-[15px] sm:text-[16px] leading-snug mb-3 hover:text-blue-600 transition-colors cursor-pointer line-clamp-2"
        >
          {item.title}
        </h2>

        {/* Student Profile Row */}
        {/* Fixed height so every card lines up; long group names are clamped (full list in the popup). */}
        <div className="news-student-row flex items-start gap-3 mb-3">
          <StudentAvatar name={item.student} photo={item.studentPhoto} className="w-10 h-10 rounded-full text-xs shrink-0 shadow-sm" />
          <div className="flex flex-col min-w-0">
            <span title={item.student} className="news-student-name text-sm font-bold text-slate-800 leading-snug break-words line-clamp-2">
              {item.student}
            </span>
            {(separateStudentDetails ? item.program.split(" • ") : [item.program]).map((detail, index) => (
              <span key={index} className="news-student-detail text-xs text-slate-500 leading-tight mt-0.5 truncate">
                {detail}
              </span>
            ))}
          </div>
        </div>

        {/* Excerpt / Description */}
        <p className="text-[13px] text-slate-600 leading-relaxed mb-4 flex-1 line-clamp-3">
          {item.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs pt-1 mt-auto">
          <span className="news-card-date text-slate-400 font-normal">{item.date}</span>
          <button
            type="button"
            onClick={() => onSelect?.(item)}
            className="text-blue-600 hover:text-blue-700 font-semibold text-xs inline-flex items-center gap-1 group/btn cursor-pointer transition-colors"
          >
            Baca selengkapnya
            <span className="transition-transform group-hover/btn:translate-x-1">
              →
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}

export default NewsCard
