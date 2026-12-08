import { isIP } from "node:net"

const json = (body: object, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
})

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") return json({}, 405)
    const origin = request.headers.get("origin")
    if (origin !== new URL(request.url).origin) return json({}, 403)
    const ip = request.headers.get("x-vercel-forwarded-for") || ""
    if (!isIP(ip)) return json({}, 400)
    const { VITE_SUPABASE_URL: url, STUDENT_LOGIN_PROXY_SECRET: secret,
      BREVO_API_KEY: brevoKey, BREVO_SENDER_EMAIL: sender } = process.env
    if (!url || !secret || !brevoKey || !sender) return json({ error: "Layanan OTP belum tersedia." }, 503)
    const unavailable = () => json({ error: "Layanan OTP belum dapat dihubungi. Coba lagi." }, 503)

    try {
      if (!request.body) return json({}, 400)
      const reader = request.body.getReader()
      const chunks: Uint8Array[] = []
      let size = 0
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        size += chunk.value.byteLength
        // A 3 MB poster is about 4 MB as base64; Vercel accepts request bodies up to 4.5 MB.
        if (size > 4_400_000) {
          await reader.cancel()
          return json({ error: "Isian atau poster terlalu besar (poster maks. 3 MB)." }, 413)
        }
        chunks.push(chunk.value)
      }
      const upstream = await fetch(`${url}/functions/v1/competition-otp`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-simpres-proxy-secret": secret, "x-simpres-client-ip": ip },
        body: Buffer.concat(chunks),
        signal: AbortSignal.timeout(8000),
      })
      const result = await upstream.json()
      if (!upstream.ok) return json({ error: result.error || "Verifikasi belum berhasil." }, upstream.status)
      if (typeof result.reference === "string") return json({ reference: result.reference })
      if (!result.challengeId || !result.draftId || !result.code || !result.email) return unavailable()

      // Testing switch: with COMPETITION_OTP_DISABLED=true no email is sent and the
      // submission is confirmed right away with the code issued above. Validation,
      // rate limiting, and the admin review queue still apply. Remove the variable
      // (and redeploy) to require the emailed code again.
      if (process.env.COMPETITION_OTP_DISABLED === "true") {
        const confirm = await fetch(`${url}/functions/v1/competition-otp`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-simpres-proxy-secret": secret, "x-simpres-client-ip": ip },
          body: JSON.stringify({ action: "verify", challengeId: result.challengeId, draftId: result.draftId, code: result.code }),
          signal: AbortSignal.timeout(8000),
        })
        const confirmed = await confirm.json().catch(() => null)
        if (!confirm.ok || typeof confirmed?.reference !== "string") return unavailable()
        return json({ reference: confirmed.reference })
      }

      const mail = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "content-type": "application/json", "api-key": brevoKey },
        body: JSON.stringify({
          sender: { email: sender, name: "SIMPRES FMIPA" },
          to: [{ email: result.email }],
          subject: "Kode OTP pengajuan lomba SIMPRES",
          textContent: `Kode OTP kamu: ${result.code}. Kode berlaku 5 menit. Abaikan email ini jika kamu tidak mengajukan lomba.`,
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!mail.ok) {
        const failure = await mail.json().catch(() => null)
        const message = typeof failure?.message === "string" ? failure.message : ""
        const reason = [
          ["ip-authorization", /\bip address\b/i],
          ["api-key", /key not found|invalid (?:api )?key|key is invalid/i],
          ["sender", /\bsender\b/i],
          ["permissions", /permissions?|access denied|not allowed|not authorized/i],
        ] as const
        console.warn("[competition-otp] Brevo rejected email", mail.status,
          reason.find(([, pattern]) => pattern.test(message))?.[0] || "unclassified")
        return json({ error: "Email belum dapat dikirim. Coba lagi setelah satu menit." }, 503)
      }
      return json({ challengeId: result.challengeId, draftId: result.draftId })
    } catch {
      return unavailable()
    }
  },
}
