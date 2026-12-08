import { supabase } from "./supabase"

// Posters sent with public competition submissions live in a PRIVATE bucket;
// only Super Admin and Staf can read them.
export const SUBMISSION_POSTER_BUCKET = "competition-submission-posters"

/** Short-lived URL for showing a submission poster to staff. */
export async function submissionPosterUrl(path: string): Promise<string> {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  const { data, error } = await supabase.storage.from(SUBMISSION_POSTER_BUCKET).createSignedUrl(path, 600)
  if (error || !data?.signedUrl) throw new Error("Poster pengaju belum dapat dimuat.")
  return data.signedUrl
}

/** Downloads a submission poster as a File, so approval can publish it. */
export async function submissionPosterFile(path: string): Promise<File> {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  const { data, error } = await supabase.storage.from(SUBMISSION_POSTER_BUCKET).download(path)
  if (error || !data) throw new Error("Poster pengaju belum dapat dimuat.")
  return new File([data], path, { type: data.type })
}
