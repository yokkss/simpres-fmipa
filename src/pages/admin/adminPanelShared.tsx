import React from "react"
import { ReviewItem, CompetitionItem, ArticleItem } from "../../types"

export const PAGE_SIZE = 10

export const Pagination: React.FC<{ page: number; total: number; onChange: (page: number) => void }> = ({ page, total, onChange }) => {
  const pages = Math.ceil(total / PAGE_SIZE)
  if (pages <= 1) return null
  return (
    <nav aria-label="Pilih halaman" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "8px", padding: "20px" }}>
      {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
        <button key={number} type="button" className={number === page ? "primary" : "secondary"} aria-current={number === page ? "page" : undefined} onClick={() => onChange(number)}>
          {number}
        </button>
      ))}
    </nav>
  )
}

export interface AdminPanelProps {
  items: ReviewItem[]
  updateStatus: (
    id: number | string,
    status: ReviewItem["status"],
    notes?: string,
    skpiResult?: string,
  ) => Promise<void>
  competitions: CompetitionItem[]
  onAddCompetition: (item: CompetitionItem) => Promise<void>
  articles: ArticleItem[]
  onPublishNews: (item: ArticleItem, reviewId: number | string, photoAttachmentId: string | null) => Promise<void>
  initialTab?: "verification" | "competitionSubmissions" | "publishNews" | "publishCompetition" | "analytics" | "users"
}
