import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"
import { studentLoginProxy } from "./server/studentLoginProxy.ts"

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const port = parseInt(process.env.PORT || "8443")

  return {
    plugins: [
      studentLoginProxy(env.VITE_SUPABASE_URL || "", env.STUDENT_LOGIN_PROXY_SECRET || ""),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      port,
      strictPort: true,
    },
    preview: {
      port,
    },
  }
})
