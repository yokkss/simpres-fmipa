// Student sign-up rules. They mirror public.handle_new_user in the database,
// which only creates a student profile when the same rules hold. Kept free of
// imports so they can be unit-tested with Node's test runner.
export const STUDENT_EMAIL_DOMAIN = "@student.unud.ac.id"

export interface StudentRegistrationInput {
  name: string
  nim: string
  email: string
  prodi: string
}

/** Returns a message for the first rule that fails, or null when the input is valid. */
export function studentRegistrationError(input: StudentRegistrationInput): string | null {
  const nim = input.nim.trim()
  const email = input.email.trim().toLowerCase()
  if (!/^[0-9]{6,20}$/.test(nim) || !input.name.trim() || !input.prodi.trim()) {
    return "Isi nama, NIM berupa angka (6–20 digit), dan program studi dengan benar."
  }
  if (!email.endsWith(STUDENT_EMAIL_DOMAIN)) {
    return `Gunakan email kampus yang berakhiran ${STUDENT_EMAIL_DOMAIN}.`
  }
  if (!email.split("@")[0].includes(nim)) {
    return "NIM harus sesuai dengan NIM yang tercantum di email kampusmu."
  }
  return null
}
