import { useEffect, useState } from "react"
import { evidenceBucket } from "../../services/achievementFiles"
import { defaultNewsCover } from "../../services/newsCovers"
import { supabase } from "../../services/supabase"

type Photo = { id: string; storage_path: string }

interface Props {
  achievementId: string
  published: boolean
  value: string | null | undefined
  onChange: (attachmentId: string | null) => void
}

export function NewsCoverPicker({ achievementId, published, value, onChange }: Props) {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<string>()

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let active = true
    const load = async () => {
      const [attachment, consent, article] = await Promise.all([
        client.from("achievement_attachments").select("id,storage_path")
          .eq("achievement_id", achievementId).eq("kind", "photo").eq("is_current", true).maybeSingle(),
        client.from("achievement_photo_consents").select("consent").eq("achievement_id", achievementId).maybeSingle(),
        published
          ? client.from("news_articles").select("photo_attachment_id").eq("achievement_id", achievementId).eq("status", "published").single()
          : Promise.resolve({ data: null, error: null }),
      ])
      if (!active) return
      if (attachment.error || consent.error || article.error) {
        setError("Pilihan sampul belum bisa dimuat. Buka ulang form untuk mencoba lagi.")
        return
      }
      const eligiblePhoto = consent.data?.consent ? attachment.data : null
      setPhoto(eligiblePhoto)
      if (!attachment.data) setNotice("Pengajuan ini belum memiliki foto dokumentasi.")
      else if (!eligiblePhoto) setNotice("Foto pengajuan ini belum tersedia untuk publikasi.")
      const photoId = eligiblePhoto?.id
      onChange(photoId && (!published || photoId === article.data?.photo_attachment_id) ? photoId : null)
    }
    void load().catch(() => {
      if (active) setError("Pilihan sampul belum bisa dimuat. Buka ulang form untuk mencoba lagi.")
    })
    return () => { active = false }
  }, [achievementId, published, onChange])

  const selected = !!photo && value === photo.id
  useEffect(() => {
    if (!selected || !photo || !supabase) return
    let active = true
    let url: string | undefined
    void supabase.storage.from(evidenceBucket.photo).download(photo.storage_path).then(({ data }) => {
      if (!active || !data) return
      url = URL.createObjectURL(data)
      setPreview(url)
    })
    return () => { active = false; if (url) URL.revokeObjectURL(url); setPreview(undefined) }
  }, [photo, selected])

  return (
    <div className="admin-modal-photo-preview-box">
      <img src={selected && preview ? preview : defaultNewsCover}
        alt={selected && preview ? "Pratinjau foto dokumentasi" : "Pratinjau gambar bawaan"}
        className="admin-modal-photo-thumb" />
      <div className="admin-modal-photo-info">
        <b>Sampul berita</b>
        {value === undefined && !error && <p role="status">Memuat pilihan sampul…</p>}
        {error && <p role="alert">{error}</p>}
        {notice && <p>{notice} Berita akan memakai gambar bawaan.</p>}
        {photo && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={selected} onChange={(event) => onChange(event.target.checked ? photo.id : null)} />
            Gunakan foto dari pengajuan sebagai sampul
          </label>
        )}
      </div>
    </div>
  )
}
