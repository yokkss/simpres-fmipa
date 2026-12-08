import type { Plugin } from "vite"
import { isIP } from "node:net"

// Development-only proxy for /api/student-login and /api/staff-login. Never trust forwarded IP or proxy headers from clients.
export function studentLoginProxy(url: string, secret: string): Plugin {
  return {
    name: "student-login-proxy",
    apply: "serve",
    configureServer(server) {
      for (const fn of ["student-login", "staff-login"]) server.middlewares.use(`/api/${fn}`, async (req, res) => {
        const fail = (status: number) => {
          res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" })
          res.end(JSON.stringify({ error: "Login belum tersedia atau kredensial tidak valid." }))
        }
        if (req.method !== "POST" || !url || secret.length < 32) return fail(503)
        const ip = req.socket.remoteAddress?.replace(/^::ffff:/, "") || ""
        if (!isIP(ip) || (ip !== "127.0.0.1" && ip !== "::1")) return fail(403)
        if (!/^(localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(req.headers.host || "")) return fail(403)
        const origin = req.headers.origin
        if (origin && origin !== `http://${req.headers.host}` && origin !== `https://${req.headers.host}`) return fail(403)
        const chunks: Buffer[] = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 4096) return fail(413)
          chunks.push(chunk)
        }
        try {
          const response = await fetch(`${url}/functions/v1/${fn}`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-simpres-proxy-secret": secret,
              "x-simpres-client-ip": ip,
            },
            body: Buffer.concat(chunks),
            signal: AbortSignal.timeout(15000),
          })
          res.writeHead(response.status, { "content-type": "application/json", "cache-control": "no-store" })
          res.end(await response.text())
        } catch {
          fail(503)
        }
      })
    },
  }
}
