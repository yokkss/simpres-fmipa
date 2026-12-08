import { supabase } from "./supabase"
import type { Database } from "../types/database.types"

export type ManagedAccount = Database["public"]["Functions"]["admin_list_accounts"]["Returns"][number]

export type AccountRole = "superAdmin" | "staff" | "inactiveStaff" | "student" | "other"

export const accountRole = (account: ManagedAccount): AccountRole => {
  if (account.staff_role && account.staff_active) return account.staff_role === "admin" ? "superAdmin" : "staff"
  if (account.staff_role) return "inactiveStaff"
  return account.nim ? "student" : "other"
}

export const ACCOUNT_ROLE_LABEL: Record<AccountRole, string> = {
  superAdmin: "Super Admin",
  staff: "Staf",
  inactiveStaff: "Staf nonaktif",
  student: "Mahasiswa",
  other: "Akun biasa",
}

const client = () => {
  if (!supabase) throw new Error("Koneksi Supabase belum tersedia.")
  return supabase
}

// Only messages raised on purpose by our database functions (code P0001) are
// written for people; anything else (constraints, network) gets a fallback.
const message = (error: { message?: string; code?: string } | null, fallback: string) =>
  new Error(error?.code === "P0001" && error.message ? error.message : fallback)

export async function listAccounts(query: string): Promise<ManagedAccount[]> {
  const { data, error } = await client().rpc("admin_list_accounts", { p_query: query.trim() })
  if (error) throw message(error, "Daftar akun belum dapat dimuat.")
  return data || []
}

export async function setAccountBlocked(userId: string, blocked: boolean): Promise<void> {
  const { error } = await client().rpc("admin_set_account_blocked", { p_user_id: userId, p_blocked: blocked })
  if (error) throw message(error, blocked ? "Akun belum dapat dinonaktifkan." : "Akun belum dapat diaktifkan kembali.")
}

export async function demoteStaff(userId: string): Promise<void> {
  const { error } = await client().rpc("admin_demote_staff", { p_user_id: userId, p_action: "to_staff" })
  if (error) throw message(error, "Perubahan role belum tersimpan.")
}
