import React, { useEffect, useState } from "react"
import Icon from "../ui/Icon"
import { POSTER_HEIGHT, POSTER_WIDTH, validatePosterFile } from "../../services/competitionPosters"

/** Picks one competition poster, checks type and size (max 3 MB; 1080 x 1350 is only advised) and shows a preview. */
export const PosterInput: React.FC<{
  file: File | null
  onChange: (file: File | null) => void
  id?: string
}> = ({ file, onChange, id = "competition-poster" }) => {
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<string>()
  const [dimensions, setDimensions] = useState("")

  useEffect(() => {
    setDimensions("")
    if (!file) { setPreview(undefined); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const pick = async (picked: File | undefined) => {
    setError("")
    if (!picked) return
    try {
      await validatePosterFile(picked)
      onChange(picked)
    } catch (err) {
      onChange(null)
      setError(err instanceof Error ? err.message : "Poster tidak valid.")
    }
  }

  const recommended = dimensions === `${POSTER_WIDTH} × ${POSTER_HEIGHT}`

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={`flex items-center gap-4 w-full p-3 rounded-xl border border-dashed bg-slate-50/60 cursor-pointer transition-colors hover:border-blue-400 hover:bg-blue-50/40 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-600 ${
          error ? "border-red-400" : "border-slate-300"
        }`}
      >
        <span className="w-16 aspect-[4/5] shrink-0 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center text-slate-400">
          {preview ? (
            <img
              src={preview}
              alt="Pratinjau poster"
              className="w-full h-full object-contain"
              onLoad={(e) => setDimensions(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}`)}
            />
          ) : (
            <Icon name="file" size={22} />
          )}
        </span>
        <span className="flex flex-col gap-1 min-w-0 flex-1">
          <span className={`text-sm font-semibold truncate ${file ? "text-slate-900" : "text-slate-700"}`}>
            {file ? file.name : "Unggah poster / pamflet lomba"}
          </span>
          <span className="text-xs text-slate-500">
            {file
              ? `${dimensions ? `${dimensions} px · ` : ""}${(file.size / 1024 / 1024).toFixed(2)} MB`
              : "JPG, PNG, atau WebP · maks. 3 MB"}
          </span>
          {file && dimensions && !recommended && (
            <span className="text-[11px] text-amber-700">
              Bukan {POSTER_WIDTH} × {POSTER_HEIGHT} px. Poster tetap diterima dan ditampilkan utuh dalam bingkai 4:5.
            </span>
          )}
        </span>
        <span className="shrink-0 rounded-lg bg-blue-600 text-white font-semibold px-3.5 py-2 text-xs">
          {file ? "Ganti" : "Pilih Berkas"}
        </span>
        <input
          id={id}
          type="file"
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            void pick(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </label>
      <p className="text-[11px] text-slate-500">
        Disarankan {POSTER_WIDTH} × {POSTER_HEIGHT} px (rasio 4:5). Di Informasi Lomba poster tampil dalam bingkai 4:5.
      </p>
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export default PosterInput
