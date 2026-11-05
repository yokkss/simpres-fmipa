import React from "react"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { StudentProfile } from "../../types"
import { defaultStudentProfile } from "../../services/mockData"
import { ROUTES } from "../../routes/paths"
import { useApp } from "../../context/AppContext"

export interface ProfilMahasiswaProps {
  profile?: StudentProfile
  onEditProfile?: () => void
  onDownloadSkpi?: () => void
  onViewCertificate?: (title: string) => void
}

export const ProfilMahasiswa: React.FC<ProfilMahasiswaProps> = ({
  profile: propProfile,
  onEditProfile,
  onDownloadSkpi,
  onViewCertificate,
}) => {
  const navigate = useNavigate()
  const { currentUser } = useApp()

  const profile: StudentProfile = propProfile || {
    name: currentUser?.name || "Mahasiswa FMIPA",
    nim: currentUser?.nim || "—",
    prodi: currentUser?.prodi || "—",
    angkatan: currentUser?.entryYear ? String(currentUser.entryYear) : "2024",
    email: currentUser?.email || "—",
    verifiedCount: 0,
    totalPoints: 0,
  }
  const verifiedList = [
    [
      "Finalis Program Kreativitas Mahasiswa",
      "Riset & Inovasi",
      "Universitas",
      "10 September 2026",
    ],
    [
      "Juara 1 Hackathon Udayana",
      "Teknologi",
      "Universitas",
      "18 Agustus 2026",
    ],
    ["Medali Perak ONMIPA", "Akademik", "Nasional", "22 Mei 2026"],
  ]

  const handleDownload = () => {
    if (onDownloadSkpi) {
      onDownloadSkpi()
    } else {
      alert("Portofolio digital sedang diunduh (format PDF untuk SKPI).")
    }
  }

  const handleCertClick = (title: string) => {
    if (onViewCertificate) {
      onViewCertificate(title)
    } else {
      alert(`Membuka sertifikat ${title}`)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="PORTOFOLIO MAHASISWA"
        title="Portofolio Saya"
        description="Kumpulan prestasi terverifikasi selama masa studi di FMIPA."
        action={
          <button
            className="secondary"
            onClick={onEditProfile || (() => navigate(ROUTES.SETTINGS))}
          >
            <Icon name="user" size={17} /> Edit Profil
          </button>
        }
      />

      <section className="profile-card">
        <div className="large-avatar">
          {profile.name
            .split(" ")
            .slice(0, 2)
            .map((w) => w[0])
            .join("")
            .toUpperCase() || "AP"}
        </div>
        <div className="profile-main">
          <h2>{profile.name}</h2>
          <div className="profile-meta-block">
            <p>Program Studi {profile.prodi}</p>
            <p>Angkatan {profile.angkatan}</p>
          </div>
          <div className="profile-info-row">
            <span>
              NIM <b>{profile.nim}</b>
            </span>
            <span>
              Email <b>{profile.email}</b>
            </span>
          </div>
        </div>
        <div className="profile-score">
          <strong>{profile.verifiedCount}</strong>
          <span>
            Prestasi
            <br />
            Terverifikasi
          </span>
        </div>
      </section>

      <div
        className="section-head"
        style={{ paddingInline: 0, marginTop: "28px" }}
      >
        <div>
          <h2>Prestasi Disetujui</h2>
          <p>
            Dokumen yang telah diverifikasi dan disahkan oleh administrator.
          </p>
        </div>
        <button className="secondary" onClick={handleDownload}>
          <Icon name="file" size={17} /> Unduh Portofolio SKPI
        </button>
      </div>

      <div className="portfolio-list">
        {verifiedList.map((a, i) => (
          <div className="portfolio-card" key={a[0]}>
            <span className={`achievement-medal m${i}`}>
              <Icon name="award" size={25} />
            </span>
            <div className="portfolio-info">
              <span className="category">{a[1]}</span>
              <h3>{a[0]}</h3>
              <p>
                <span>
                  <Icon name="calendar" size={15} />
                  {a[3]}
                </span>
                <span>{a[2]}</span>
              </p>
            </div>
            <button
              className="certificate"
              onClick={() => handleCertClick(a[0])}
            >
              <Icon name="file" size={20} />
              <div>
                <b>Sertifikat</b>
                <small>Lihat dokumen</small>
              </div>
              <Icon name="arrow" size={17} />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}

export default ProfilMahasiswa
