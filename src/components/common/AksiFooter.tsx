import React from "react"
import { useNavigate } from "react-router-dom"
import { ROUTES } from "../../routes/paths"

type Page = "dashboard" | "submit" | "portfolio" | "competitions" | "news" | "settings" | "admin" | "adminAnalytics"

export const AksiFooter: React.FC<{ setPage: (p: Page) => void }> = ({
  setPage,
}) => {
  const navigate = useNavigate()

  const handleNewsCategoryClick = (categoryName: string) => {
    navigate(`${ROUTES.NEWS}?kategori=${encodeURIComponent(categoryName)}`)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  return (
    <footer className="aksi-footer-container">
      <div className="aksi-footer-inner">
        {/* Top 4 Columns Grid */}
        <div className="aksi-footer-grid">
          {/* Column 1: Brand & Profile */}
          <div className="aksi-footer-col brand-col">
            <div
              className="aksi-footer-brand"
              onClick={() => setPage("dashboard")}
            >
              <img
                src="/logo.png"
                alt="Logo FMIPA UNUD"
                className="footer-logo-img"
              />
              <div>
                <strong>SIMPRES FMIPA</strong>
                <small>Universitas Udayana</small>
              </div>
            </div>
            <p className="footer-brand-desc">
              Platform terpadu pencatatan portofolio, verifikasi dokumen
              kejuaraan, dan apresiasi prestasi mahasiswa Fakultas MIPA
              Universitas Udayana menuju rekognisi akademik bertaraf global.
            </p>
            <div className="footer-accreditation">
              <span className="badge-dot" />
              <span>Fakultas MIPA • Kampus Bukit Jimbaran</span>
            </div>
          </div>

          {/* Column 2: Navigasi Cepat */}
          <div className="aksi-footer-col">
            <h4 className="footer-col-title">Navigasi Utama</h4>
            <ul className="footer-links-list">
              <li>
                <button type="button" onClick={() => setPage("dashboard")}>
                  Beranda
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPage("competitions")}>
                  Informasi Lomba Terkini
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPage("news")}>
                  Berita & Galeri Juara
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPage("portfolio")}>
                  Portofolio Mahasiswa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    alert(
                      "Panduan SKPI: Pedoman pengajuan poin Surat Keterangan Pendamping Ijazah dapat diunduh di portal akademik FMIPA.",
                    )
                  }
                >
                  Panduan & Regulasi SKPI
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Bidang Prestasi */}
          <div className="aksi-footer-col">
            <h4 className="footer-col-title">Bidang Prestasi</h4>
            <ul className="footer-links-list">
              <li>
                <button
                  type="button"
                  onClick={() => handleNewsCategoryClick("Akademik dan Ilmiah")}
                >
                  Sains Eksakta & Olimpiade
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNewsCategoryClick("Akademik dan Ilmiah")}
                >
                  Program Kreativitas Mahasiswa (PKM)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    handleNewsCategoryClick("Teknologi dan Inovasi")
                  }
                >
                  Teknologi & Solusi Digital
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNewsCategoryClick("Olahraga")}
                >
                  Olahraga & Seni Budaya
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNewsCategoryClick("Akademik dan Ilmiah")}
                >
                  Kompetisi Internasional
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Kontak & Helpdesk */}
          <div className="aksi-footer-col">
            <h4 className="footer-col-title">Kontak & Layanan</h4>
            <div className="footer-contact-info">
              <p>
                <strong>Gedung Dekanat FMIPA</strong>
                <br />
                Kampus Bukit Jimbaran, Badung, Bali 80361
              </p>
              <p>
                <strong>Email Kemahasiswaan:</strong>
                <br />
                <a href="mailto:kemahasiswaan.fmipa@unud.ac.id">
                  kemahasiswaan.fmipa@unud.ac.id
                </a>
              </p>
              <p>
                <strong>Jam Pelayanan:</strong>
                <br />
                Senin – Jumat: 08.00 – 16.00 WITA
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Socials */}
        <div className="aksi-footer-bottom">
          <div className="footer-copyright-text">
            © 2026 SIMPRES FMIPA Universitas Udayana. Seluruh Hak Cipta
            Dilindungi.
          </div>

          <div className="footer-bottom-links">
            <span className="footer-bottom-tag">
              Inovasi • Prestasi • Karakter
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
