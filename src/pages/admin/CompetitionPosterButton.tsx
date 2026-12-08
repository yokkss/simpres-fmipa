import React, { useRef, useState } from "react"
import Icon from "../../components/ui/Icon"
import { useApp } from "../../context/AppContext"
import { uploadPoster } from "../../services/competitionPosters"
import type { CompetitionItem } from "../../types"

/** Adds or replaces the poster of a competition that is already published. */
export const CompetitionPosterButton: React.FC<{ competition: CompetitionItem }> = ({ competition }) => {
  const { setCompetitionPoster } = useApp()
  const input = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const id = typeof competition.id === "string" ? competition.id : undefined

  const pick = async (file: File | undefined) => {
    if (!file || !id || saving) return
    setSaving(true)
    setMessage("")
    try {
      const path = await uploadPoster(file)
      await setCompetitionPoster(id, path)
      setMessage("Poster tersimpan.")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Poster gagal disimpan.")
    } finally {
      setSaving(false)
      if (input.current) input.current.value = ""
    }
  }

  if (!id) return null
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", marginRight: "12px" }}>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      <button
        type="button"
        className="detail-link"
        disabled={saving}
        onClick={() => input.current?.click()}
        style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 600 }}
        title="Poster 1080 × 1350 px, JPG/PNG/WebP, maks. 3 MB"
      >
        <Icon name="upload" size={13} />
        {saving ? "Mengunggah…" : competition.posterUrl ? "Ganti Poster" : "Tambah Poster"}
      </button>
      {message && <small role="status" style={{ maxWidth: "220px", color: message === "Poster tersimpan." ? "#047857" : "#b91c1c" }}>{message}</small>}
    </span>
  )
}

export default CompetitionPosterButton
