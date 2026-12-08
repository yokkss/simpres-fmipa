import { createClient } from "npm:@supabase/supabase-js@2.119.0"

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"])
const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" }

Deno.serve(async (request) => {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { ...headers, allow: "GET" } })

  const params = new URL(request.url).searchParams
  const newsId = params.get("id")
  // kind=avatar: profile photo of the student whose news is published.
  const avatar = params.get("kind") === "avatar"
  if (!newsId || !uuid.test(newsId)) return new Response(null, { status: 404, headers })

  const url = Deno.env.get("SUPABASE_URL")
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  if (!url || !key) return new Response(null, { status: 503, headers })

  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: path, error } = await db.rpc(
      avatar ? "server_published_news_avatar_path" : "server_published_news_photo_path", { p_news_id: newsId })
    if (error) return new Response(null, { status: 503, headers })
    if (typeof path !== "string") return new Response(null, { status: 404, headers })

    const { data: photo, error: storageError } = await db.storage.from(avatar ? "student-profile-photos" : "achievement-photos").download(path)
    if (storageError || !photo || !imageTypes.has(photo.type)) {
      return new Response(null, { status: 404, headers })
    }
    return new Response(photo, { headers: { ...headers, "content-type": photo.type } })
  } catch {
    return new Response(null, { status: 503, headers })
  }
})
