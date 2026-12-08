import { createClient } from "npm:@supabase/supabase-js@2.119.0"

// This endpoint must only be called by a trusted proxy that supplies both
// headers; clients call the proxy, never this privileged upstream directly.
Deno.serve(async (request) => {
  const fail = () => new Response(JSON.stringify({ error: "ID Administrator atau kata sandi tidak valid." }), {
    status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" },
  })
  try {
    const proxySecret = Deno.env.get("STUDENT_LOGIN_PROXY_SECRET")
    const hmacSecret = Deno.env.get("STUDENT_LOGIN_HMAC_SECRET")
    const url = Deno.env.get("SUPABASE_URL")
    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    const publicKey = Deno.env.get("SUPABASE_ANON_KEY")
    if (request.method !== "POST" || !proxySecret || proxySecret.length < 32 || !hmacSecret || hmacSecret.length < 32 || !url || !secret || !publicKey) return fail()
    const encoder = new TextEncoder()
    const hmacKey = await crypto.subtle.importKey("raw", encoder.encode(hmacSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    const digest = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("")
    const candidate = request.headers.get("x-simpres-proxy-secret") || ""
    const [a, b] = await Promise.all([digest(`proxy:${candidate}`), digest(`proxy:${proxySecret}`)])
    let diff = 0
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
    const ip = request.headers.get("x-simpres-client-ip") || ""
    if (diff !== 0 || !/^[0-9a-fA-F:.]{3,45}$/.test(ip)) return fail()
    if (Number(request.headers.get("content-length") || "0") > 4096) return fail()
    const data = await request.json()
    if (typeof data?.id !== "string" || typeof data?.password !== "string" || data.password.length > 1024) return fail()
    const id = data.id.replace(/^ +| +$/g, "").toLowerCase()
    if (!/^[a-z0-9._-]{3,32}$/.test(id)) return fail()
    const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } })
    const [idLimit, ipLimit] = await Promise.all([
      admin.rpc("server_take_staff_login_attempt", { p_id_hash: await digest(`id:${id}`) }),
      admin.rpc("server_take_staff_login_attempt", { p_id_hash: await digest(`ip:${ip.toLowerCase()}`) }),
    ])
    if (idLimit.error || ipLimit.error || idLimit.data !== true || ipLimit.data !== true) return fail()
    const found = await admin.rpc("server_find_staff_by_administrator_id", { p_id: id })
    if (found.error || !found.data) return fail()
    const user = await admin.auth.admin.getUserById(found.data)
    if (user.error || !user.data.user?.email || !user.data.user.email_confirmed_at) return fail()
    const client = createClient(url, publicKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const signed = await client.auth.signInWithPassword({ email: user.data.user.email, password: data.password })
    if (signed.error || !signed.data.session) return fail()
    const role = await admin.from("staff_roles").select("role,active").eq("user_id", found.data).maybeSingle()
    if (role.error || !role.data?.active || !["admin", "petugas"].includes(role.data.role)) return fail()
    return new Response(JSON.stringify({ access_token: signed.data.session.access_token, refresh_token: signed.data.session.refresh_token }), {
      headers: { "content-type": "application/json", "cache-control": "no-store", "pragma": "no-cache" },
    })
  } catch {
    return fail()
  }
})
