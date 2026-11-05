import React, { FormEvent, useState } from "react"
import Icon from "../../components/ui/Icon"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { PageHeader } from "../../components/common/PageHeader"
import { SKPI_RESULTS } from "../../services/skpiPoints"
import { useApp } from "../../context/AppContext"

export const PRESTASI_CATEGORIES = [
  "Akademik dan Ilmiah",
  "Olahraga",
  "Seni dan Budaya",
  "Teknologi dan Inovasi",
  "Kewirausahaan",
  "Pengabdian dan Sosial",
]

export const TINGKAT_OPTIONS = [
  "Universitas",
  "Regional",
  "Nasional",
  "Internasional",
]

export interface FormTambahPrestasiProps {
  onSuccess?: (data: {
    title: string
    event?: string
    category: string
    level: string
    organizer?: string
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    photo?: string
    document?: string
    documentUrl?: string
    filesCount?: number
    studentName?: string
    nim?: string
    prodi?: string
  }) => void
  onCancel?: () => void
}

const formatSubmissionDate = (rawDate: string): string => {
  if (!rawDate) return "Hari ini"
  try {
    const d = new Date(rawDate)
    if (isNaN(d.getTime())) return rawDate
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  } catch {
    return rawDate
  }
}

interface FileUploadItem {
  name: string
  size: string
  url?: string
}

