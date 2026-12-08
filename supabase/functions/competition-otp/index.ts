import { createClient } from "npm:@supabase/supabase-js@2.119.0"
import { parseCompetitionSubmissionDeadline } from "../_shared/competitionSubmissionDeadline.ts"
import { checkPosterBytes } from "../_shared/posterImage.ts"

const json = (data: object, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
})
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const origins = ["Mahasiswa Unud", "Organisasi Kampus", "Penyelenggara Eksternal", "Umum"]
const categories = ["Akademik", "Non-akademik"]

Deno.serve(async (request) => {
  const secret = Deno.env.get("STUDENT_LOGIN_PROXY_SECRET")
  const hmacSecret = Deno.env.get("STUDENT_LOGIN_HMAC_SECRET")
  const url = Deno.env.get("SUPABASE_URL")
  const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  const unavailable = () => json({ error: "Layanan OTP belum tersedia." }, 503)
  if (!secret || !hmacSecret || !url || !serviceRole) return unavailable()
  if (request.method !== "POST") return json({}, 405)

  try {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey("raw", encoder.encode(hmacSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    const sign = async (message: string) => new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)))
    const [actual, expected] = await Promise.all([
      sign(`proxy:${request.headers.get("x-simpres-proxy-secret") || ""}`), sign(`proxy:${secret}`),
    ])
    let delta = 0
    for (let i = 0; i < actual.length; i++) delta |= actual[i] ^ expected[i]
    const ip = request.headers.get("x-simpres-client-ip") || ""
    if (delta !== 0 || !/^[0-9a-fA-F:.]{3,45}$/.test(ip)) return json({}, 403)
    const hex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")
    const digest = async (id: string, draft: string, code: string) =>
      "\\x" + hex(await sign(`competition-otp:${id}:${draft}:${code}`))
    const db = createClient(url, serviceRole, { auth: { persistSession: false, autoRefreshToken: false } })
    const body = await request.json()

    if (body?.action === "verify") {
      const { challengeId, draftId, code } = body
      if (![challengeId, draftId, code].every((field) => typeof field === "string") ||
          !uuid.test(challengeId) || !uuid.test(draftId) || !/^\d{6}$/.test(code)) return json({}, 400)
      const { data, error } = await db.rpc("server_verify_competition_challenge", {
        p_challenge_id: challengeId, p_candidate_hmac: await digest(challengeId, draftId, code),
      })
      if (error) return unavailable()
      if (data !== "success") return json({ error: "Kode salah, kedaluwarsa, atau batas percobaan tercapai." }, 400)
      return json({ reference: challengeId })
    }

    if (body?.action !== "issue" || !body.submission || typeof body.submission !== "object") return json({}, 400)
    const input = body.submission
    const field = (name: string) => typeof input[name] === "string" ? input[name].trim() : ""
    const email = field("submitterEmail").toLowerCase()
    const deadline = parseCompetitionSubmissionDeadline(field("deadline"))
    const link = URL.canParse(field("officialLink")) ? new URL(field("officialLink")) : null
    const payload = {
      submitter_name: field("submitterName"), submitter_origin: field("submitterOrigin"),
      institution_name: field("institutionName") || null, title: field("title"),
      description: field("description"), category: field("category"),
      official_link: field("officialLink"), requirements: field("requirements") || null,
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
        deadline === null || deadline <= Date.now() ||
        !link || !["http:", "https:"].includes(link.protocol) || payload.official_link.length > 2048 ||
        !origins.includes(payload.submitter_origin) || !categories.includes(payload.category) ||
        !payload.submitter_name || payload.submitter_name.length > 200 || !payload.title || payload.title.length > 300 ||
        payload.description.length < 20 || payload.description.length > 10000 ||
        (payload.requirements?.length || 0) > 3000 || (payload.institution_name?.length || 0) > 200 ||
        (["Organisasi Kampus", "Penyelenggara Eksternal"].includes(payload.submitter_origin) && !payload.institution_name)) {
      return json({ error: "Periksa kembali isian pengajuan." }, 400)
    }

    // Poster / pamphlet: required, checked by its bytes (type, 3 MB, 1080 x 1350).
    let posterBytes: Uint8Array
    try {
      posterBytes = Uint8Array.from(atob(typeof input.posterData === "string" ? input.posterData : ""), (c) => c.charCodeAt(0))
    } catch {
      return json({ error: "Poster lomba tidak dapat dibaca." }, 400)
    }
    const poster = checkPosterBytes(posterBytes)
    if (!poster.ok) return json({ error: poster.error }, 400)

    const limit = await db.rpc("server_take_staff_login_attempt", {
      p_id_hash: hex(await sign(`competition-otp-ip:${ip.toLowerCase()}`)),
    })
    if (limit.error) return unavailable()
    if (!limit.data) return json({ error: "Terlalu banyak permintaan OTP. Coba lagi nanti." }, 429)
    const challengeId = crypto.randomUUID()
    const draftId = crypto.randomUUID()
    const posterPath = `${draftId}.${poster.ext}`
    const uploaded = await db.storage.from("competition-submission-posters")
      .upload(posterPath, posterBytes, { contentType: poster.contentType, upsert: false })
    if (uploaded.error) return unavailable()
    const random = new Uint32Array(1)
    do { crypto.getRandomValues(random) } while (random[0] >= 4294000000)
    const code = String(random[0] % 1000000).padStart(6, "0")
    const { error } = await db.rpc("server_issue_competition_challenge", {
      p_draft_id: draftId, p_challenge_id: challengeId, p_email: email,
      p_payload: { ...payload, deadline_at: new Date(deadline).toISOString(), poster_path: posterPath },
      p_code_hmac: await digest(challengeId, draftId, code),
    })
    if (error) await db.storage.from("competition-submission-posters").remove([posterPath])
    if (error?.message === "Tunggu sebelum meminta kode baru") return json({ error: "Tunggu satu menit sebelum meminta kode baru." }, 429)
    if (error) return unavailable()
    return json({ challengeId, draftId, code, email })
  } catch {
    return unavailable()
  }
})
