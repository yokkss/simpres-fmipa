import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { checkPosterBytes } from "../supabase/functions/_shared/posterImage.ts"

const png = (width: number, height: number) => {
  const b = new Uint8Array(33)
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52])
  new DataView(b.buffer).setUint32(16, width)
  new DataView(b.buffer).setUint32(20, height)
  return b
}

test("accepts a 1080 x 1350 PNG and a larger 4:5 PNG", () => {
  assert.deepEqual(checkPosterBytes(png(1080, 1350)), { ok: true, ext: "png", contentType: "image/png", width: 1080, height: 1350 })
  assert.equal(checkPosterBytes(png(2160, 2700)).ok, true)
})

test("accepts other sizes and ratios, rejects non-images", () => {
  assert.equal(checkPosterBytes(png(1080, 1080)).ok, true)
  assert.equal(checkPosterBytes(png(736, 1041)).ok, true)
  assert.equal(checkPosterBytes(new TextEncoder().encode("<html>not an image</html>")).ok, false)
  assert.equal(checkPosterBytes(new Uint8Array()).ok, false)
})

test("reads the real test poster", () => {
  const bytes = new Uint8Array(readFileSync(new URL("../output/poster-robotika-iot-1080x1350.png", import.meta.url)))
  const result = checkPosterBytes(bytes)
  assert.equal(result.ok, true)
})
