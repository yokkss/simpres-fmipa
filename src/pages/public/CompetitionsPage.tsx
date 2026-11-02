import React, { useState, useMemo, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { CompetitionItem } from "../../types"
import { initialCompetitions } from "../../services/mockData"
import { PageHeader } from "../../components/common/PageHeader"
import { CompetitionDetailModal } from "../../components/common/CompetitionDetailModal"
import { ROUTES } from "../../routes/paths"

export interface CompetitionsPageProps {
  items?: CompetitionItem[]
}

const COMPETITION_CATEGORIES = ["Semua", "Akademik", "Non Akademik"]

export const CompetitionsPage: React.FC<CompetitionsPageProps> = ({
  items = initialCompetitions,
}) => {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("Semua")
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [selected, setSelected] = useState<CompetitionItem | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsCategoryOpen(false)
      }
    }
    if (isCategoryOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isCategoryOpen])

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCategoryOpen) {
        setIsCategoryOpen(false)
      }
    }
    if (isCategoryOpen) {
      document.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isCategoryOpen])

  const filtered = useMemo(() => {
    return items.filter((c) => {
      const matchSearch =
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.organizer.toLowerCase().includes(search.toLowerCase()) ||
        (c.description &&
          c.description.toLowerCase().includes(search.toLowerCase()))

      if (!matchSearch) return false

      if (filter === "Semua") return true

      const categoryLower = (c.category || "").toLowerCase()
      const titleLower = (c.title || "").toLowerCase()

      const isNonAcademic =
        categoryLower.includes("non") ||
        categoryLower.includes("olahraga") ||
        categoryLower.includes("seni") ||
        categoryLower.includes("budaya") ||
        categoryLower.includes("kewirausahaan") ||
        titleLower.includes("olahraga") ||
        titleLower.includes("seni") ||
        titleLower.includes("business")

      if (filter === "Non Akademik") {
        return isNonAcademic
      }

      if (filter === "Akademik") {
        return !isNonAcademic
      }

      return c.category === filter
    })
  }, [items, search, filter])

  return (
    <>
      <PageHeader
        eyebrow="PELUANG KOMPETISI"
        title="Informasi Lomba"
        description="Temukan kompetisi terbaik untuk mengembangkan potensi akademik dan risetmu."
        action={
          <button
            type="button"
            className="primary"
            onClick={() => navigate(ROUTES.SUBMIT_COMPETITION)}
          >
            <Icon name="plus" size={17} /> Ajukan Informasi Lomba
          </button>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto flex-1">
          {/* Search Input */}
          <label className="relative flex-1 sm:max-w-md">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center">
              <Icon name="search" size={18} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kompetisi..."
              className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full cursor-pointer"
                title="Hapus pencarian"
              >
                <Icon name="close" size={14} />
              </button>
            )}
          </label>

          {/* Category Dropdown Filter - Style Berita Prestasi */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              className={`w-full sm:w-auto inline-flex items-center justify-between gap-3 px-4 py-2.5 bg-white border rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs min-w-[190px] ${
                filter !== "Semua"
                  ? "border-blue-500 text-blue-600 ring-2 ring-blue-500/10"
                  : "border-slate-200/90 text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              }`}
            >
              <span className="truncate">
                {filter === "Semua" ? "Semua Kategori" : filter}
              </span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                  isCategoryOpen ? "rotate-180 text-blue-600" : "text-slate-400"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {isCategoryOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.08)] border border-slate-200/90 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Kategori Lomba
                </div>
                <div className="space-y-0.5">
                  {COMPETITION_CATEGORIES.map((cat) => {
                    const isSelected = filter === cat
                    const label = cat === "Semua" ? "Semua Kategori" : cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setFilter(cat)
                          setIsCategoryOpen(false)
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 text-blue-600 font-semibold"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span>{label}</span>
                        {isSelected && (
                          <span className="text-blue-600">
                            <Icon name="check" size={15} />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Count & Reset */}
        <div className="flex items-center gap-3 text-xs text-slate-500 self-end sm:self-auto shrink-0">
          <span>
            Menampilkan <b className="text-slate-800">{filtered.length}</b>{" "}
            kompetisi
          </span>
          {(search || filter !== "Semua") && (
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setFilter("Semua")
              }}
              className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="competition-grid listing">
        {filtered.map((c, i) => {
          const isNonAcademic = (c.category || "").toLowerCase().includes("non")
          const categoryClass = isNonAcademic ? "non-akademik" : "akademik"
          return (
            <div className={`competition-card ${categoryClass}`} key={c.title + i}>
              <div className={`competition-visual ${categoryClass}`}>
                <span>OPEN</span>
                <Icon
                  name={i % 3 === 0 ? "file" : i % 3 === 1 ? "grid" : "award"}
                  size={36}
                />
              </div>
              <div className="competition-content">
                <span className="category">{c.category}</span>
                <h3>{c.title}</h3>
                <p>{c.organizer}</p>
                <div className="deadline">
                  <Icon name="clock" size={16} />
                  <div>
                    <small>Batas pendaftaran</small>
                    <b>{c.deadline}</b>
                  </div>
                </div>
                <button className="primary" onClick={() => setSelected(c)}>
                  Lihat Detail <Icon name="arrow" size={16} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal Detail Kompetisi */}
      <CompetitionDetailModal
        competition={selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

export default CompetitionsPage
