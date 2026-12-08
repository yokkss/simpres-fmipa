export const defaultNewsCover = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85"

/** Profile photo of the student of a published news item, served by the news-photo function. */
export function publishedNewsStudentPhoto(id: string | null, available: boolean | null): string | undefined {
  const baseUrl = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "")
  return id && available && baseUrl ? `${baseUrl}/functions/v1/news-photo?kind=avatar&id=${encodeURIComponent(id)}` : undefined
}

export function publishedNewsCover(id: string | null, available: boolean | null, credit?: string | null) {
  const baseUrl = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "")
  if (id && available && baseUrl) {
    return {
      image: `${baseUrl}/functions/v1/news-photo?id=${encodeURIComponent(id)}`,
      credit: credit || "Dokumentasi mahasiswa",
    }
  }
  return { image: defaultNewsCover, credit: "Unsplash" }
}
