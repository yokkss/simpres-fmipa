import React, { useEffect, useState } from "react"
import Icon from "../../components/ui/Icon"
import { submissionPosterUrl } from "../../services/submissionPosters"

/** Shows the poster/pamphlet a submitter sent with a competition submission. */
export const SubmissionPosterCard: React.FC<{ path?: string; title: string }> = ({ path, title }) => {
  const [url, setUrl] = useState<string>()
  const [error, setError] = useState("")

  useEffect(() => {
    setUrl(undefined)
    setError("")
    if (!path) return
    let active = true
    submissionPosterUrl(path)
      .then((signed) => { if (active) setUrl(signed) })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Poster belum dapat dimuat.") })
    return () => { active = false }
  }, [path])

  return (
    <div className="verification-cert-card" style={{ margin: 0, alignItems: "flex-start" }}>
      <div className="cert-card-icon-box">
        <Icon name="file" size={30} />
      </div>
      <div className="cert-card-info" style={{ flex: 1 }}>
        <span className="cert-type-tag">Poster / Pamflet dari Pengaju</span>
        {!path ? (
          <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748b" }}>
            Pengaju tidak mengirim poster (pengajuan lama). Unggah poster saat menyetujui.
          </p>
        ) : url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: "8px" }}>
            <img src={url} alt={`Poster ${title}`} style={{ width: "180px", aspectRatio: "4 / 5", objectFit: "cover", borderRadius: "10px", border: "1px solid #e2e8f0" }} />
          </a>
        ) : (
          <p role="status" style={{ margin: "6px 0 0", fontSize: "13px", color: error ? "#b91c1c" : "#64748b" }}>
            {error || "Memuat poster…"}
          </p>
        )}
      </div>
    </div>
  )
}

export default SubmissionPosterCard
