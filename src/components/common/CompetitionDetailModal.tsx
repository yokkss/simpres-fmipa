import React from "react"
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

  if (!competition) return null

  const isNonAcademic = (competition.category || "").toLowerCase().includes("non")
  const categoryTheme = isNonAcademic ? "non-akademik" : "akademik"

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
      <section className="detail-panel">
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
            <div>
              <span className="detail-summary-icon">
                <Icon name="user" size={19} />
              </span>
              <div>
                <p>Peserta</p>
                <b>Mahasiswa aktif</b>
              </div>
            </div>
          </div>
          <div className="detail-copy">
            <h3>Tentang Kompetisi</h3>
            <p>
              {competition.description ||
                "Kompetisi tingkat nasional yang menjadi wadah bagi mahasiswa untuk mengembangkan gagasan, kemampuan analitis, dan inovasi. Peserta berkesempatan memperluas jejaring sekaligus memperoleh pengalaman berharga."}
            </p>
            <h3>Persyaratan Peserta</h3>
            <ul>
              <li>
                Mahasiswa aktif program sarjana atau diploma di lingkungan FMIPA
                / Universitas Udayana.
              </li>
              <li>
                Dapat mendaftar individu atau tim beranggotakan 2-3 orang.
              </li>
              <li>
                Melampirkan Kartu Tanda Mahasiswa (KTM) yang masih berlaku.
              </li>
            </ul>
          </div>
        </div>
        <div className="detail-actions">
          <button className="secondary" onClick={onClose}>
            Kembali
          </button>
          <button
            className="primary"
            onClick={() => {
              if (competition.link) {
                window.open(competition.link, "_blank", "noopener,noreferrer")
              } else {
                alert("Membuka portal pendaftaran eksternal resmi (simulasi).")
              }
            }}
          >
            Kunjungi Pendaftaran <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
    </div>
  )

  if (typeof document === "undefined") return null
  return createPortal(modalContent, document.body)
}

export default CompetitionDetailModal
