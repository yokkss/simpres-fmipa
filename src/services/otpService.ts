import type { CompetitionSubmissionItem } from "../types"

export type CompetitionDraft = Omit<CompetitionSubmissionItem, "id" | "createdAt" | "status">
export type OtpChallenge = { challengeId: string; draftId: string }

async function otpRequest(body: object) {
  const response = await fetch("/api/competition-otp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || "Verifikasi belum berhasil. Coba lagi.")
  return result
}

const fileToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result).split(",")[1] || "")
  reader.onerror = () => reject(new Error("Poster tidak dapat dibaca."))
  reader.readAsDataURL(file)
})

/** Sends the OTP email, or returns `{ reference }` when OTP is switched off on the server. */
export async function requestCompetitionOtp(submission: CompetitionDraft, poster: File): Promise<OtpChallenge | { reference: string }> {
  const posterData = await fileToBase64(poster)
  const result = await otpRequest({ action: "issue", submission: { ...submission, posterData } })
  if (typeof result.reference === "string") return { reference: result.reference }
  if (typeof result.challengeId !== "string" || typeof result.draftId !== "string") {
    throw new Error("Kode belum dapat dikirim.")
  }
  return { challengeId: result.challengeId, draftId: result.draftId }
}

export async function verifyCompetitionOtp(challenge: OtpChallenge, code: string): Promise<string> {
  const result = await otpRequest({ action: "verify", ...challenge, code })
  if (typeof result.reference !== "string") throw new Error("Pengajuan belum dapat dikonfirmasi.")
  return result.reference
}
