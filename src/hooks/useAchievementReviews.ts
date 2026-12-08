import { useEffect, useState } from "react"
import type { CurrentUser, ReviewItem } from "../types"
import { supabase } from "../services/supabase"
import { fetchAchievementReviews } from "../services/achievementReviews"

export function useAchievementReviews(user: CurrentUser | null, authReady: boolean) {
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [reviewsSyncError, setReviewsSyncError] = useState("")

  useEffect(() => {
    setReviews([])
    setReviewsSyncError("")
    if (!authReady || !user || !supabase) return
    const client = supabase
    let cancelled = false
    let running = false
    let pending = false
    let fingerprint: string | undefined

    // Serialize refreshes so an older response cannot overwrite a newer decision.
    const refresh = async (force = false) => {
      if (cancelled) return
      if (running) { pending = true; return }
      running = true
      try {
        let query = client.from("achievements").select("id,updated_at")
          .neq("status", "draft").order("id")
        if (user.role !== "admin") query = query.eq("student_id", user.id)
        const { data, error } = await query
        if (error) throw error
        const nextFingerprint = JSON.stringify(data)
        if (force || nextFingerprint !== fingerprint) {
          const rows = await fetchAchievementReviews(user)
          if (!cancelled) {
            setReviews(rows)
            fingerprint = nextFingerprint
          }
        }
        if (!cancelled) setReviewsSyncError("")
      } catch {
        if (!cancelled) setReviewsSyncError("Status belum dapat disinkronkan. Periksa koneksi; pembaruan akan dicoba otomatis.")
      } finally {
        running = false
        if (pending && !cancelled) { pending = false; void refresh(true) }
      }
    }

    const channel = client.channel(`achievement-reviews:${user.id}`)
      .on("postgres_changes", {
        event: "*", schema: "public", table: "achievements",
        ...(user.role !== "admin" ? { filter: `student_id=eq.${user.id}` } : {}),
      }, () => { void refresh(true) })
      .subscribe((status) => { if (status === "SUBSCRIBED") void refresh(true) })
    void refresh(true)

    // Lightweight fallback for missed realtime events; focus, reconnect and
    // tab-visible events below refresh immediately.
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh()
    }, 60000)
    const resume = () => {
      if (document.visibilityState === "visible") void refresh(true)
    }
    window.addEventListener("focus", resume)
    window.addEventListener("online", resume)
    document.addEventListener("visibilitychange", resume)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener("focus", resume)
      window.removeEventListener("online", resume)
      document.removeEventListener("visibilitychange", resume)
      void client.removeChannel(channel)
    }
  }, [authReady, user?.id, user?.role, user?.name, user?.nim, user?.prodi])

  return { reviews, setReviews, reviewsSyncError }
}
