import React, { useState, useEffect } from "react"
import Icon from "../ui/Icon"
import { CustomDropdown } from "../ui/CustomDropdown"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"
import { supabase } from "../../services/supabase"
import { STUDENT_EMAIL_DOMAIN, studentRegistrationError } from "../../services/studentRegistration"

const PRODI_OPTIONS = [
  "Informatika",
  "Matematika",
  "Kimia",
  "Fisika",
  "Biologi",
  "Farmasi",
]

export interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  authMode: "login" | "register"
  setAuthMode: (mode: "login" | "register") => void
  loginRole: "student" | "admin"
  setLoginRole: (role: "student" | "admin") => void
  /** Called once a session exists; the role is read from the database afterwards. */
  onSuccess: () => void
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  authMode,
  setAuthMode,
  loginRole,
  setLoginRole,
  onSuccess,
}) => {
  const [regNama, setRegNama] = useState("")
  const [regNim, setRegNim] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regProdi, setRegProdi] = useState("")
  const [regPassword, setRegPassword] = useState("")

  const [loginNim, setLoginNim] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authNotice, setAuthNotice] = useState("")
  const [loading, setLoading] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")

  // Prevent background page scrolling when modal is open
  useBodyScrollLock(isOpen)

  // Reset form inputs to clean empty defaults whenever modal opens or mode/role changes
  useEffect(() => {
    if (isOpen) {
      setRegNama("")
      setRegNim("")
      setRegEmail("")
      setRegProdi("")
      setRegPassword("")
      setLoginNim("")
      setLoginPassword("")
      setShowPassword(false)
      setAuthNotice("")
      setLoading(false)
      setForgot(false)
      setForgotEmail("")
    }
  }, [isOpen, authMode, loginRole])

  if (!isOpen) return null

  const handleForgot = async () => {
    const email = forgotEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthNotice("Masukkan alamat email yang valid.")
      return
    }
    if (loginRole === "student" && !email.endsWith(STUDENT_EMAIL_DOMAIN)) {
      setAuthNotice(`Gunakan email kampus yang berakhiran ${STUDENT_EMAIL_DOMAIN}.`)
      return
    }
    if (!supabase) {
      setAuthNotice("Koneksi Supabase belum dikonfigurasi.")
      return
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    // Same message whether or not the email has an account, so accounts cannot be probed.
    setAuthNotice(error && (error.status === 429 || error.code === "over_email_send_rate_limit")
      ? "Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi."
      : error
        ? "Tautan belum dapat dikirim. Coba lagi beberapa saat lagi."
        : `Jika ${email} terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek kotak masuk dan folder spam.`)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthNotice("")
    setLoading(true)

    try {
      if (forgot) {
        await handleForgot()
        return
      }
      if (authMode === "register") {
        if (!supabase) {
          setAuthNotice("Koneksi Supabase belum dikonfigurasi.")
          return
        }
        const nim = regNim.trim()
        const email = regEmail.trim().toLowerCase()
        const invalid = studentRegistrationError({ name: regNama, nim, email, prodi: regProdi })
        if (invalid) {
          setAuthNotice(invalid)
          return
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password: regPassword,
          options: {
            data: { full_name: regNama.trim(), nim, prodi: regProdi },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) {
          setAuthNotice(/already|registered|exists|database error/i.test(error.message)
            ? "Email atau NIM ini sudah terdaftar. Silakan masuk atau hubungi pengelola."
            : "Pendaftaran belum berhasil. Periksa isian lalu coba lagi.")
          return
        }
        if (!data.session) {
          setAuthNotice(`Pendaftaran berhasil. Buka email ${email} lalu klik tautan konfirmasi sebelum masuk.`)
          return
        }
        onSuccess()
        onClose()
        return
      } else {
        // Mode Login
        const identifier = loginNim.trim()
        if (loginRole === "student") {
          if (!supabase) {
            setAuthNotice("Koneksi Supabase belum dikonfigurasi.")
            return
          }
          // Students may sign in with their campus email or with their NIM.
          if (identifier.includes("@")) {
            const email = identifier.toLowerCase()
            if (!email.endsWith(STUDENT_EMAIL_DOMAIN)) {
              setAuthNotice(`Gunakan NIM atau email kampus yang berakhiran ${STUDENT_EMAIL_DOMAIN}.`)
              return
            }
            const { error } = await supabase.auth.signInWithPassword({ email, password: loginPassword })
            if (error) {
              setAuthNotice(/not confirmed/i.test(error.message)
                ? "Email belum dikonfirmasi. Buka tautan konfirmasi di email kampusmu, lalu coba lagi."
                : "Email atau kata sandi tidak valid.")
              return
            }
            onSuccess()
            onClose()
            return
          }
          const response = await fetch("/api/student-login", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ nim: identifier, password: loginPassword }),
          })
          if (!response.ok) {
            setAuthNotice("NIM atau kata sandi tidak valid, atau layanan login belum tersedia.")
            return
          }
          const tokens = await response.json()
          const { error } = await supabase.auth.setSession(tokens)
          if (error) {
            setAuthNotice("Sesi login tidak dapat dibuat. Silakan coba lagi.")
            return
          }
          onSuccess()
          onClose()
          return
        }
        if (!supabase) {
          setAuthNotice("Koneksi Supabase belum dikonfigurasi.")
          return
        }
        // Super Admin and Staf sign in with their administrator ID through
        // the staff-login proxy, which rate-limits and checks the active role.
        const response = await fetch("/api/staff-login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: identifier, password: loginPassword }),
        })
        if (!response.ok) {
          setAuthNotice(response.status === 503
            ? "Layanan login administrator belum tersedia. Coba lagi nanti."
            : "ID administrator atau kata sandi tidak valid.")
          return
        }
        const tokens = await response.json()
        const { error } = await supabase.auth.setSession(tokens)
        if (error) {
          setAuthNotice("Sesi login tidak dapat dibuat. Silakan coba lagi.")
          return
        }
        onSuccess()
        onClose()
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan koneksi autentikasi."
      setAuthNotice(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="detail-modal login-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      <button
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Tutup modal"
      />
      <form className="login-card auth-card" onSubmit={handleSubmit}>
        {/* Clean Header Bar: Logo on left, X close button on right */}
        <div className="auth-modal-header">
          <div className="auth-modal-brand">
            <img
              src="/logo.png"
              alt="Logo SIMPRES FMIPA"
              className="auth-brand-img"
            />
            <div className="auth-brand-info">
              <strong>SIMPRES FMIPA</strong>
              <small>Universitas Udayana</small>
            </div>
          </div>
          <button
            type="button"
            className="auth-modal-close-btn"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Segmented Auth Tabs */}
        <div className="auth-tabs">
          <button
            type="button"
            className={authMode === "login" ? "active" : ""}
            onClick={() => setAuthMode("login")}
          >
            Masuk
          </button>
          <button
            type="button"
            className={authMode === "register" ? "active" : ""}
            onClick={() => {
              setAuthMode("register")
              setLoginRole("student")
            }}
          >
            Daftar Mahasiswa
          </button>
        </div>

        <div className="auth-modal-intro">
          <span className="eyebrow">
            {authMode === "register"
              ? "REGISTRASI MAHASISWA"
              : loginRole === "admin"
                ? "AKSES ADMIN & STAF"
                : "AKSES MAHASISWA"}
          </span>
          <h2 id="login-title">
            {authMode === "register"
              ? "Daftar Akun Mahasiswa"
              : forgot
                ? "Lupa Kata Sandi"
                : "Masuk ke SIMPRES"}
          </h2>
          <p>
            {authMode === "register"
              ? "Buat akun mahasiswa baru untuk mulai mencatat prestasimu."
              : forgot
                ? "Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru."
                : "Pilih peran akun dan masukkan kredensial untuk melanjutkan."}
          </p>
        </div>

        {authMode === "login" && (
          <div className="role-selector">
            <button
              type="button"
              className={loginRole === "student" ? "active" : ""}
              onClick={() => setLoginRole("student")}
            >
              <Icon name="user" size={17} /> Mahasiswa
            </button>
            <button
              type="button"
              className={loginRole === "admin" ? "active" : ""}
              onClick={() => setLoginRole("admin")}
            >
              <Icon name="settings" size={17} /> Admin / Staf
            </button>
          </div>
        )}

        {authMode === "register" && (
          <label>
            Nama Lengkap Mahasiswa
            <input
              required
              placeholder="Masukkan nama lengkap mahasiswa"
              value={regNama}
              onChange={(e) => setRegNama(e.target.value)}
            />
          </label>
        )}
        {forgot ? (
          <label>
            {loginRole === "admin" ? "Email Akun Admin / Staf" : "Email Kampus"}
            <input
              required
              type="email"
              autoComplete="email"
              placeholder={loginRole === "admin" ? "Email yang terdaftar di akun staf" : `Email kampus (${STUDENT_EMAIL_DOMAIN})`}
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
          </label>
        ) : (<>
        <label>
          {authMode === "login" && loginRole === "admin"
            ? "ID Administrator"
            : authMode === "login"
              ? "NIM atau Email Kampus"
              : "NIM"}
          <input
            required
            placeholder={
              authMode === "login" && loginRole === "admin"
                ? "Masukkan ID administrator"
                : authMode === "login"
                  ? "Masukkan NIM atau email @student.unud.ac.id"
                  : "Masukkan NIM mahasiswa"
            }
            value={authMode === "register" ? regNim : loginNim}
            onChange={(e) =>
              authMode === "register"
                ? setRegNim(e.target.value)
                : setLoginNim(e.target.value)
            }
          />
        </label>
        {authMode === "register" && (
          <label>
            Email
            <input
              required
              type="email"
              autoComplete="email"
              placeholder={`Email kampus (${STUDENT_EMAIL_DOMAIN})`}
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
            />
          </label>
        )}
        {authMode === "register" && (
          <label>
            Program Studi
            <CustomDropdown
              options={PRODI_OPTIONS}
              value={regProdi}
              onChange={setRegProdi}
              placeholder="Pilih program studi"
              required
            />
          </label>
        )}
        <label>
          Kata Sandi
          <div className="password-input-wrapper">
            <input
              minLength={authMode === "register" ? 8 : undefined}
              required
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan kata sandi"
              value={authMode === "register" ? regPassword : loginPassword}
              onChange={(e) =>
                authMode === "register"
                  ? setRegPassword(e.target.value)
                  : setLoginPassword(e.target.value)
              }
              className="password-input-field"
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              tabIndex={-1}
            >
              {showPassword ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <line x1="2" y1="2" x2="22" y2="22" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </label>
        {authMode === "login" && (
          <div className="auth-forgot-row">
            <button
              type="button"
              className="auth-forgot-link"
              onClick={() => { setForgot(true); setAuthNotice("") }}
            >
              Lupa kata sandi?
            </button>
          </div>
        )}
        </>)}
        {authNotice && <p role="status">{authNotice}</p>}
        <button
          className="primary wide"
          type="submit"
          style={{ width: "100%", marginTop: "12px" }}
          disabled={loading}
        >
          {loading
            ? "Memproses Autentikasi..."
            : forgot
              ? "Kirim Tautan Reset"
              : authMode === "register"
              ? "Buat Akun Mahasiswa"
              : `Masuk sebagai ${
                  loginRole === "admin" ? "Admin / Staf" : "Mahasiswa"
                }`}{" "}
          <Icon name="arrow" size={17} />
        </button>
        <small style={{ display: "block", marginTop: "10px", textAlign: "center" }}>
          {forgot ? (
            <button type="button" className="auth-forgot-link" onClick={() => { setForgot(false); setAuthNotice("") }}>
              Kembali ke halaman masuk
            </button>
          ) : authMode === "register"
            ? "Gunakan email kampus yang memuat NIM-mu. Tautan konfirmasi akan dikirim ke email tersebut."
            : "Menggunakan autentikasi resmi SIMPRES FMIPA."}
        </small>
      </form>
    </div>
  )
}

export default AuthModal
