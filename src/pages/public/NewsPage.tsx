import React, { useState, useRef, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { ArticleItem } from "../../types"
import NewsCard from "../../components/common/NewsCard"
import NewsDetailModal from "../../components/common/NewsDetailModal"

export interface NewsPageProps {
  items?: ArticleItem[]
}

const CATEGORIES = [
  "Semua",
  "Akademik dan Ilmiah",
  "Olahraga",
  "Seni dan Budaya",
  "Teknologi dan Inovasi",
  "Kewirausahaan",
  "Pengabdian dan Sosial",
]

const NEWS_PAGE_SIZE = 9

export const NewsPage: React.FC<NewsPageProps> = ({
  items = [],
}) => {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Semua")
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [selected, setSelected] = useState<ArticleItem | null>(null)
  const [visibleCount, setVisibleCount] = useState(NEWS_PAGE_SIZE)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setVisibleCount(NEWS_PAGE_SIZE)
  }, [search, selectedCategory])

  // Sync category from URL search params (e.g. from footer links)
  useEffect(() => {
    const kategoriParam = searchParams.get("kategori")
    if (kategoriParam) {
      const match = CATEGORIES.find(
        (c) => c.toLowerCase() === kategoriParam.toLowerCase(),
      )
      if (match) {
        setSelectedCategory(match)
      }
    }
  }, [searchParams])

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

  const filtered = items.filter((a) => {
    const matchesCategory =
      selectedCategory === "Semua" ||
      a.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase()) ||
      a.student.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">KABAR PRESTASI</span>
          <h1>Berita Prestasi</h1>
          <p>
            Cerita inspiratif dan pencapaian civitas akademika FMIPA Universitas
            Udayana.
          </p>
        </div>
      </div>

      {/* Main News Wrapper Container */}
      <div className="news-list-page bg-white rounded-3xl p-5 sm:p-7 border border-slate-100 shadow-[0_4px_25px_rgba(37,99,235,0.04)] mb-12">
        {/* Top Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-7">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto flex-1">
            {/* Search Input - Style Informasi Lomba */}
            <label className="relative flex-1 sm:max-w-md">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center">
                <Icon name="search" size={18} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berita prestasi..."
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

            {/* Category Dropdown - Style Informasi Lomba */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsCategoryOpen((prev) => !prev)}
                className={`w-full sm:w-auto inline-flex items-center justify-between gap-3 px-4 py-2.5 bg-white border rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs min-w-[200px] ${
                  selectedCategory !== "Semua"
                    ? "border-blue-500 text-blue-600 ring-2 ring-blue-500/10"
                    : "border-slate-200/90 text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              >
                <span className="truncate">
                  {selectedCategory === "Semua"
                    ? "Semua Kategori"
                    : selectedCategory}
                </span>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                    isCategoryOpen
                      ? "rotate-180 text-blue-600"
                      : "text-slate-400"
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
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.08)] border border-slate-200/90 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Pilih Kategori
                  </div>
                  <div className="space-y-0.5 max-h-72 overflow-y-auto">
                    {CATEGORIES.map((cat) => {
                      const isSelected = selectedCategory === cat
                      const label = cat === "Semua" ? "Semua Kategori" : cat
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat)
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
          <div className="flex items-center gap-3 text-xs text-slate-500 self-end sm:self-auto">
            <span>
              Menampilkan <b className="text-slate-800">{Math.min(visibleCount, filtered.length)}</b>{" "}
              dari {filtered.length} berita
            </span>
            {(search || selectedCategory !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setSelectedCategory("Semua")
                }}
                className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* 3-Column News Card Grid */}
        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.slice(0, visibleCount).map((item, idx) => (
                <NewsCard
                  key={item.title + idx}
                  item={item}
                  separateStudentDetails
                  onSelect={(selectedItem) => setSelected(selectedItem)}
                />
              ))}
            </div>
            {visibleCount < filtered.length && (
              <div className="flex justify-center mt-8">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setVisibleCount((count) => count + NEWS_PAGE_SIZE)}
                >
                  Muat lebih banyak
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <Icon name="search" size={28} />
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">
              {items.length === 0 ? "Belum ada berita prestasi" : "Tidak ada berita yang sesuai"}
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5">
              {items.length === 0 ? "Berita prestasi yang diterbitkan akan tampil di sini." : "Coba gunakan kata kunci pencarian yang lain atau pilih kategori Semua."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setSelectedCategory("Semua")
              }}
              className="px-4 py-2 bg-blue-50 text-blue-600 font-semibold text-xs rounded-xl hover:bg-blue-100 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* Modal Detail Berita */}
      <NewsDetailModal article={selected} onClose={() => setSelected(null)} />
    </>
  )
}

export default NewsPage
