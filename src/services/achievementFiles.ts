import { supabase } from "./supabase"
import type { Tables } from "../types/database.types"

export type EvidenceKind = "certificate" | "photo" | "assignment_letter"
export const evidenceBucket = {
  certificate: "achievement-certificates",
  photo: "achievement-photos",
  assignment_letter: "achievement-certificates",
}

export function validateEvidence(file: File, kind: EvidenceKind) {
  const types = kind !== "photo"
    ? ["application/pdf", "image/jpeg", "image/png"]
    : ["image/jpeg", "image/png", "image/webp"]
  const limit = kind !== "photo" ? 10 : 5
  if (!types.includes(file.type) || !file.size || file.size > limit * 1024 * 1024 || file.name.length > 255) {
    throw new Error(`Format, nama, atau ukuran berkas tidak sesuai (maks. ${limit} MB).`)
  }
}

export async function submitAchievementFiles(
  draft: Tables<"achievements">,
  certificates: File[],
  photo?: File,
  assignmentLetter?: File,
) {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  const client = supabase
  const files = certificates.map((file) => ({ file, kind: "certificate" as EvidenceKind }))
  if (photo) files.push({ file: photo, kind: "photo" })
  if (assignmentLetter) files.push({ file: assignmentLetter, kind: "assignment_letter" })
  const manifest = []
  try {
    for (const { file, kind } of files) {
      const path = `${draft.student_id}/${draft.id}/${crypto.randomUUID()}`
      manifest.push({ kind, storage_path: path, original_name: file.name })
      const { error } = await client.storage.from(evidenceBucket[kind]).upload(path, file, { contentType: file.type })
      if (error) throw error
    }
    const { error } = await client.rpc("submit_achievement_with_files", {
      p_id: draft.id, p_files: manifest, p_use_photo_as_news_cover: Boolean(photo),
    })
    if (error) throw error
  } catch {
    const { data } = await client.from("achievements").select("status").eq("id", draft.id).maybeSingle()
    if (data?.status && data.status !== "draft") return
    if (data?.status === "draft") {
      for (const kind of ["certificate", "photo", "assignment_letter"] as const) {
        const paths = manifest.filter((file) => file.kind === kind).map((file) => file.storage_path)
        if (paths.length) await client.storage.from(evidenceBucket[kind]).remove(paths)
      }
      await client.from("achievements").delete().eq("id", draft.id)
    }
    throw new Error("Pengajuan belum dapat dikonfirmasi. Periksa antrean di portofolio sebelum mencoba lagi.")
  }
}
