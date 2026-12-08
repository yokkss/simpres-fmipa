// Reads or updates a small allowlist of Supabase Auth settings for SIMPRES.
// Uses SUPABASE_ACCESS_TOKEN from .env.local and never prints secrets.
//
//   node scripts/supabase-auth-config.mjs            → show current values
//   node scripts/supabase-auth-config.mjs apply      → apply the SIMPRES values below
import { readFileSync } from "node:fs"

const PROJECT_REF = "wzqapvsipxzzdlawmwrq"
const SITE_URL = "https://simpres-fmipa.vercel.app"

// The only settings this script is allowed to change.
const DESIRED = {
  mailer_autoconfirm: false, // "Confirm email" on: new users must click the email link
  site_url: SITE_URL,
  uri_allow_list: `${SITE_URL},${SITE_URL}/**,http://localhost:8443,http://localhost:8443/**`,
}

const SHOWN = [
  "site_url", "uri_allow_list", "disable_signup", "external_email_enabled",
  "mailer_autoconfirm", "password_min_length", "password_hibp_enabled",
  "rate_limit_email_sent", "smtp_host", "smtp_port", "smtp_admin_email", "smtp_sender_name",
]

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8")
const token = env.match(/^SUPABASE_ACCESS_TOKEN=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "")
if (!token) throw new Error("SUPABASE_ACCESS_TOKEN is missing in .env.local")

const endpoint = `https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`
const headers = { Authorization: `Bearer ${token}`, "content-type": "application/json" }

const show = (config) => {
  for (const key of SHOWN) console.log(`${key} = ${JSON.stringify(config[key])}`)
  console.log(`smtp_pass set = ${Boolean(config.smtp_pass)}`)
}

const read = async () => {
  const response = await fetch(endpoint, { headers })
  if (!response.ok) throw new Error(`Read failed: HTTP ${response.status} ${await response.text()}`)
  return response.json()
}

if (process.argv[2] === "apply") {
  const response = await fetch(endpoint, { method: "PATCH", headers, body: JSON.stringify(DESIRED) })
  if (!response.ok) throw new Error(`Update failed: HTTP ${response.status} ${await response.text()}`)
  console.log("Updated. Current values:")
}
show(await read())
