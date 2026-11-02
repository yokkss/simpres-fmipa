/**
 * Simulasi Layanan Verifikasi OTP (Development Prototype Only)
 *
 * PERINGATAN:
 * Ini adalah mock service untuk keperluan simulasi prototype frontend SIMPRES FMIPA.
 * TIDAK mengirim email sungguhan dan TIDAK ditujukan untuk keamanan produksi.
 */

export interface OtpSession {
  email: string
  code: string
  expiresAt: number // timestamp in ms
  attemptsLeft: number
  resendCount: number
  maxResends: number
}

const OTP_EXPIRY_MS = 5 * 60 * 1000 // 5 menit (300 detik)
const MAX_ATTEMPTS = 3
const MAX_RESENDS = 3

// Simpan sesi aktif dalam memory mock service
let currentSession: OtpSession | null = null

/**
 * Buat atau kirim ulang kode OTP simulasi 6-digit
 */
export const requestOtpSimulation = (email: string): {
  success: boolean
  session?: OtpSession
  message: string
} => {
  if (
    currentSession &&
    currentSession.email === email &&
    currentSession.resendCount >= MAX_RESENDS
  ) {
    return {
      success: false,
      message:
        "Batas pengiriman ulang OTP simulasi telah tercapai (maksimal 3 kali). Silakan muat ulang formulir jika perlu.",
    }
  }

  // Generate 6 digit angka acak (misal: 6 digit pasti)
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const resendCount =
    currentSession && currentSession.email === email
      ? currentSession.resendCount + 1
      : 0

  currentSession = {
    email,
    code,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    attemptsLeft: MAX_ATTEMPTS,
    resendCount,
    maxResends: MAX_RESENDS,
  }

  return {
    success: true,
    session: currentSession,
    message: "Kode OTP simulasi telah dibuat untuk pengujian development.",
  }
}

/**
 * Dapatkan sesi OTP saat ini (misal untuk membaca sisa waktu atau kode dev)
 */
export const getCurrentOtpSession = (): OtpSession | null => {
  return currentSession
}

export interface OtpVerifyResult {
  success: boolean
  message: string
}

/**
 * Verifikasi kode OTP yang dimasukkan pengguna
 */
export const verifyOtpSimulation = async (
  email: string,
  inputCode: string,
): Promise<OtpVerifyResult> => {
  // Simulasi network delay 700ms
  await new Promise((resolve) => setTimeout(resolve, 700))

  if (!currentSession || currentSession.email !== email) {
    return {
      success: false,
      message: "Sesi verifikasi OTP tidak ditemukan. Silakan kirim ulang kode.",
    }
  }

  // Periksa apakah waktu OTP sudah kedaluwarsa
  if (Date.now() > currentSession.expiresAt) {
    return {
      success: false,
      message:
        "Kode OTP simulasi telah kedaluwarsa (masa berlaku 5 menit telah habis). Silakan klik 'Kirim Ulang OTP'.",
    }
  }

  // Periksa sisa kesempatan
  if (currentSession.attemptsLeft <= 0) {
    return {
      success: false,
      message:
        "Kesempatan mencoba kode OTP telah habis. Silakan kirim ulang kode OTP baru.",
    }
  }

  // Periksa kecocokan kode
  if (inputCode.trim() !== currentSession.code) {
    currentSession.attemptsLeft -= 1
    const sisa = currentSession.attemptsLeft
    return {
      success: false,
      message:
        sisa > 0
          ? `Kode OTP salah. Sisa kesempatan mencoba: ${sisa} kali.`
          : "Kode OTP salah. Batas percobaan habis. Silakan minta kode baru.",
    }
  }

  // Berhasil diverifikasi
  currentSession = null // Bersihkan sesi
  return {
    success: true,
    message: "Verifikasi OTP simulasi berhasil!",
  }
}

/**
 * Reset sesi OTP
 */
export const clearOtpSession = (): void => {
  currentSession = null
}
