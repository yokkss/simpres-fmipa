import React, { useState } from "react"
import { PosterInput } from "../../components/common/PosterInput"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { parseCompetitionSubmissionDeadline } from "../../services/competitionSubmissionDeadline"
import { requestCompetitionOtp, verifyCompetitionOtp, type OtpChallenge } from "../../services/otpService"
import { ROUTES } from "../../routes/paths"
import { SubmitterOrigin } from "../../types"

const ORIGIN_OPTIONS: SubmitterOrigin[] = [
  "Mahasiswa Unud",
  "Organisasi Kampus",
  "Penyelenggara Eksternal",
  "Umum",
]

const CATEGORY_OPTIONS = ["Akademik", "Non-akademik"]

interface FormErrors {
  submitterName?: string
  submitterEmail?: string
  submitterOrigin?: string
  title?: string
  description?: string
  category?: string
  deadline?: string
  officialLink?: string
  poster?: string
}

export const AjukanLombaPage: React.FC = () => {
  const navigate = useNavigate()

  // Form State
  const [submitterName, setSubmitterName] = useState("")
  const [submitterEmail, setSubmitterEmail] = useState("")
  const [submitterOrigin, setSubmitterOrigin] = useState<SubmitterOrigin | "">(
    "",
  )
  const [institutionName, setInstitutionName] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [deadline, setDeadline] = useState("")
  const [officialLink, setOfficialLink] = useState("")
  const [requirements, setRequirements] = useState("")
  const [posterFile, setPosterFile] = useState<File | null>(null)

  // Form Validation Errors
  const [errors, setErrors] = useState<FormErrors>({})

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null)
  const [code, setCode] = useState("")
  const [submitError, setSubmitError] = useState("")
  const [isSuccessSubmitted, setIsSuccessSubmitted] = useState(false)
  const [submittedRefId, setSubmittedRefId] = useState("")

  // Validasi format email
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  // Validasi format URL
  const isValidUrl = (url: string) => {
    try {
      const parsed = new URL(url)
      return parsed.protocol === "http:" || parsed.protocol === "https:"
    } catch {
      return false
    }
  }

  // Validasi seluruh input form
  const validateForm = (): boolean => {
    const errs: FormErrors = {}

    if (!submitterName.trim()) {
      errs.submitterName = "Nama pengaju wajib diisi"
    }

    if (!submitterEmail.trim()) {
      errs.submitterEmail = "Email aktif wajib diisi"
    } else if (!isValidEmail(submitterEmail.trim())) {
      errs.submitterEmail =
        "Format alamat email tidak valid (contoh: nama@domain.com)"
    }

    if (!submitterOrigin) {
      errs.submitterOrigin = "Pilih salah satu asal pengaju"
    }

    if (!title.trim()) {
      errs.title = "Nama lomba atau kompetisi wajib diisi"
    }

    if (!description.trim()) {
      errs.description = "Deskripsi lomba wajib diisi"
    } else if (description.trim().length < 20) {
      errs.description = "Deskripsi terlalu singkat (minimal 20 karakter)"
    }

    if (!category) {
      errs.category = "Kategori lomba wajib dipilih"
    }

    if (!deadline) {
      errs.deadline = "Batas waktu pendaftaran wajib ditentukan"
    } else {
      const selectedDeadline = parseCompetitionSubmissionDeadline(deadline)
      if (selectedDeadline === null) {
        errs.deadline = "Tanggal dan jam batas pendaftaran tidak valid"
      } else if (selectedDeadline <= Date.now()) {
        errs.deadline =
          "Batas pendaftaran tidak boleh sudah terlewati (harus di masa depan)"
      }
    }

    if (!officialLink.trim()) {
      errs.officialLink = "Tautan resmi lomba wajib diisi"
    } else if (!isValidUrl(officialLink.trim())) {
      errs.officialLink =
        "Tautan harus diawali dengan http:// atau https:// (contoh: https://instagram.com/panitia)"
    }

    if (!posterFile) {
      errs.poster = "Poster / pamflet lomba wajib diunggah"
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return
    if (!validateForm()) {
      window.scrollTo({ top: 180, behavior: "smooth" })
      return
    }
    setIsSubmitting(true)
    setSubmitError("")
    try {
      const issued = await requestCompetitionOtp({
        submitterName: submitterName.trim(), submitterEmail: submitterEmail.trim(),
        submitterOrigin: submitterOrigin as SubmitterOrigin, institutionName: institutionName.trim() || undefined,
        title: title.trim(), description: description.trim(), category, deadline,
        officialLink: officialLink.trim(), requirements: requirements.trim() || undefined,
      }, posterFile as File)
      if ("reference" in issued) {
        // OTP is switched off on the server: the submission is already in the admin queue.
        setSubmittedRefId(issued.reference)
        setIsSuccessSubmitted(true)
        return
      }
      setChallenge(issued)
      setCode("")
    } catch (error) {
      setSubmitError(error instanceof Error && error.name === "Error" ? error.message : "Kode belum dapat dikirim. Coba lagi.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault()
    if (isSubmitting || !challenge || !/^\d{6}$/.test(code)) return
    setIsSubmitting(true)
    setSubmitError("")
    try {
      setSubmittedRefId(await verifyCompetitionOtp(challenge, code))
      setChallenge(null)
      setCode("")
      setIsSuccessSubmitted(true)
    } catch (error) {
      setSubmitError(error instanceof Error && error.name === "Error" ? error.message : "Pengajuan belum dapat dikonfirmasi. Coba lagi.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="submit-page-wrapper">
      <PageHeader
        eyebrow="LAYANAN PUBLIK SIMPRES FMIPA"
        title="Ajukan Informasi Lomba"
        description="Bagikan informasi kompetisi akademik, sains, teknologi, dan minat bakat kepada seluruh sivitas akademika FMIPA Universitas Udayana. Pengajuan terbuka untuk mahasiswa, ormawa, dan penyelenggara eksternal."
        action={
          <button
            type="button"
            className="secondary"
            onClick={() => navigate(ROUTES.COMPETITIONS)}
          >
            Kembali ke Informasi Lomba
          </button>
        }
      />

      {/* Info notice box */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-5 mb-8 text-sm text-slate-700 shadow-xs flex items-start gap-3.5">
        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
          <Icon name="sparkle" size={18} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-blue-950 text-base">
            Alur Pengajuan & Verifikasi Informasi Lomba
          </h4>
          <p className="text-slate-600 leading-relaxed text-xs sm:text-sm">
            Setelah email diverifikasi dengan OTP, pengajuan masuk antrean admin dengan status <b>Pending</b>. Admin memeriksa informasi, tautan resmi, dan poster sebelum menerbitkannya. Poster yang kamu unggah akan tampil di halaman Informasi Lomba.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        {challenge ? (
          <form onSubmit={handleVerify} className="max-w-md space-y-4">
            <h2 className="text-lg font-bold">Verifikasi email</h2>
            <p>Kode dikirim ke <b>{submitterEmail.trim()}</b>. Kode berlaku 5 menit.</p>
            <label htmlFor="competition-otp" className="block font-semibold">Kode OTP</label>
            <input id="competition-otp" className="w-full rounded-xl border border-slate-300 p-3"
              inputMode="numeric" autoComplete="one-time-code" maxLength={6}
              value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} />
            {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" className="secondary" disabled={isSubmitting}
                onClick={() => { setChallenge(null); setCode(""); setSubmitError("") }}>
                Kembali / minta kode baru
              </button>
              <button type="submit" className="primary" disabled={isSubmitting || code.length !== 6}>
                {isSubmitting ? "Memverifikasi…" : "Verifikasi dan Kirim"}
              </button>
            </div>
          </form>
        ) : (
        <form onSubmit={handleSubmit} noValidate>
          {/* Bagian 1: Identitas Pengaju */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                Identitas Pengaju
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nama Pengaju */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap Pengaju <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={submitterName}
                  onChange={(e) => {
                    setSubmitterName(e.target.value)
                    if (errors.submitterName)
                      setErrors((prev) => ({
                        ...prev,
                        submitterName: undefined,
                      }))
                  }}
                  placeholder="Contoh: I Putu Arya Wiguna"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.submitterName
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                {errors.submitterName && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.submitterName}
                  </p>
                )}
              </div>

              {/* Email Aktif */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Email Aktif Pengaju <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={submitterEmail}
                  onChange={(e) => {
                    setSubmitterEmail(e.target.value)
                    if (errors.submitterEmail)
                      setErrors((prev) => ({
                        ...prev,
                        submitterEmail: undefined,
                      }))
                  }}
                  placeholder="Contoh: pengaju@gmail.com atau student@unud.ac.id"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.submitterEmail
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Email ini digunakan sebagai kontak pengaju.
                </p>
                {errors.submitterEmail && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.submitterEmail}
                  </p>
                )}
              </div>

              {/* Asal Pengaju */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Asal Pengaju <span className="text-red-500">*</span>
                </label>
                <CustomDropdown
                  options={ORIGIN_OPTIONS}
                  value={submitterOrigin}
                  onChange={(val) => {
                    setSubmitterOrigin(val as SubmitterOrigin)
                    if (errors.submitterOrigin)
                      setErrors((prev) => ({
                        ...prev,
                        submitterOrigin: undefined,
                      }))
                  }}
                  placeholder="Pilih asal pengaju"
                  required
                />
                {errors.submitterOrigin && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.submitterOrigin}
                  </p>
                )}
              </div>

              {/* Nama Instansi / Organisasi (Opsional) */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Nama Instansi atau Organisasi{" "}
                  <span className="text-slate-400 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="Contoh: BEM FMIPA Unud / Kominfo / DQLab"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Bagian 2: Informasi Detail Lomba */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                Detail Informasi Kompetisi
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nama Lomba */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Nama Kompetisi / Lomba <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (errors.title)
                      setErrors((prev) => ({ ...prev, title: undefined }))
                  }}
                  placeholder="Contoh: National Data Science Challenge 2026"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.title
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.title}
                  </p>
                )}
              </div>

              {/* Kategori Lomba */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Kategori Lomba <span className="text-red-500">*</span>
                </label>
                <CustomDropdown
                  options={CATEGORY_OPTIONS}
                  value={category}
                  onChange={(val) => {
                    setCategory(val)
                    if (errors.category)
                      setErrors((prev) => ({ ...prev, category: undefined }))
                  }}
                  placeholder="Pilih kategori kompetisi"
                  required
                />
                {errors.category && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.category}
                  </p>
                )}
              </div>

              {/* Tanggal & Waktu Deadline Pendaftaran */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Batas Waktu (Deadline) Pendaftaran{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value)
                    if (errors.deadline)
                      setErrors((prev) => ({ ...prev, deadline: undefined }))
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.deadline
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Pilih tanggal dan jam di masa depan dalam WITA.
                </p>
                {errors.deadline && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.deadline}
                  </p>
                )}
              </div>

              {/* Link Resmi Lomba */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Tautan / Link Resmi Lomba{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={officialLink}
                  onChange={(e) => {
                    setOfficialLink(e.target.value)
                    if (errors.officialLink)
                      setErrors((prev) => ({
                        ...prev,
                        officialLink: undefined,
                      }))
                  }}
                  placeholder="Contoh: https://www.instagram.com/p/abc123xyz atau https://lomba-nasional.id"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.officialLink
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Tautan berupa website resmi, formulir pendaftaran resmi, atau
                  unggahan Instagram penyelenggara.{" "}
                  <b>Admin akan memverifikasi keabsahan melalui tautan ini.</b>
                </p>
                {errors.officialLink && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.officialLink}
                  </p>
                )}
              </div>

              {/* Poster / Pamflet Lomba */}
              <div className="md:col-span-2">
                <label htmlFor="submission-poster" className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Poster / Pamflet Lomba <span className="text-red-500">*</span>
                </label>
                <PosterInput
                  id="submission-poster"
                  file={posterFile}
                  onChange={(file) => {
                    setPosterFile(file)
                    if (errors.poster) setErrors((prev) => ({ ...prev, poster: undefined }))
                  }}
                />
                {errors.poster && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.poster}
                  </p>
                )}
              </div>

              {/* Deskripsi Lomba */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Deskripsi Lomba <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    if (errors.description)
                      setErrors((prev) => ({ ...prev, description: undefined }))
                  }}
                  placeholder="Jelaskan mengenai tema kegiatan, target peserta, dan benefit yang didapatkan peserta..."
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                    errors.description
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <Icon name="alert" size={14} /> {errors.description}
                  </p>
                )}
              </div>

              {/* Persyaratan atau Informasi Tambahan */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Persyaratan Pendaftaran atau Informasi Tambahan{" "}
                  <span className="text-slate-400 font-normal">(opsional)</span>
                </label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Contoh: Mahasiswa aktif semester 1-8, tim beranggotakan 2-3 orang, melampirkan KTM dan surat rekomendasi..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                />
              </div>
            </div>
          </div>

          {submitError && <p role="alert" className="text-sm text-red-600 mb-4">{submitError}</p>}
          {/* Action Button */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              Pastikan seluruh informasi telah sesuai sebelum mengirim pengajuan.
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                className="secondary flex-1 sm:flex-none justify-center"
                onClick={() => navigate(ROUTES.COMPETITIONS)}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="primary flex-1 sm:flex-none justify-center px-6 py-2.5 shadow-sm disabled:opacity-60"
              >
                {isSubmitting ? "Mengirim kode…" : "Kirim Kode OTP"}
                <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>
        </form>
        )}
      </div>

      {isSuccessSubmitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200/90 shadow-2xl relative">

              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-3xl bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 shadow-sm animate-bounce">
                  <Icon name="check" size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Pengajuan Berhasil Terkirim!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed">
                  Terima kasih atas kontribusi Anda. Pengajuan informasi lomba{" "}
                  <b>"{title}"</b> telah masuk antrean admin dengan status:
                </p>

                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-4 border border-amber-300">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  Status: Menunggu Verifikasi (Pending)
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs text-slate-600 border border-slate-200/80 mb-6 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nomor Referensi:</span>
                    <b className="font-mono text-slate-800">{submittedRefId}</b>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Pengaju:</span>
                    <b className="text-slate-800">
                      {submitterName} ({submitterOrigin})
                    </b>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tautan Resmi:</span>
                    <a
                      href={officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 font-medium hover:underline truncate max-w-[200px]"
                    >
                      {officialLink}
                    </a>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    className="secondary w-full justify-center py-2.5 text-xs sm:text-sm"
                    onClick={() => {
                      // Reset form untuk pengajuan baru jika ingin
                      setTitle("")
                      setDescription("")
                      setOfficialLink("")
                      setDeadline("")
                      setRequirements("")
                      setPosterFile(null)
                      setIsSuccessSubmitted(false)
                    }}
                  >
                    Ajukan Informasi Lomba Lain
                  </button>
                  <button
                    type="button"
                    className="primary w-full justify-center py-2.5 text-xs sm:text-sm font-bold"
                    onClick={() => {
                      navigate(ROUTES.COMPETITIONS)
                    }}
                  >
                    Kembali ke Informasi Lomba
                  </button>
                </div>
              </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AjukanLombaPage
