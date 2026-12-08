import { useEffect, useState } from "react"
import { evidenceBucket } from "../../services/achievementFiles"
import { supabase } from "../../services/supabase"

/** Loads the current submission photo (achievement_attachments, kind "photo") as an object URL. */
export function useAchievementPhoto(achievementId?: string, legacyPhoto?: string) {
  const [photo, setPhoto] = useState<string>()
  const [notice, setNotice] = useState("Memuat foto…")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setPhoto(undefined)
    setNotice("Memuat foto…")
    setLoading(true)
    let active = true
    let url: string | undefined
    const load = async () => {
      if (!achievementId || !supabase) {
        if (active) { setPhoto(legacyPhoto); setNotice("Belum ada foto pengajuan") }
        return
      }
      const { data: attachment, error } = await supabase.from("achievement_attachments")
        .select("storage_path").eq("achievement_id", achievementId)
        .eq("kind", "photo").eq("is_current", true).maybeSingle()
      if (error) throw error
      if (!active) return
      if (!attachment) {
        setPhoto(legacyPhoto)
        setNotice("Belum ada foto pengajuan")
        return
      }
      const result = await supabase.storage.from(evidenceBucket.photo).download(attachment.storage_path)
      if (result.error) throw result.error
      if (!active) return
      url = URL.createObjectURL(result.data)
      setPhoto(url)
    }
    void load()
      .catch(() => { if (active) setNotice("Foto belum dapat dimuat") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false; if (url) URL.revokeObjectURL(url) }
  }, [achievementId, legacyPhoto])

  return { photo, notice, loading, setPhoto, setNotice }
}

export function AchievementPhotoPreview({ achievementId, title, legacyPhoto }: {
  achievementId?: string
  title: string
  legacyPhoto?: string
}) {
  const { photo, notice, setPhoto, setNotice } = useAchievementPhoto(achievementId, legacyPhoto)

  return photo ? (
    <img src={photo} alt={`Foto pengajuan ${title}`} className="approved-news-img"
      onError={() => { setPhoto(undefined); setNotice("Foto belum dapat dimuat") }} />
  ) : <span className="approved-news-photo-notice" role="status">{notice}</span>
}
