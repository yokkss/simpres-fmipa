import React, { FormEvent, useEffect, useState } from "react"
import Icon from "../../components/ui/Icon"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { PageHeader } from "../../components/common/PageHeader"
import { SKPI_RESULTS } from "../../services/skpiPoints"
import { validateEvidence } from "../../services/achievementFiles"

import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_TYPES, PARTICIPATION_TYPES } from "../../types"
import { isValidAcademicYear } from "../../services/academicYear"
import { normalizeGroupMembers } from "../../services/achievementParticipants"
import { useApp } from "../../context/AppContext"

export const PRESTASI_CATEGORIES = ACHIEVEMENT_CATEGORIES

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
    supervisorName?: string
    achievementType: string
    academicYear: string
    assignmentLetterNumber?: string
    assignmentLetterDate?: string
    assignmentLetter?: File
    participationType: string
    groupMembers: string[]
    date?: string
    rank?: string
    skpiResult?: string
    location?: string
    description?: string
    quote?: string
    certificates: File[]
    photo?: File
  }) => Promise<void>
  onCancel?: () => void
}

interface FileUploadItem {
  name: string
  mimeType: string
  url: string
}

export const FormTambahPrestasi: React.FC<FormTambahPrestasiProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { currentUser } = useApp()
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const [kategori, setKategori] = useState("")
  const [tingkat, setTingkat] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [photoPreview, setPhotoPreview] = useState<string>("")
  const [photo, setPhoto] = useState<File>()
  const [namaPrestasi, setNamaPrestasi] = useState("")
  const [namaKompetisi, setNamaKompetisi] = useState("")
  const [penyelenggara, setPenyelenggara] = useState("")
  const [dosenPembimbing, setDosenPembimbing] = useState("")
  const [tipePrestasi, setTipePrestasi] = useState("")
  const [tahunAjaran, setTahunAjaran] = useState("")
  const [nomorSurat, setNomorSurat] = useState("")
  const [tanggalSurat, setTanggalSurat] = useState("")
  const [suratTugas, setSuratTugas] = useState<File>()
  const [kepesertaan, setKepesertaan] = useState("")
  const [anggotaKelompok, setAnggotaKelompok] = useState("")
  const [tanggal, setTanggal] = useState("")
  const [capaian, setCapaian] = useState("")
  const [skpiResult, setSkpiResult] = useState("")
  const [lokasi, setLokasi] = useState("")
  const [deskripsi, setDeskripsi] = useState("")
  const [kesanPesan, setKesanPesan] = useState("")
  const [previewDoc, setPreviewDoc] = useState<FileUploadItem | null>(null)

  useEffect(() => {
    if (!photo) { setPhotoPreview(""); return }
    const url = URL.createObjectURL(photo)
    setPhotoPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  useEffect(() => {
    const url = previewDoc?.url
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [previewDoc])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.currentTarget.files || [])
    e.currentTarget.value = ""
    try {
      if (files.length + selectedFiles.length > 10) throw new Error("Maksimal 10 berkas sertifikat.")
      for (const file of selectedFiles) validateEvidence(file, "certificate")
      setFiles((previous) => [...previous, ...selectedFiles])
      setMessage("")
    } catch (error) {
      setMessage((error as Error).message)
    }
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    e.currentTarget.value = ""
    if (!file) return
    try {
      validateEvidence(file, "photo")
      setPhoto(file)
      setMessage("")
    } catch (error) {
      setMessage((error as Error).message)
    }
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (saving) return
    if (!kategori || !tingkat || !skpiResult) {
      setMessage("Mohon pilih kategori, tingkat prestasi, dan kategori hasil SKPI terlebih dahulu.")
      return
    }

    if (!files.length) {
      setMessage("Lampirkan minimal satu sertifikat.")
      return
    }
    if (!ACHIEVEMENT_TYPES.includes(tipePrestasi)) {
      setMessage("Pilih tipe prestasi terlebih dahulu.")
      return
    }
    if (!isValidAcademicYear(tahunAjaran.trim())) {
      setMessage("Isi tahun ajaran dengan dua tahun berurutan, misalnya 2026/2027.")
      return
    }
    if (!PARTICIPATION_TYPES.includes(kepesertaan)) {
      setMessage("Pilih kepesertaan Individu atau Kelompok.")
      return
    }
    if (tipePrestasi === "Prestasi PDDIKTI" && (!nomorSurat.trim() || !tanggalSurat || !suratTugas)) {
      setMessage("Lengkapi nomor, tanggal, dan file surat tugas / SK untuk Prestasi PDDIKTI.")
      return
    }
    setMessage("")
    setSaving(true)
    try {
      if (!onSuccess) throw new Error("Pengiriman pengajuan belum tersedia.")
      await onSuccess({
        title: namaPrestasi || "Prestasi Mahasiswa FMIPA",
        event: namaKompetisi || namaPrestasi || "Kompetisi Mahasiswa",
        category: kategori,
        level: tingkat,
        organizer: penyelenggara.trim(),
        supervisorName: dosenPembimbing.trim() || undefined,
        achievementType: tipePrestasi,
        academicYear: tahunAjaran.trim(),
        assignmentLetterNumber: tipePrestasi === "Prestasi PDDIKTI" ? nomorSurat.trim() : undefined,
        assignmentLetterDate: tipePrestasi === "Prestasi PDDIKTI" ? tanggalSurat : undefined,
        assignmentLetter: tipePrestasi === "Prestasi PDDIKTI" ? suratTugas : undefined,
        participationType: kepesertaan,
        groupMembers: kepesertaan === "Kelompok"
          ? normalizeGroupMembers(anggotaKelompok.split(/\r?\n/), currentUser?.name || "")
          : [],
        date: tanggal,
        rank: capaian || "Penerima Penghargaan",
        skpiResult,
        location: lokasi || "Kampus Sudirman / Online",
        description:
          deskripsi ||
          "Pencapaian membanggakan mahasiswa Fakultas MIPA Universitas Udayana.",
        quote: kesanPesan || "",
        certificates: files,
        photo,
      })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Pengajuan gagal dikirim. Coba lagi.")
    } finally {
      setSaving(false)
    }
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
              <div className="form-field-group col-span-2">
                <label htmlFor="achievement-participation">
                  <span className="form-label-title">
                    Kepesertaan <span className="req-star">*</span>
                  </span>
                </label>
                <CustomDropdown id="achievement-participation" options={PARTICIPATION_TYPES}
                  value={kepesertaan} onChange={setKepesertaan} placeholder="Pilih kepesertaan" required />
              </div>
              {kepesertaan === "Kelompok" && (
                <label className="col-span-2">
                  <span className="form-label-title">Nama Anggota Kelompok Lainnya <span className="req-star">*</span></span>
                  <textarea required rows={4} value={anggotaKelompok}
                    onChange={(event) => setAnggotaKelompok(event.target.value)}
                    placeholder={"Satu nama per baris\nNama anggota kedua\nNama anggota ketiga"} />
                  <small>Nama pengaju, {currentUser?.name || "sesuai profil akun"}, otomatis ikut sebagai peserta. Semua nama akan tampil saat berita diterbitkan.</small>
                </label>
              )}

              <div className="form-field-group">
                <label htmlFor="achievement-type">
                  <span className="form-label-title">
                    Tipe Prestasi <span className="req-star">*</span>
                  </span>
                </label>
                <CustomDropdown id="achievement-type" options={ACHIEVEMENT_TYPES}
                  value={tipePrestasi} onChange={setTipePrestasi} placeholder="Pilih tipe prestasi" required />
              </div>
              <label>
                <span className="form-label-title">Tahun Ajaran <span className="req-star">*</span></span>
                <input required value={tahunAjaran} onChange={(e) => setTahunAjaran(e.target.value)}
                  maxLength={9} pattern="[0-9]{4}/[0-9]{4}" placeholder="Contoh: 2026/2027"
                  title="Dua tahun berurutan, misalnya 2026/2027" />
              </label>

              {tipePrestasi === "Prestasi PDDIKTI" && (
                <>
                  <label>
                    <span className="form-label-title">Nomor Surat Tugas / SK <span className="req-star">*</span></span>
                    <input required value={nomorSurat} onChange={(event) => setNomorSurat(event.target.value)}
                      maxLength={200} placeholder="Nomor surat tugas atau SK" />
                  </label>
                  <label>
                    <span className="form-label-title">Tanggal SK/ST <span className="req-star">*</span></span>
                    <input required type="date" value={tanggalSurat} onChange={(event) => setTanggalSurat(event.target.value)} />
                  </label>
                </>
              )}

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
                  Link sosmed atau website resmi penyelenggara <span className="req-star">*</span>
                </span>
                <input
                  required
                  type="url"
                  pattern="https?://.+"
                  maxLength={2048}
                  value={penyelenggara}
                  onChange={(e) => setPenyelenggara(e.target.value)}
                  placeholder="https://www.instagram.com/penyelenggara"
                  title="Masukkan tautan resmi yang diawali https:// atau http://"
                />
              </label>

              {/* Deskripsi Prestasi & Peran (Kiri) dan Kesan & Pesan (Kanan) berdampingan */}
              <label className="col-span-2">
                <span className="form-label-title">Dosen Pembimbing</span>
                <input
                  value={dosenPembimbing}
                  onChange={(e) => setDosenPembimbing(e.target.value)}
                  maxLength={200}
                  placeholder="Nama lengkap dosen pembimbing"
                />
              </label>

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
              <span>1</span>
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
                disabled={saving}
                onChange={handleFileChange}
              />
              <span className="upload-icon-circle">
                <Icon name="upload" size={24} />
              </span>
              <b>Pilih berkas sertifikat atau tarik ke sini</b>
              <p>Mendukung format PDF, JPG, PNG (maks. 10 berkas, masing-masing 10 MB)</p>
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
                    <span className="file-size">{(file.size / 1048576).toFixed(2)} MB</span>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc({ name: file.name, mimeType: file.type, url: URL.createObjectURL(file) })}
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
              <span>2</span>
              <div>
                <h2>Foto Penerima Prestasi (Individu / Tim)</h2>
                <p>
                  Dengan mengunggah foto, kamu mengizinkan admin menggunakannya sebagai sampul berita prestasi publik setelah pengajuan disetujui. Pastikan semua orang di foto menyetujui publikasinya.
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
                      {photo?.name || "Foto dokumentasi"}
                    </span>
                  </div>
                  <small className="photo-preview-hint">
                    Foto ini akan dipilih sebagai sampul saat admin menerbitkan berita prestasimu. Sampul berita ditampilkan persegi (1:1), jadi pastikan wajah dan sertifikat berada di tengah.
                  </small>
                  <button
                    type="button"
                    className="photo-remove-btn"
                    onClick={() => {
                      setPhoto(undefined)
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
                  accept="image/jpeg,image/png,image/webp"
                  disabled={saving}
                  onChange={handlePhotoChange}
                />
                <span className="upload-icon-circle">
                  <Icon name="user" size={24} />
                </span>
                <b>Unggah Foto Orang / Tim Juara</b>
                <p>Gunakan foto <strong>persegi rasio 1:1</strong>, disarankan 1080 × 1080 px.</p>
                <p>Format JPG, PNG, WEBP (Maksimal 5 MB)</p>
                <span className="upload-browse-btn">
                  Pilih Foto Dokumentasi
                </span>
              </label>
            )}
          </div>

          {tipePrestasi === "Prestasi PDDIKTI" && (
            <div className="form-card-panel">
              <div className="form-section-title">
                <span>3</span>
                <div>
                  <h2>File surat tugas / SK <span className="req-star">*</span></h2>
                  <p>Lampirkan surat tugas atau SK untuk Prestasi PDDIKTI.</p>
                </div>
              </div>
              <label className="upload-zone-modern">
                <input type="file" required={!suratTugas} accept=".pdf,.jpg,.jpeg,.png" disabled={saving}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ""
                    if (!file) return
                    try {
                      validateEvidence(file, "assignment_letter")
                      setSuratTugas(file)
                      setMessage("")
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : "File surat tidak valid.")
                    }
                  }} />
                <Icon name="upload" size={24} />
                <b>{suratTugas ? "Ganti file surat tugas / SK" : "Unggah surat tugas / SK"}</b>
                <p>Satu file PDF, JPG, atau PNG. Maksimal 10 MB.</p>
              </label>
              {suratTugas && (
                <div className="uploaded-file-chip mt-3">
                  <Icon name="file" size={16} />
                  <span className="file-name">{suratTugas.name}</span>
                  <span className="file-size">{(suratTugas.size / 1048576).toFixed(2)} MB</span>
                  <button type="button" className="secondary" disabled={saving} onClick={() => setSuratTugas(undefined)}>Hapus file</button>
                </div>
              )}
            </div>
          )}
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
              <button type="submit" className="primary wide-submit-btn" disabled={saving} aria-busy={saving}>
                <span>{saving ? "Menyimpan pengajuan..." : "Kirim Pengajuan Prestasi"}</span>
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
              {previewDoc.mimeType.startsWith("image/") ? (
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
