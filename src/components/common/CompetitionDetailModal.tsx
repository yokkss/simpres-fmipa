import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Icon from "../ui/Icon"
import { CompetitionItem } from "../../types"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"

export interface CompetitionDetailModalProps {
  competition: CompetitionItem | null
  onClose: () => void
}

export const CompetitionDetailModal: React.FC<CompetitionDetailModalProps> = ({
  competition,
  onClose,
}) => {
  useBodyScrollLock(Boolean(competition))
  const [expanded, setExpanded] = useState(false)
  useEffect(() => { setExpanded(false) }, [competition?.id, competition?.title])

  if (!competition) return null

  const isNonAcademic = (competition.category || "").toLowerCase().includes("non")
  const categoryTheme = isNonAcademic ? "non-akademik" : "akademik"

  const registrationUrl = competition.link && /^https?:\/\//i.test(competition.link) ? competition.link : null
  const description = competition.description || "Deskripsi belum tersedia."
  const longDescription = description.length > 320

  const modalContent = (
    <div
      className="detail-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="competition-title"
    >
      <button
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Tutup detail"
      />
      <section className={`detail-panel${competition.posterUrl ? " has-poster" : ""}`}>
        <div className={competition.posterUrl ? "detail-with-poster" : undefined}>
        {competition.posterUrl && (
          <a className="detail-poster" href={competition.posterUrl} target="_blank" rel="noopener noreferrer" aria-label="Buka poster ukuran penuh">
            <img src={competition.posterUrl} alt={`Poster ${competition.title}`} />
          </a>
        )}
        <div className={competition.posterUrl ? "detail-main" : undefined}>
        <div className={`detail-hero ${categoryTheme}`}>
          <div>
            <span className="category">PENDAFTARAN DIBUKA</span>
            <h2 id="competition-title">{competition.title}</h2>
            <p>{competition.organizer}</p>
          </div>
          <Icon
            name={
              competition.category === "Karya Tulis"
                ? "file"
                : competition.category === "Teknologi"
                  ? "grid"
                  : "award"
            }
            size={44}
          />
          <button className="modal-close" onClick={onClose} aria-label="Tutup">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="detail-body">
          <div className="detail-summary">
            <div>
              <span className="detail-summary-icon">
                <Icon name="calendar" size={19} />
              </span>
              <div>
                <p>Batas pendaftaran</p>
                <b>{competition.deadline}</b>
              </div>
            </div>
            <div>
              <span className="detail-summary-icon">
                <Icon name="award" size={19} />
              </span>
              <div>
                <p>Kategori</p>
                <b>{competition.category}</b>
              </div>
            </div>
          </div>
          <div className="detail-copy">
            <h3>Tentang Kompetisi</h3>
            <p style={{ whiteSpace: "pre-line" }}>
              {longDescription && !expanded ? `${description.slice(0, 320).trimEnd()}…` : description}
            </p>
            {longDescription && (
              <button type="button" className="text-button" onClick={() => setExpanded((open) => !open)}>
                {expanded ? "Tampilkan lebih sedikit" : "Baca selengkapnya"}
              </button>
            )}
          </div>
        </div>
        <div className="detail-actions">
          <button className="secondary" onClick={onClose}>
            Kembali
          </button>
          {registrationUrl ? (
            <a className="primary" href={registrationUrl} target="_blank" rel="noopener noreferrer">
              Kunjungi Pendaftaran <Icon name="arrow" size={17} />
            </a>
          ) : <p>Tautan pendaftaran belum tersedia.</p>}
        </div>
        </div>
        </div>
      </section>
    </div>
  )

  if (typeof document === "undefined") return null
  return createPortal(modalContent, document.body)
}

export default CompetitionDetailModal
