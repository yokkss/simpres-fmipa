import { useEffect, useState } from "react"
import type { ReviewItem } from "../../types"
import type { Tables } from "../../types/database.types"
import { evidenceBucket } from "../../services/achievementFiles"
import { supabase } from "../../services/supabase"
import { AchievementPhotoConsent } from "./AchievementPhotoConsent"

type Attachment = Pick<Tables<"achievement_attachments">, "id" | "original_name" | "kind" | "storage_path">

export function AchievementFiles({ item, allowPhotoConsent = false, excludePhotos = false }: {
  item: ReviewItem
  allowPhotoConsent?: boolean
  /** Hide the submission photo when the caller shows it elsewhere. */
  excludePhotos?: boolean
}) {
  const [files, setFiles] = useState<Attachment[] | null>(null)
  const [error, setError] = useState("")
  const [opening, setOpening] = useState<string>()
  const [preview, setPreview] = useState<{ url: string; name: string; mime: string }>()
  const legacyUrl = item.documentUrl
  const validLegacy = legacyUrl && /^data:(?:application\/pdf|image\/(?:jpeg|png|webp)|text\/plain);base64,[a-z0-9+/=]+$/i.test(legacyUrl)

  useEffect(() => {
    if (!item.dbId || !supabase) { setFiles([]); return }
    let active = true
    void supabase.from("achievement_attachments")
      .select("id,original_name,kind,storage_path").eq("achievement_id", item.dbId)
      .eq("is_current", true).order("created_at").then(({ data, error }) => {
        if (!active) return
        setFiles((data || []).filter((file) => !excludePhotos || file.kind !== "photo"))
        if (error) setError("Daftar lampiran belum bisa dimuat.")
      })
    return () => { active = false }
  }, [item.dbId, excludePhotos])

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url)
  }, [preview])

  const openFile = async (file: Attachment) => {
    if (!supabase || opening) return
    setOpening(file.id)
    setError("")
    try {
      const bucket = file.kind === "photo" ? evidenceBucket.photo : evidenceBucket.certificate
      const { data, error } = await supabase.storage.from(bucket).download(file.storage_path)
      if (error) throw error
      setPreview({ url: URL.createObjectURL(data), name: file.original_name, mime: data.type })
    } catch {
      setError("Lampiran belum bisa dibuka. Coba lagi.")
    } finally {
      setOpening(undefined)
    }
  }

  return (
    <div>
      {error && <p role="alert">{error}</p>}
      {files === null ? <p role="status">Memuat lampiran…</p> : files.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {files.map((file) => (
            <li key={file.id}>
              <button type="button" className="secondary" disabled={!!opening} onClick={() => void openFile(file)}>
                {opening === file.id ? "Memuat…" : `Buka ${file.kind === "photo" ? "foto" : file.kind === "assignment_letter" ? "surat tugas / SK" : "sertifikat"} · ${file.original_name}`}
              </button>
            </li>
          ))}
        </ul>
      ) : validLegacy ? (
        <a className="secondary" href={legacyUrl} download={item.document}>Unduh {item.document}</a>
      ) : !error && <p>Belum ada berkas yang dapat dibuka.</p>}
      {preview && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <a className="secondary" href={preview.url} download={preview.name}>Unduh berkas</a>
            <button type="button" className="secondary" onClick={() => setPreview(undefined)}>Tutup pratinjau</button>
          </div>
          {["image/jpeg", "image/png", "image/webp"].includes(preview.mime) && (
            <img className="max-h-72 object-contain" src={preview.url} alt={preview.name} />
          )}
          {preview.mime === "application/pdf" && (
            <iframe className="h-72 w-full" sandbox="" src={preview.url} title={preview.name} />
          )}
        </div>
      )}
      {allowPhotoConsent && item.dbId && files?.some((file) => file.kind === "photo") && (
        <AchievementPhotoConsent key={item.dbId} achievementId={item.dbId} />
      )}
    </div>
  )
}
