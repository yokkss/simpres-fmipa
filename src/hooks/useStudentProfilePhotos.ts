import { useEffect, useState } from "react"
import { supabase } from "../services/supabase"

export function useStudentProfilePhotos(studentIds: string[]) {
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const idsKey = JSON.stringify([...new Set(studentIds)].sort())

  useEffect(() => {
    setPhotos({})
    if (!supabase) return
    const bucket = supabase.storage.from("student-profile-photos")
    const ids: string[] = JSON.parse(idsKey)
    let cancelled = false
    let generation = 0
    let urls: string[] = []

    const refresh = async () => {
      const request = ++generation
      const results = await Promise.all(ids.map(async (id) => {
        try {
          const { data, error } = await bucket.download(`${id}/avatar`)
          return { id, blob: error ? null : data }
        } catch {
          return { id, blob: null }
        }
      }))
      if (cancelled || request !== generation) return
      const next: Record<string, string> = {}
      for (const { id, blob } of results) {
        if (blob) next[id] = URL.createObjectURL(blob)
      }
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls = Object.values(next)
      setPhotos(next)
    }

    void refresh()
    window.addEventListener("focus", refresh)
    window.addEventListener("online", refresh)
    return () => {
      cancelled = true
      window.removeEventListener("focus", refresh)
      window.removeEventListener("online", refresh)
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [idsKey])

  return photos
}
