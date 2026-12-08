import { supabase } from "./supabase"

// Competition posters: 1080 x 1350 px (4:5), stored in the public
// "competition-posters" bucket and uploaded by Super Admin or Staf only.
export const POSTER_BUCKET = "competition-posters"
export const POSTER_WIDTH = 1080
export const POSTER_HEIGHT = 1350
export const POSTER_MAX_BYTES = 3 * 1024 * 1024
const POSTER_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }

export function posterPublicUrl(path: string | null | undefined): string | undefined {
  const base = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "")
  return path && base ? `${base}/storage/v1/object/public/${POSTER_BUCKET}/${encodeURIComponent(path)}` : undefined
}

/** Resolves when the file is a readable JPG/PNG/WebP of at most 3 MB. 1080 x 1350 px (4:5) is only a recommendation. */
export async function validatePosterFile(file: File): Promise<void> {
  if (!POSTER_TYPES[file.type]) throw new Error("Poster harus berupa JPG, PNG, atau WebP.")
  if (file.size > POSTER_MAX_BYTES) throw new Error("Ukuran poster maksimal 3 MB.")
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error("Gambar poster tidak dapat dibaca.")
  bitmap.close()
}

/** Uploads a validated poster and returns its storage path (pass it to the admin functions). */
export async function uploadPoster(file: File): Promise<string> {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  await validatePosterFile(file)
  const path = `${crypto.randomUUID()}.${POSTER_TYPES[file.type]}`
  const { error } = await supabase.storage.from(POSTER_BUCKET).upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error("Poster gagal diunggah. Coba lagi.")
  return path
}
