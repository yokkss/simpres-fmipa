import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { useApp } from "../../context/AppContext"
import { ROUTES } from "../../routes/paths"
import { SubmitterOrigin } from "../../types"
import {
  requestOtpSimulation,
  verifyOtpSimulation,
  getCurrentOtpSession,
  clearOtpSession,
} from "../../services/otpService"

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
}

export const AjukanLombaPage: React.FC = () => {
  const navigate = useNavigate()
  const { addCompetitionSubmission } = useApp()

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

  // Form Validation Errors
  const [errors, setErrors] = useState<FormErrors>({})

  // OTP Verification & Modal Flow State
  const [showOtpModal, setShowOtpModal] = useState(false)
  const [otpCode, setOtpCode] = useState("")
  const [otpError, setOtpError] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isResendingOtp, setIsResendingOtp] = useState(false)
  const [devOtpCode, setDevOtpCode] = useState<string>("")
  const [timeLeft, setTimeLeft] = useState<number>(300) // 5 menit
  const [resendCount, setResendCount] = useState<number>(0)
  const [isSuccessSubmitted, setIsSuccessSubmitted] = useState(false)
  const [submittedRefId, setSubmittedRefId] = useState<string>("")

  // Countdown timer effect saat OTP modal terbuka
  useEffect(() => {
    let timer: NodeJS.Timeout | undefined
    if (showOtpModal && !isSuccessSubmitted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [showOtpModal, isSuccessSubmitted, timeLeft])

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

  // Validasi seluruh input form sebelum membuka langkah OTP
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
      const selectedDeadline = new Date(deadline).getTime()
      if (isNaN(selectedDeadline)) {
        errs.deadline = "Format tanggal deadline tidak valid"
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

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Handle klik tombol Kirim Pengajuan -> Memulai verifikasi OTP
  const handleOpenOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      // Scroll ke atas form jika ada error
      window.scrollTo({ top: 180, behavior: "smooth" })
      return
    }

    setIsSendingOtp(true)
    const res = await requestOtpSimulation(
      submitterEmail.trim(),
      submitterName.trim(),
    )
    setIsSendingOtp(false)

    if (res.success && res.session) {
      setDevOtpCode(res.session.code)
      setTimeLeft(300)
      setOtpCode("")
      setOtpError(null)
      setShowOtpModal(true)
      setResendCount(res.session.resendCount)
    } else {
      alert(res.message)
    }
  }

  // Handle kirim ulang kode OTP
  const handleResendOtp = async () => {
    if (timeLeft > 0 && timeLeft > 240) {
      setOtpError("Harap tunggu beberapa saat sebelum meminta kode baru.")
      return
    }

    setIsResendingOtp(true)
    const res = await requestOtpSimulation(
      submitterEmail.trim(),
      submitterName.trim(),
    )
    setIsResendingOtp(false)

    if (res.success && res.session) {
      setDevOtpCode(res.session.code)
      setTimeLeft(300)
      setOtpCode("")
      setOtpError(null)
      setResendCount(res.session.resendCount)
    } else {
      setOtpError(res.message)
    }
  }

  // Handle proses verifikasi kode OTP
  const handleVerifyOtp = async () => {
    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setOtpError("Masukkan 6 digit kode verifikasi OTP yang valid.")
      return
    }

    setIsVerifying(true)
    setOtpError(null)

    const result = await verifyOtpSimulation(
      submitterEmail.trim(),
      otpCode.trim(),
    )
    setIsVerifying(false)

    if (result.success) {
      // Masukkan ke antrean admin dengan status "pending"
      const createdItem = addCompetitionSubmission({
        submitterName: submitterName.trim(),
        submitterEmail: submitterEmail.trim(),
        submitterOrigin: submitterOrigin as SubmitterOrigin,
        institutionName: institutionName.trim() || undefined,
        title: title.trim(),
        description: description.trim(),
        category,
        deadline,
        officialLink: officialLink.trim(),
        requirements: requirements.trim() || undefined,
      })

      setSubmittedRefId(createdItem.id)
      setIsSuccessSubmitted(true)
      clearOtpSession()
    } else {
      setOtpError(result.message)
    }
  }

  // Format countdown mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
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
            Setelah Anda mengisi formulir, sistem akan melakukan{" "}
            <b>simulasi verifikasi OTP email</b> untuk memastikan keaslian
            kontak pengaju. Setelah terverifikasi, pengajuan akan masuk antrean
            review admin FMIPA dengan status <b>Pending</b>. Admin memverifikasi
            langsung melalui tautan resmi yang dicantumkan sebelum diterbitkan
            ke portal. <i>Tidak perlu mengunggah gambar/poster lomba.</i>
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleOpenOtp} noValidate>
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
                  Email ini akan digunakan untuk simulasi verifikasi kode OTP 6
                  digit.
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
                  Harus berupa tanggal dan waktu di masa yang akan datang.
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

          {/* Action Button */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              Pastikan seluruh informasi telah sesuai. Setelah menekan tombol
              berikut, sistem akan mengirimkan 6 digit kode OTP ke email Anda.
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
                disabled={isSendingOtp}
                className="primary flex-1 sm:flex-none justify-center px-6 py-2.5 shadow-sm disabled:opacity-60"
              >
                {isSendingOtp ? "Mengirim Kode OTP ke Email..." : "Lanjut ke Verifikasi OTP"}
                <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Modal / Step Simulasi Verifikasi OTP */}
      {showOtpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200/90 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            {/* Tutup Modal jika belum sukses */}
            {!isSuccessSubmitted && (
              <button
                type="button"
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-all"
                onClick={() => setShowOtpModal(false)}
                aria-label="Tutup"
              >
                <Icon name="close" size={20} />
              </button>
            )}

            {!isSuccessSubmitted ? (
              <div>
                {/* Header Modal */}
                <div className="text-center mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
                    <Icon name="clock" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Verifikasi Email Anda
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Kode OTP 6-digit telah dikirimkan ke alamat email:
                    <br />
                    <span className="font-semibold text-blue-700">
                      {submitterEmail}
                    </span>
                  </p>
                </div>

                {/* Banner Email Masuk Resmi */}
                <div className="bg-blue-50 border border-blue-200/90 rounded-2xl p-4 mb-5 text-xs text-blue-950">
                  <div className="flex items-center gap-2 font-bold text-blue-950 mb-1">
                    <Icon name="bell" size={16} />
                    <span>Periksa Kotak Masuk Email Anda</span>
                  </div>
                  <p className="leading-relaxed text-[11.5px] text-blue-800">
                    Buka email Anda dan salin 6 digit kode OTP yang dikirimkan oleh <b>SIMPRES FMIPA</b>. Periksa juga folder <b>Spam</b> jika belum muncul di Kotak Masuk utama.
                  </p>
                </div>

                {/* Input OTP 6 Digit */}
                <div className="mb-5">
                  <label className="block text-center text-xs font-semibold text-slate-600 mb-2">
                    Masukkan 6 Digit Kode OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "")
                      setOtpCode(val)
                      if (otpError) setOtpError(null)
                    }}
                    placeholder="Contoh: 123456"
                    className="w-full text-center text-2xl font-mono tracking-widest py-3 px-4 bg-slate-50 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white text-slate-900 transition-all font-bold"
                  />
                  {otpError && (
                    <p className="mt-2 text-xs text-red-500 text-center font-medium flex items-center justify-center gap-1">
                      <Icon name="alert" size={14} /> {otpError}
                    </p>
                  )}
                </div>

                {/* Masa Berlaku Countdown & Resend */}
                <div className="flex items-center justify-between text-xs text-slate-500 mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Icon name="clock" size={15} />
                    <span>Masa berlaku:</span>
                    <b
                      className={
                        timeLeft < 60
                          ? "text-red-500 font-bold"
                          : "text-blue-700 font-bold"
                      }
                    >
                      {formatTime(timeLeft)}
                    </b>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendCount >= 3 || isResendingOtp}
                      className={`font-semibold transition-colors underline cursor-pointer ${
                        resendCount >= 3 || isResendingOtp
                          ? "text-slate-400 cursor-not-allowed"
                          : "text-blue-600 hover:text-blue-800"
                      }`}
                    >
                      {isResendingOtp
                        ? "Mengirim ulang..."
                        : `Kirim Ulang OTP ${
                            resendCount > 0 ? `(${resendCount}/3)` : ""
                          }`}
                    </button>
                  </div>
                </div>

                {/* Tombol Aksi Verifikasi */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="secondary flex-1 justify-center py-2.5"
                    onClick={() => setShowOtpModal(false)}
                    disabled={isVerifying}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    className="primary flex-1 justify-center py-2.5 font-bold"
                    onClick={handleVerifyOtp}
                    disabled={isVerifying || otpCode.length !== 6}
                  >
                    {isVerifying ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin text-sm">⏳</span>{" "}
                        Memverifikasi...
                      </span>
                    ) : (
                      "Verifikasi & Ajukan"
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Tampilan Sukses Setelah Verifikasi Berhasil */
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-3xl bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 shadow-sm animate-bounce">
                  <Icon name="check" size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Pengajuan Berhasil Terkirim!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed">
                  Terima kasih atas kontribusi Anda. Pengajuan informasi lomba{" "}
                  <b>"{title}"</b> telah berhasil melewati simulasi verifikasi
                  OTP dan saat ini telah masuk antrean admin dengan status:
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
                      setIsSuccessSubmitted(false)
                      setShowOtpModal(false)
                    }}
                  >
                    Ajukan Informasi Lomba Lain
                  </button>
                  <button
                    type="button"
                    className="primary w-full justify-center py-2.5 text-xs sm:text-sm font-bold"
                    onClick={() => {
                      setShowOtpModal(false)
                      navigate(ROUTES.COMPETITIONS)
                    }}
                  >
                    Kembali ke Informasi Lomba
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AjukanLombaPage
