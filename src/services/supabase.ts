import { createClient } from "@supabase/supabase-js"
import { Database } from "../types/database.types"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Read the password-reset link before the client consumes the URL hash.
const linkHash = typeof window === "undefined" ? "" : window.location.hash
const linkParams = new URLSearchParams(linkHash.startsWith("#") ? linkHash.slice(1) : linkHash)

/** "ready" after a valid reset link, "invalid" for an expired/used one, null otherwise. */
export let passwordRecovery: "ready" | "invalid" | null =
  linkParams.get("type") === "recovery" ? "ready"
    : linkParams.get("error_code") === "otp_expired" ? "invalid"
      : null

// The app can still run with its prototype data when configuration is absent.
export const supabase = supabaseUrl && supabaseKey
  ? createClient<Database>(supabaseUrl, supabaseKey)
  : null

// Subscribed right away so the PASSWORD_RECOVERY event is not missed.
supabase?.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") passwordRecovery = "ready"
})
