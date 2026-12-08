import { createClient } from "npm:@supabase/supabase-js@2.119.0"

// This function requires a trusted proxy that replaces both headers below.
// Do not deploy it as a directly accessible login endpoint without that proxy.
Deno.serve(async (request) => {
  const headers = { "content-type": "application/json", "cache-control": "no-store", "pragma": "no-cache" }
  const fail = () => new Response(JSON.stringify({ error: "NIM atau kata sandi tidak valid." }), { status: 401, headers })
  try {
    const proxySecret = Deno.env.get("STUDENT_LOGIN_PROXY_SECRET")
    const hmacSecret = Deno.env.get("STUDENT_LOGIN_HMAC_SECRET")
    const url = Deno.env.get("SUPABASE_URL")
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    const publicKey = Deno.env.get("SUPABASE_ANON_KEY")
    if (request.method !== "POST" || !proxySecret || proxySecret.length < 32 || !hmacSecret || hmacSecret.length < 32 || !url || !serviceKey || !publicKey) return fail()
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey("raw", encoder.encode(hmacSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    const digest = async (value: string) => new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)))
    const [actual, expected] = await Promise.all([
      digest(`proxy:${request.headers.get("x-simpres-proxy-secret") || ""}`),
      digest(`proxy:${proxySecret}`),
    ])
    let difference = 0
    for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i]
    const ip = request.headers.get("x-simpres-client-ip") || ""
    if (difference !== 0 || !/^[0-9a-fA-F:.]{3,45}$/.test(ip)) return fail()
    if (Number(request.headers.get("content-length") || "0") > 4096) return fail()
    const body = await request.json()
    if (typeof body?.nim !== "string" || typeof body?.password !== "string" || body.password.length > 1024) return fail()
    const nim = body.nim.trim()
    if (!/^[0-9]{1,32}$/.test(nim)) return fail()
    const hash = async (value: string) => Array.from(await digest(value), (byte) => byte.toString(16).padStart(2, "0")).join("")
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    // The existing limiter is shared infrastructure; prefixes separate student keys.
    const [nimLimit, ipLimit] = await Promise.all([
      admin.rpc("server_take_staff_login_attempt", { p_id_hash: await hash(`student-nim:${nim}`) }),
      admin.rpc("server_take_staff_login_attempt", { p_id_hash: await hash(`student-ip:${ip.toLowerCase()}`) }),
    ])
    if (nimLimit.error || ipLimit.error || nimLimit.data !== true || ipLimit.data !== true) return fail()
    const student = await admin.from("student_profiles").select("user_id").eq("nim", nim).maybeSingle()
    if (student.error || !student.data) return fail()
    const user = await admin.auth.admin.getUserById(student.data.user_id)
    if (user.error || !user.data.user?.email) return fail()
    const client = createClient(url, publicKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const result = await client.auth.signInWithPassword({ email: user.data.user.email, password: body.password })
    if (result.error || !result.data.session) return fail()
    return new Response(JSON.stringify({ access_token: result.data.session.access_token, refresh_token: result.data.session.refresh_token }), { headers })
  } catch {
    return fail()
  }
})
