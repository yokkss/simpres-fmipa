import { isIP } from "node:net"

const responseHeaders = { "content-type": "application/json", "cache-control": "no-store" }
const fail = (status: number) => new Response(JSON.stringify({ error: "Login administrator belum tersedia atau kredensial tidak valid." }), { status, headers: responseHeaders })

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") return fail(405)
    const url = process.env.VITE_SUPABASE_URL
    const secret = process.env.STUDENT_LOGIN_PROXY_SECRET
    if (!url || !secret || secret.length < 32) return fail(503)
    // Vercel supplies this header; never forward a client-supplied proxy secret.
    const ip = request.headers.get("x-vercel-forwarded-for") || ""
    if (!isIP(ip)) return fail(400)
    const origin = request.headers.get("origin")
    if (origin && origin !== new URL(request.url).origin) return fail(403)
    if (Number(request.headers.get("content-length") || "0") > 4096) return fail(413)
    try {
      const body = await request.text()
      if (new TextEncoder().encode(body).length > 4096) return fail(413)
      const upstream = await fetch(`${url}/functions/v1/staff-login`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-simpres-proxy-secret": secret,
          "x-simpres-client-ip": ip,
        },
        body,
        signal: AbortSignal.timeout(8000),
      })
      return new Response(await upstream.text(), { status: upstream.status, headers: responseHeaders })
    } catch {
      return fail(503)
    }
  },
}
