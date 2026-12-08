// Checks an uploaded poster by its bytes (not the declared type): JPEG, PNG or
// WebP, at most 3 MB (1080 x 1350 px is only advised). Pure function, also
// unit-tested from tests/posterImage.test.ts.
export const POSTER_MAX_BYTES = 3 * 1024 * 1024

export type PosterCheck =
  | { ok: true; ext: "jpg" | "png" | "webp"; contentType: string; width: number; height: number }
  | { ok: false; error: string }

const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0
const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1]
const u16le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8)
const u24le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)
const ascii = (b: Uint8Array, i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n))

function size(b: Uint8Array): { ext: "jpg" | "png" | "webp"; contentType: string; width: number; height: number } | null {
  if (b.length > 24 && b[0] === 0x89 && ascii(b, 1, 3) === "PNG" && ascii(b, 12, 4) === "IHDR") {
    return { ext: "png", contentType: "image/png", width: u32be(b, 16), height: u32be(b, 20) }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue }
      const marker = b[i + 1]
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue }
      const length = u16be(b, i + 2)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { ext: "jpg", contentType: "image/jpeg", width: u16be(b, i + 7), height: u16be(b, i + 5) }
      }
      i += 2 + length
    }
    return null
  }
  if (b.length > 30 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
    const chunk = ascii(b, 12, 4)
    if (chunk === "VP8X") return { ext: "webp", contentType: "image/webp", width: u24le(b, 24) + 1, height: u24le(b, 27) + 1 }
    if (chunk === "VP8 ") return { ext: "webp", contentType: "image/webp", width: u16le(b, 26) & 0x3fff, height: u16le(b, 28) & 0x3fff }
    if (chunk === "VP8L") {
      const bits = (b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24)) >>> 0
      return { ext: "webp", contentType: "image/webp", width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
  }
  return null
}

export function checkPosterBytes(bytes: Uint8Array): PosterCheck {
  if (!bytes.length) return { ok: false, error: "Poster lomba wajib diunggah." }
  if (bytes.length > POSTER_MAX_BYTES) return { ok: false, error: "Ukuran poster maksimal 3 MB." }
  const info = size(bytes)
  if (!info) return { ok: false, error: "Poster harus berupa JPG, PNG, atau WebP." }
  // 1080 x 1350 px (4:5) is only a recommendation; any dimensions are accepted.
  return { ok: true, ...info }
}