export const FormTambahPrestasi: React.FC<FormTambahPrestasiProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { currentUser } = useApp()
  const [message, setMessage] = useState("")
  const [kategori, setKategori] = useState("")
  const [tingkat, setTingkat] = useState("")
  const [files, setFiles] = useState<FileUploadItem[]>([])
  const [photoPreview, setPhotoPreview] = useState<string>("")
  const [photoFileName, setPhotoFileName] = useState<string>("")
  const [namaPrestasi, setNamaPrestasi] = useState("")
  const [namaKompetisi, setNamaKompetisi] = useState("")
  const [penyelenggara, setPenyelenggara] = useState("")
  const [tanggal, setTanggal] = useState("")
  const [capaian, setCapaian] = useState("")
  const [skpiResult, setSkpiResult] = useState("")
  const [lokasi, setLokasi] = useState("")
  const [deskripsi, setDeskripsi] = useState("")
  const [kesanPesan, setKesanPesan] = useState("")
  const [previewDoc, setPreviewDoc] = useState<FileUploadItem | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files)
      selectedFiles.forEach((f) => {
        const reader = new FileReader()
        reader.onload = (ev) => {
          setFiles((prev) => [
            ...prev,
            {
              name: f.name,
              size: (f.size / (1024 * 1024)).toFixed(2) + " MB",
              url: ev.target?.result as string,
            },
          ])
        }
        reader.readAsDataURL(f)
      })
    }
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setPhotoFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setPhotoPreview(ev.target.result as string)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!kategori || !tingkat || !skpiResult) {
      setMessage("Mohon pilih kategori, tingkat prestasi, dan kategori hasil SKPI terlebih dahulu.")
      return
    }

    const docName = files.length > 0 ? files[0].name : "Tidak ada berkas dipilih"
    const docUrl = files.length > 0 ? files[0].url : undefined
    const formattedDate = tanggal ? formatSubmissionDate(tanggal) : "Hari ini"

    setMessage(
      "Pengajuan prestasi berhasil dikirim! Menunggu verifikasi admin.",
    )
    setTimeout(() => {
      onSuccess?.({
        title: namaPrestasi || "Prestasi Mahasiswa FMIPA",
        event: namaKompetisi || namaPrestasi || "Kompetisi Mahasiswa",
        category: kategori,
        level: tingkat,
        organizer: penyelenggara || "Universitas Udayana",
        date: formattedDate,
        rank: capaian || "Penerima Penghargaan",
        skpiResult,
        location: lokasi || "Kampus Sudirman / Online",
        description:
          deskripsi ||
          "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana.",
        quote: kesanPesan || "",
        photo:
          photoPreview ||
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
        document: docName,
        documentUrl: docUrl,
        filesCount: files.length,
        studentName: currentUser?.name || "Mahasiswa FMIPA",
        nim: currentUser?.nim || "—",
        prodi: currentUser?.prodi || "—",
      })
    }, 1200)
  }

  return (
    <div className="submit-page-wrapper">
      <PageHeader
        eyebrow="PENGAJUAN PRESTASI"
        title="Ajukan Prestasi Baru"
        description="Lengkapi informasi prestasi di kolom kiri, lampirkan berkas sertifikat dan foto dokumentasi di kolom kanan untuk verifikasi admin."
      />

      <form className="submit-grid-layout" onSubmit={submit}>
        {/* Kolom Kiri: Informasi Prestasi */}
        <div className="submit-col-left">
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>01</span>
              <div>
                <h2>Informasi Prestasi</h2>
                <p>
                  Masukkan detail utama capaian dan rekam jejak kompetisimu.
                </p>
              </div>
            </div>

            <div className="form-fields-grid">
              <label className="col-span-2">
                <span className="form-label-title">
                  Nama Prestasi <span className="req-star">*</span>
                </span>
                <input
                  required
                  value={namaPrestasi}
                  onChange={(e) => setNamaPrestasi(e.target.value)}
                  placeholder="Contoh: Juara 1 Olimpiade Matematika Nasional"
                />
              </label>

              <label className="col-span-2">
                <span className="form-label-title">
                  Nama Kompetisi / Kegiatan <span className="req-star">*</span>
                </span>
                <input
                  required
                  value={namaKompetisi}
                  onChange={(e) => setNamaKompetisi(e.target.value)}
                  placeholder="Nama resmi ajang perlombaan atau seminar"
                />
              </label>

              <div className="form-field-group">
                <span className="form-label-title">
                  Kategori Prestasi <span className="req-star">*</span>
                </span>
                <CustomDropdown
                  id="kategori-prestasi-select"
                  options={PRESTASI_CATEGORIES}
                  value={kategori}
                  onChange={setKategori}
                  placeholder="Pilih kategori"
                  required
                />
              </div>

              <div className="form-field-group">
                <span className="form-label-title">
                  Tingkat Prestasi <span className="req-star">*</span>
                </span>
                <CustomDropdown
                  id="tingkat-prestasi-select"
                  options={TINGKAT_OPTIONS}
                  value={tingkat}
                  onChange={setTingkat}
                  placeholder="Pilih tingkat"
                  required
                />
              </div>

              {/* Baris Capaian & Hasil SKPI */}
              <label>
                <span className="form-label-title">
                  Capaian / Peringkat <span className="req-star">*</span>
                </span>
                <input
                  required
                  value={capaian}
                  onChange={(e) => setCapaian(e.target.value)}
                  placeholder="Contoh: Juara 1 / Medali Emas / Finalis"
                />
              </label>

              <div className="form-field-group">
                <span className="form-label-title">
                  Kategori Hasil untuk Poin SKPI <span className="req-star">*</span>
                </span>
                <CustomDropdown
                  id="skpi-result-select"
                  options={[...SKPI_RESULTS]}
                  value={skpiResult}
                  onChange={setSkpiResult}
                  placeholder="Pilih hasil kompetisi"
                  required
                />
              </div>

              {/* Baris Tanggal & Tempat Pelaksanaan */}
              <label>
                <span className="form-label-title">
                  Tanggal Prestasi <span className="req-star">*</span>
                </span>
                <input
                  required
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </label>

              <label>
                <span className="form-label-title">
                  Tempat / Moda Pelaksanaan <span className="req-star">*</span>
                </span>
                <input
                  required
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Contoh: Kampus Sudirman / Online (Zoom)"
                />
              </label>

              {/* Penyelenggara (Full Width) */}
              <label className="col-span-2">
                <span className="form-label-title">
                  Penyelenggara <span className="req-star">*</span>
                </span>
                <input
                  required
                  value={penyelenggara}
                  onChange={(e) => setPenyelenggara(e.target.value)}
                  placeholder="Nama institusi atau panitia penyelenggara (contoh: Universitas Indonesia / Pusat Prestasi Nasional)"
                />
              </label>

              {/* Deskripsi Prestasi & Peran (Kiri) dan Kesan & Pesan (Kanan) berdampingan */}
              <label>
                <span className="form-label-title">
                  Deskripsi Prestasi & Peran <span className="req-star">*</span>
                </span>
                <textarea
                  required
                  rows={4}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Ceritakan secara singkat pencapaian, peran, dan karya yang dilombakan..."
                  style={{ minHeight: "115px", resize: "vertical" }}
                />
              </label>

              <label>
                <span className="form-label-title">
                  Kesan & Pesan <span className="req-star">*</span>
                </span>
                <textarea
                  required
                  rows={4}
                  value={kesanPesan}
                  onChange={(e) => setKesanPesan(e.target.value)}
                  placeholder="Ceritakan kesan selama kompetisi dan pesan atau motivasi untuk rekan FMIPA..."
                  style={{ minHeight: "115px", resize: "vertical" }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Dokumen Pendukung, Foto Penerima, Panduan & Aksi */}
        <div className="submit-col-right">
          {/* Card Dokumen Pendukung */}
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>02</span>
              <div>
                <h2>Dokumen Sertifikat Pendukung</h2>
                <p>
                  Unggah berkas sertifikat atau piagam penghargaan asli (format PDF, JPG, PNG) untuk diperiksa dan diverifikasi oleh admin kemahasiswaan.
                </p>
              </div>
            </div>

            <label className="upload-zone-modern">
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
              <span className="upload-icon-circle">
                <Icon name="upload" size={24} />
              </span>
              <b>Pilih berkas sertifikat atau tarik ke sini</b>
              <p>Mendukung format PDF, JPG, PNG (Maks. 10 MB per berkas)</p>
              <span className="upload-browse-btn">Pilih Berkas Dokumen</span>
            </label>

            {files.length > 0 && (
              <div className="uploaded-files-list">
                <span className="uploaded-files-title">
                  Berkas Terlampir ({files.length}):
                </span>
                {files.map((file, idx) => (
                  <div className="uploaded-file-chip" key={idx}>
                    <Icon name="file" size={16} />
                    <span className="file-name" title={file.name}>
                      {file.name}
                    </span>
                    <span className="file-size">{file.size}</span>
                    {file.url && (
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(file)}
                        style={{
                          background: "#e0f2fe",
                          color: "#0369a1",
                          border: "none",
                          borderRadius: "4px",
                          padding: "2px 6px",
                          fontSize: "11px",
                          fontWeight: 600,
                          cursor: "pointer",
                          marginLeft: "4px",
                        }}
                      >
                        Pratinjau
                      </button>
                    )}
                    <button
                      type="button"
                      className="file-remove-btn"
                      onClick={() => removeFile(idx)}
                      aria-label="Hapus berkas"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 03: Foto Dokumentasi Penerima Prestasi (Individu / Tim) */}
          <div className="form-card-panel">
            <div className="form-section-title">
              <span>03</span>
              <div>
                <h2>Foto Penerima Prestasi (Individu / Tim)</h2>
                <p>
                  Unggah foto penerima prestasi atau tim. Foto ini akan dipakai
                  untuk berita prestasi resmi FMIPA jika lolos verifikasi admin.
                </p>
              </div>
            </div>

            {photoPreview ? (
              <div className="photo-preview-box">
                <img
                  src={photoPreview}
                  alt="Foto Penerima Prestasi"
                  className="photo-preview-img"
                />
                <div className="photo-preview-info">
                  <div className="photo-preview-name">
                    <Icon name="check" size={16} />
                    <span>
                      {photoFileName || "Foto dokumentasi pemenang terpilih"}
                    </span>
                  </div>
                  <small className="photo-preview-hint">
                    Foto ini akan otomatis digunakan pada portal berita prestasi
                    saat disetujui admin.
                  </small>
                  <button
                    type="button"
                    className="photo-remove-btn"
                    onClick={() => {
                      setPhotoPreview("")
                      setPhotoFileName("")
                    }}
                  >
                    Ganti / Hapus Foto
                  </button>
                </div>
              </div>
            ) : (
              <label className="upload-zone-modern photo-upload-zone">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handlePhotoChange}
                />
                <span className="upload-icon-circle">
                  <Icon name="user" size={24} />
                </span>
                <b>Unggah Foto Orang / Tim Juara</b>
                <p>Format JPG, PNG, WEBP (Maksimal 5 MB)</p>
                <span className="upload-browse-btn">
                  Pilih Foto Dokumentasi
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Bagian Bawah Penuh: Ketentuan SKPI & Aksi Kirim (Rata Kiri-Kanan / Full Width) */}
        <div className="submit-full-width">
          {/* Card Panduan & Ketentuan SKPI */}
          <div className="form-card-panel guide-panel">
            <div className="guide-header">
              <span className="guide-icon">
                <Icon name="sparkle" size={18} />
              </span>
              <div>
                <h3>Ketentuan Verifikasi SKPI & Berita</h3>
                <small>Pedoman verifikasi oleh tim validator FMIPA</small>
              </div>
            </div>
            <ul className="guide-checklist">
              <li>
                <span className="check-bullet">✓</span>
                <div>
                  <b>Sertifikat Asli & Terverifikasi</b>
                  <p>
                    Memuat nama lengkap mahasiswa, tanggal, dan tanda
                    tangan/stempel resmi atau barcode.
                  </p>
                </div>
              </li>
              <li>
                <span className="check-bullet">✓</span>
                <div>
                  <b>Foto Dokumentasi Berkualitas Baik</b>
                  <p>
                    Menampilkan wajah penerima atau tim bersama medali, piagam,
                    atau piala penghargaan.
                  </p>
                </div>
              </li>
              <li>
                <span className="check-bullet">✓</span>
                <div>
                  <b>Poin SKPI & Publikasi Berita</b>
                  <p>
                    Setelah disetujui, prestasi akan tercatat di SKPI dan admin
                    dapat mempublikasikannya ke laman Berita Prestasi.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Action Card: Submit & Draft */}
          <div className="form-card-panel action-panel">
            {message && (
              <div
                className={`form-message ${message.includes("berhasil") ? "ok" : ""
                  }`}
              >
                <Icon
                  name={message.includes("berhasil") ? "check" : "alert"}
                  size={18}
                />
                <span>{message}</span>
              </div>
            )}

            <div className="submit-action-buttons">
              <button type="submit" className="primary wide-submit-btn">
                <span>Kirim Pengajuan Prestasi</span>
                <Icon name="arrow" size={17} />
              </button>
            </div>
            <small className="submit-disclaimer">
              Data yang dikirim akan masuk ke antrean verifikasi Admin SIMPRES
              FMIPA Universitas Udayana.
            </small>
          </div>
        </div>
      </form>

      {previewDoc && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDoc(null)}
          style={{ zIndex: 9999 }}
        >
          <div
            className="admin-modal-box large"
            style={{ maxWidth: "720px", background: "#ffffff", borderRadius: "16px", padding: "20px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                Pratinjau Berkas: {previewDoc.name}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                style={{ background: "transparent", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}
              >
                ✕
              </button>
            </div>
            <div style={{ maxHeight: "70vh", overflow: "auto", textAlign: "center" }}>
              {previewDoc.url?.startsWith("data:image/") || previewDoc.name.match(/\.(png|jpg|jpeg|webp)$/i) ? (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.name}
                  style={{ maxWidth: "100%", maxHeight: "65vh", objectFit: "contain", borderRadius: "8px" }}
                />
              ) : (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.name}
                  style={{ width: "100%", height: "500px", border: "none", borderRadius: "8px" }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FormTambahPrestasi
