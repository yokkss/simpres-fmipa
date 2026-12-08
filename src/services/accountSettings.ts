import { supabase } from "./supabase"
import type { CurrentUser } from "../types"

export type NotificationKey = keyof NonNullable<CurrentUser["notifications"]>

export async function setStudentNotification(id: string, key: NotificationKey, enabled: boolean) {
  await requireAccount(id)
  const patch: Partial<Record<NotificationKey, boolean>> = {}
  patch[key] = enabled
  const { error } = await supabase!.from("student_profiles")
    .update(patch).eq("user_id", id).select("user_id").single()
  if (error) throw new Error("Preferensi belum dapat disimpan. Coba lagi.")
}

const avatarBucket = () => supabase!.storage.from("student-profile-photos")

export async function getStudentAvatar(id: string) {
  await requireAccount(id)
  const { data: files, error } = await avatarBucket().list(id, { search: "avatar", limit: 1 })
  if (error) throw error
  if (!files.some((file) => file.name === "avatar")) return null
  const result = await avatarBucket().download(`${id}/avatar`)
  if (result.error) throw result.error
  return result.data
}

export async function saveStudentAvatar(id: string, file?: File) {
  if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || !file.size || file.size > 2 * 1024 * 1024)) {
    throw new Error("Pilih foto JPG, PNG, atau WEBP dengan ukuran maksimal 2 MB.")
  }
  await requireAccount(id)
  const path = `${id}/avatar`
  const { error } = file
    ? await avatarBucket().upload(path, file, { upsert: true, contentType: file.type, cacheControl: "0" })
    : await avatarBucket().remove([path])
  if (error) throw new Error("Perubahan foto belum tersimpan. Coba lagi.")
}

export const STUDENT_PROGRAMS = ["Informatika", "Matematika", "Kimia", "Fisika", "Biologi", "Farmasi"]

export interface StudentAccount {
  id: string
  name: string
  nim: string
  prodi: string
  entryYear: number
  email: string
  phone: string
}

export type StudentProfileInput = Pick<StudentAccount, "name" | "prodi" | "entryYear" | "phone">

async function requireAccount(expectedId: string) {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user || data.user.id !== expectedId) {
    throw new Error("Sesi akun tidak valid. Silakan masuk kembali.")
  }
  return data.user
}

export async function getStudentAccount(expectedId: string): Promise<StudentAccount> {
  const user = await requireAccount(expectedId)
  const [profile, student] = await Promise.all([
    supabase!.from("profiles").select("full_name,phone").eq("user_id", user.id).single(),
    supabase!.from("student_profiles").select("nim,program_study,entry_year").eq("user_id", user.id).single(),
  ])
  if (profile.error || student.error || !profile.data || !student.data) {
    throw new Error("Data akun belum dapat dimuat. Periksa koneksi lalu coba lagi.")
  }
  return {
    id: user.id, email: user.email || "", name: profile.data.full_name,
    phone: profile.data.phone || "", nim: student.data.nim,
    prodi: student.data.program_study, entryYear: student.data.entry_year,
  }
}

export async function saveStudentProfile(expectedId: string, input: StudentProfileInput): Promise<StudentAccount> {
  const name = input.name.trim()
  const phone = input.phone.replace(/[\s().-]/g, "")
  if (!name || name.length > 200) throw new Error("Nama lengkap harus berisi 1–200 karakter.")
  if (!STUDENT_PROGRAMS.includes(input.prodi)) throw new Error("Pilih program studi yang tersedia.")
  if (!Number.isInteger(input.entryYear) || input.entryYear < 1900 || input.entryYear > 2200) {
    throw new Error("Masukkan tahun angkatan yang valid.")
  }
  if (!/^\+?[0-9]{8,15}$/.test(phone)) throw new Error("Nomor HP harus berisi 8–15 digit, boleh diawali +.")
  const user = await requireAccount(expectedId)
  const { data, error } = await supabase!.rpc("update_my_student_profile", {
    p_user_id: expectedId, p_full_name: name, p_program_study: input.prodi, p_entry_year: input.entryYear, p_phone: phone,
  }).single()
  if (error || !data || data.user_id !== user.id) {
    throw new Error("Perubahan profil belum dapat disimpan. Periksa koneksi dan isian, lalu coba lagi.")
  }
  return {
    id: user.id, email: user.email || "", name: data.full_name, phone: data.phone || "",
    nim: data.nim, prodi: data.program_study, entryYear: data.entry_year,
  }
}

export async function changeStudentPassword(
  expectedId: string, currentPassword: string, newPassword: string, confirmation: string,
): Promise<void> {
  if (!currentPassword) throw new Error("Isi kata sandi saat ini.")
  if (newPassword.length < 8) throw new Error("Kata sandi baru minimal 8 karakter.")
  if (newPassword !== confirmation) throw new Error("Konfirmasi kata sandi baru tidak sesuai.")
  if (newPassword === currentPassword) throw new Error("Gunakan kata sandi baru yang berbeda.")
  await requireAccount(expectedId)
  const { error } = await supabase!.auth.updateUser({ current_password: currentPassword, password: newPassword })
  if (!error) return
  if (error.code === "current_password_mismatch" || error.code === "current_password_invalid" || error.code === "invalid_credentials") {
    throw new Error("Kata sandi saat ini tidak sesuai.")
  }
  if (error.code === "weak_password" || error.code === "same_password") {
    throw new Error("Gunakan kata sandi baru yang lebih kuat dan berbeda dari sebelumnya.")
  }
  if (error.status === 429 || error.code === "over_request_rate_limit") {
    throw new Error("Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.")
  }
  throw new Error("Kata sandi belum dapat diperbarui. Periksa koneksi atau masuk kembali, lalu coba lagi.")
}
