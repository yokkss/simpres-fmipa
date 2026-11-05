/**
 * Layanan Verifikasi OTP Terintegrasi Brevo API
 * SIMPRES FMIPA Universitas Udayana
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

// Konfigurasi Brevo Transactional Email
const BREVO_API_KEY =
  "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"
const BREVO_SENDER_EMAIL = "miselin12121@gmail.com"
const BREVO_SENDER_NAME = "SIMPRES FMIPA Universitas Udayana"

// Simpan sesi aktif dalam memori
let currentSession: OtpSession | null = null

/**
 * Kirim email OTP resmi via Brevo REST API
 */
async function sendOtpEmail(
  toEmail: string,
  otpCode: string,
  recipientName?: string,
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const displayName = recipientName && recipientName.trim().length > 0
      ? recipientName.trim()
      : "Sivitas Akademika FMIPA"

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Kode OTP SIMPRES FMIPA</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #0f172a; }
          .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(12,20,70,0.08); border: 1px solid #e2e8f0; }
          .header { background: #0C1446; padding: 32px 24px; text-align: center; color: #ffffff; }
          .badge { display: inline-block; background: rgba(255,255,255,0.15); color: #93c5fd; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; }
          .header p { margin: 6px 0 0; font-size: 13px; color: #cbd5e1; }
          .content { padding: 32px 28px; }
          .greeting { font-size: 16px; font-weight: 700; color: #0C1446; margin-bottom: 12px; }
          .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
          .otp-card { background: #f8fafd; border: 2px dashed #2B5C92; border-radius: 14px; padding: 22px; text-align: center; margin-bottom: 24px; }
          .otp-subtitle { font-size: 11.5px; text-transform: uppercase; font-weight: 700; letter-spacing: 1.2px; color: #2B5C92; margin-bottom: 8px; }
          .otp-number { font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #0C1446; margin: 0; }
          .otp-timer { font-size: 12px; color: #64748b; margin-top: 10px; font-weight: 500; }
          .warning { font-size: 12px; color: #94a3b8; line-height: 1.5; border-top: 1px solid #f1f5f9; padding-top: 18px; }
          .footer { background: #f8fafd; padding: 20px 24px; text-align: center; font-size: 11.5px; color: #64748b; border-top: 1px solid #e2e8f0; line-height: 1.6; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <span class="badge">Sistem Verifikasi Publik</span>
            <h1>SIMPRES FMIPA</h1>
            <p>Sistem Informasi Prestasi • Universitas Udayana</p>
          </div>
          <div class="content">
            <div class="greeting">Halo, ${displayName}!</div>
            <div class="message">
              Anda menerima email ini karena mengajukan informasi perlombaan/kegiatan pada portal <b>SIMPRES FMIPA Universitas Udayana</b>. Masukkan kode OTP berikut pada jendela formulir untuk melanjutkan:
            </div>
            <div class="otp-card">
              <div class="otp-subtitle">Kode Verifikasi OTP Anda</div>
              <div class="otp-number">${otpCode}</div>
              <div class="otp-timer">⏱️ Masa berlaku: <b>5 Menit</b></div>
            </div>
            <div class="warning">
              ⚠️ <i>Demi keamanan data informasi lomba, jangan bagikan kode OTP ini kepada siapapun. Jika Anda tidak merasa mengajukan informasi lomba di SIMPRES FMIPA, abaikan email ini.</i>
            </div>
          </div>
          <div class="footer">
            <b>Fakultas Matematika dan Ilmu Pengetahuan Alam</b><br>
            Universitas Udayana • Kampus Bukit Jimbaran / Kampus Sudirman Denpasar<br>
            <i>Pusat Rekam Jejak Prestasi & Publikasi Kompetisi Mahasiswa</i>
          </div>
        </div>
      </body>
      </html>
    `

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: BREVO_SENDER_NAME,
          email: BREVO_SENDER_EMAIL,
        },
        to: [{ email: toEmail, name: displayName }],
        subject: `[OTP: ${otpCode}] Verifikasi Pengajuan Informasi Lomba - SIMPRES FMIPA`,
        htmlContent: html,
      }),
    })

    const data = await response.json()
    if (response.ok && data.messageId) {
      return { success: true, messageId: data.messageId }
    } else {
      console.error("Gagal mengirim email Brevo:", data)
      return {
        success: false,
        error: data.message || "Gagal mengirim email verifikasi",
      }
    }
  } catch (err: any) {
    console.error("Error jaringan saat mengirim email Brevo:", err)
    return { success: false, error: err.message || "Kesalahan koneksi jaringan" }
  }
}

/**
 * Buat dan kirimkan kode OTP 6-digit ke inbox email pemohon via Brevo
 */
export const requestOtp = async (
  email: string,
  submitterName?: string,
): Promise<{
  success: boolean
  session?: OtpSession
  message: string
}> => {
  if (
    currentSession &&
    currentSession.email === email &&
    currentSession.resendCount >= MAX_RESENDS
  ) {
    return {
      success: false,
      message:
        "Batas pengiriman ulang OTP telah tercapai (maksimal 3 kali). Silakan coba beberapa saat lagi.",
    }
  }

  // Generate kode 6 digit acak
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const resendCount =
    currentSession && currentSession.email === email
      ? currentSession.resendCount + 1
      : 0

  // Kirim email sungguhan via Brevo
  const emailRes = await sendOtpEmail(email, code, submitterName)
  if (!emailRes.success) {
    return {
      success: false,
      message:
        emailRes.error ||
        "Gagal mengirim email OTP ke alamat Anda. Pastikan alamat email benar.",
    }
  }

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
    message: `Kode OTP berhasil dikirim ke alamat email ${email}. Silakan periksa Kotak Masuk atau Spam Anda.`,
  }
}

// Alias untuk kompatibilitas
export const requestOtpSimulation = requestOtp

/**
 * Dapatkan sesi OTP saat ini (misal untuk membaca sisa waktu)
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
export const verifyOtp = async (
  email: string,
  inputCode: string,
): Promise<OtpVerifyResult> => {
  // Simulasi verifikasi cepat 300ms
  await new Promise((resolve) => setTimeout(resolve, 300))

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
        "Kode OTP telah kedaluwarsa (masa berlaku 5 menit telah habis). Silakan klik 'Kirim Ulang OTP'.",
    }
  }

  // Periksa sisa kesempatan
  if (currentSession.attemptsLeft <= 0) {
    return {
      success: false,
      message:
        "Kesempatan mencoba kode OTP telah habis. Silakan minta kode OTP baru.",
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
          ? `Kode OTP tidak sesuai. Sisa kesempatan mencoba: ${sisa} kali.`
          : "Kode OTP salah. Batas percobaan habis. Silakan minta kode baru.",
    }
  }

  // Berhasil diverifikasi
  currentSession = null // Bersihkan sesi setelah sukses
  return {
    success: true,
    message: "Verifikasi email berhasil!",
  }
}

// Alias untuk kompatibilitas
export const verifyOtpSimulation = verifyOtp

/**
 * Reset sesi OTP
 */
export const clearOtpSession = (): void => {
  currentSession = null
}
